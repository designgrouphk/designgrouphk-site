import { createProjectDetailStore } from "/js/wix/project-detail-store.js";
import { mediaElement } from "/js/wix/portfolio-core.js";
import { esc, detailOf, isKnownDetail } from "/js/cards.js";

var headEl = document.getElementById("project-head");
var topEl = document.getElementById("case-top");
var detailsEl = document.getElementById("project-details");
var costEl = document.getElementById("project-cost");
var baSection = document.getElementById("ba-section");
var baList = document.getElementById("ba-list");
var gallerySection = document.getElementById("gallery-section");
var galleryEl = document.getElementById("gallery");
var statusEl = document.getElementById("status");

// 사진 제목이 "전 …" / "시공 전 …" 이면 시공 전, "후 …" / "시공 후 …" 이면 시공 후 사진으로 봐요.
var BEFORE = /^[\[\(]?\s*(시공\s*)?전(?=$|[\s\]\)\-·:_,.])|^before\b/i;
var AFTER = /^[\[\(]?\s*(시공\s*)?후(?=$|[\s\]\)\-·:_,.])|^after\b/i;

function captionOf(title) {
  return String(title || "")
    .replace(/^[\[\(]?\s*(시공\s*)?(전|후)\s*[\]\)]?/, "")
    .replace(/^(before|after)\b/i, "")
    .replace(/^[\s\-·:_,.]+/, "")
    .trim();
}

function splitBeforeAfter(items) {
  var befores = [], afters = [], rest = [];
  items.forEach(function (it) {
    if (it.kind === "image" && BEFORE.test(it.title || "")) befores.push(it);
    else if (it.kind === "image" && AFTER.test(it.title || "")) afters.push(it);
    else rest.push(it);
  });
  var pairs = [];
  var n = Math.min(befores.length, afters.length);
  for (var i = 0; i < n; i++) {
    pairs.push({ before: befores[i], after: afters[i], caption: captionOf(befores[i].title) || captionOf(afters[i].title) });
  }
  return { pairs: pairs, rest: rest.concat(befores.slice(n), afters.slice(n)) };
}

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

function baFigure(pair, index) {
  var fig = document.createElement("figure");
  fig.className = "ba-item";
  var label = pair.caption ? pair.caption + " 시공 전후 비교" : "시공 전후 비교 " + (index + 1);
  fig.innerHTML =
    '<div class="ba">'
    + '<img class="ba-after" src="' + esc(pair.after.imageUrl) + '" alt="' + esc((pair.caption || "") + " 시공 후") + '" loading="lazy">'
    + '<img class="ba-before" src="' + esc(pair.before.imageUrl) + '" alt="' + esc((pair.caption || "") + " 시공 전") + '" loading="lazy">'
    + '<span class="ba-tag b">시공 전</span><span class="ba-tag a">시공 후</span>'
    + '<input class="ba-range" type="range" min="0" max="100" value="50" aria-label="' + esc(label) + '">'
    + '<span class="ba-line" aria-hidden="true"></span><span class="ba-knob" aria-hidden="true">◀▶</span>'
    + "</div>"
    + (pair.caption ? "<figcaption>" + esc(pair.caption) + "</figcaption>" : "");
  var box = fig.querySelector(".ba");
  var range = fig.querySelector(".ba-range");
  function setPos(v) {
    v = Math.max(0, Math.min(100, v));
    box.style.setProperty("--pos", v + "%");
    range.value = String(Math.round(v));
  }
  function fromEvent(e) {
    var r = box.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * 100;
  }
  var dragging = false;
  box.addEventListener("pointerdown", function (e) {
    if (e.target === range) return;
    dragging = true;
    box.setPointerCapture(e.pointerId);
    setPos(fromEvent(e));
  });
  box.addEventListener("pointermove", function (e) { if (dragging) setPos(fromEvent(e)); });
  box.addEventListener("pointerup", function () { dragging = false; });
  box.addEventListener("pointercancel", function () { dragging = false; });
  range.addEventListener("input", function () { setPos(Number(range.value)); });
  return fig;
}

function renderFacts(p) {
  var known = [
    ["지역", detailOf(p, "region")],
    ["평수", detailOf(p, "size")],
    ["공사 기간", detailOf(p, "period")],
    ["시공 내용", detailOf(p, "scope")]
  ].filter(function (r) { return r[1]; });
  var extra = (p.details || []).filter(function (r) { return r.label && r.text && !isKnownDetail(r.label); })
    .map(function (r) { return [r.label, r.text]; });
  detailsEl.innerHTML = known.concat(extra).map(function (r) {
    return '<div class="fact"><span>' + esc(r[0]) + "</span><b>" + esc(r[1]) + "</b></div>";
  }).join("");

  var cost = detailOf(p, "cost");
  costEl.hidden = !cost;
  topEl.classList.toggle("no-cost", !cost);
  if (cost) {
    costEl.innerHTML = '<span class="eyebrow">대략 비용</span>'
      + '<b class="cost">' + esc(cost) + "</b>"
      + "<p>" + esc(costEl.getAttribute("data-note") || "이 현장의 대략적인 금액이에요. 실제 견적은 현장 상황에 따라 달라질 수 있어요.") + "</p>"
      + '<a class="more" href="/index.html#contact">비슷한 공사 견적 받기 →</a>';
  }
}

var store = createProjectDetailStore(new URLSearchParams(location.search).get("slug") || "");

function render(s) {
  if (s.notFound) {
    headEl.innerHTML = '<h1 class="h1-sub">시공 사례를 찾을 수 없어요</h1><p class="lead">삭제되었거나 주소가 바뀌었을 수 있습니다.</p>';
    detailsEl.innerHTML = "";
    costEl.hidden = true;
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
  renderFacts(p);
  if (s.items === null) {
    statusEl.textContent = "사진을 불러오는 중…";
    return;
  }
  var split = splitBeforeAfter(s.items);
  baList.replaceChildren.apply(baList, split.pairs.map(baFigure));
  baSection.hidden = split.pairs.length === 0;
  var figs = split.rest.map(figureOf).filter(Boolean);
  galleryEl.replaceChildren.apply(galleryEl, figs);
  gallerySection.hidden = figs.length === 0;
  statusEl.textContent = (split.pairs.length || figs.length) ? "" : "이 현장의 사진은 곧 올라올 예정입니다.";
}

store.subscribe(render);
render(store.getState());
store.start();
