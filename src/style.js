// ==================== 注入样式（B 站同款 CSS animation + 隐藏原弹幕层） ====================
function injectStyle() {
  if (document.getElementById('dy-bili-dm-style')) return;
  const style = document.createElement('style');
  style.id = 'dy-bili-dm-style';
  style.textContent = `
    /* 视觉隐藏抖音原生弹幕层，同时保留其 DOM 让抖音自带的分段拉取逻辑照常工作 */
    .xgplayer .danmu,
    .xgplayer ~ .danmu,
    .xgplayer xg-danmu,
    .douyin-player .danmu,
    .douyin-player ~ .danmu,
    .basePlayerContainer > .danmu,
    .slider-video > .danmu {
      visibility: hidden !important;
      opacity: 0 !important;
      pointer-events: none !important;
      contain: strict !important;
    }

    @keyframes dy-bili-roll {
      0% {
        transform: translate3d(0, 0, 0);
      }
      100% {
        transform: translate3d(var(--tx), 0, 0);
      }
    }

    .dy-bili-dm-stage {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 52px;
      overflow: hidden;
      pointer-events: none;
      user-select: none;
      contain: layout style paint;
      z-index: 5;
    }

    .dy-bili-dm-stage.is-hidden {
      display: none !important;
    }

    .dy-bili-dm-stage.is-paused .dy-bili-dm-item {
      animation-play-state: paused !important;
    }

    .dy-bili-dm-item {
      position: absolute;
      top: 0;
      left: var(--x, 100%);
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      pointer-events: auto;
      cursor: pointer;
      font-family: "PingFang SC", "PingFangSC-Regular", "Microsoft YaHei", sans-serif;
      font-weight: 400;
      color: #ffffff;
      text-shadow: var(--primary-text-shadow, 1px 0 1px #000000, 0 1px 1px #000000, 0 -1px 1px #000000, -1px 0 1px #000000);
      will-change: transform;
      animation: dy-bili-roll var(--dur, 8s) linear forwards;
    }

    /* 鼠标划到单条弹幕上：仅该条瞬间暂停（0重排）并浮出原版半透明底 */
    .dy-bili-dm-item:hover {
      animation-play-state: paused !important;
      z-index: 20;
    }

    .dy-bili-dm-item:hover [data-danmu-id] {
      background: var(--primary-hover-color, rgba(0, 0, 0, 0.7));
      border-radius: 999px;
    }

    /* 暂不开放举报按钮，仅保留原版最右侧点赞按钮 */
    .dy-bili-dm-stage .reportIcon {
      display: none !important;
    }

    .dy-bili-dm-fallback {
      display: inline-flex;
      align-items: center;
    }

    .dy-bili-dm-like {
      display: inline-flex;
      align-items: center;
      margin-left: 12px;
      gap: 2px;
      color: #ffffff;
      font-weight: 400;
    }

    .dy-bili-dm-like svg {
      width: 1em;
      height: 1em;
      flex-shrink: 0;
    }

    .dy-bili-dm-item.is-self {
      border: 1px solid rgba(255, 255, 255, 0.85);
      border-radius: 999px;
      padding: 1px 10px;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}

export function installStyle() {
  if (document.head) {
    injectStyle();
  } else {
    document.addEventListener('DOMContentLoaded', injectStyle, { once: true });
  }
}
