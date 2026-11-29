import { fetchProjects, fetchCollections } from "/js/wix/portfolio.js";
import { projectCard, tagFor } from "/js/cards.js";

var grid = document.getElementById("home-works");
var status = document.getElementById("home-works-status");

Promise.all([fetchProjects({ limit: 6 }), fetchCollections()])
  .then(function (res) {
    var projects = res[0] || [];
    var titles = {};
    (res[1] || []).forEach(function (c) { titles[c.id] = c.title; });
    grid.innerHTML = projects.map(function (p) { return projectCard(p, tagFor(p, titles)); }).join("");
    status.textContent = projects.length ? "" : "곧 시공 사례가 올라올 예정입니다.";
  })
  .catch(function () {
    status.textContent = "시공 사례를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
  });
