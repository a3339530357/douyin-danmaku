<p align="center">
  <img src="./icon.png" alt="抖音弹幕 B 站化" width="96" height="96" />
</p>

# 抖音弹幕 B 站化 (Douyin Bilibili-Style Danmaku)

一个 Tampermonkey（油猴）用户脚本，用 **B 站同款 CSS `animation` + 时间轴定位引擎** 接管抖音网页版（`www.douyin.com`）弹幕渲染，同时 100% 保留抖音原版弹幕样式、表情、点赞数和滚动速度。

## 一键安装

前提：浏览器已安装 [Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/)。

👉 **[点此一键安装脚本](https://raw.githubusercontent.com/a3339530357/douyin-bili-danmaku/main/douyin-bili-danmaku.user.js)**

> 若你之前安装过轻量化版本 [douyin-instant-play-pause](https://github.com/a3339530357/douyin-instant-play-pause)，建议先关闭旧脚本，因为本脚本已内置相同的空格秒停秒播功能。

## 效果对比

| 体验项 | 抖音网页版原版 | 安装本脚本后 |
| --- | --- | --- |
| **按空格暂停 / 播放** | 等待 ~300 ms + 弹幕强制重排，总延迟 ~1 秒 | 仅切换 `animation-play-state: paused`，**零重排秒停秒播** |
| **快进 / 快退进度条** | 直接 `clear()` + `stop()` 清空屏幕，再从最右侧重新慢慢飘出 | 持久化缓存弹幕，按时间轴倒推算好半路坐标，**目标时刻弹幕直接就位在画面中间** |
| **暂停状态下拖进度条** | 画面一片空白 | 照样计算半路坐标并定格在画面中间 |
| **外观与速度** | 抖音原版样式 / 表情 / 点赞图标 / 速度 | **100% 复用抖音原版** `bulletCreateEl` 渲染与原生 `duration`/`playRate` 速度公式 |

## 实现原理

1. **双源持久缓存**：同时监听 `/aweme/v1/web/danmaku/get_v2/` 网络请求并同步 `player.danmaku.main.data` 内存数据，按视频 `item_id` 持久缓存，拖动进度条绝不清空。
2. **B 站同款时间轴渲染**：
   - 使用 CSS `@keyframes` 配合 `animation-play-state: paused` 实现零重排暂停/恢复；
   - 任意时间点 `T` 均回溯 `[T - duration, T]` 窗口，按已过时间直接计算弹幕当前 `--x`、剩余位移 `--tx` 和剩余时长 `--dur`；
   - 结合时间轴防重叠轨道分配与批量 `DocumentFragment` + 单次 `offsetWidth` 测量，避免布局抖动（Layout Thrashing）。
3. **原版视觉与配置同步**：直接复用抖音原生弹幕容器 CSS 变量（字号、描边、透明度）和 `bulletCreateEl` 钩子（保留表情与点赞图标），自动跟随抖音弹幕开关与速度/区域/字号设置，且兼容 `xgplayer` 的 `<video>` 复用机制与详情弹窗页。

## 已知说明

- 抖音后端按时间段（每 32 秒）分段下发弹幕。对于已播放过的区间或快退操作，弹幕可 **0 等待瞬间就位**；若大幅快进到尚未加载过的新时间段，需等待抖音原生分段接口返回（约 0.2~0.5 秒），数据到达后会立即渲染到对应半路位置，不再从最右侧重新爬出。
- 举报按钮暂未开放（已隐藏）；悬停单条暂停、点赞/取消点赞以及底部输入框发弹幕功能均可正常使用。

## 开发

源码在 `src/`，用 [esbuild](https://esbuild.github.io/) 合并成根目录的 `douyin-bili-danmaku.user.js`。**请只改 `src/`**，成品文件由打包生成，直接改会被覆盖。

```bash
npm install          # 首次使用，安装 esbuild
node build.mjs       # 合并生成 douyin-bili-danmaku.user.js
```

| 文件 | 作用 |
| --- | --- |
| `src/meta.txt` | 油猴信息头（版本号在这里改） |
| `src/main.js` | 总入口，按顺序启动各部分 |
| `src/quality.js` | 默认画质优先超清 4K |
| `src/style.js` | 注入样式、隐藏原生弹幕层 |
| `src/search-css.js` | 修复搜索页样式拖慢全站导致的掉帧 |
| `src/store.js` | 弹幕缓存池 |
| `src/network.js` | 拦截抖音弹幕接口 |
| `src/config.js` | 读取弹幕设置（速度、区域、字号、透明度） |
| `src/player.js` | 读取抖音播放器内核与原生弹幕引擎 |
| `src/engine.js` | 弹幕引擎：排轨道、防重叠、渲染、点赞 |
| `src/tracker.js` | 追踪当前正在看的视频 |
| `src/space.js` | 空格秒停秒播 |

## 更新日志

- **v0.5.9**：修复三个问题——自己发的弹幕在服务器返回正式弹幕后重复显示，且发送被拒时仍留在屏幕上；手动选择的画质刷新页面后被重置为 4K（现在同一标签页内会保留，新开标签页仍默认 4K）；取消弹幕点赞后赞数跳回旧值。
- **v0.5.8**：修复鼠标移到顶部搜索框后，下滑视频与开关评论区持续掉帧的问题——抖音此时会预加载搜索页样式表，其中的 `:has(> :nth-child(n))` 规则会让任意元素插入都触发整页样式重算；脚本在非搜索页摘掉这类规则，进入搜索页时自动放回。
- **v0.5.7**：修复搭配 Global Speed 等倍速插件在抖音新版 `.douyin-player` 上从 2 倍速切回 1 倍速后弹幕仍卡在 2 倍速的问题——不再依赖会被抖音倍速污染/卡死的原生 `forceDuration`，改为直接按抖音原版 1x 基准时长表（较慢 18s / 适中 14.4s / 较快 10.8s）结合服务端配置与面板档位精准驱动。
- **v0.5.6**：新增默认画质优先「超清 4K」（替代原生默认「智能」）——在 `document-start` 写入抖音原生 `sessionStorage.MANUAL_SWITCH` 的 4K 偏好并拦截页面挂载时的清空复位，兼容 `.xgplayer` 与新版 `.douyin-player`；非 4K 视频由原版自动降级播放最高可用档位且不覆盖全局 4K 偏好，后续刷到 4K 视频直接 4K 起播，不影响用户手动改画质。
- **v0.5.5**：弹幕保持 1x 恒定可读原速（不再随抖音倍速或 Global Speed 等倍速插件加速，切换倍速零闪屏），依赖 5 轨防重叠 + 高赞优先自然限流。
- **v0.5.4**：适配抖音新版 `.douyin-player`（Web Worker + `MediaStream` 软解播放器）——优先读取真实 `player.currentTime` / `player.playbackRate` / `player.paused` 并监听 `player` 事件，彻底消除 `MediaStream` 时钟漂移导致的每 32 秒空屏断层、弹幕成波爆发与倍速不同步问题。
- **v0.5.3**：修复精选/搜索/主页等弹窗流内下滑切换视频时新视频被误暂停的问题——`pauseOccludedBackgroundVideos` 改为仅暂停弹窗外部的底层后台视频，跳过同弹窗内的相邻滑块，并优先锁定 `[data-e2e="feed-active-video"]`。
- **v0.5.2**：修复 `/video/<id>` 独立视频详情页黑屏问题——不再篡改外层空包装 `<div>` 的 `position: relative`（避免内部 `position: absolute; height: 100%` 的 `.xgplayer` 高度塌陷为 0），改为自动选取已有定位上下文的容器挂载。
- **v0.5.1**：修复按暂停时弹幕轻微回弹（向后退一小截）的 Chrome GPU 合成线程时间差问题——暂停前捕获运行中动画 `startTime` 并在提交帧前对齐真实时钟，同时避免无实际尺寸变化的 `ResizeObserver` / `ratechange` 误触发重排。
- **v0.5.0**：精准静音抖音原生 `danmu.js` 的 250ms 轮询定时器与 DOM 渲染循环，隐藏层彻底归零（0 隐形节点、0 后台重排），同时完整保留原生 32 秒分段拉取、样式钩子与点赞通道。
- **v0.4.7 ~ v0.4.8**：新增 B 站小电视 × 抖音音符融合定制油猴图标（64×64 透明圆角 PNG 内联 Data URI，离线/手动粘贴也能秒显）。
- **v0.4.6**：满轨抢跑道始终按「自己发的 > 点赞数 > 抖音热度分 `score` > 时间」优先排位，同时保持每条弹幕真实时间戳零错位。
- **v0.4.5**：拆分为铺屏模式与正常右边缘滑入模式并记录已处理弹幕，消除快进/快退后偶发的画面中间弹幕闪现。
- **v0.4.4**：对齐抖音原版 `danmu.js` 防碰撞机制（批量同步在屏真实 DOM 位置、悬停冻结所在轨道、视频缓冲同步暂停）。
- **v0.4.3**：补全 `.basePlayerContainer > .danmu` 隐藏规则，修复推荐流原生弹幕漏出导致的双层重叠。
- **v0.4.1 ~ v0.4.2**：修复搜索页与搜索弹窗识别底层被遮挡视频的问题，兼容 `.douyin-player` 外壳并在进入弹窗时自动暂停底层后台视频。
- **v0.4.0**：同步原版弹幕点赞功能——鼠标悬停单条弹幕时零重排原地暂停并浮出原版半透明底与右侧点赞按钮（隐藏举报按钮），点击调用抖音原生点赞接口并持久化同步已赞状态与赞数。
- **v0.3.4**：严格遵循抖音原生 `show_digg` 字段决定是否展示点赞数，不再强制给所有低赞弹幕加点赞角标。
- **v0.3.3**：直接读取抖音原生 `area`、`channelHeight`、`channelCount` 与字号，精确匹配原版显示区域（如 1/4 屏 5 条轨道）。
- **v0.3.2**：修复暂停状态下快进/快退因抖音内部 `danmaku.stop()` 导致弹幕层被误隐藏的问题。
- **v0.3.1**：直接读取抖音原版 `duration` / `playRate`，使弹幕滚动速度与原版精确一致。
- **v0.3.0**：复用抖音原版 `bulletCreateEl` 与 `.danmu` CSS 变量，100% 还原原版字体、阴影、表情与点赞图标。
- **v0.2.0**：修复 `xgplayer` 开启 `reuse: true` 导致切页/弹窗后舞台容器丢失的问题，增加从 `player.danmaku.main.data` 同步数据的双保险。
- **v0.1.0**：初版发布，实现 B 站同款 CSS `animation` 时间轴弹幕引擎与空格秒停秒播。

## License

[MIT](./LICENSE)
