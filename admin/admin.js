import { SECTIONS, WIX_PORTFOLIO_URL } from "/admin/schema.js";

var $ = function (id) { return document.getElementById(id); };
var state = { original: {}, values: {}, fileSha: "", blobs: {}, previews: {}, saving: false, uploading: 0 };

function api(path, opts) {
  opts = opts || {};
  var init = { method: opts.method || "GET", credentials: "same-origin", headers: {} };
  if (opts.body !== undefined) {
    init.headers["Content-Type"] = "application/json";
    init.headers["X-Requested-With"] = "hk-admin";
    init.body = JSON.stringify(opts.body);
  } else if (init.method !== "GET") {
    init.headers["X-Requested-With"] = "hk-admin";
  }
  return fetch(path, init).then(function (r) {
    return r.json().catch(function () { return {}; }).then(function (data) { return { status: r.status, data: data }; });
  });
}

function show(view) {
  $("login-view").hidden = view !== "login";
  $("edit-view").hidden = view !== "edit";
  $("savebar").hidden = view !== "edit";
  $("top-actions").hidden = view !== "edit";
  $("fatal").hidden = view !== "fatal";
}

function fatal(msg) { $("fatal").textContent = msg; show("fatal"); }

function load() {
  return api("/api/content").then(function (r) {
    if (r.status === 401) { show("login"); setTimeout(function () { $("pw").focus(); }, 0); return; }
    if (r.status !== 200) { fatal(r.data.message || "내용을 불러오지 못했어요. 잠시 후 새로고침해 주세요."); return; }
    state.original = Object.assign({}, r.data.values);
    state.values = Object.assign({}, r.data.values);
    state.fileSha = r.data.fileSha;
    state.blobs = {};
    renderForm();
    show("edit");
    updateBar();
  }).catch(function () { fatal("인터넷 연결을 확인하고 새로고침해 주세요."); });
}

// ---------- 화면 그리기 ----------
function el(tag, attrs, children) {
  var n = document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (k) {
    if (k === "text") n.textContent = attrs[k];
    else if (k === "class") n.className = attrs[k];
    else n.setAttribute(k, attrs[k]);
  });
  (children || []).forEach(function (c) { if (c) n.append(c); });
  return n;
}

function renderForm() {
  var host = $("sections");
  host.replaceChildren();
  SECTIONS.forEach(function (sec, si) {
    var body = el("div", { class: "sec-body" }, [sec.desc ? el("p", { class: "sec-desc", text: sec.desc }) : null]);
    sec.groups.forEach(function (g) {
      var grp = el("div", { class: "grp" }, [el("h3", { text: g.title })]);
      g.fields.forEach(function (f) { if (f[0] in state.values) grp.append(fieldEl(f)); });
      body.append(grp);
    });
    var d = el("details", { class: "sec", id: "sec-" + sec.id }, [el("summary", { text: sec.title }), body]);
    if (si === 0) d.open = true;
    host.append(d);
  });
}

function fieldEl(f) {
  var key = f[0], label = f[1], type = f[2], help = f[3];
  var id = "f-" + key.replace(/\./g, "-");
  var wrap = el("div", { class: "fld", "data-key": key });
  if (type === "photo") {
    wrap.append(el("label", { text: label }));
    wrap.append(photoEl(key, id));
  } else {
    wrap.append(el("label", { for: id, text: label }));
    var input = type === "text"
      ? el("input", { type: "text", id: id })
      : el("textarea", { id: id, rows: type === "list" ? "2" : "3" });
    input.value = state.values[key] || "";
    input.addEventListener("input", function () { setValue(key, input.value); });
    wrap.append(input);
  }
  if (type === "list") help = (help ? help + " " : "") + "쉼표(,)로 구분해요.";
  if (help) wrap.append(el("span", { class: "help", text: help }));
  return wrap;
}

function photoEl(key, id) {
  var thumb = el("div", { class: "thumb" });
  var file = el("input", { type: "file", accept: "image/*", id: id });
  var pick = el("label", { class: "btn", for: id, text: "사진 선택" });
  var clear = el("button", { class: "btn btn-dark", type: "button", text: "사진 빼기" });
  var status = el("span", { class: "help" });
  function paint() {
    var v = state.values[key];
    var src = state.previews[key] || v;
    thumb.classList.toggle("has", Boolean(v));
    thumb.style.backgroundImage = v ? "url('" + src + "')" : "";
    thumb.textContent = v ? "" : (key === "common.logo" ? "사진 없음 (HK 글자 로고가 보여요)" : "사진 없음 (지금은 빈 자리로 보여요)");
    clear.hidden = !v;
  }
  file.addEventListener("change", function () {
    var f = file.files && file.files[0];
    file.value = "";
    if (!f) return;
    status.textContent = "사진 올리는 중…";
    state.uploading++;
    updateBar();
    shrink(f, key === "common.logo").then(function (img) {
      return api("/api/upload", { method: "POST", body: { type: img.type, data: img.data } }).then(function (r) {
        if (r.status === 401) { show("login"); throw new Error("다시 로그인해 주세요."); }
        if (r.status !== 200) throw new Error(r.data.message || "사진을 올리지 못했어요.");
        state.blobs[r.data.path] = r.data.blob;
        state.previews[key] = img.url;
        setValue(key, r.data.path);
        status.textContent = "올렸어요. 저장하기를 눌러야 홈페이지에 반영돼요.";
        paint();
      });
    }).catch(function (e) {
      status.textContent = e.message || "사진을 올리지 못했어요.";
    }).finally(function () { state.uploading--; updateBar(); });
  });
  clear.addEventListener("click", function () {
    delete state.previews[key];
    setValue(key, "");
    status.textContent = "사진을 뺐어요. 저장하면 빈 자리로 돌아가요.";
    paint();
  });
  paint();
  return el("div", { class: "photo" }, [thumb, el("div", { class: "stack", style: "gap:8px" }, [el("div", { class: "row", style: "gap:8px" }, [pick, clear, file]), status])]);
}

