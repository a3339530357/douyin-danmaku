// ==================== 弹幕缓存池（按 itemId 持久化，拖进度条不清空） ====================
// Map<itemId, Bucket>，Bucket 字段：
// - byId / list / dirty：弹幕表、按时间排序后的列表、列表是否需要重排
// - aliases：Map<正式 id, 临时 id>。自己发弹幕时抖音先插入临时弹幕（postCommentN），发送成功后才有正式 id
// - rejected：发送被拒的临时 id；rejectedTexts：已知被拒、但临时弹幕尚未同步进来的文本
export const danmakuStore = new Map();
const MAX_CACHED_VIDEOS = 40;
export let lastFetchedItemId = null;

// 有新弹幕入池时通知引擎（由 main.js 登记，避免缓存池与引擎互相 import）
let newDataListener = null;

export function setNewDataListener(listener) {
  newDataListener = listener;
}

// 弹幕被移除（自己发的被拒）时通知引擎撤下屏幕上的那条
let bulletRemovedListener = null;

export function setBulletRemovedListener(listener) {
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
    bucket = { byId: new Map(), list: [], dirty: false, aliases: new Map(), rejected: new Set(), rejectedTexts: [] };
    danmakuStore.set(key, bucket);
  }
  return bucket;
}

// 按 id 查缓存弹幕，临时 id 与正式 id 均可
export function findBullet(itemId, id) {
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

// 自己发的弹幕被服务端拒绝：撤下对应的临时弹幕
export function rejectLocalPost(itemId, text) {
  const bucket = getBucket(itemId);
  if (!bucket) return;
  const target = Array.from(bucket.byId.values())
    .filter((b) => b.isLocalPost && !b.realId && b.text === text)
    .pop();
  if (target) {
    bucket.rejected.add(target.id);
    removeBullet(itemId, bucket, target.id);
  } else {
    bucket.rejectedTexts.push(text);
  }
}

// 处理自己刚发的临时弹幕，返回 false 表示已被拒、不应入池
function settleLocalPost(itemId, bucket, raw, id) {
  const realId = raw.realId ? String(raw.realId) : '';
  if (realId) {
    bucket.rejected.delete(id);
    if (!bucket.aliases.has(realId)) {
      bucket.aliases.set(realId, id);
      // 正式弹幕可能已先从接口到达，合并为一条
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

export function ingestDanmakuList(itemId, rawList) {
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
        time: offsetMs / 1000,
        offsetMs,
        userId: raw.user_id ?? raw.userId ?? '',
        diggCount,
        showDigg: Boolean(showDigg),
        isAnchor: Boolean(raw.isAnchor),
        isLike: Boolean(raw.isLike || raw.digg_type === 1 || raw.diggType === 1),
        score,
        isSelf: Boolean(raw.isLocalPost),
        isLocalPost: Boolean(raw.isLocalPost),
        realId: raw.realId ? String(raw.realId) : '',
      });
      added++;
    } else if (!prev.diggTouched && diggCount > prev.diggCount) {
      // 用户亲手点过赞/取消赞的以本地为准：抖音不会更新内存里的旧赞数，再同步会把数字改回去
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
