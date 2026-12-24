// ==================== 读取抖音播放器内核与原生弹幕引擎 ====================
import { ingestDanmakuList, lastFetchedItemId } from './store.js';

// 直接读取抖音原版弹幕引擎当前的真实区域、行高、轨道数与字号
export function getNativeDanmakuLayout(xgEl, stageH, cfg, fallbackFontSize) {
  const dm = findPlayerDanmaku(xgEl);
  const areaCfg = dm && dm.config && dm.config.area;
  const ch = dm && dm.main && dm.main.channel;

  const areaStart = Number.isFinite(areaCfg?.start) ? Math.max(0, Math.min(0.9, areaCfg.start)) : 0;
  const areaEnd = Number.isFinite(areaCfg?.end) ? Math.max(areaStart + 0.1, Math.min(1, areaCfg.end)) : cfg.areaRatio;

  const nativeFs = dm && parseFloat(dm.fontSizeItem || dm.fontSize);
  const fontSize = Number.isFinite(nativeFs) && nativeFs > 10 ? nativeFs : fallbackFontSize;

  const nativeChannelSize = Number(ch?.channelHeight || dm?.config?.channelSize);
  const laneHeight = Number.isFinite(nativeChannelSize) && nativeChannelSize >= 20
    ? nativeChannelSize
    : Math.round(fontSize * 1.35);

  const topOffset = Math.round(stageH * areaStart) + 8;
  const usableH = Math.max(laneHeight, Math.floor(stageH * (areaEnd - areaStart)));
  const nativeCount = Number(ch?.channelCount);
  const maxLanes = Number.isFinite(nativeCount) && nativeCount >= 1
    ? nativeCount
    : Math.max(1, Math.floor(usableH / laneHeight));

  return { fontSize, laneHeight, topOffset, maxLanes, areaStart, areaEnd };
}

export function isDanmakuEnabled(xgEl, video) {
  // 1. 优先看抖音控制栏的弹幕输入框：用户关闭弹幕开关时输入框会被隐藏/卸载
  if (xgEl) {
    const inputBox = xgEl.querySelector('.danmakuInputContainer');
    if (inputBox) {
      const cs = getComputedStyle(inputBox);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      // 输入框可见说明弹幕开关处于打开状态（即使暂停拖进度条导致原生 dm._status==='closed' 也不能隐藏）
      return true;
    }
    const player = findPlayerInstance(xgEl);
    // 暂停拖进度条时抖音会设 player.needStart = true 并 stop()，此时弹幕开关仍是开的
    if (player && player.needStart) return true;
    const dm = player && (player.danmaku || player.danmu);
    if (dm && dm.main && dm.main._status === 'closed' && !isMediaPaused(video, player)) {
      return false;
    }
  }
  return true;
}

// 新版 .douyin-player 通过 Web Worker 软解并以 MediaStream 喂给 <video>，
// 此时 video.currentTime 是流存活时长（会与真实进度漂移 ±10 秒）、video.playbackRate 永远为 1；
// 必须优先读取抖音播放器内核真实的 player.currentTime / player.playbackRate / player.paused！
export function getMediaTime(video, player) {
  if (player && Number.isFinite(Number(player.currentTime))) {
    const pct = Number(player.currentTime);
    if (video && video.srcObject) return pct;
    if (pct > 0 || !video || !Number.isFinite(video.currentTime)) return pct;
  }
  return video && Number.isFinite(video.currentTime) ? video.currentTime : 0;
}

export function getMediaPlaybackRate(video, player) {
  const pr = player ? Number(player.playbackRate) : NaN;
  const vr = video ? Number(video.playbackRate) : NaN;
  // MediaStream 模式下 <video>.playbackRate 永远为 1，必须读 player.playbackRate；
  // 普通 <video> 模式下倍速插件（如 Global Speed）会直接改 video.playbackRate，优先取实际生效的倍速
  if (video && video.srcObject) {
    if (Number.isFinite(pr) && pr > 0) return Math.max(0.25, pr);
    return 1;
  }
  if (Number.isFinite(vr) && vr > 0 && Math.abs(vr - 1) > 0.01) {
    return Math.max(0.25, vr);
  }
  if (Number.isFinite(pr) && pr > 0) return Math.max(0.25, pr);
  if (Number.isFinite(vr) && vr > 0) return Math.max(0.25, vr);
  return 1;
}

