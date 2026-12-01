// Instagram 时间流赞助帖过滤（实验版，2026-12-01）
// 逻辑：i.instagram.com/api/v1/feed/timeline/ 返回的 items 里，带广告标记的条目直接删掉。
// 标记按 Instagram 私有接口里常见的几个字段判断，任一命中即视为广告；解析失败时原样返回，不破坏时间流。
const url = $request.url;
let body = $response.body;
try {
  const obj = JSON.parse(body);
  if (obj && Array.isArray(obj.items)) {
    obj.items = obj.items.filter(function (item) { return !isAd(item); });
  }
  body = JSON.stringify(obj);
} catch (e) {}
$done({ body });

function isAd(item) {
  if (!item) return false;
  const m = item.media_or_ad || item;
  if (m.is_ad === true || item.is_ad === true) return true;
  if (m.ad_id || item.ad_id) return true;
  if (m.ad_action || item.ad_action) return true;
  if (m.ad_metadata || item.ad_metadata) return true;
  if (m.sponsored_info || item.sponsored_info) return true;
  const inj = m.injected || item.injected;
  if (inj && (inj.ad_id || inj.is_ad === true)) return true;
  return false;
}
