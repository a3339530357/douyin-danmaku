import { readDanmakuConfig } from './config.js';
import {
  findMountParent,
  findPlayerDanmaku,
  findPlayerInstance,
  getAwemeIdForVideo,
  getMediaPlaybackRate,
  getMediaTime,
  getNativeDanmakuLayout,
  getPlayerEl,
  isDanmakuEnabled,
  isMediaPaused,
  muteNativeDanmakuRenderer,
  slurpFromPlayerDanmaku,
} from './player.js';
import { findBullet, getSortedBullets } from './store.js';

function formatDiggCount(n) {
  if (n >= 10000) return `${(n / 10000).toFixed(1).replace(/\.0$/, '')}万`;
  return String(n);
}

// ==================== B 站同款 CSS animation 时间轴弹幕引擎 ====================
class BiliDanmakuEngine {
  constructor() {
    this.video = null;
    this.xgEl = null;
    this.player = null;
    this.boundPlayer = null;
    this.stage = null;
    this.itemId = null;
    this.lanes = []; // Array<Array<{ startWall, totalDur, width, stageW, el }>>
    this.renderedEls = new Map(); // Map<弹幕 id, 屏幕上的元素>
    this.handledIds = new Set(); // 已判定过的弹幕（含满轨跳过的），防止之后在屏幕中间凭空蹦出来
    this.lastEmitTime = null;
    this.lastSeekAt = 0;
    this.lastRebuildTime = null;
    this.lastRebuildAt = 0;
    this.lastPlaybackRate = 1;
    this.resizeObserver = null;
    this.tickTimer = null;
    this.boundHandlers = null;
  }

  getPlayer() {
    if (this.player) return this.player;
    if (this.xgEl) {
      const p = findPlayerInstance(this.xgEl);
      if (p) {
        this.player = p;
        if (this.boundHandlers && this.boundPlayer !== p) {
          this.bindPlayerEvents(p);
        }
      }
    }
    return this.player;
  }

  getCurrentTime() {
    return getMediaTime(this.video, this.getPlayer());
  }

  getPlaybackRate() {
    return getMediaPlaybackRate(this.video, this.getPlayer());
  }

  isPaused() {
    return isMediaPaused(this.video, this.getPlayer());
  }

  unbindPlayerEvents() {
    const p = this.boundPlayer;
    const h = this.boundHandlers;
    if (p && h && typeof p.off === 'function') {
      try {
        p.off('play', h.onPlay);
        p.off('playing', h.onPlay);
        p.off('pause', h.onPause);
        p.off('waiting', h.onPause);
        p.off('seeking', h.onSeek);
        p.off('seeked', h.onSeek);
        p.off('ratechange', h.onRateChange);
        p.off('changePlayRate', h.onRateChange);
        p.off('timeupdate', h.onTimeUpdate);
      } catch {}
    }
    this.boundPlayer = null;
  }

  bindPlayerEvents(player) {
    if (!player || player === this.boundPlayer || !this.boundHandlers) return;
    this.unbindPlayerEvents();
    if (typeof player.on !== 'function') return;
    const h = this.boundHandlers;
    try {
      player.on('play', h.onPlay);
      player.on('playing', h.onPlay);
      player.on('pause', h.onPause);
      player.on('waiting', h.onPause);
      player.on('seeking', h.onSeek);
      player.on('seeked', h.onSeek);
      player.on('ratechange', h.onRateChange);
      player.on('changePlayRate', h.onRateChange);
      player.on('timeupdate', h.onTimeUpdate);
      this.boundPlayer = player;
    } catch {}
  }

