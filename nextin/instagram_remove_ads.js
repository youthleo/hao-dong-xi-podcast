// Instagram 时间流赞助帖过滤（实验版 v2，2026-12-02）
// v1 的 bug：只看了 obj.items，但 Instagram feed/timeline 返回的是 feed_items，
// 每条是 { media_or_ad: {...} }，所以 v1 一条广告都没拦住。
// v2：主查 feed_items，兼顾 items / ranked_items；广告标记任一命中即删。
// 解析失败时原样返回，不破坏时间流。
const url = $request.url;
let body = $response.body;
try {
  const obj = JSON.parse(body);
  if (obj && Array.isArray(obj.feed_items)) {
    obj.feed_items = obj.feed_items.filter(function (item) { return !isAd(item); });
  }
  if (obj && Array.isArray(obj.items)) {
    obj.items = obj.items.filter(function (item) { return !isAd(item); });
  }
  if (obj && Array.isArray(obj.ranked_items)) {
    obj.ranked_items = obj.ranked_items.filter(function (item) { return !isAd(item); });
  }
  body = JSON.stringify(obj);
} catch (e) {}
$done({ body });

function isAd(item) {
  if (!item || typeof item !== 'object') return false;
  const m = item.media_or_ad || item;
  const inj = item.injected || m.injected;
  if (m.is_ad === true || item.is_ad === true) return true;
  if (inj && (inj.is_ad === true || inj.ad_id)) return true;
  if (m.ad_id || item.ad_id) return true;
  if (m.ad_action || item.ad_action) return true;
  if (m.ad_metadata || item.ad_metadata) return true;
  if (m.sponsored_info || item.sponsored_info) return true;
  // 兜底：整条 JSON 里出现明确的广告标记（字段名可能换嵌套位置）
  try {
    const s = JSON.stringify(item);
    if (s.indexOf('"is_ad":true') !== -1) return true;
    if (s.indexOf('"ad_id":') !== -1) return true;
    if (s.indexOf('"sponsored_info":') !== -1) return true;
  } catch (e) {}
  return false;
}
