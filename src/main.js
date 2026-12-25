// 总入口：按顺序启动各部分。整个脚本在 document-start 运行，画质预设和网络拦截必须抢在抖音代码之前。
import { installSpeedPanelListener } from './config.js';
import { engine } from './engine.js';
import { installNetworkHooks } from './network.js';
import { initDefault4KClarity } from './quality.js';
import { installSearchCssFix } from './search-css.js';
import { installSpaceHotkey } from './space.js';
import { danmakuStore, setBulletRemovedListener, setNewDataListener } from './store.js';
import { installStyle } from './style.js';
import { startTracking } from './tracker.js';

initDefault4KClarity();
installStyle();
installSearchCssFix();
setNewDataListener((itemId) => engine.onNewData(itemId));
setBulletRemovedListener((itemId, id) => engine.onBulletRemoved(itemId, id));
installNetworkHooks();
installSpeedPanelListener();
window.__DY_BILI_DM__ = { engine, store: danmakuStore };
startTracking();
installSpaceHotkey();
