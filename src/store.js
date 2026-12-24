// ==================== 弹幕缓存池（按 itemId 持久化，拖进度条不清空） ====================
// Map<itemId, { byId: Map<string, BulletData>, list: BulletData[], dirty: boolean }>
export const danmakuStore = new Map();
const MAX_CACHED_VIDEOS = 40;
export let lastFetchedItemId = null;

// 有新弹幕入池时通知引擎（由 main.js 登记，避免缓存池与引擎互相 import）
let newDataListener = null;

export function setNewDataListener(listener) {
  newDataListener = listener;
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
    bucket = { byId: new Map(), list: [], dirty: false };
    danmakuStore.set(key, bucket);
  }
  return bucket;
}

export function ingestDanmakuList(itemId, rawList) {
  if (!itemId || !Array.isArray(rawList) || rawList.length === 0) return;
  const bucket = getBucket(itemId);
  let added = 0;

  for (const raw of rawList) {
    if (!raw || !raw.text) continue;
    const id = String(raw.danmaku_id || raw.danmakuId || `${raw.offset_time}_${raw.text}`);
    const offsetMs = Number(raw.offset_time ?? raw.offsetTime ?? 0);
    if (!Number.isFinite(offsetMs) || offsetMs < 0) continue;

    const diggCount = Number(raw.digg_count ?? raw.diggCount ?? 0) || 0;
    const score = Number(raw.score ?? 0) || 0;
    const showDigg = Boolean(raw.show_digg ?? raw.showDigg ?? false);

    const prev = bucket.byId.get(id);
    if (!prev) {
      bucket.byId.set(id, {
        id,
        text: String(raw.text),
        time: offsetMs / 1000,
        offsetMs,
        userId: raw.user_id ?? raw.userId ?? '',
        diggCount,
        showDigg: Boolean(showDigg),
        isAnchor: Boolean(raw.isAnchor),
        isLike: Boolean(raw.isLike || raw.digg_type === 1 || raw.diggType === 1),
        score,
        isSelf: Boolean(raw._isSelf),
      });
      added++;
    } else if (diggCount > prev.diggCount) {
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

export function getSortedBullets(itemId) {
  const bucket = danmakuStore.get(String(itemId));
  if (!bucket) return [];
  if (bucket.dirty) {
    bucket.list = Array.from(bucket.byId.values()).sort((a, b) => a.time - b.time);
    bucket.dirty = false;
  }
  return bucket.list;
}