// 사진을 가로 최대 1920px(로고 800px)로 줄여 올려요.
function shrink(file, keepPng) {
  return new Promise(function (resolve, reject) {
    if (!/^image\//.test(file.type)) { reject(new Error("사진 파일만 올릴 수 있어요.")); return; }
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var max = keepPng ? 800 : 1920;
      var scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      var w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
      var canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      var ctx = canvas.getContext("2d");
      var png = keepPng && file.type === "image/png";
      if (!png) { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h); }
      ctx.drawImage(img, 0, 0, w, h);
      var type = png ? "image/png" : "image/jpeg";
      var dataUrl = canvas.toDataURL(type, 0.82);
      resolve({ type: type, data: dataUrl.split(",")[1], url: dataUrl });
      URL.revokeObjectURL(url);
    };
    img.onerror = function () { reject(new Error("이 사진은 열 수 없어요. JPG나 PNG로 다시 시도해 주세요.")); };
    img.src = url;
  });
}

// ---------- 바뀐 내용 · 저장 ----------
function changedKeys() {
  return Object.keys(state.values).filter(function (k) { return state.values[k] !== state.original[k]; });
}

function setValue(key, v) {
  state.values[key] = v;
  var w = document.querySelector('.fld[data-key="' + key + '"]');
  if (w) w.classList.toggle("changed", state.values[key] !== state.original[key]);
  updateBar();
}

function updateBar(msg) {
  var n = changedKeys().length;
  $("save").disabled = state.saving || state.uploading > 0 || n === 0;
  $("save").textContent = state.saving ? "저장하는 중…" : "저장하기";
  if (msg) { $("save-msg").textContent = msg; return; }
  if (state.uploading) $("save-msg").textContent = "사진 올리는 중이에요…";
  else $("save-msg").textContent = n ? "바뀐 칸 " + n + "개 · 아직 저장 안 됨" : "바뀐 내용이 없어요";
}

function save() {
  var keys = changedKeys();
  if (!keys.length) return;
  var values = {};
  keys.forEach(function (k) { values[k] = state.values[k]; });
  var blobs = Object.keys(state.blobs).map(function (p) { return { path: p, sha: state.blobs[p] }; });
  state.saving = true;
  updateBar("저장하는 중…");
  api("/api/save", { method: "POST", body: { values: values, fileSha: state.fileSha, blobs: blobs } }).then(function (r) {
    state.saving = false;
    if (r.status === 401) { show("login"); return; }
    if (r.status !== 200) { updateBar(); $("save-msg").textContent = r.data.message || "저장하지 못했어요. 다시 눌러 주세요."; return; }
    state.fileSha = r.data.fileSha;
    state.original = Object.assign({}, state.values);
    state.blobs = {};
    document.querySelectorAll(".fld.changed").forEach(function (w) { w.classList.remove("changed"); });
    var t = new Date();
    updateBar("저장했어요 (" + t.getHours() + ":" + String(t.getMinutes()).padStart(2, "0") + "). 1~2분 뒤 홈페이지에 반영돼요.");
  }).catch(function () {
    state.saving = false;
    updateBar("인터넷 연결을 확인하고 다시 저장해 주세요.");
  });
}

// ---------- 시작 ----------
$("wix-link").href = WIX_PORTFOLIO_URL;
$("save").addEventListener("click", save);
$("logout").addEventListener("click", function () {
  if (changedKeys().length && !confirm("저장하지 않은 내용이 있어요. 그래도 나갈까요?")) return;
  api("/api/logout", { method: "POST" }).then(function () { state.original = state.values = {}; show("login"); });
});
$("login-form").addEventListener("submit", function (e) {
  e.preventDefault();
  var btn = e.submitter || $("login-form").querySelector("button");
  btn.disabled = true;
  $("login-error").hidden = true;
  api("/api/login", { method: "POST", body: { password: $("pw").value } }).then(function (r) {
    btn.disabled = false;
    if (r.status === 200) { $("pw").value = ""; load(); return; }
    $("login-error").textContent = r.data.message || "로그인하지 못했어요.";
    $("login-error").hidden = false;
  }).catch(function () { btn.disabled = false; $("login-error").textContent = "인터넷 연결을 확인해 주세요."; $("login-error").hidden = false; });
});
window.addEventListener("beforeunload", function (e) {
  if (changedKeys().length) { e.preventDefault(); e.returnValue = ""; }
});
load();
