import { imgSrc } from "/js/wix/media.js";

export function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function projectCard(p, tagText) {
  var cover = p.imageUrl
    ? '<img src="' + esc(imgSrc(p.imageUrl, 800, 600)) + '" alt="' + esc(p.title) + '" loading="lazy">'
    : "<span>사진 준비 중</span>";
  return '<a class="pcard" href="/project.html?slug=' + encodeURIComponent(p.slug) + '">'
    + '<div class="cover">' + cover + "</div>"
    + '<div class="body">'
    + (tagText ? '<span class="tag" style="align-self:flex-start">' + esc(tagText) + "</span>" : "")
    + "<h3>" + esc(p.title) + "</h3>"
    + (p.description ? "<p>" + esc(p.description) + "</p>" : "")
    + "</div></a>";
}

export function tagFor(p, titles) {
  var ids = p.collectionIds || [];
  for (var i = 0; i < ids.length; i++) {
    if (titles[ids[i]]) return titles[ids[i]];
  }
  return "";
}