export function isMediaPaused(video, player) {
  if (video && video.srcObject && player && typeof player.paused === 'boolean') {
    return player.paused;
  }
  if (video && typeof video.paused === 'boolean') return video.paused;
  return Boolean(player && player.paused);
}

export function getPlayerEl(video) {
  return (video && video.closest('.xgplayer, .douyin-player')) || null;
}

export function findMountParent(video, playerEl) {
  if (!video) return null;
  // 1. 搜索页卡片的 .douyin-player 自身就是相对定位容器（原生 .danmu 也在其内部）
  if (playerEl && playerEl.classList.contains('douyin-player')) {
    return playerEl;
  }
  // 2. 仅当 playerEl.parentElement 本身就已经是定位容器（position !== 'static'）且有实际高度时才挂在其上；
  //    绝不能给 /video/<id> 详情页里原本 position: static 的空包装 <div> 强加 position: relative，
  //    否则会导致内部 position: absolute; height: 100% 的 .xgplayer 高度瞬间塌陷为 0（黑屏）！
  if (playerEl && playerEl.parentElement) {
    const parent = playerEl.parentElement;
    if (getComputedStyle(parent).position !== 'static' && parent.getBoundingClientRect().height >= 100) {
      return parent;
    }
  }
  // 3. 其余场景（如 /video/<id> 详情页）：直接挂在已定位的 .xgplayer 自身（原生 .danmu 也在其内部）
  if (playerEl && getComputedStyle(playerEl).position !== 'static') {
    return playerEl;
  }
  // 4. 兜底向上找最近的已定位且有实际高度的祖先，绝不强行篡改抖音节点 position
  let cur = (playerEl && playerEl.parentElement) || video.parentElement;
  while (cur && cur !== document.body && cur !== document.documentElement) {
    if (getComputedStyle(cur).position !== 'static' && cur.getBoundingClientRect().height >= 100) {
      return cur;
    }
    cur = cur.parentElement;
  }
  return playerEl || video.parentElement;
}

export function findPlayerInstance(playerEl) {
  if (!playerEl) return null;
  // .douyin-player 的播放器实例挂在自身 fiber 上；.xgplayer 的挂在 parentElement 的 fiber 上
  const hosts = [playerEl, playerEl.parentElement].filter(Boolean);
  for (const host of hosts) {
    const fk = Object.keys(host).find((k) => k.startsWith('__reactFiber'));
    if (!fk) continue;
    let f = host[fk];
    for (let i = 0; f && i < 16; i++, f = f.return) {
      let st = f.memoizedState;
      for (let h = 0; st && h < 30; h++, st = st.next) {
        const val = st.memoizedState;
        const cand = val && typeof val === 'object' && 'current' in val ? val.current : val;
        if (cand && typeof cand === 'object' && 'plugins' in cand && 'config' in cand) {
          return cand;
        }
      }
    }
  }
  return null;
}

export function findPlayerDanmaku(xgEl) {
  const player = findPlayerInstance(xgEl);
  return (player && (player.danmaku || player.danmu)) || null;
}

