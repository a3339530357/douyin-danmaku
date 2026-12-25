// ==================== 修复搜索页样式拖慢全站（鼠标移到搜索框后下滑/开关评论区掉帧） ====================
// 鼠标一移到顶部搜索框，抖音就会预加载 routes-Search-keyword-route-*.css，并一直留到刷新页面。
// 其中 .xxx:has(> :nth-child(n)) 这类规则会让任意元素的插入都触发整页样式重算（实测单次 0.3ms → 35ms+），
// 于是下滑、开关评论区、飘弹幕全部掉帧。这里在非搜索页摘掉这类规则，进入搜索页时按原位置放回。
const SEARCH_CSS_SELECTOR = 'link[rel="stylesheet"][href*="routes-Search-keyword-route"]';
const COSTLY_HAS_RE = /:has\(\s*>\s*:nth-child/;

// WeakMap<CSSStyleSheet, Array<{ index, cssText }>>，index 为规则在原样式表中的位置（升序）
const removedRules = new WeakMap();

function isSearchPage() {
  return /\/search(\/|$)/.test(location.pathname);
}

function removeCostlyRules(sheet) {
  if (removedRules.has(sheet)) return;
  const rules = sheet.cssRules;
  const removed = [];
  for (let i = 0; i < rules.length; i++) {
    if (COSTLY_HAS_RE.test(rules[i].selectorText || '')) {
      removed.push({ index: i, cssText: rules[i].cssText });
    }
  }
  // 从后往前删，避免前面的删除让后面的位置错位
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
    // 样式表未加载完时 sheet 为 null；跨域不可读时 cssRules 会抛错，跳过即可
    if (!link.sheet) continue;
    try {
      sync(link.sheet);
    } catch {}
  }
}

export function installSearchCssFix() {
  // 样式表加载完立即处理；轮询用于感知单页路由切换（进入/离开搜索页）
  document.addEventListener(
    'load',
    (e) => {
      if (e.target && e.target.tagName === 'LINK') syncSearchCss();
    },
    true
  );
  setInterval(syncSearchCss, 350);
}
