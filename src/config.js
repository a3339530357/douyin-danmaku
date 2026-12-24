// ==================== 读取抖音自带弹幕配置（透明度 / 字号 / 速度 / 区域 / 开关） ====================
// 抖音原版 1x 弹幕过屏基准时长常量表（单位：秒）：0=较慢(18.0s), 1=适中(14.4s), 2=较快(10.8s)
// 直接按原版常量表计算，彻底摆脱抖音原生 forceDuration 在倍速插件（如 Global Speed）切回 1x 时未复位造成的 2 倍速卡死问题
const NATIVE_1X_DURATION_MAP = { 0: 18, 1: 14.4, 2: 10.8 };

// 同步抖音服务端返回的弹幕速度档位（0=较慢 18s, 1=适中 14.4s, 2=较快 10.8s）
let syncedDanmakuSpeed = null;

export function handleDanmakuConfResponseText(text) {
  if (!text || text[0] !== '{') return;
  try {
    const json = JSON.parse(text);
    const conf = Array.isArray(json?.conf_list) ? json.conf_list[0] : null;
    const srvSpeed = Number(conf?.speed);
    if (srvSpeed >= 1 && srvSpeed <= 3) {
      syncedDanmakuSpeed = srvSpeed - 1;
    }
  } catch {}
}

export function installSpeedPanelListener() {
  // 实时感知用户在抖音弹幕设置面板内点击切换「较慢 / 适中 / 较快 / 恢复默认」
  // 注意字号行也存在「适中」，因此仅当同行/邻近容器包含「较慢」或「较快」时才把「适中」识别为速度档位
  const SPEED_LABEL_MAP = { 较慢: 0, 适中: 1, 较快: 2, 恢复默认: 1 };
  document.addEventListener(
    'click',
    (e) => {
      const target = e.target;
      if (!target || !target.closest) return;
      if (!target.closest('.xgplayer, .douyin-player, [class*="danmaku"], [class*="Danmaku"], .semi-portal')) return;
      const text = (target.textContent || '').trim();
      if (!Object.prototype.hasOwnProperty.call(SPEED_LABEL_MAP, text)) return;
      if (text === '适中') {
        const rowText = (target.parentElement?.parentElement?.textContent || target.parentElement?.textContent || '');
        if (!rowText.includes('较慢') && !rowText.includes('较快')) return;
      }
      syncedDanmakuSpeed = SPEED_LABEL_MAP[text];
    },
    true
  );
}

export function readDanmakuConfig() {
  let cfg = { opacity: 80, area: 3, fontSize: 1, speed: 1 };
  try {
    const liveRaw = localStorage.getItem('danmakuConfig');
    if (liveRaw) cfg = Object.assign(cfg, JSON.parse(liveRaw));
    const videoRaw = localStorage.getItem('player_danmaku');
    if (videoRaw) cfg = Object.assign(cfg, JSON.parse(videoRaw));
  } catch {}

  const opacity = Math.max(0.15, Math.min(1, Number(cfg.opacity ?? 80) / 100));
  // 抖音 danmakuConfig.area 实测枚举：0=全屏(1.0), 1=3/4屏(0.75), 2=半屏(0.5), 3=1/4屏(0.25)
  const areaMap = { 0: 1.0, 1: 0.75, 2: 0.5, 3: 0.25 };
  const areaRatio = areaMap[cfg.area] ?? 0.25;
  const fontMap = { 0: 20, 1: 25, 2: 30 };
  const fontSize = fontMap[cfg.fontSize] ?? 25;
  const speedIdx = syncedDanmakuSpeed !== null ? syncedDanmakuSpeed : Number(cfg.speed ?? 1);
  const baseDuration1x = NATIVE_1X_DURATION_MAP[speedIdx] ?? 14.4;

  return { opacity, areaRatio, fontSize, baseDuration1x };
}

export function readDanmakuCfgSnapshot() {
  try {
    return `${localStorage.getItem('player_danmaku') || ''}|${localStorage.getItem('danmakuConfig') || ''}`;
  } catch {
    return '';
  }
}
