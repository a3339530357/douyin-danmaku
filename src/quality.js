// ==================== 默认画质优先「超清 4K」（替代原生「智能」） ====================
// 抖音网页版（旧版 .xgplayer 与新版 .douyin-player）统一通过 sessionStorage.MANUAL_SWITCH 读取画质偏好，
// 且根节点挂载时会在 useEffect 中调用 sessionStorage.removeItem('MANUAL_SWITCH') 将默认画质清空回「智能」。
// 在 document-start 预设超清 4K 偏好并拦截抖音对该键的 removeItem 清空动作：
// - 当前视频提供 4K 时直接起播超清 4K，无黑屏/无二次切流；
// - 当前视频无 4K 时，抖音原生 BitrateSelector 与清晰度插件会自动降级为该视频可用的最高画质，且不覆盖全局 4K 偏好，后续刷到 4K 视频直接以 4K 起播；
// - 用户手动切换任意画质（含手动切回「智能」）走的是 setItem，会写入 done:1 与 gearClarity；
//   刷新页面时识别到该标记就原样保留，只有从未选过（如新开标签页）才写入默认 4K。
const MANUAL_SWITCH_KEY = 'MANUAL_SWITCH';
const DEFAULT_4K_PREF = {
  done: 1,
  gearClarity: '20',
  gearName: '超清 4K',
  gearType: -2,
  qualityType: 1,
};

export function initDefault4KClarity() {
  try {
    const ss = window.sessionStorage;
    if (!ss) return;

    if (!Storage.prototype.__dyBiliManualSwitchGuard) {
      Storage.prototype.__dyBiliManualSwitchGuard = true;
      const origRemoveItem = Storage.prototype.removeItem;
      Storage.prototype.removeItem = function (key) {
        if (key === MANUAL_SWITCH_KEY && this === ss) {
          return;
        }
        return origRemoveItem.apply(this, arguments);
      };
    }

    let existing = {};
    try {
      const raw = ss.getItem(MANUAL_SWITCH_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          existing = parsed;
        }
      }
    } catch {}

    // 抖音自身也会单独写入 clarityReal 等字段，不能仅凭该键存在就当作用户选过
    if (existing.done && existing.gearClarity) return;
    ss.setItem(MANUAL_SWITCH_KEY, JSON.stringify(Object.assign(existing, DEFAULT_4K_PREF)));
  } catch {}
}