// 精准静音抖音原生弹幕渲染循环（拔掉建隐形 DOM 的画笔与 250ms 定时器，使原生层保持 0 节点/0 冗余开销），
// 同时完整保留原生分段拉取（main.data）、bulletCreateEl 样式钩子、配置同步与点赞 onClick 通道
export function muteNativeDanmakuRenderer(playerEl) {
  const dm = findPlayerDanmaku(playerEl);
  const main = dm && dm.main;
  if (!main) return;

  if (!main.__dyBiliMuted) {
    main.__dyBiliMuted = true;
    try {
      if (typeof main._cancelTick === 'function') main._cancelTick();
    } catch {}
    const noop = () => {};
    main._startTick = noop;
    main._startTickV0 = noop;
    main._startTickV1 = noop;
    main.readData = noop;
    main.readDataV1 = noop;
    main.dataHandle = noop;
  }

  // 清理挂载前原生引擎可能已插入的隐形弹幕节点，使隐藏 .danmu 层彻底归零
  if (Array.isArray(main.queue) && main.queue.length > 0) {
    const oldQueue = main.queue.slice();
    main.queue.length = 0;
    for (const b of oldQueue) {
      try {
        if (b && typeof b.remove === 'function') b.remove(false);
        else if (b && b.el && b.el.parentNode) b.el.parentNode.removeChild(b.el);
      } catch {}
    }
  }
  const channels = main.channel && main.channel.channels;
  if (Array.isArray(channels)) {
    for (const ch of channels) {
      if (ch && ch.queue) {
        if (Array.isArray(ch.queue.scroll)) ch.queue.scroll.length = 0;
        if (Array.isArray(ch.queue.top)) ch.queue.top.length = 0;
        if (Array.isArray(ch.queue.bottom)) ch.queue.bottom.length = 0;
      }
    }
  }
}

// 直接从抖音播放器内存里的 danmaku.main.data / queue 同步弹幕，作为 XHR 拦截的 100% 兜底
export function slurpFromPlayerDanmaku(xgEl, itemId) {
  if (!xgEl || !itemId) return;
  const dm = findPlayerDanmaku(xgEl);
  if (!dm || !dm.main) return;
  const rawItems = [];
  if (Array.isArray(dm.main.data)) {
    for (const d of dm.main.data) {
      if (!d || !d.text) continue;
      const extra = d._ || {};
      rawItems.push({
        danmaku_id: d.id,
        item_id: itemId,
        user_id: d.user_id ?? '',
        text: d.text,
        offset_time: d.start ?? extra.offsetTime ?? 0,
        digg_count: extra.diggCount ?? d.diggCount ?? 0,
        show_digg: extra.showDigg ?? d.showDigg ?? false,
        isAnchor: Boolean(extra.isAnchor),
        isLike: Boolean(extra.isLike),
        score: d.score ?? 0,
      });
    }
  }
  if (Array.isArray(dm.main.queue)) {
    for (const b of dm.main.queue) {
      const opt = b && b.options;
      if (!opt || !opt.text) continue;
      const extra = opt._ || {};
      rawItems.push({
        danmaku_id: opt.id || b.id,
        item_id: itemId,
        user_id: opt.user_id ?? '',
        text: opt.text,
        offset_time: opt.start ?? b.start ?? extra.offsetTime ?? 0,
        digg_count: extra.diggCount ?? 0,
        show_digg: extra.showDigg ?? false,
        isAnchor: Boolean(extra.isAnchor),
        isLike: Boolean(extra.isLike),
        score: opt.score ?? 0,
      });
    }
  }
  if (rawItems.length > 0) {
    ingestDanmakuList(itemId, rawItems);
  }
}

export function getAwemeIdForVideo(video) {
  if (!video) return null;
  // 1. DOM ancestor class video_<id>
  let cur = video;
  for (let i = 0; cur && i < 12; i++, cur = cur.parentElement) {
    const cls = typeof cur.className === 'string' ? cur.className : '';
    const m = cls.match(/\bvideo_(\d{15,22})\b/);
    if (m) return m[1];
  }
  // 2. React player config
  const xg = getPlayerEl(video);
  const player = findPlayerInstance(xg);
  const cfgId = player?.config?.awemeInfo?.awemeId || player?.config?.awemeInfo?.aweme_id || player?.config?.vid;
  if (cfgId && /^\d{15,22}$/.test(String(cfgId))) return String(cfgId);
  // 3. URL modal_id or /video/<id>
  try {
    const u = new URL(location.href);
    const modalId = u.searchParams.get('modal_id');
    if (modalId && /^\d{15,22}$/.test(modalId)) return modalId;
    const pm = u.pathname.match(/\/video\/(\d{15,22})/);
    if (pm) return pm[1];
  } catch {}
  return lastFetchedItemId;
}
