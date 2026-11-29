import { fetchProjects, fetchCollections } from "/js/wix/portfolio.js";
import { projectCard, tagFor, esc } from "/js/cards.js";

var pillsEl = document.getElementById("pills");
var gridEl = document.getElementById("grid");
var countEl = document.getElementById("count");
var statusEl = document.getElementById("status");

var collections = null;
var projects = null;
var titles = {};
var active = "";

function render() {
  if (collections === null || projects === null) return;
  var pills = '<button type="button" class="pill" data-id="" aria-pressed="' + (active === "" ? "true" : "false") + '">전체</button>';
  collections.forEach(function (c) {
    var has = projects.some(function (p) { return (p.collectionIds || []).indexOf(c.id) !== -1; });
    if (!has) return;
    pills += '<button type="button" class="pill" data-id="' + esc(c.id) + '" aria-pressed="' + (active === c.id ? "true" : "false") + '">' + esc(c.title) + "</button>";
  });
  pillsEl.innerHTML = pills;
  var shown = active
    ? projects.filter(function (p) { return (p.collectionIds || []).indexOf(active) !== -1; })
    : projects;
  gridEl.innerHTML = shown.map(function (p) { return projectCard(p, tagFor(p, titles)); }).join("");
  countEl.textContent = "총 " + shown.length + "건";
  statusEl.textContent = shown.length ? "" : "이 분야의 시공 사례는 곧 올라올 예정입니다.";
}

pillsEl.addEventListener("click", function (e) {
  var btn = e.target.closest("button[data-id]");
  if (!btn) return;
  active = btn.getAttribute("data-id");
  render();
});

Promise.all([fetchCollections(), fetchProjects({ limit: 100 })])
  .then(function (res) {
    collections = res[0] || [];
    projects = res[1] || [];
    collections.forEach(function (c) { titles[c.id] = c.title; });
    var wanted = new URLSearchParams(location.search).get("c");
    if (wanted) {
      var match = collections.filter(function (c) { return c.slug === wanted || c.title === wanted; })[0];
      if (match) active = match.id;
    }
    render();
  })
  .catch(function () {
    statusEl.textContent = "시공 사례를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
  });
