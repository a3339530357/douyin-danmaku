import { readDanmakuCfgSnapshot } from './config.js';
import { engine } from './engine.js';

// ==================== 自动追踪当前可见视频（兼容刷推荐流 / 搜索页 / 弹窗详情页） ====================
function isOpaqueColor(bg) {
  if (!bg || bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)') return false;
  const m = bg.match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(?:\s*,\s*([\d.]+))?\s*\)/);
  if (!m) return false;
  const alpha = m[1] === undefined ? 1 : parseFloat(m[1]);
  return alpha >= 0.3;
}

function getVideoVisibleBox(v) {
  // 优先测量播放器容器（而非 <video> 本身），防止搜索页卡片 video 被 CSS transform 放大超出 overflow:hidden 产生虚高面积
  const playerBox = v.closest('.xgplayer, .douyin-player, .basePlayerContainer') || v.parentElement || v;
  const vr = v.getBoundingClientRect();
  if (vr.width < 100 || vr.height < 100) return null;
  const pr = playerBox.getBoundingClientRect();
  const rect = pr.width >= 100 && pr.height >= 100 ? pr : vr;
  return { playerBox, rect };
}

function isVideoOccluded(v, playerBox, rect) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const x1 = Math.max(rect.left, 0);
  const x2 = Math.min(rect.right, vw);
  const y1 = Math.max(rect.top, 0);
  const y2 = Math.min(rect.bottom, vh);
  if (x2 <= x1 || y2 <= y1) return true;

  const cx = Math.min(Math.max(Math.round((x1 + x2) / 2), 0), vw - 1);
  const cy = Math.min(Math.max(Math.round((y1 + y2) / 2), 0), vh - 1);
  const stack = document.elementsFromPoint(cx, cy);
  const hitIdx = stack.findIndex((el) => el === v || el === playerBox);
  if (hitIdx === -1) return true;

  // 同一视频卡片/播放器自身内部的控制栏、播放图标、标题层不算遮挡
  const cardRoot =
    v.closest('#sliderVideo, .sliderVideo, .playerContainer, .basePlayerContainer, .xgplayer, .douyin-player') ||
    playerBox;

  for (let i = 0; i < hitIdx; i++) {
    const el = stack[i];
    if (cardRoot.contains(el) || el.contains(cardRoot)) continue;
    // 被另一条视频、其它播放器、全屏弹窗容器或不透明遮罩层盖住 → 判定为被遮挡的后台视频
    if (
      el.tagName === 'VIDEO' ||
      (el.matches &&
        el.matches(
          '.xgplayer, .douyin-player, .basePlayerContainer, .modal-video-container, [data-e2e*="modal"], #slidelist'
        )) ||
      isOpaqueColor(getComputedStyle(el).backgroundColor)
    ) {
      return true;
    }
  }
  return false;
}

export function getActiveVideo() {
  const videos = Array.from(document.querySelectorAll('video'));
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let best = null;
  let bestScore = -1;

  for (const v of videos) {
    if (v.readyState === 0 && !v.currentSrc && !v.src) continue;
    const box = getVideoVisibleBox(v);
    if (!box) continue;
    const { playerBox, rect } = box;

    const xOverlap = Math.max(0, Math.min(rect.right, vw) - Math.max(rect.left, 0));
    const yOverlap = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0));
    const area = xOverlap * yOverlap;
    if (area <= 0) continue;

    if (isVideoOccluded(v, playerBox, rect)) continue;

    const inModal = Boolean(v.closest('.modal-video-container, [data-e2e="modal-video-container"]'));
    const isFeedActive = Boolean(v.closest('[data-e2e="feed-active-video"]'));
    const score = (inModal ? 1e9 : 0) + (isFeedActive ? 1e8 : 0) + area + (v.paused ? 0 : 1);
    if (score >= bestScore) {
      bestScore = score;
      best = v;
    }
  }
  return best;
}

export function pauseOccludedBackgroundVideos(activeVideo) {
  if (!activeVideo) return;
  const activeModal = activeVideo.closest('.modal-video-container, [data-e2e="modal-video-container"]');
  if (!activeModal) return;

  const videos = document.querySelectorAll('video');
  for (const other of videos) {
    if (other === activeVideo || other.paused) continue;
    // 仅暂停弹窗外部（如底层搜索列表/精选瀑布流）被盖住的后台视频；
    // 绝不暂停同一个弹窗滑动列表内的上/下一个视频，避免下滑切视频过渡期误杀新视频！
    if (activeModal.contains(other)) continue;
    const box = getVideoVisibleBox(other);
    if (!box) continue;
    if (isVideoOccluded(other, box.playerBox, box.rect)) {
      try {
        other.pause();
      } catch {}
    }
  }
}

let lastDanmakuCfgRaw = readDanmakuCfgSnapshot();

function syncActiveVideo() {
  const v = getActiveVideo();
  if (v) {
    pauseOccludedBackgroundVideos(v);
    engine.attach(v);
    const curRaw = readDanmakuCfgSnapshot();
    if (curRaw !== lastDanmakuCfgRaw) {
      lastDanmakuCfgRaw = curRaw;
      engine.rebuildAt(engine.getCurrentTime());
    }
  } else if (engine.video && !document.contains(engine.video)) {
    engine.detach();
  }
}

export function startTracking() {
  // 轻量轮询同步当前播放视频 & 实时感知弹幕开关/设置变化
  setInterval(syncActiveVideo, 350);
}
