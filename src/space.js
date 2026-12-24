import { engine } from './engine.js';
import { findPlayerInstance, getPlayerEl, isMediaPaused } from './player.js';
import { getActiveVideo, pauseOccludedBackgroundVideos } from './tracker.js';

// ==================== 内置空格秒停秒播（若已装旧脚本则不重复绑定） ====================
function isTypingTarget(target) {
  if (!target || target.nodeType !== 1) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  if (target.closest && target.closest('[contenteditable="true"], [role="textbox"]')) return true;
  return false;
}

export function installSpaceHotkey() {
  if (!window.__DY_SPACE_FAST_INSTALLED__) {
    window.__DY_SPACE_FAST_INSTALLED__ = true;
    let handledSpaceDown = false;

    window.addEventListener(
      'keydown',
      (e) => {
        if (e.code !== 'Space' && e.key !== ' ') return;
        if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || e.isComposing) return;
        if (isTypingTarget(e.target) || isTypingTarget(document.activeElement)) return;

        const v = getActiveVideo();
        if (!v) return;

        e.preventDefault();
        e.stopImmediatePropagation();

        if (e.repeat) return;
        handledSpaceDown = true;
        pauseOccludedBackgroundVideos(v);

        const player = v.srcObject ? findPlayerInstance(getPlayerEl(v)) : null;
        if (isMediaPaused(v, player)) {
          if (player && typeof player.play === 'function') {
            Promise.resolve(player.play()).catch(() => {});
          } else {
            v.play().catch(() => {});
          }
        } else {
          // 抢在抖音自身 pause 回调阻塞主线程前立刻定格弹幕舞台
          if (engine.video === v) engine.pauseStage();
          if (player && typeof player.pause === 'function') {
            player.pause();
          } else {
            v.pause();
          }
        }
      },
      true
    );

    window.addEventListener(
      'keyup',
      (e) => {
        if (!handledSpaceDown) return;
        if (e.code !== 'Space' && e.key !== ' ') return;
        handledSpaceDown = false;
        e.preventDefault();
        e.stopImmediatePropagation();
      },
      true
    );
  }
}
