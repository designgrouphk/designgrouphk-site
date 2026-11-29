import { createProjectDetailStore } from "/js/wix/project-detail-store.js";
import { mediaElement } from "/js/wix/portfolio-core.js";
import { esc } from "/js/cards.js";

var headEl = document.getElementById("project-head");
var detailsEl = document.getElementById("project-details");
var galleryEl = document.getElementById("gallery");
var statusEl = document.getElementById("status");

function figureOf(item) {
  var el = mediaElement(item);
  if (!el) return null;
  var media = document.createElement(el.tag);
  Object.keys(el.attrs).forEach(function (name) { media.setAttribute(name, String(el.attrs[name])); });
  media.style.width = "100%";
  media.style.borderRadius = "12px";
  var figure = document.createElement("figure");
  figure.style.margin = "0";
  if (item.linkUrl) {
    var a = document.createElement("a");
    a.href = item.linkUrl;
    if (item.linkTarget) a.target = item.linkTarget;
    a.append(media);
    figure.append(a);
  } else {
    figure.append(media);
  }
  if (item.title) {
    var cap = document.createElement("figcaption");
    cap.textContent = item.title;
    cap.className = "status";
    cap.style.marginTop = "8px";
    figure.append(cap);
  }
  return figure;
}

var store = createProjectDetailStore(new URLSearchParams(location.search).get("slug") || "");

function render(s) {
  if (s.notFound) {
    headEl.innerHTML = '<h1 class="h1-sub">시공 사례를 찾을 수 없어요</h1><p class="lead">삭제되었거나 주소가 바뀌었을 수 있습니다.</p>';
    detailsEl.innerHTML = "";
    statusEl.textContent = "";
    return;
  }
  if (!s.project) {
    statusEl.textContent = s.error ? "시공 사례를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요." : "불러오는 중…";
    return;
  }
  var p = s.project;
  document.title = p.title + " | 디자인그룹HK";
  var meta = document.querySelector('meta[name="description"]');
  if (meta && p.description) meta.setAttribute("content", p.description);
  headEl.innerHTML = '<span class="eyebrow">PORTFOLIO</span><h1 class="h1-sub">' + esc(p.title) + "</h1>"
    + (p.description ? '<p class="lead">' + esc(p.description) + "</p>" : "");
  var rows = (p.details || []).map(function (r) {
    var value = r.url
      ? '<a href="' + esc(r.url) + '"' + (r.target ? ' target="' + esc(r.target) + '"' : "") + ">" + esc(r.text || r.url) + "</a>"
      : esc(r.text);
    return '<div class="card" style="padding:20px;gap:4px"><span class="eyebrow" style="font-size:13px">' + esc(r.label) + '</span><span style="font-size:17px;font-weight:500">' + value + "</span></div>";
  }).join("");
  detailsEl.innerHTML = rows;
  if (s.items === null) {
    statusEl.textContent = "사진을 불러오는 중…";
    return;
  }
  var figs = s.items.map(figureOf).filter(Boolean);
  galleryEl.replaceChildren.apply(galleryEl, figs);
  statusEl.textContent = figs.length ? "" : "이 현장의 사진은 곧 올라올 예정입니다.";
}

store.subscribe(render);
render(store.getState());
store.start();
