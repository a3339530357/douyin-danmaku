// ==UserScript==
// @name         抖音网页版增强（弹幕快进不清空 + 秒停秒播 + 默认 4K + 掉帧修复）
// @name:en      Douyin Web Enhancer
// @namespace    https://github.com/a3339530357/douyin-danmaku
// @version      0.6.0
// @description  优化抖音网页版弹幕与播放体验：快进/快退与暂停拖进度条时弹幕瞬间就位、暂停/播放零重排、空格秒停秒播、悬停单条暂停与点赞、沿用抖音原版弹幕样式/表情/点赞图标、默认画质优先超清 4K、修复碰到搜索框后持续掉帧
// @description:en Improve danmaku and playback on Douyin Web: instant mid-screen danmaku placement on seek, zero-reflow pause/play, instant Spacebar play/pause, native Douyin styling & like counts, Ultra HD 4K by default, and a fix for persistent frame drops after hovering the search box
// @author       BioBio
// @license      MIT
// @icon         data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAGlUlEQVR42uWb628UVRiH5y+A3ne7M3ttabcXWmDTUqCFYCmiLaSWYFGJEbnEtdKiRD+QqIiJ4YMLlEqLIIQESYzFxGCMIgajXaFaEISaGomJJIJ2JUixAgI7r+fMzszO7MzsXHaWlp1Jfh/b7vPMzJ7fe+AQLlc5EU8Z4XTKxd+EEnJS/jBKhKL8URSIpVQcMhaSLJHGgTONj0OSYnAUSlNYWBSLPTE+Pna7L4oSsdt8YZSQ3eZtQiGEsRXgeERRgw8i8BEUQOBMKFEmDXwsNi5eLiMoQSV4gQAJeAAlzIA/uPB8EHwYwQYUBEjg21GiGQSP4sGJorRLBMjAQwbCCyOQ4CYSH/tohsNzT0IAwxfkiwWELQDPxh3G8EIBQQvBAwLHCQoEPNBLnRF4nBFWAFNyrAbPpYlgG54V4VFcIYKtt1aExwkTbLe3IjwU5LkixCQdbO4HPE6UsDA85KMQEwnv3rIVfN8OQNGFs4bjPf4FUM93GoJnBUwMvPfIEZg2fg3q/r0O7965Bafu3YVBg8E/2zv4HVSUB3TBSwXcJ3jnmucY+MU3x+AKHQWzrvE//4KX5i/TDJ+f5xQIUIF3tT8N3r494NnRDVRjc0rvvAf9Hizgs7v/genXsVPQ463XBB8XoALv3vwq84Fxum6Pw647N6Gj/yPDX3ju7h7md90C2nwBt24DXbkClpPTVeFjAjQ89sVXLsnesZ9/vQTLV63X/W1Pta1Mu4BeX70qPC8gGTw1Yw5/52WvaBQ+Odive6lzb9+ZtlcAC3jPN18VPj8XCVD7wuME4Mc+2TU6NAytjz2la52fv/FliNy4YR78H1eBbulkBKyjZqrCywtI+LbXKgBfNHr8+vce1lVyKitrYGjP+wCDFwC+HzYW/LP7PwZ6wVoG/mhxoyb4vFwqQYDMUkfqEMBdl0+dg0WLW3U1vC53DQyULoGLZUuNxb8UzpQ+Am+66zTDiwUorPNGBDBPw9g4HOo5MCH1Vit8XECSkkNWGxPAXb8NnIbZcxZNSviYAJWGl6oAfN27+jfsfbtPE7zr9TfQfPCNtlngvDje48eADG7QDM8KSF5vyeq6lAVw18UTg+D3VirCe470pzwfcHNBedlMVfi8HIEApW5vpgB83b0cgdAznRJ46tn1ps4HeC54saElKXxeDhkTkGywMVsAd33Q+KRIgLu3z/z5AJWiXZ55ivCMALWpLl0C6NAhOFy8MC5gZ7f59ZitxW2OCll4GQHSoSadAvCH86GVAQtwtD6eNgG7vfNk4RMEyE91aRPQHKusflsxv9S5QttNfwXw39jnbZCFz40LUB5pHWYL+H0U6I5tzAc7UbJYss43dG2CUTPmA8FcsJasloVnBSSf5x1Vs80T0P8l0DWrmA/1FYKvtk+TLTl4a2uoz+B8IJkLHlKEjwlQ2cwwRUDkGtCbtjMfCGerp05Tw+t0BmCg5GGm52tLCx88F2x1z04Kn5vjkApInOdTFnD0a6DnrWbAT6JhZ5GjPO31VukLLxE+NztBgNxmhmEB1/8BenMPf9e3eefel26vB14kQGknx5CAz08CvXA9A36m9FFoJitl4Z2vbRH3/vPqifX9F0yB5wUk28ZyVNVqF3ATrbtb9vB3fQfanVWa6lLp/VzfL/PPSAmeEaBlD6/opx/VBZwYAnpJBwM+7G+GNqpKEZ5cvc6U3s/0/foWw/BxASp7eNSq1dA5PqYw60aBfusAf9d7fQ2q87ypvZ/p+3MNwedkFyIBGjcwC6fXwqc/nBX/8fA5oJdtZMB/QdtST1DVmjYzXGb2fq7vF1bohpcRoL6H1x18BejeD0Xr+v6iBUDavJp3chytK0wXsBtPfTrhc7JEArRvYDaSFfAOetT3IfCVsnddfakzrfcL+r5eeIGAifn3+Xrc+8dumNL316C+rxeeFTBx/zkBp7xsFur9h/T1fpm+bwReJGCit643OGfJ9P6WpDldgvq+q9YwfE6WPSZgMu/bp1Jy1OAZAexJC0vCo0QJ9piJFeEhO8seIdgzNlaExwkT7AEjK8JD9lR7iGBPV1kRHqeJO1I2YkH4keypNoITELQYPIotKBRAsEfLrAIfxvC8APZQYYA9UJTp8FGUAC8g4URle4bD47Rz8KwAyWnK9viTkHF3XgSfNUVeAPs6MEfLMumdDyTCZ00pUBIQO1PHHi0becCXuqAQXAivIICHF6YJHzDCZ2zwMRN80mIyDja42+N6ixseLjmJ4InwWMD/SOJM3im6eGsAAAAASUVORK5CYII=
// @homepageURL  https://github.com/a3339530357/douyin-danmaku
// @supportURL   https://github.com/a3339530357/douyin-danmaku/issues
// @downloadURL  https://raw.githubusercontent.com/a3339530357/douyin-danmaku/main/douyin-danmaku.user.js
// @updateURL    https://raw.githubusercontent.com/a3339530357/douyin-danmaku/main/douyin-danmaku.user.js
// @match        https://www.douyin.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

