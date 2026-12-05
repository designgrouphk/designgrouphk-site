// 견적 신청 폼: 입력한 내용을 문자(또는 이메일)로 정리해 대표 휴대폰으로 보냅니다.
// 서버에 저장하지 않습니다. 받는 번호·이메일은 관리자 페이지의 공통 정보(휴대폰·이메일)를 따라가요.
(function () {
  var form = document.getElementById("quote");
  if (!form) return;
  var PHONE = (form.getAttribute("data-phone") || "01092959356").replace(/\D/g, "");
  var EMAIL = form.getAttribute("data-email") || "pcy9136@gmail.com";
  var errorEl = document.getElementById("q-error");

  function val(name) {
    var el = form.elements[name];
    if (!el) return "";
    if (el instanceof RadioNodeList || (el.length && !el.tagName)) {
      for (var i = 0; i < el.length; i++) if (el[i].checked) return el[i].value;
      return "";
    }
    return (el.value || "").trim();
  }

  function checked(name) {
    return Array.prototype.slice.call(form.querySelectorAll('input[name="' + name + '"]:checked'))
      .map(function (el) { return el.value; });
  }

  function buildMessage() {
    var lines = ["[디자인그룹HK 홈페이지 견적 신청]"];
    function add(label, value) { if (value) lines.push(label + ": " + value); }
    add("이름", val("name"));
    add("연락처", val("phone"));
    add("공간 종류", val("space"));
    add("시공 지역", val("area"));
    add("평수", val("size"));
    var scope = val("scope");
    var items = checked("items");
    if (scope || items.length) {
      add("시공 범위", (scope || "부분 시공") + (items.length ? " (" + items.join(", ") + ")" : ""));
    }
    var when = val("when");
    var movein = val("movein");
    if (when || movein) {
      add("희망 시기", (when || "") + (movein ? (when ? " " : "") + "(입주·오픈 예정: " + movein + ")" : ""));
    }
    add("예산", val("budget"));
    add("현재 상태", val("state"));
    add("연락 편한 시간", val("calltime"));
    add("요청사항", val("memo"));
    return lines.join("\n");
  }

  function smsUrl(body) {
    var ua = navigator.userAgent || "";
    var isApple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    return "sms:" + PHONE + (isApple ? "&" : "?") + "body=" + encodeURIComponent(body);
  }

  function mailUrl(body) {
    return "mailto:" + EMAIL
      + "?subject=" + encodeURIComponent("[홈페이지 견적 신청] " + val("name") + " / " + val("space"))
      + "&body=" + encodeURIComponent(body.replace(/\n/g, "\r\n"));
  }

  function firstMissing() {
    if (!val("name")) return form.elements.name;
    if (!val("phone")) return form.elements.phone;
    if (!val("space")) return form.querySelector('input[name="space"]');
    return null;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var missing = firstMissing();
    if (missing) {
      errorEl.hidden = false;
      missing.focus();
      return;
    }
    errorEl.hidden = true;
    var via = (e.submitter && e.submitter.getAttribute("data-via")) || "sms";
    var body = buildMessage();
    var url = via === "email" ? mailUrl(body) : smsUrl(body);
    form.setAttribute("data-last-url", url);
    window.location.href = url;
  });

  form.addEventListener("input", function () {
    if (!errorEl.hidden && !firstMissing()) errorEl.hidden = true;
  });
})();