  attach(video) {
    if (!video) return;
    const xgEl = getPlayerEl(video);
    const mountParent = findMountParent(video, xgEl);
    if (!mountParent) return;

    // xgplayer 开启 reuse:true 时会复用同一个 <video> 搬进新容器，必须检查 stage 是否仍挂载在当前容器里！
    if (
      this.video === video &&
      this.stage &&
      document.contains(this.stage) &&
      this.stage.parentElement === mountParent
    ) {
      this.xgEl = xgEl;
      const freshPlayer = findPlayerInstance(xgEl);
      if (freshPlayer && freshPlayer !== this.player) {
        this.player = freshPlayer;
        this.bindPlayerEvents(freshPlayer);
      }
      const nextId = getAwemeIdForVideo(video);
      if (nextId && nextId !== this.itemId) {
        this.itemId = nextId;
        slurpFromPlayerDanmaku(xgEl, this.itemId);
        muteNativeDanmakuRenderer(xgEl);
        this.rebuildAt(this.getCurrentTime());
      } else if (this.itemId) {
        slurpFromPlayerDanmaku(xgEl, this.itemId);
        muteNativeDanmakuRenderer(xgEl);
      }
      this.syncVisibility();
      return;
    }

    this.detach();

    this.video = video;
    this.xgEl = xgEl;
    this.player = findPlayerInstance(xgEl);
    this.itemId = getAwemeIdForVideo(video);
    slurpFromPlayerDanmaku(xgEl, this.itemId);
    muteNativeDanmakuRenderer(xgEl);

    const stage = document.createElement('div');
    stage.className = 'dy-bili-dm-stage';
    if (this.isPaused()) stage.classList.add('is-paused');
    // 事件委托：点击弹幕文字或右侧点赞按钮时，直接调用抖音原版点赞逻辑并同步本地缓存
    stage.addEventListener('click', (e) => this.handleStageClick(e));
    stage.addEventListener('dblclick', (e) => {
      if (e.target && e.target.closest && e.target.closest('[data-danmu-id]')) {
        e.stopPropagation();
      }
    });
    mountParent.appendChild(stage);
    this.stage = stage;

    // 绑定原生 video 事件 + 抖音播放器实例事件（兼容 MediaStream 软解播放器不触发原生 seek/ratechange 的问题）
    const onPlay = () => {
      if (!this.stage) return;
      this.stage.classList.remove('is-paused');
      this.syncVisibility();
      this.startTick();
      // 如果暂停期间刚到达了新数据，立刻补齐
      this.emitWindow(this.getCurrentTime());
    };

    const onPause = () => {
      this.pauseStage();
    };

    const onSeek = () => {
      if (!this.video) return;
      const ct = this.getCurrentTime();
      this.lastSeekAt = Date.now();
      if (this.itemId) slurpFromPlayerDanmaku(this.xgEl, this.itemId);
      this.syncVisibility();
      // seeking 与 seeked 往往在同一时间点连续触发两次，若已排好则跳过第二次重复清屏重画
      if (
        this.stage &&
        this.stage.children.length > 0 &&
        Number.isFinite(this.lastRebuildTime) &&
        Math.abs(ct - this.lastRebuildTime) < 0.08 &&
        Date.now() - this.lastRebuildAt < 450
      ) {
        this.stage.classList.toggle('is-paused', this.isPaused());
        return;
      }
      this.rebuildAt(ct);
    };

    this.lastPlaybackRate = this.getPlaybackRate();
    const onRateChange = () => {
      if (!this.video) return;
      const nextRate = this.getPlaybackRate();
      if (Math.abs(nextRate - this.lastPlaybackRate) < 0.001) return;
      // 弹幕保持 1x 恒定可读速度，切倍速时无需清屏重画（避免闪屏），新弹幕会自动按新倍速调稀疏度
      this.lastPlaybackRate = nextRate;
    };

    const onTimeUpdate = () => {
      if (!this.video || this.isPaused()) return;
      this.emitWindow(this.getCurrentTime());
    };

    this.boundHandlers = { onPlay, onPause, onSeek, onRateChange, onTimeUpdate };
    video.addEventListener('play', onPlay);
    video.addEventListener('playing', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('waiting', onPause);
    video.addEventListener('seeking', onSeek);
    video.addEventListener('seeked', onSeek);
    video.addEventListener('ratechange', onRateChange);
    video.addEventListener('timeupdate', onTimeUpdate);
    if (this.player) {
      this.bindPlayerEvents(this.player);
    }

    // 监听尺寸变化（仅在宽高真实变动 >4px 时才重排，避免切标签/挂载初触发导致暂停后弹幕跳动）
    if (typeof ResizeObserver !== 'undefined') {
      let resizeDebounce = null;
      let lastStageW = stage.clientWidth;
      let lastStageH = stage.clientHeight;
      this.resizeObserver = new ResizeObserver(() => {
        clearTimeout(resizeDebounce);
        resizeDebounce = setTimeout(() => {
          if (!this.video || !this.stage) return;
          const curW = this.stage.clientWidth;
          const curH = this.stage.clientHeight;
          if (curW < 100 || curH < 60) return;
          if (Math.abs(curW - lastStageW) <= 4 && Math.abs(curH - lastStageH) <= 4) return;
          lastStageW = curW;
          lastStageH = curH;
          this.rebuildAt(this.getCurrentTime());
        }, 120);
      });
      this.resizeObserver.observe(stage);
    }

    this.syncVisibility();
    this.rebuildAt(this.getCurrentTime());
    if (!this.isPaused()) this.startTick();
  }

  detach() {
    this.stopTick();
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    this.unbindPlayerEvents();
    if (this.video && this.boundHandlers) {
      const h = this.boundHandlers;
      this.video.removeEventListener('play', h.onPlay);
      this.video.removeEventListener('playing', h.onPlay);
      this.video.removeEventListener('pause', h.onPause);
      this.video.removeEventListener('waiting', h.onPause);
      this.video.removeEventListener('seeking', h.onSeek);
      this.video.removeEventListener('seeked', h.onSeek);
      this.video.removeEventListener('ratechange', h.onRateChange);
      this.video.removeEventListener('timeupdate', h.onTimeUpdate);
    }
    if (this.stage && this.stage.parentNode) {
      this.stage.parentNode.removeChild(this.stage);
    }
    this.video = null;
    this.xgEl = null;
    this.player = null;
    this.stage = null;
    this.itemId = null;
    this.lanes = [];
    this.renderedEls.clear();
    this.handledIds.clear();
    this.lastEmitTime = null;
    this.lastRebuildTime = null;
    this.lastRebuildAt = 0;
    this.boundHandlers = null;
  }

  startTick() {
    if (this.tickTimer) return;
    this.tickTimer = setInterval(() => {
      if (!this.video || this.isPaused()) {
        this.stopTick();
        return;
      }
      const curRate = this.getPlaybackRate();
      if (Math.abs(curRate - this.lastPlaybackRate) >= 0.001) {
        this.lastPlaybackRate = curRate;
      }
      this.syncVisibility();
      this.emitWindow(this.getCurrentTime());
    }, 150);
  }

  stopTick() {
    if (this.tickTimer) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
  }

  /**
   * 零回弹定格弹幕：
   * Chrome 暂停 CSS 动画时会把进度锁在旧的 BeginMainFrame 时间戳，若抖音暂停回调占住主线程 50~150ms，
   * 期间 GPU 合成线程已继续往前推了十几到几十像素，提交 paused 后就会出现肉眼“往回退一小点”的回弹。
   * 这里在加 is-paused 前记录每条运行中动画的 startTime，并在提交前同步对齐到真实时钟 performance.now()，彻底消除回弹。
   */
  pauseStage() {
    if (!this.stage) return;
    this.stopTick();
    if (this.stage.classList.contains('is-paused')) return;

    const running = [];
    if (typeof this.stage.getAnimations === 'function') {
      const anims = this.stage.getAnimations({ subtree: true });
      for (const anim of anims) {
        if (anim.playState !== 'running' || typeof anim.startTime !== 'number') continue;
        const dur =
          anim.effect && typeof anim.effect.getComputedTiming === 'function'
            ? Number(anim.effect.getComputedTiming().duration)
            : Infinity;
        running.push({
          anim,
          startTime: anim.startTime,
          rate: anim.playbackRate || 1,
          dur: Number.isFinite(dur) && dur > 1 ? dur : Infinity,
        });
      }
    }

    this.stage.classList.add('is-paused');

    const syncToWallClock = () => {
      if (!this.stage || !this.stage.classList.contains('is-paused')) return;
      const now = performance.now();
      for (const entry of running) {
        const { anim, startTime, rate, dur } = entry;
        if (anim.playState !== 'paused' || typeof anim.currentTime !== 'number') continue;
        const realCT = (now - startTime) * rate;
        const advance = realCT - anim.currentTime;
        if (advance > 4 && advance < 350) {
          try {
            anim.currentTime = Math.min(dur - 1, realCT);
          } catch {}
        }
      }
    };

    syncToWallClock();
    requestAnimationFrame(syncToWallClock);
  }

  syncVisibility() {
    if (!this.stage) return;
    const enabled = isDanmakuEnabled(this.xgEl, this.video);
    this.stage.classList.toggle('is-hidden', !enabled);
    this.syncNativeStyle();
  }

  findNativeDanmuEl() {
    const baseContainer =
      (this.xgEl && this.xgEl.closest('.basePlayerContainer, .slider-video')) ||
      (this.stage && this.stage.closest && this.stage.closest('.basePlayerContainer, .slider-video'));
    const roots = [this.stage && this.stage.parentElement, this.xgEl, baseContainer].filter(Boolean);
    let fallback = null;
    for (const root of roots) {
      const list = root.querySelectorAll('.danmu');
      for (const el of list) {
        if (!fallback) fallback = el;
        const styleAttr = el.getAttribute('style') || '';
        const reactPropsKey = Object.keys(el).find((k) => k.startsWith('__reactProps'));
        const hasOnClick = Boolean(
          reactPropsKey && el[reactPropsKey] && typeof el[reactPropsKey].onClick === 'function'
        );
        if (hasOnClick || styleAttr.includes('--primary-')) {
          return el;
        }
      }
    }
    return fallback;
  }

  handleStageClick(e) {
    const target = e.target;
    if (!target || !target.closest) return;
    const bulletBox = target.closest('[data-danmu-id]');
    if (!bulletBox) return;

    // 阻止冒泡到视频画面（防止点弹幕赞时误触发视频暂停/播放）
    e.stopPropagation();
    e.preventDefault();

    // 仅响应点赞按钮或弹幕正文点击（与抖音原版一致；举报按钮已隐藏）
    const hitLike = Boolean(target.closest('.likeIcon') || target.closest('.danMuText'));
    if (!hitLike) return;

    const danmuId = bulletBox.getAttribute('data-danmu-id');
    const prevIsLike = bulletBox.getAttribute('data-is-like') === 'true';

    // 调用抖音原生 .danmu 容器的 React onClick，走原版带签名的 /aweme/v1/web/danmaku/digg/ 接口
    const nativeDm = this.findNativeDanmuEl();
    const reactPropsKey = nativeDm && Object.keys(nativeDm).find((k) => k.startsWith('__reactProps'));
    const nativeOnClick = reactPropsKey && nativeDm[reactPropsKey] && nativeDm[reactPropsKey].onClick;
    if (typeof nativeOnClick !== 'function') return;

    try {
      nativeOnClick({ currentTarget: this.stage, target });
    } catch {
      return;
    }

    // 原版 onClick 会同步更新 data-is-like 和 data-digg-count（有 500ms 节流，若未变化则说明节流中或未登录弹窗）
    const nextIsLike = bulletBox.getAttribute('data-is-like') === 'true';
    if (nextIsLike === prevIsLike) return;

    const nextDigg = Math.max(0, parseInt(bulletBox.getAttribute('data-digg-count') || '0', 10) || 0);
    const formatted = nextDigg > 0 ? formatDiggCount(nextDigg) : '';

    // 同步刷新弹幕内点赞数字文本（悬停栏 + 常驻高赞角标）
    const likeCountSpan = bulletBox.querySelector('.likeIcon span');
    if (likeCountSpan) likeCountSpan.textContent = formatted || '点赞';
    const badgeCountSpan = bulletBox.querySelector('.p6MyT64a span');
    if (badgeCountSpan) badgeCountSpan.textContent = formatted;

    // 同步回写本地缓存池，快进快退后仍保留已赞状态与最新赞数
    if (this.itemId && danmuId) {
      const cached = findBullet(this.itemId, danmuId);
      if (cached) {
        cached.diggTouched = true;
        cached.isLike = nextIsLike;
        cached.diggCount = nextDigg;
        if (nextIsLike) cached.showDigg = true;
      }
    }
  }

  // 把抖音原生 .danmu 上的所有 CSS 变量、字体和透明度同步到我们的舞台，实现 100% 原版视觉
  syncNativeStyle() {
    if (!this.stage) return;
    const nativeDm = this.findNativeDanmuEl();
    if (!nativeDm) return;

    const styleAttr = nativeDm.getAttribute('style') || '';
    // 复制所有 --primary-* 自定义属性
    const varMatches = styleAttr.matchAll(/(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+)/g);
    for (const m of varMatches) {
      this.stage.style.setProperty(m[1], m[2].trim());
    }
    // 同步字体与透明度（不复制 visibility / opacity:0 的隐藏样式）
    const inlineOpacity = nativeDm.style.opacity;
    if (inlineOpacity && Number(inlineOpacity) > 0) {
      this.stage.style.opacity = inlineOpacity;
    } else {
      this.stage.style.opacity = String(readDanmakuConfig().opacity);
    }
    const ff = getComputedStyle(nativeDm).fontFamily;
    if (ff) this.stage.style.fontFamily = ff;
  }

  buildBulletInner(item, baseDur, nativeFontSizePx) {
    // 优先直接调用抖音原版 bulletCreateEl 钩子，100% 还原原版字体、表情、高赞图标与样式！
    const dm = findPlayerDanmaku(this.xgEl);
    const hook = dm && dm.globalHooks && dm.globalHooks.bulletCreateEl;
    if (typeof hook === 'function') {
      try {
        const res = hook({
          id: item.realId || item.id,
          danmakuId: item.realId || item.id,
          text: item.text,
          start: item.offsetMs ?? Math.round(item.time * 1000),
          duration: Math.round(baseDur * 1000),
          user_id: item.userId || '',
          score: item.score || 0,
          _: {
            offsetTime: item.offsetMs ?? Math.round(item.time * 1000),
            diggCount: item.diggCount || 0,
            showDigg: Boolean(item.showDigg),
            isAnchor: Boolean(item.isAnchor),
            isLike: Boolean(item.isLike),
          },
        });
        const inner = res instanceof HTMLElement ? res : res && res.el;
        if (inner) {
          // 同步抖音原生弹幕外层字号/行高
          inner.style.fontSize = `${nativeFontSizePx}px`;
          inner.style.height = `${nativeFontSizePx}px`;
          inner.style.lineHeight = `${nativeFontSizePx}px`;
          inner.style.color = '#ffffff';
          return inner;
        }
      } catch {}
    }

    // 兜底：与抖音原版一致的字体 + 阴影 + 抖音内置点赞 SVG
    const wrap = document.createElement('div');
    wrap.className = 'dy-bili-dm-fallback';
    wrap.style.fontSize = `${nativeFontSizePx}px`;
    wrap.style.lineHeight = `${nativeFontSizePx}px`;

    const textSpan = document.createElement('span');
    textSpan.textContent = item.text;
    wrap.appendChild(textSpan);

    if (item.showDigg && item.diggCount > 0) {
      const likeSpan = document.createElement('span');
      likeSpan.className = 'dy-bili-dm-like';
      likeSpan.innerHTML = `<svg viewBox="0 0 24 24"><use href="#svg-high-digg-like"></use></svg><span>${formatDiggCount(item.diggCount)}</span>`;
      wrap.appendChild(likeSpan);
    }
    return wrap;
  }

  onNewData(itemId) {
    if (!this.video || !this.stage) return;
    if (!this.itemId) this.itemId = getAwemeIdForVideo(this.video);
    if (String(this.itemId) !== String(itemId)) return;
    // 仅在暂停状态，或刚跳转到一个未缓存空白分段（舞台为空且 1.5s 内刚 seek）时才铺满当前画面；
    // 正常播放期间拉到新分段时只允许从屏幕最右侧滑入，绝不在画面中间凭空蹦出旧弹幕
    const allowBackfill =
      this.isPaused() ||
      (this.stage.children.length === 0 && Date.now() - this.lastSeekAt < 1500);
    this.emitWindow(this.getCurrentTime(), { backfill: allowBackfill });
  }

  onBulletRemoved(itemId, id) {
    if (String(this.itemId) !== String(itemId)) return;
    const el = this.renderedEls.get(id);
    if (el) el.remove();
    this.renderedEls.delete(id);
  }

  clearStage() {
    if (this.stage) this.stage.textContent = '';
    this.lanes = [];
    this.renderedEls.clear();
    this.handledIds.clear();
    this.lastEmitTime = null;
  }

  rebuildAt(ct) {
    if (!this.stage || !this.video) return;
    this.clearStage();
    this.lastRebuildTime = ct;
    this.lastRebuildAt = Date.now();
    this.lastEmitTime = ct;
    this.stage.classList.toggle('is-paused', this.isPaused());
    this.emitWindow(ct, { backfill: true });
  }

  /**
   * 检查新弹幕放在某条轨道上是否会与该轨道里已有弹幕重叠或追尾
   * 对齐抖音原生 danmu.js addBulletV2：结合在屏弹幕真实 DOM 位置 + 悬停冻轨 + 速度追尾校验
   * 弹幕始终按墙钟 1x 原速飘过（不随视频倍速加速），因此碰撞计算统一采用墙钟 nowWall
   */
  willCollide(existing, cand, nowWall, stageW, gap = 40) {
    const exSpeed = (stageW + existing.width) / existing.totalDur;
    const mathExLeft = stageW - (nowWall - existing.startWall) * exSpeed;
    // 结合真实 DOM 位置（防止单条悬停暂停、视频暂停或缓冲造成的时钟漂移），取更靠右的保守值
    const exLeft = Number.isFinite(existing.actualLeft)
      ? Math.max(mathExLeft, existing.actualLeft)
      : mathExLeft;
    const exRight = exLeft + existing.width;

    const cSpeed = (stageW + cand.width) / cand.totalDur;
    const cLeft = stageW - (nowWall - cand.startWall) * cSpeed;
    const cRight = cLeft + cand.width;

    // 1. 当前时刻水平方向是否重叠（含安全间距 gap）
    if (exLeft < cRight + gap && cLeft < exRight + gap) {
      return true;
    }

    // 2. 检查后面那条速度更快、会不会在前面那条完全离开屏幕前追尾
    const front = exLeft <= cLeft
      ? { left: exLeft, right: exRight, speed: exSpeed }
      : { left: cLeft, right: cRight, speed: cSpeed };
    const back = exLeft <= cLeft
      ? { left: cLeft, right: cRight, speed: cSpeed }
      : { left: exLeft, right: exRight, speed: exSpeed };

    if (back.speed > front.speed) {
      const frontRemainTime = Math.max(0, front.right) / front.speed;
      const backArriveLeftTime = (back.left - gap) / back.speed;
      if (frontRemainTime > backArriveLeftTime) {
        return true;
      }
    }
    return false;
  }

  allocateLane(cand, nowWall, stageW, maxLanes, gap = 40) {
    // 清理已飞出屏幕或已卸载的旧记录
    for (let i = 0; i < maxLanes; i++) {
      if (!this.lanes[i]) this.lanes[i] = [];
      this.lanes[i] = this.lanes[i].filter((item) => {
        if (item.el && !item.el.isConnected) return false;
        if (Number.isFinite(item.actualRight)) return item.actualRight > 0;
        return nowWall - item.startWall < item.totalDur;
      });
    }

    for (let i = 0; i < maxLanes; i++) {
      const lane = this.lanes[i];
      // 对齐抖音原生 c.freeze：若该轨道有弹幕正被鼠标悬停定格，冻结该轨道防止后续弹幕撞上去
      if (lane.some((item) => item.isHovered && (!Number.isFinite(item.actualRight) || item.actualRight > 0))) {
        continue;
      }
      let collided = false;
      for (let j = 0; j < lane.length; j++) {
        if (this.willCollide(lane[j], cand, nowWall, stageW, gap)) {
          collided = true;
          break;
        }
      }
      if (!collided) {
        lane.push(cand);
        return i;
      }
    }
    return -1; // 所有轨道均满，跳过以免重叠糊成一团
  }

  emitWindow(ct, options = {}) {
    if (!this.stage || !this.video || !this.itemId) return;
    if (this.stage.classList.contains('is-hidden')) return;

    const backfill = Boolean(options && options.backfill);
    const pbr = this.getPlaybackRate();

    // 兼容短视频自动循环从结尾跳回 0s，以及 MediaStream 模式下未触发 seeking 的大跨度跳转
    const forwardJumpThreshold = Math.max(3.0, 2.0 * pbr);
    if (
      !backfill &&
      Number.isFinite(this.lastEmitTime) &&
      (ct < this.lastEmitTime - 1.0 || ct > this.lastEmitTime + forwardJumpThreshold)
    ) {
      this.rebuildAt(ct);
      return;
    }

    const stageW = this.stage.clientWidth;
    const stageH = this.stage.clientHeight;
    if (stageW < 100 || stageH < 60) return;

    const all = getSortedBullets(this.itemId);
    if (!all.length) {
      this.lastEmitTime = ct;
      return;
    }

    this.syncNativeStyle();
    const cfg = readDanmakuConfig();
    const nativePrimaryFs = parseFloat(this.stage.style.getPropertyValue('--primary-font-size'));
    const fallbackFontSize = Number.isFinite(nativePrimaryFs) && nativePrimaryFs > 10 ? nativePrimaryFs : cfg.fontSize;
    const layout = getNativeDanmakuLayout(this.xgEl, stageH, cfg, fallbackFontSize);
    const activeFontSize = layout.fontSize;
    // 弹幕始终按抖音原版 1x 基准时长（较慢 18s / 适中 14.4s / 较快 10.8s）飘过，
    // 不依赖原生 forceDuration，彻底避免倍速插件（如 Global Speed）切回 1x 后抖音未复位导致弹幕卡死在 2 倍速
    const baseDur = cfg.baseDuration1x;

    const laneHeight = layout.laneHeight;
    const topOffset = layout.topOffset;
    const maxLanes = layout.maxLanes;
    const nowWall = performance.now() / 1000;

    // 区分两种模式：
    // - backfill=true（仅 seek/切换视频/缩放时）：按 1x 墙钟穿越时长对应的视频区间 [ct - baseDur * pbr, ct] 一次性铺好快照
    // - backfill=false（正常播放期间）：只取刚刚到点的新弹幕，从屏幕最右边缘平滑滑入，绝不在画面中间凭空蹦出
    const prevT = Number.isFinite(this.lastEmitTime) ? this.lastEmitTime : ct;
    const maxStreamLookback = 0.8 * Math.max(1, pbr);
    const streamStart = Math.max(ct - maxStreamLookback, Math.min(prevT, ct) - 0.05);
    const windowStart = backfill ? ct - baseDur * pbr : streamStart;
    this.lastEmitTime = ct;

    const pending = [];
    for (let i = 0; i < all.length; i++) {
      const item = all[i];
      if (item.time > ct) break;
      if (item.time < windowStart) continue;
      if (this.handledIds.has(item.id)) continue;
      pending.push(item);
    }
    if (!pending.length) return;

    // 所有进入本轮判定的弹幕立刻标记为已处理（哪怕轨道满被跳过，也不会几秒后在画面中间突然复活）
    for (const item of pending) {
      this.handledIds.add(item.id);
    }

    // 始终按「自己发的 > 点赞数高 > 抖音热度分 score 高 > 时间顺序」排位抢跑道
    // （不改动任何弹幕的真实时间戳与水平位置，仅决定满轨时谁优先占坑），单批上限 45 条
    const batch = pending
      .slice()
      .sort(
        (a, b) =>
          (Number(b.isSelf) - Number(a.isSelf)) ||
          (b.diggCount - a.diggCount) ||
          (b.score - a.score) ||
          (a.time - b.time)
      )
      .slice(0, 45);

    // 第 1 步（批量创建并一次性挂入 DOM，避免循环内反复重排）
    const frag = document.createDocumentFragment();
    const nodes = [];
    for (const item of batch) {
      const el = document.createElement('div');
      el.className = 'dy-bili-dm-item';
      el.style.fontSize = `${activeFontSize}px`;
      el.style.height = `${activeFontSize}px`;
      el.style.lineHeight = `${activeFontSize}px`;
      // 测量阶段先隐藏并停动画
      el.style.visibility = 'hidden';
      el.style.animation = 'none';

      const inner = this.buildBulletInner(item, baseDur, activeFontSize);
      // 抖音原版钩子会按 user_id 自行标出「自己发的」，仅兜底样式需要手动描边
      if (item.isSelf && inner.classList.contains('dy-bili-dm-fallback')) el.classList.add('is-self');
      el.appendChild(inner);

      frag.appendChild(el);
      nodes.push({ item, el });
    }
    this.stage.appendChild(frag);

    // 第 2 步（一次性批量读取宽度 + 各轨道在屏弹幕真实位置：只触发 1 次布局计算！）
    for (const entry of nodes) {
      entry.width = entry.el.offsetWidth || 120;
    }
    const stageRect = this.stage.getBoundingClientRect();
    for (let i = 0; i < this.lanes.length; i++) {
      const lane = this.lanes[i];
      if (!lane || !lane.length) continue;
      for (let j = 0; j < lane.length; j++) {
        const ex = lane[j];
        if (ex.el && ex.el.isConnected) {
          const r = ex.el.getBoundingClientRect();
          ex.actualLeft = r.left - stageRect.left;
          ex.actualRight = r.right - stageRect.left;
          ex.isHovered = ex.el.matches(':hover');
        } else {
          ex.actualLeft = null;
          ex.actualRight = null;
          ex.isHovered = false;
        }
      }
    }

    // 第 3 步（一次性批量算坐标 + 分配轨道 + 写入 CSS 变量启动动画）
    for (const entry of nodes) {
      const { item, el, width } = entry;
      // 正常播放模式统一从屏幕最右边缘外侧（elapsedWall=0, startX=stageW）平滑滑入；
      // 铺屏模式按墙钟已过时长 (ct - item.time) / pbr 算半路坐标，且无论视频几倍速，弹幕均按 1x 原速飘过
      const elapsedWall = backfill ? Math.max(0, (ct - item.time) / pbr) : 0;
      const totalDur = baseDur;
      if (elapsedWall >= totalDur) {
        el.remove();
        continue;
      }

      const cand = { startWall: nowWall - elapsedWall, totalDur, width, stageW, el };
      const laneIdx = this.allocateLane(cand, nowWall, stageW, maxLanes);
      if (laneIdx === -1) {
        el.remove();
        continue;
      }

      const progress = Math.max(0, elapsedWall / totalDur);
      const startX = stageW - progress * (stageW + width);
      const remainDist = startX + width;
      const remainDur = Math.max(0.05, totalDur - elapsedWall);

      el.style.top = `${topOffset + laneIdx * laneHeight}px`;
      el.style.setProperty('--x', `${startX.toFixed(1)}px`);
      el.style.setProperty('--tx', `${(-remainDist).toFixed(1)}px`);
      el.style.setProperty('--dur', `${remainDur.toFixed(3)}s`);
      el.style.animation = '';
      el.style.visibility = 'visible';

      this.renderedEls.set(item.id, el);

      el.addEventListener('animationend', () => {
        el.remove();
        this.renderedEls.delete(item.id);
      }, { once: true });
    }
  }
}

export const engine = new BiliDanmakuEngine();