// 本文件由 build.mjs 自动生成。请修改 src/ 后运行 node build.mjs，不要直接改这里。
(() => {
  'use strict';
  // src/config.js
  var NATIVE_1X_DURATION_MAP = { 0: 18, 1: 14.4, 2: 10.8 };
  var syncedDanmakuSpeed = null;
  function handleDanmakuConfResponseText(text) {
    if (!text || text[0] !== "{") return;
    try {
      const json = JSON.parse(text);
      const conf = Array.isArray(json?.conf_list) ? json.conf_list[0] : null;
      const srvSpeed = Number(conf?.speed);
      if (srvSpeed >= 1 && srvSpeed <= 3) {
        syncedDanmakuSpeed = srvSpeed - 1;
      }
    } catch {
    }
  }
  function installSpeedPanelListener() {
    const SPEED_LABEL_MAP = { 较慢: 0, 适中: 1, 较快: 2, 恢复默认: 1 };
    document.addEventListener(
      "click",
      (e) => {
        const target = e.target;
        if (!target || !target.closest) return;
        if (!target.closest('.xgplayer, .douyin-player, [class*="danmaku"], [class*="Danmaku"], .semi-portal')) return;
        const text = (target.textContent || "").trim();
        if (!Object.prototype.hasOwnProperty.call(SPEED_LABEL_MAP, text)) return;
        if (text === "适中") {
          const rowText = target.parentElement?.parentElement?.textContent || target.parentElement?.textContent || "";
          if (!rowText.includes("较慢") && !rowText.includes("较快")) return;
        }
        syncedDanmakuSpeed = SPEED_LABEL_MAP[text];
      },
      true
    );
  }
  function readDanmakuConfig() {
    let cfg = { opacity: 80, area: 3, fontSize: 1, speed: 1 };
    try {
      const liveRaw = localStorage.getItem("danmakuConfig");
      if (liveRaw) cfg = Object.assign(cfg, JSON.parse(liveRaw));
      const videoRaw = localStorage.getItem("player_danmaku");
      if (videoRaw) cfg = Object.assign(cfg, JSON.parse(videoRaw));
    } catch {
    }
    const opacity = Math.max(0.15, Math.min(1, Number(cfg.opacity ?? 80) / 100));
    const areaMap = { 0: 1, 1: 0.75, 2: 0.5, 3: 0.25 };
    const areaRatio = areaMap[cfg.area] ?? 0.25;
    const fontMap = { 0: 20, 1: 25, 2: 30 };
    const fontSize = fontMap[cfg.fontSize] ?? 25;
    const speedIdx = syncedDanmakuSpeed !== null ? syncedDanmakuSpeed : Number(cfg.speed ?? 1);
    const baseDuration1x = NATIVE_1X_DURATION_MAP[speedIdx] ?? 14.4;
    return { opacity, areaRatio, fontSize, baseDuration1x };
  }
  function readDanmakuCfgSnapshot() {
    try {
      return `${localStorage.getItem("player_danmaku") || ""}|${localStorage.getItem("danmakuConfig") || ""}`;
    } catch {
      return "";
    }
  }

  // src/store.js
  var danmakuStore = /* @__PURE__ */ new Map();
  var MAX_CACHED_VIDEOS = 40;
  var lastFetchedItemId = null;
  var newDataListener = null;
  function setNewDataListener(listener) {
    newDataListener = listener;
  }
  var bulletRemovedListener = null;
  function setBulletRemovedListener(listener) {
    bulletRemovedListener = listener;
  }
  function getBucket(itemId) {
    if (!itemId) return null;
    const key = String(itemId);
    let bucket = danmakuStore.get(key);
    if (!bucket) {
      if (danmakuStore.size >= MAX_CACHED_VIDEOS) {
        const oldestKey = danmakuStore.keys().next().value;
        if (oldestKey) danmakuStore.delete(oldestKey);
      }
      bucket = { byId: /* @__PURE__ */ new Map(), list: [], dirty: false, aliases: /* @__PURE__ */ new Map(), rejected: /* @__PURE__ */ new Set(), rejectedTexts: [] };
      danmakuStore.set(key, bucket);
    }
    return bucket;
  }
  function findBullet(itemId, id) {
    const bucket = danmakuStore.get(String(itemId));
    if (!bucket) return null;
    const key = String(id);
    return bucket.byId.get(bucket.aliases.get(key) || key) || null;
  }
  function removeBullet(itemId, bucket, id) {
    if (!bucket.byId.delete(id)) return;
    bucket.dirty = true;
    if (bulletRemovedListener) bulletRemovedListener(String(itemId), id);
  }
  function rejectLocalPost(itemId, text) {
    const bucket = getBucket(itemId);
    if (!bucket) return;
    const target = Array.from(bucket.byId.values()).filter((b) => b.isLocalPost && !b.realId && b.text === text).pop();
    if (target) {
      bucket.rejected.add(target.id);
      removeBullet(itemId, bucket, target.id);
    } else {
      bucket.rejectedTexts.push(text);
    }
  }
  function settleLocalPost(itemId, bucket, raw, id) {
    const realId = raw.realId ? String(raw.realId) : "";
    if (realId) {
      bucket.rejected.delete(id);
      if (!bucket.aliases.has(realId)) {
        bucket.aliases.set(realId, id);
        removeBullet(itemId, bucket, realId);
      }
      const prev = bucket.byId.get(id);
      if (prev) prev.realId = realId;
      return true;
    }
    const textIdx = bucket.byId.has(id) ? -1 : bucket.rejectedTexts.indexOf(String(raw.text));
    if (textIdx !== -1) {
      bucket.rejectedTexts.splice(textIdx, 1);
      bucket.rejected.add(id);
    }
    return !bucket.rejected.has(id);
  }
  function ingestDanmakuList(itemId, rawList) {
    if (!itemId || !Array.isArray(rawList) || rawList.length === 0) return;
    const bucket = getBucket(itemId);
    let added = 0;
    for (const raw of rawList) {
      if (!raw || !raw.text) continue;
      const rawId = String(raw.danmaku_id || raw.danmakuId || `${raw.offset_time}_${raw.text}`);
      const id = bucket.aliases.get(rawId) || rawId;
      const offsetMs = Number(raw.offset_time ?? raw.offsetTime ?? 0);
      if (!Number.isFinite(offsetMs) || offsetMs < 0) continue;
      if (raw.isLocalPost && !settleLocalPost(itemId, bucket, raw, id)) continue;
      const diggCount = Number(raw.digg_count ?? raw.diggCount ?? 0) || 0;
      const score = Number(raw.score ?? 0) || 0;
      const showDigg = Boolean(raw.show_digg ?? raw.showDigg ?? false);
      const prev = bucket.byId.get(id);
      if (!prev) {
        bucket.byId.set(id, {
          id,
          text: String(raw.text),
          time: offsetMs / 1e3,
          offsetMs,
          userId: raw.user_id ?? raw.userId ?? "",
          diggCount,
          showDigg: Boolean(showDigg),
          isAnchor: Boolean(raw.isAnchor),
          isLike: Boolean(raw.isLike || raw.digg_type === 1 || raw.diggType === 1),
          score,
          isSelf: Boolean(raw.isLocalPost),
          isLocalPost: Boolean(raw.isLocalPost),
          realId: raw.realId ? String(raw.realId) : ""
        });
        added++;
      } else if (!prev.diggTouched && diggCount > prev.diggCount) {
        prev.diggCount = diggCount;
        prev.showDigg = Boolean(showDigg);
      }
    }
    if (added > 0) {
      bucket.dirty = true;
      lastFetchedItemId = String(itemId);
      if (newDataListener) newDataListener(String(itemId));
    }
  }
  function getSortedBullets(itemId) {
    const bucket = danmakuStore.get(String(itemId));
    if (!bucket) return [];
    if (bucket.dirty) {
      bucket.list = Array.from(bucket.byId.values()).sort((a, b) => a.time - b.time);
      bucket.dirty = false;
    }
    return bucket.list;
  }

  // src/player.js
  function getNativeDanmakuLayout(xgEl, stageH, cfg, fallbackFontSize) {
    const dm = findPlayerDanmaku(xgEl);
    const areaCfg = dm && dm.config && dm.config.area;
    const ch = dm && dm.main && dm.main.channel;
    const areaStart = Number.isFinite(areaCfg?.start) ? Math.max(0, Math.min(0.9, areaCfg.start)) : 0;
    const areaEnd = Number.isFinite(areaCfg?.end) ? Math.max(areaStart + 0.1, Math.min(1, areaCfg.end)) : cfg.areaRatio;
    const nativeFs = dm && parseFloat(dm.fontSizeItem || dm.fontSize);
    const fontSize = Number.isFinite(nativeFs) && nativeFs > 10 ? nativeFs : fallbackFontSize;
    const nativeChannelSize = Number(ch?.channelHeight || dm?.config?.channelSize);
    const laneHeight = Number.isFinite(nativeChannelSize) && nativeChannelSize >= 20 ? nativeChannelSize : Math.round(fontSize * 1.35);
    const topOffset = Math.round(stageH * areaStart) + 8;
    const usableH = Math.max(laneHeight, Math.floor(stageH * (areaEnd - areaStart)));
    const nativeCount = Number(ch?.channelCount);
    const maxLanes = Number.isFinite(nativeCount) && nativeCount >= 1 ? nativeCount : Math.max(1, Math.floor(usableH / laneHeight));
    return { fontSize, laneHeight, topOffset, maxLanes, areaStart, areaEnd };
  }
  function isDanmakuEnabled(xgEl, video) {
    if (xgEl) {
      const inputBox = xgEl.querySelector(".danmakuInputContainer");
      if (inputBox) {
        const cs = getComputedStyle(inputBox);
        if (cs.display === "none" || cs.visibility === "hidden") return false;
        return true;
      }
      const player = findPlayerInstance(xgEl);
      if (player && player.needStart) return true;
      const dm = player && (player.danmaku || player.danmu);
      if (dm && dm.main && dm.main._status === "closed" && !isMediaPaused(video, player)) {
        return false;
      }
    }
    return true;
  }
  function getMediaTime(video, player) {
    if (player && Number.isFinite(Number(player.currentTime))) {
      const pct = Number(player.currentTime);
      if (video && video.srcObject) return pct;
      if (pct > 0 || !video || !Number.isFinite(video.currentTime)) return pct;
    }
    return video && Number.isFinite(video.currentTime) ? video.currentTime : 0;
  }
  function getMediaPlaybackRate(video, player) {
    const pr = player ? Number(player.playbackRate) : NaN;
    const vr = video ? Number(video.playbackRate) : NaN;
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
  function isMediaPaused(video, player) {
    if (video && video.srcObject && player && typeof player.paused === "boolean") {
      return player.paused;
    }
    if (video && typeof video.paused === "boolean") return video.paused;
    return Boolean(player && player.paused);
  }
  function getPlayerEl(video) {
    return video && video.closest(".xgplayer, .douyin-player") || null;
  }
  function findMountParent(video, playerEl) {
    if (!video) return null;
    if (playerEl && playerEl.classList.contains("douyin-player")) {
      return playerEl;
    }
    if (playerEl && playerEl.parentElement) {
      const parent = playerEl.parentElement;
      if (getComputedStyle(parent).position !== "static" && parent.getBoundingClientRect().height >= 100) {
        return parent;
      }
    }
    if (playerEl && getComputedStyle(playerEl).position !== "static") {
      return playerEl;
    }
    let cur = playerEl && playerEl.parentElement || video.parentElement;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      if (getComputedStyle(cur).position !== "static" && cur.getBoundingClientRect().height >= 100) {
        return cur;
      }
      cur = cur.parentElement;
    }
    return playerEl || video.parentElement;
  }
  function findPlayerInstance(playerEl) {
    if (!playerEl) return null;
    const hosts = [playerEl, playerEl.parentElement].filter(Boolean);
    for (const host of hosts) {
      const fk = Object.keys(host).find((k) => k.startsWith("__reactFiber"));
      if (!fk) continue;
      let f = host[fk];
      for (let i = 0; f && i < 16; i++, f = f.return) {
        let st = f.memoizedState;
        for (let h = 0; st && h < 30; h++, st = st.next) {
          const val = st.memoizedState;
          const cand = val && typeof val === "object" && "current" in val ? val.current : val;
          if (cand && typeof cand === "object" && "plugins" in cand && "config" in cand) {
            return cand;
          }
        }
      }
    }
    return null;
  }
  function findPlayerDanmaku(xgEl) {
    const player = findPlayerInstance(xgEl);
    return player && (player.danmaku || player.danmu) || null;
  }
  function muteNativeDanmakuRenderer(playerEl) {
    const dm = findPlayerDanmaku(playerEl);
    const main = dm && dm.main;
    if (!main) return;
    if (!main.__dyDmMuted) {
      main.__dyDmMuted = true;
      try {
        if (typeof main._cancelTick === "function") main._cancelTick();
      } catch {
      }
      const noop = () => {
      };
      main._startTick = noop;
      main._startTickV0 = noop;
      main._startTickV1 = noop;
      main.readData = noop;
      main.readDataV1 = noop;
      main.dataHandle = noop;
    }
    if (Array.isArray(main.queue) && main.queue.length > 0) {
      const oldQueue = main.queue.slice();
      main.queue.length = 0;
      for (const b of oldQueue) {
        try {
          if (b && typeof b.remove === "function") b.remove(false);
          else if (b && b.el && b.el.parentNode) b.el.parentNode.removeChild(b.el);
        } catch {
        }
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
  function slurpFromPlayerDanmaku(xgEl, itemId) {
    if (!xgEl || !itemId) return;
    const dm = findPlayerDanmaku(xgEl);
    if (!dm || !dm.main) return;
    const selfPost = dm.selfPost || {};
    const rawItems = [];
    const collect = (d, id, start) => {
      if (!d || !d.text) return;
      const extra = d._ || {};
      const isLocalPost = Boolean(extra.isDanmuAuthor);
      rawItems.push({
        danmaku_id: id,
        item_id: itemId,
        user_id: d.user_id ?? "",
        text: d.text,
        offset_time: start ?? extra.offsetTime ?? 0,
        digg_count: extra.diggCount ?? d.diggCount ?? 0,
        show_digg: extra.showDigg ?? d.showDigg ?? false,
        isAnchor: Boolean(extra.isAnchor),
        isLike: Boolean(extra.isLike),
        score: d.score ?? 0,
        isLocalPost,
        realId: isLocalPost ? selfPost[id] : void 0
      });
    };
    if (Array.isArray(dm.main.data)) {
      for (const d of dm.main.data) if (d) collect(d, d.id, d.start);
    }
    if (Array.isArray(dm.main.queue)) {
      for (const b of dm.main.queue) if (b && b.options) collect(b.options, b.options.id || b.id, b.options.start ?? b.start);
    }
    if (rawItems.length > 0) {
      ingestDanmakuList(itemId, rawItems);
    }
  }
  function getAwemeIdForVideo(video) {
    if (!video) return null;
    let cur = video;
    for (let i = 0; cur && i < 12; i++, cur = cur.parentElement) {
      const cls = typeof cur.className === "string" ? cur.className : "";
      const m = cls.match(/\bvideo_(\d{15,22})\b/);
      if (m) return m[1];
    }
    const xg = getPlayerEl(video);
    const player = findPlayerInstance(xg);
    const cfgId = player?.config?.awemeInfo?.awemeId || player?.config?.awemeInfo?.aweme_id || player?.config?.vid;
    if (cfgId && /^\d{15,22}$/.test(String(cfgId))) return String(cfgId);
    try {
      const u = new URL(location.href);
      const modalId = u.searchParams.get("modal_id");
      if (modalId && /^\d{15,22}$/.test(modalId)) return modalId;
      const pm = u.pathname.match(/\/video\/(\d{15,22})/);
      if (pm) return pm[1];
    } catch {
    }
    return lastFetchedItemId;
  }

  // src/engine.js
  function formatDiggCount(n) {
    if (n >= 1e4) return `${(n / 1e4).toFixed(1).replace(/\.0$/, "")}万`;
    return String(n);
  }
  var DanmakuEngine = class {
    constructor() {
      this.video = null;
      this.xgEl = null;
      this.player = null;
      this.boundPlayer = null;
      this.stage = null;
      this.itemId = null;
      this.lanes = [];
      this.renderedEls = /* @__PURE__ */ new Map();
      this.handledIds = /* @__PURE__ */ new Set();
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
      if (p && h && typeof p.off === "function") {
        try {
          p.off("play", h.onPlay);
          p.off("playing", h.onPlay);
          p.off("pause", h.onPause);
          p.off("waiting", h.onPause);
          p.off("seeking", h.onSeek);
          p.off("seeked", h.onSeek);
          p.off("ratechange", h.onRateChange);
          p.off("changePlayRate", h.onRateChange);
          p.off("timeupdate", h.onTimeUpdate);
        } catch {
        }
      }
      this.boundPlayer = null;
    }
    bindPlayerEvents(player) {
      if (!player || player === this.boundPlayer || !this.boundHandlers) return;
      this.unbindPlayerEvents();
      if (typeof player.on !== "function") return;
      const h = this.boundHandlers;
      try {
        player.on("play", h.onPlay);
        player.on("playing", h.onPlay);
        player.on("pause", h.onPause);
        player.on("waiting", h.onPause);
        player.on("seeking", h.onSeek);
        player.on("seeked", h.onSeek);
        player.on("ratechange", h.onRateChange);
        player.on("changePlayRate", h.onRateChange);
        player.on("timeupdate", h.onTimeUpdate);
        this.boundPlayer = player;
      } catch {
      }
    }
    attach(video) {
      if (!video) return;
      const xgEl = getPlayerEl(video);
      const mountParent = findMountParent(video, xgEl);
      if (!mountParent) return;
      if (this.video === video && this.stage && document.contains(this.stage) && this.stage.parentElement === mountParent) {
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
      const stage = document.createElement("div");
      stage.className = "dy-dm-stage";
      if (this.isPaused()) stage.classList.add("is-paused");
      stage.addEventListener("click", (e) => this.handleStageClick(e));
      stage.addEventListener("dblclick", (e) => {
        if (e.target && e.target.closest && e.target.closest("[data-danmu-id]")) {
          e.stopPropagation();
        }
      });
      mountParent.appendChild(stage);
      this.stage = stage;
      const onPlay = () => {
        if (!this.stage) return;
        this.stage.classList.remove("is-paused");
        this.syncVisibility();
        this.startTick();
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
        if (this.stage && this.stage.children.length > 0 && Number.isFinite(this.lastRebuildTime) && Math.abs(ct - this.lastRebuildTime) < 0.08 && Date.now() - this.lastRebuildAt < 450) {
          this.stage.classList.toggle("is-paused", this.isPaused());
          return;
        }
        this.rebuildAt(ct);
      };
      this.lastPlaybackRate = this.getPlaybackRate();
      const onRateChange = () => {
        if (!this.video) return;
        const nextRate = this.getPlaybackRate();
        if (Math.abs(nextRate - this.lastPlaybackRate) < 1e-3) return;
        this.lastPlaybackRate = nextRate;
      };
      const onTimeUpdate = () => {
        if (!this.video || this.isPaused()) return;
        this.emitWindow(this.getCurrentTime());
      };
      this.boundHandlers = { onPlay, onPause, onSeek, onRateChange, onTimeUpdate };
      video.addEventListener("play", onPlay);
      video.addEventListener("playing", onPlay);
      video.addEventListener("pause", onPause);
      video.addEventListener("waiting", onPause);
      video.addEventListener("seeking", onSeek);
      video.addEventListener("seeked", onSeek);
      video.addEventListener("ratechange", onRateChange);
      video.addEventListener("timeupdate", onTimeUpdate);
      if (this.player) {
        this.bindPlayerEvents(this.player);
      }
      if (typeof ResizeObserver !== "undefined") {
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
        this.video.removeEventListener("play", h.onPlay);
        this.video.removeEventListener("playing", h.onPlay);
        this.video.removeEventListener("pause", h.onPause);
        this.video.removeEventListener("waiting", h.onPause);
        this.video.removeEventListener("seeking", h.onSeek);
        this.video.removeEventListener("seeked", h.onSeek);
        this.video.removeEventListener("ratechange", h.onRateChange);
        this.video.removeEventListener("timeupdate", h.onTimeUpdate);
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
        if (Math.abs(curRate - this.lastPlaybackRate) >= 1e-3) {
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
      if (this.stage.classList.contains("is-paused")) return;
      const running = [];
      if (typeof this.stage.getAnimations === "function") {
        const anims = this.stage.getAnimations({ subtree: true });
        for (const anim of anims) {
          if (anim.playState !== "running" || typeof anim.startTime !== "number") continue;
          const dur = anim.effect && typeof anim.effect.getComputedTiming === "function" ? Number(anim.effect.getComputedTiming().duration) : Infinity;
          running.push({
            anim,
            startTime: anim.startTime,
            rate: anim.playbackRate || 1,
            dur: Number.isFinite(dur) && dur > 1 ? dur : Infinity
          });
        }
      }
      this.stage.classList.add("is-paused");
      const syncToWallClock = () => {
        if (!this.stage || !this.stage.classList.contains("is-paused")) return;
        const now = performance.now();
        for (const entry of running) {
          const { anim, startTime, rate, dur } = entry;
          if (anim.playState !== "paused" || typeof anim.currentTime !== "number") continue;
          const realCT = (now - startTime) * rate;
          const advance = realCT - anim.currentTime;
          if (advance > 4 && advance < 350) {
            try {
              anim.currentTime = Math.min(dur - 1, realCT);
            } catch {
            }
          }
        }
      };
      syncToWallClock();
      requestAnimationFrame(syncToWallClock);
    }
    syncVisibility() {
      if (!this.stage) return;
      const enabled = isDanmakuEnabled(this.xgEl, this.video);
      this.stage.classList.toggle("is-hidden", !enabled);
      this.syncNativeStyle();
    }
    findNativeDanmuEl() {
      const baseContainer = this.xgEl && this.xgEl.closest(".basePlayerContainer, .slider-video") || this.stage && this.stage.closest && this.stage.closest(".basePlayerContainer, .slider-video");
      const roots = [this.stage && this.stage.parentElement, this.xgEl, baseContainer].filter(Boolean);
      let fallback = null;
      for (const root of roots) {
        const list = root.querySelectorAll(".danmu");
        for (const el of list) {
          if (!fallback) fallback = el;
          const styleAttr = el.getAttribute("style") || "";
          const reactPropsKey = Object.keys(el).find((k) => k.startsWith("__reactProps"));
          const hasOnClick = Boolean(
            reactPropsKey && el[reactPropsKey] && typeof el[reactPropsKey].onClick === "function"
          );
          if (hasOnClick || styleAttr.includes("--primary-")) {
            return el;
          }
        }
      }
      return fallback;
    }
    handleStageClick(e) {
      const target = e.target;
      if (!target || !target.closest) return;
      const bulletBox = target.closest("[data-danmu-id]");
      if (!bulletBox) return;
      e.stopPropagation();
      e.preventDefault();
      const hitLike = Boolean(target.closest(".likeIcon") || target.closest(".danMuText"));
      if (!hitLike) return;
      const danmuId = bulletBox.getAttribute("data-danmu-id");
      const prevIsLike = bulletBox.getAttribute("data-is-like") === "true";
      const nativeDm = this.findNativeDanmuEl();
      const reactPropsKey = nativeDm && Object.keys(nativeDm).find((k) => k.startsWith("__reactProps"));
      const nativeOnClick = reactPropsKey && nativeDm[reactPropsKey] && nativeDm[reactPropsKey].onClick;
      if (typeof nativeOnClick !== "function") return;
      try {
        nativeOnClick({ currentTarget: this.stage, target });
      } catch {
        return;
      }
      const nextIsLike = bulletBox.getAttribute("data-is-like") === "true";
      if (nextIsLike === prevIsLike) return;
      const nextDigg = Math.max(0, parseInt(bulletBox.getAttribute("data-digg-count") || "0", 10) || 0);
      const formatted = nextDigg > 0 ? formatDiggCount(nextDigg) : "";
      const likeCountSpan = bulletBox.querySelector(".likeIcon span");
      if (likeCountSpan) likeCountSpan.textContent = formatted || "点赞";
      const badgeCountSpan = bulletBox.querySelector(".p6MyT64a span");
      if (badgeCountSpan) badgeCountSpan.textContent = formatted;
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
      const styleAttr = nativeDm.getAttribute("style") || "";
      const varMatches = styleAttr.matchAll(/(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+)/g);
      for (const m of varMatches) {
        this.stage.style.setProperty(m[1], m[2].trim());
      }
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
      const dm = findPlayerDanmaku(this.xgEl);
      const hook = dm && dm.globalHooks && dm.globalHooks.bulletCreateEl;
      if (typeof hook === "function") {
        try {
          const res = hook({
            id: item.realId || item.id,
            danmakuId: item.realId || item.id,
            text: item.text,
            start: item.offsetMs ?? Math.round(item.time * 1e3),
            duration: Math.round(baseDur * 1e3),
            user_id: item.userId || "",
            score: item.score || 0,
            _: {
              offsetTime: item.offsetMs ?? Math.round(item.time * 1e3),
              diggCount: item.diggCount || 0,
              showDigg: Boolean(item.showDigg),
              isAnchor: Boolean(item.isAnchor),
              isLike: Boolean(item.isLike)
            }
          });
          const inner = res instanceof HTMLElement ? res : res && res.el;
          if (inner) {
            inner.style.fontSize = `${nativeFontSizePx}px`;
            inner.style.height = `${nativeFontSizePx}px`;
            inner.style.lineHeight = `${nativeFontSizePx}px`;
            inner.style.color = "#ffffff";
            return inner;
          }
        } catch {
        }
      }
      const wrap = document.createElement("div");
      wrap.className = "dy-dm-fallback";
      wrap.style.fontSize = `${nativeFontSizePx}px`;
      wrap.style.lineHeight = `${nativeFontSizePx}px`;
      const textSpan = document.createElement("span");
      textSpan.textContent = item.text;
      wrap.appendChild(textSpan);
      if (item.showDigg && item.diggCount > 0) {
        const likeSpan = document.createElement("span");
        likeSpan.className = "dy-dm-like";
        likeSpan.innerHTML = `<svg viewBox="0 0 24 24"><use href="#svg-high-digg-like"></use></svg><span>${formatDiggCount(item.diggCount)}</span>`;
        wrap.appendChild(likeSpan);
      }
      return wrap;
    }
    onNewData(itemId) {
      if (!this.video || !this.stage) return;
      if (!this.itemId) this.itemId = getAwemeIdForVideo(this.video);
      if (String(this.itemId) !== String(itemId)) return;
      const allowBackfill = this.isPaused() || this.stage.children.length === 0 && Date.now() - this.lastSeekAt < 1500;
      this.emitWindow(this.getCurrentTime(), { backfill: allowBackfill });
    }
    onBulletRemoved(itemId, id) {
      if (String(this.itemId) !== String(itemId)) return;
      const el = this.renderedEls.get(id);
      if (el) el.remove();
      this.renderedEls.delete(id);
    }
    clearStage() {
      if (this.stage) this.stage.textContent = "";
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
      this.stage.classList.toggle("is-paused", this.isPaused());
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
      const exLeft = Number.isFinite(existing.actualLeft) ? Math.max(mathExLeft, existing.actualLeft) : mathExLeft;
      const exRight = exLeft + existing.width;
      const cSpeed = (stageW + cand.width) / cand.totalDur;
      const cLeft = stageW - (nowWall - cand.startWall) * cSpeed;
      const cRight = cLeft + cand.width;
      if (exLeft < cRight + gap && cLeft < exRight + gap) {
        return true;
      }
      const front = exLeft <= cLeft ? { left: exLeft, right: exRight, speed: exSpeed } : { left: cLeft, right: cRight, speed: cSpeed };
      const back = exLeft <= cLeft ? { left: cLeft, right: cRight, speed: cSpeed } : { left: exLeft, right: exRight, speed: exSpeed };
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
      return -1;
    }
    emitWindow(ct, options = {}) {
      if (!this.stage || !this.video || !this.itemId) return;
      if (this.stage.classList.contains("is-hidden")) return;
      const backfill = Boolean(options && options.backfill);
      const pbr = this.getPlaybackRate();
      const forwardJumpThreshold = Math.max(3, 2 * pbr);
      if (!backfill && Number.isFinite(this.lastEmitTime) && (ct < this.lastEmitTime - 1 || ct > this.lastEmitTime + forwardJumpThreshold)) {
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
      const nativePrimaryFs = parseFloat(this.stage.style.getPropertyValue("--primary-font-size"));
      const fallbackFontSize = Number.isFinite(nativePrimaryFs) && nativePrimaryFs > 10 ? nativePrimaryFs : cfg.fontSize;
      const layout = getNativeDanmakuLayout(this.xgEl, stageH, cfg, fallbackFontSize);
      const activeFontSize = layout.fontSize;
      const baseDur = cfg.baseDuration1x;
      const laneHeight = layout.laneHeight;
      const topOffset = layout.topOffset;
      const maxLanes = layout.maxLanes;
      const nowWall = performance.now() / 1e3;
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
      for (const item of pending) {
        this.handledIds.add(item.id);
      }
      const batch = pending.slice().sort(
        (a, b) => Number(b.isSelf) - Number(a.isSelf) || b.diggCount - a.diggCount || b.score - a.score || a.time - b.time
      ).slice(0, 45);
      const frag = document.createDocumentFragment();
      const nodes = [];
      for (const item of batch) {
        const el = document.createElement("div");
        el.className = "dy-dm-item";
        el.style.fontSize = `${activeFontSize}px`;
        el.style.height = `${activeFontSize}px`;
        el.style.lineHeight = `${activeFontSize}px`;
        el.style.visibility = "hidden";
        el.style.animation = "none";
        const inner = this.buildBulletInner(item, baseDur, activeFontSize);
        if (item.isSelf && inner.classList.contains("dy-dm-fallback")) el.classList.add("is-self");
        el.appendChild(inner);
        frag.appendChild(el);
        nodes.push({ item, el });
      }
      this.stage.appendChild(frag);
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
            ex.isHovered = ex.el.matches(":hover");
          } else {
            ex.actualLeft = null;
            ex.actualRight = null;
            ex.isHovered = false;
          }
        }
      }
      for (const entry of nodes) {
        const { item, el, width } = entry;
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
        el.style.setProperty("--x", `${startX.toFixed(1)}px`);
        el.style.setProperty("--tx", `${(-remainDist).toFixed(1)}px`);
        el.style.setProperty("--dur", `${remainDur.toFixed(3)}s`);
        el.style.animation = "";
        el.style.visibility = "visible";
        this.renderedEls.set(item.id, el);
        el.addEventListener("animationend", () => {
          el.remove();
          this.renderedEls.delete(item.id);
        }, { once: true });
      }
    }
  };
  var engine = new DanmakuEngine();

  // src/network.js
  function extractItemIdFromUrl(url) {
    try {
      const u = new URL(url, location.origin);
      return u.searchParams.get("item_id") || u.searchParams.get("group_id") || null;
    } catch {
      return null;
    }
  }
  function handleDanmakuResponseText(url, text) {
    if (!text || text[0] !== "{") return;
    try {
      const json = JSON.parse(text);
      const list = json && (json.danmaku_list || json.data?.danmaku_list);
      if (!Array.isArray(list) || list.length === 0) return;
      const itemId = extractItemIdFromUrl(url) || list[0] && (list[0].item_id || list[0].itemId);
      if (itemId) {
        ingestDanmakuList(itemId, list);
      }
    } catch {
    }
  }
  function isDanmakuGetUrl(url) {
    return typeof url === "string" && /\/aweme\/v\d+\/web\/danmaku\/(get_v2|list)\b/.test(url);
  }
  function isDanmakuPostUrl(url) {
    return typeof url === "string" && /\/aweme\/v\d+\/web\/danmaku\/(create|post|send)(_v\d+)?\b/.test(url);
  }
  function isDanmakuConfGetUrl(url) {
    return typeof url === "string" && /\/aweme\/v\d+\/web\/danmaku\/conf\/get\b/.test(url);
  }
  function parsePostBody(body) {
    const params = new URLSearchParams(typeof body === "string" || body instanceof URLSearchParams ? body : "");
    return { itemId: params.get("item_id"), text: params.get("text") };
  }
  function isPostAccepted(xhr) {
    if (xhr.status !== 200) return false;
    try {
      const json = xhr.responseType === "json" ? xhr.response : JSON.parse(xhr.responseText);
      return json.status_code === 0;
    } catch {
      return false;
    }
  }
  function installNetworkHooks() {
    const origXhrOpen = XMLHttpRequest.prototype.open;
    const origXhrSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function(method, url, ...rest) {
      this.__dyDmUrl = typeof url === "string" ? url : String(url || "");
      return origXhrOpen.call(this, method, url, ...rest);
    };
    XMLHttpRequest.prototype.send = function(body) {
      const url = this.__dyDmUrl;
      if (url && isDanmakuGetUrl(url)) {
        this.addEventListener("load", function() {
          if (this.status === 200 && typeof this.responseText === "string") {
            handleDanmakuResponseText(url, this.responseText);
          }
        });
      } else if (url && isDanmakuConfGetUrl(url)) {
        this.addEventListener("load", function() {
          if (this.status === 200 && typeof this.responseText === "string") {
            handleDanmakuConfResponseText(this.responseText);
          }
        });
      } else if (url && isDanmakuPostUrl(url)) {
        this.addEventListener("loadend", function() {
          const { itemId, text } = parsePostBody(body);
          if (itemId && text && !isPostAccepted(this)) rejectLocalPost(itemId, text);
        });
      }
      return origXhrSend.call(this, body);
    };
    const origFetch = window.fetch;
    if (typeof origFetch === "function") {
      window.fetch = function(input, init) {
        const url = typeof input === "string" ? input : input && input.url || "";
        const promise = origFetch.apply(this, arguments);
        if (url && isDanmakuGetUrl(url)) {
          promise.then((res) => {
            if (res && res.ok) {
              res.clone().text().then((txt) => handleDanmakuResponseText(url, txt)).catch(() => {
              });
            }
          }).catch(() => {
          });
        } else if (url && isDanmakuConfGetUrl(url)) {
          promise.then((res) => {
            if (res && res.ok) {
              res.clone().text().then((txt) => handleDanmakuConfResponseText(txt)).catch(() => {
              });
            }
          }).catch(() => {
          });
        }
        return promise;
      };
    }
  }

  // src/quality.js
  var MANUAL_SWITCH_KEY = "MANUAL_SWITCH";
  var DEFAULT_4K_PREF = {
    done: 1,
    gearClarity: "20",
    gearName: "超清 4K",
    gearType: -2,
    qualityType: 1
  };
  function initDefault4KClarity() {
    try {
      const ss = window.sessionStorage;
      if (!ss) return;
      if (!Storage.prototype.__dyDmManualSwitchGuard) {
        Storage.prototype.__dyDmManualSwitchGuard = true;
        const origRemoveItem = Storage.prototype.removeItem;
        Storage.prototype.removeItem = function(key) {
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
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            existing = parsed;
          }
        }
      } catch {
      }
      if (existing.done && existing.gearClarity) return;
      ss.setItem(MANUAL_SWITCH_KEY, JSON.stringify(Object.assign(existing, DEFAULT_4K_PREF)));
    } catch {
    }
  }

  // src/search-css.js
  var SEARCH_CSS_SELECTOR = 'link[rel="stylesheet"][href*="routes-Search-keyword-route"]';
  var COSTLY_HAS_RE = /:has\(\s*>\s*:nth-child/;
  var removedRules = /* @__PURE__ */ new WeakMap();
  function isSearchPage() {
    return /\/search(\/|$)/.test(location.pathname);
  }
  function removeCostlyRules(sheet) {
    if (removedRules.has(sheet)) return;
    const rules = sheet.cssRules;
    const removed = [];
    for (let i = 0; i < rules.length; i++) {
      if (COSTLY_HAS_RE.test(rules[i].selectorText || "")) {
        removed.push({ index: i, cssText: rules[i].cssText });
      }
    }
    for (let i = removed.length - 1; i >= 0; i--) sheet.deleteRule(removed[i].index);
    removedRules.set(sheet, removed);
  }
  function restoreCostlyRules(sheet) {
    const removed = removedRules.get(sheet);
    if (!removed) return;
    for (const { index, cssText } of removed) sheet.insertRule(cssText, index);
    removedRules.delete(sheet);
  }
  function syncSearchCss() {
    const links = document.querySelectorAll(SEARCH_CSS_SELECTOR);
    if (!links.length) return;
    const sync = isSearchPage() ? restoreCostlyRules : removeCostlyRules;
    for (const link of links) {
      if (!link.sheet) continue;
      try {
        sync(link.sheet);
      } catch {
      }
    }
  }
  function installSearchCssFix() {
    document.addEventListener(
      "load",
      (e) => {
        if (e.target && e.target.tagName === "LINK") syncSearchCss();
      },
      true
    );
    setInterval(syncSearchCss, 350);
  }

  // src/tracker.js
  function isOpaqueColor(bg) {
    if (!bg || bg === "transparent" || bg === "rgba(0, 0, 0, 0)") return false;
    const m = bg.match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(?:\s*,\s*([\d.]+))?\s*\)/);
    if (!m) return false;
    const alpha = m[1] === void 0 ? 1 : parseFloat(m[1]);
    return alpha >= 0.3;
  }
  function getVideoVisibleBox(v) {
    const playerBox = v.closest(".xgplayer, .douyin-player, .basePlayerContainer") || v.parentElement || v;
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
    const cardRoot = v.closest("#sliderVideo, .sliderVideo, .playerContainer, .basePlayerContainer, .xgplayer, .douyin-player") || playerBox;
    for (let i = 0; i < hitIdx; i++) {
      const el = stack[i];
      if (cardRoot.contains(el) || el.contains(cardRoot)) continue;
      if (el.tagName === "VIDEO" || el.matches && el.matches(
        '.xgplayer, .douyin-player, .basePlayerContainer, .modal-video-container, [data-e2e*="modal"], #slidelist'
      ) || isOpaqueColor(getComputedStyle(el).backgroundColor)) {
        return true;
      }
    }
    return false;
  }
  function getActiveVideo() {
    const videos = Array.from(document.querySelectorAll("video"));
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
  function pauseOccludedBackgroundVideos(activeVideo) {
    if (!activeVideo) return;
    const activeModal = activeVideo.closest('.modal-video-container, [data-e2e="modal-video-container"]');
    if (!activeModal) return;
    const videos = document.querySelectorAll("video");
    for (const other of videos) {
      if (other === activeVideo || other.paused) continue;
      if (activeModal.contains(other)) continue;
      const box = getVideoVisibleBox(other);
      if (!box) continue;
      if (isVideoOccluded(other, box.playerBox, box.rect)) {
        try {
          other.pause();
        } catch {
        }
      }
    }
  }
  var lastDanmakuCfgRaw = readDanmakuCfgSnapshot();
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
  function startTracking() {
    setInterval(syncActiveVideo, 350);
  }

  // src/space.js
  function isTypingTarget(target) {
    if (!target || target.nodeType !== 1) return false;
    const tag = target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    if (target.isContentEditable) return true;
    if (target.closest && target.closest('[contenteditable="true"], [role="textbox"]')) return true;
    return false;
  }
  function installSpaceHotkey() {
    if (!window.__DY_SPACE_FAST_INSTALLED__) {
      window.__DY_SPACE_FAST_INSTALLED__ = true;
      let handledSpaceDown = false;
      window.addEventListener(
        "keydown",
        (e) => {
          if (e.code !== "Space" && e.key !== " ") return;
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
            if (player && typeof player.play === "function") {
              Promise.resolve(player.play()).catch(() => {
              });
            } else {
              v.play().catch(() => {
              });
            }
          } else {
            if (engine.video === v) engine.pauseStage();
            if (player && typeof player.pause === "function") {
              player.pause();
            } else {
              v.pause();
            }
          }
        },
        true
      );
      window.addEventListener(
        "keyup",
        (e) => {
          if (!handledSpaceDown) return;
          if (e.code !== "Space" && e.key !== " ") return;
          handledSpaceDown = false;
          e.preventDefault();
          e.stopImmediatePropagation();
        },
        true
      );
    }
  }

  // src/style.js
  function injectStyle() {
    if (document.getElementById("dy-dm-style")) return;
    const style = document.createElement("style");
    style.id = "dy-dm-style";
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

    @keyframes dy-dm-roll {
      0% {
        transform: translate3d(0, 0, 0);
      }
      100% {
        transform: translate3d(var(--tx), 0, 0);
      }
    }

    .dy-dm-stage {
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

    .dy-dm-stage.is-hidden {
      display: none !important;
    }

    .dy-dm-stage.is-paused .dy-dm-item {
      animation-play-state: paused !important;
    }

    .dy-dm-item {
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
      animation: dy-dm-roll var(--dur, 8s) linear forwards;
    }

    /* 鼠标划到单条弹幕上：仅该条瞬间暂停（0重排）并浮出原版半透明底 */
    .dy-dm-item:hover {
      animation-play-state: paused !important;
      z-index: 20;
    }

    .dy-dm-item:hover [data-danmu-id] {
      background: var(--primary-hover-color, rgba(0, 0, 0, 0.7));
      border-radius: 999px;
    }

    /* 暂不开放举报按钮，仅保留原版最右侧点赞按钮 */
    .dy-dm-stage .reportIcon {
      display: none !important;
    }

    .dy-dm-fallback {
      display: inline-flex;
      align-items: center;
    }

    .dy-dm-like {
      display: inline-flex;
      align-items: center;
      margin-left: 12px;
      gap: 2px;
      color: #ffffff;
      font-weight: 400;
    }

    .dy-dm-like svg {
      width: 1em;
      height: 1em;
      flex-shrink: 0;
    }

    .dy-dm-item.is-self {
      border: 1px solid rgba(255, 255, 255, 0.85);
      border-radius: 999px;
      padding: 1px 10px;
    }
  `;
    (document.head || document.documentElement).appendChild(style);
  }
  function installStyle() {
    if (document.head) {
      injectStyle();
    } else {
      document.addEventListener("DOMContentLoaded", injectStyle, { once: true });
    }
  }

  // src/main.js
  initDefault4KClarity();
  installStyle();
  installSearchCssFix();
  setNewDataListener((itemId) => engine.onNewData(itemId));
  setBulletRemovedListener((itemId, id) => engine.onBulletRemoved(itemId, id));
  installNetworkHooks();
  installSpeedPanelListener();
  window.__DY_DM__ = { engine, store: danmakuStore };
  startTracking();
  installSpaceHotkey();
})();
