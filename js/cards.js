import { imgSrc } from "/js/wix/media.js";

export function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Wix 포트폴리오 "세부 정보"의 항목 이름. 왼쪽 이름으로 적으면 홈페이지가 알아봐요.
export var DETAIL_KEYS = {
  region: ["지역", "위치"],
  size: ["평수", "면적"],
  period: ["공사 기간", "공사기간", "기간"],
  scope: ["시공 내용", "시공 범위", "범위"],
  cost: ["대략 비용", "대략비용", "비용", "금액", "대략 금액", "견적"]
};

function norm(s) { return String(s || "").replace(/\s+/g, "").toLowerCase(); }

export function detailOf(p, key) {
  var names = (DETAIL_KEYS[key] || []).map(norm);
  var rows = p.details || [];
  for (var i = 0; i < rows.length; i++) {
    if (names.indexOf(norm(rows[i].label)) !== -1 && rows[i].text) return rows[i].text;
  }
  return "";
}

export function isKnownDetail(label) {
  var n = norm(label);
  return Object.keys(DETAIL_KEYS).some(function (k) { return DETAIL_KEYS[k].map(norm).indexOf(n) !== -1; });
}

export function projectCard(p, tagText) {
  var cover = p.imageUrl
    ? '<img src="' + esc(imgSrc(p.imageUrl, 800, 600)) + '" alt="' + esc(p.title) + '" loading="lazy">'
    : "<span>사진 준비 중</span>";
  var meta = [detailOf(p, "size"), detailOf(p, "period")].filter(Boolean);
  var cost = detailOf(p, "cost");
  return '<a class="pcard" href="/project.html?slug=' + encodeURIComponent(p.slug) + '">'
    + '<div class="cover">' + cover + "</div>"
    + '<div class="body">'
    + (tagText ? '<span class="tag" style="align-self:flex-start">' + esc(tagText) + "</span>" : "")
    + "<h3>" + esc(p.title) + "</h3>"
    + (p.description ? "<p>" + esc(p.description) + "</p>" : "")
    + (meta.length ? '<div class="pmeta">' + meta.map(function (m) { return "<span>" + esc(m) + "</span>"; }).join("") + "</div>" : "")
    + "</div>"
    + (cost ? '<div class="pprice"><small>대략 비용</small><b>' + esc(cost) + "</b></div>" : "")
    + "</a>";
}

export function tagFor(p, titles) {
  var ids = p.collectionIds || [];
  for (var i = 0; i < ids.length; i++) {
    if (titles[ids[i]]) return titles[ids[i]];
  }
  return "";
}
