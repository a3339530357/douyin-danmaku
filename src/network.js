// ==================== 拦截抖音弹幕接口（XHR + fetch 兜底） ====================
import { handleDanmakuConfResponseText } from './config.js';
import { ingestDanmakuList, rejectLocalPost } from './store.js';

function extractItemIdFromUrl(url) {
  try {
    const u = new URL(url, location.origin);
    return u.searchParams.get('item_id') || u.searchParams.get('group_id') || null;
  } catch {
    return null;
  }
}

function handleDanmakuResponseText(url, text) {
  if (!text || text[0] !== '{') return;
  try {
    const json = JSON.parse(text);
    const list = json && (json.danmaku_list || json.data?.danmaku_list);
    if (!Array.isArray(list) || list.length === 0) return;
    const itemId = extractItemIdFromUrl(url) || (list[0] && (list[0].item_id || list[0].itemId));
    if (itemId) {
      ingestDanmakuList(itemId, list);
    }
  } catch {}
}

function isDanmakuGetUrl(url) {
  return typeof url === 'string' && /\/aweme\/v\d+\/web\/danmaku\/(get_v2|list)\b/.test(url);
}

function isDanmakuPostUrl(url) {
  return typeof url === 'string' && /\/aweme\/v\d+\/web\/danmaku\/(create|post|send)(_v\d+)?\b/.test(url);
}

function isDanmakuConfGetUrl(url) {
  return typeof url === 'string' && /\/aweme\/v\d+\/web\/danmaku\/conf\/get\b/.test(url);
}

function parsePostBody(body) {
  const params = new URLSearchParams(typeof body === 'string' || body instanceof URLSearchParams ? body : '');
  return { itemId: params.get('item_id'), text: params.get('text') };
}

// 抖音业务失败时 HTTP 仍是 200，必须看响应体里的 status_code
function isPostAccepted(xhr) {
  if (xhr.status !== 200) return false;
  try {
    const json = xhr.responseType === 'json' ? xhr.response : JSON.parse(xhr.responseText);
    return json.status_code === 0;
  } catch {
    return false;
  }
}

export function installNetworkHooks() {
  // 拦截 XMLHttpRequest（抖音 axios 走 XHR）
  const origXhrOpen = XMLHttpRequest.prototype.open;
  const origXhrSend = XMLHttpRequest.prototype.send;

  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    this.__dyDmUrl = typeof url === 'string' ? url : String(url || '');
    return origXhrOpen.call(this, method, url, ...rest);
  };

  XMLHttpRequest.prototype.send = function (body) {
    const url = this.__dyDmUrl;
    if (url && isDanmakuGetUrl(url)) {
      this.addEventListener('load', function () {
        if (this.status === 200 && typeof this.responseText === 'string') {
          handleDanmakuResponseText(url, this.responseText);
        }
      });
    } else if (url && isDanmakuConfGetUrl(url)) {
      this.addEventListener('load', function () {
        if (this.status === 200 && typeof this.responseText === 'string') {
          handleDanmakuConfResponseText(this.responseText);
        }
      });
    } else if (url && isDanmakuPostUrl(url)) {
      // 发送成功的弹幕由抖音自己插入播放器内存，再经 slurpFromPlayerDanmaku 同步，这里只处理被拒的情况
      this.addEventListener('loadend', function () {
        const { itemId, text } = parsePostBody(body);
        if (itemId && text && !isPostAccepted(this)) rejectLocalPost(itemId, text);
      });
    }
    return origXhrSend.call(this, body);
  };

  // 拦截 fetch（兜底）
  const origFetch = window.fetch;
  if (typeof origFetch === 'function') {
    window.fetch = function (input, init) {
      const url = typeof input === 'string' ? input : (input && input.url) || '';
      const promise = origFetch.apply(this, arguments);
      if (url && isDanmakuGetUrl(url)) {
        promise.then((res) => {
          if (res && res.ok) {
            res.clone().text().then((txt) => handleDanmakuResponseText(url, txt)).catch(() => {});
          }
        }).catch(() => {});
      } else if (url && isDanmakuConfGetUrl(url)) {
        promise.then((res) => {
          if (res && res.ok) {
            res.clone().text().then((txt) => handleDanmakuConfResponseText(txt)).catch(() => {});
          }
        }).catch(() => {});
      }
      return promise;
    };
  }
}
