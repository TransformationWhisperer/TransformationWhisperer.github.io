/* Shared step engine for the Career Readiness with Ethical AI tools.
   Everything runs in the browser. Nothing is stored or transmitted.
   (c) 2026 Talent Transformation Whisperer, LLC. All rights reserved. */
(function () {
  "use strict";
  var HEADSHOT = "../assets/img/megan-oconnor-headshot.jpg";
  var IMG = "../assets/img/";

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function chair(html) {
    return '<aside class="chair" aria-label="From the Recruiter\'s Chair"><img src="' + HEADSHOT + '" alt="" width="64" height="64"><div><p class="chair-label">From the Recruiter\'s Chair</p>' + html + "</div></aside>";
  }
  function pill(kind, text) { return '<span class="pill ' + kind + '">' + esc(text) + "</span>"; }
  function checkRow(kind, title, body) {
    var label = { good: "Clear", watch: "Look closer", stop: "Fix this", neutral: "Note" }[kind];
    return '<div class="check-row">' + pill(kind, label) + "<p><strong>" + esc(title) + "</strong>" + body + "</p></div>";
  }
  function note(kind, title, body) { return '<div class="note ' + (kind || "") + '"><strong>' + esc(title) + "</strong><p>" + body + "</p></div>"; }
  function toast(msg) {
    var t = document.createElement("div");
    t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  }
  function download(name, text) {
    var blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = name; a.textContent = "Download " + name; a.hidden = true; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 500);
  }
  function copyText(text, okMsg) {
    var done = function () { toast(okMsg || "Copied."); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { toast("Select the text and press Ctrl+C or Command+C to copy."); });
    else toast("Select the text and press Ctrl+C or Command+C to copy.");
  }
  function words(t) { return (String(t || "").match(/\b[\w'’]+\b/g) || []).length; }
  /* checkbox group: items [{id,label,hint}], selected: object map */
  function checks(name, items, selected, legend, hint) {
    return '<fieldset><legend>' + legend + "</legend>" + (hint ? '<p style="margin:0 0 0.4rem;color:var(--gray);font-size:0.92rem">' + hint + "</p>" : "") +
      items.map(function (it) {
        var id = name + "-" + it.id;
        return '<label class="choice" for="' + id + '"><input type="checkbox" data-group="' + name + '" value="' + esc(it.id) + '" id="' + id + '"' + (selected && selected[it.id] ? " checked" : "") + "> <span>" + esc(it.label) + (it.hint ? '<span style="display:block;font-size:0.88rem;color:var(--gray)">' + esc(it.hint) + "</span>" : "") + "</span></label>";
      }).join("") + "</fieldset>";
  }
  function radios(name, options, value, legend, hint) {
    return '<fieldset><legend>' + legend + "</legend>" + (hint ? '<p style="margin:0 0 0.4rem;color:var(--gray);font-size:0.92rem">' + hint + "</p>" : "") +
      options.map(function (o, k) {
        var id = name + "-" + k, v = typeof o === "string" ? o : o.value, l = typeof o === "string" ? o : o.label;
        return '<label class="choice" for="' + id + '"><input type="radio" name="' + name + '" value="' + esc(v) + '" id="' + id + '"' + (value === v ? " checked" : "") + "> " + esc(l) + "</label>";
      }).join("") + "</fieldset>";
  }
  function field(id, label, value, opts) {
    opts = opts || {};
    var hintId = opts.hint ? id + "-hint" : "";
    var input = opts.area
      ? '<textarea id="' + id + '"' + (hintId ? ' aria-describedby="' + hintId + '"' : "") + ' style="font-family:inherit;min-height:' + (opts.rows || 110) + 'px">' + esc(value || "") + "</textarea>"
      : '<input type="text" id="' + id + '"' + (hintId ? ' aria-describedby="' + hintId + '"' : "") + ' value="' + esc(value || "") + '" autocomplete="off">';
    return '<div class="field"><label for="' + id + '">' + label + "</label>" + (opts.hint ? '<span class="hint" id="' + hintId + '">' + opts.hint + "</span>" : "") + input + "</div>";
  }
  /* A practice timer for reading something aloud */
  function timerBlock(id, secs) {
    return '<div class="scan-box" style="margin-top:1rem"><div class="scan-head"><span>Practice out loud</span><span class="scan-timer" id="' + id + '-t">' + secs + 's</span><span class="btn-row"><button class="btn btn-gold btn-small" type="button" id="' + id + '-go">Start the timer</button><button class="btn btn-ghost btn-small" type="button" id="' + id + '-stop" hidden>Stop</button></span></div></div>';
  }
  function bindTimer(id, secs) {
    var go = $("#" + id + "-go"), stop = $("#" + id + "-stop"), t = $("#" + id + "-t"), h;
    if (!go) return;
    go.addEventListener("click", function () {
      var left = secs; t.textContent = left + "s"; go.hidden = true; stop.hidden = false; clearInterval(h);
      h = setInterval(function () { left--; t.textContent = left + "s"; if (left <= 0) { clearInterval(h); t.textContent = "Time"; go.hidden = false; go.textContent = "Try again"; stop.hidden = true; } }, 1000);
    });
    stop.addEventListener("click", function () { clearInterval(h); t.textContent = secs + "s"; go.hidden = false; stop.hidden = true; });
  }

  /* ---------------- The engine ---------------- */
  function create(cfg) {
    var stage = document.getElementById("stage"), railEl = document.getElementById("rail");
    var S = cfg.fresh();
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var steps = cfg.steps;

    function goDeeper(label) {
      var items = cfg.go && cfg.go[label];
      return items && window.TTW ? window.TTW.panel(items, IMG) : "";
    }
    function shell(i, body, opts) {
      opts = opts || {};
      var st = steps[i];
      var prev = i > 0 ? '<button class="btn btn-outline" type="button" data-go="' + (i - 1) + '"><span aria-hidden="true">&larr;</span> Back</button>' : "<span></span>";
      var next = i < steps.length - 1 ? '<button class="btn btn-gold" type="button" data-next>' + (st.nextLabel || "Continue") + ' <span aria-hidden="true">&rarr;</span></button>' : "";
      return '<article class="step" aria-labelledby="step-title"><p class="step-kicker"><span class="chev" aria-hidden="true"></span> Step ' + (i + 1) + " of " + steps.length + "</p>" +
        '<h2 id="step-title" tabindex="-1">' + (st.title || st.label) + "</h2>" + body + goDeeper(st.label) +
        '<p class="sr-only" id="need-msg" aria-live="assertive"></p><div class="step-nav no-print">' + prev + next + "</div></article>";
    }
    function renderRail() {
      railEl.innerHTML = steps.map(function (s, n) {
        var cur = n === S.step ? ' aria-current="step"' : "";
        var dis = n > S.maxStep ? " disabled" : "";
        var done = n !== S.step && n <= S.maxStep ? "done" : "";
        return '<li><button type="button" data-go="' + n + '" class="' + done + '"' + cur + dis + '><span class="lbl">' + esc(s.label) + "</span></button></li>";
      }).join("");
      $("#rail-bar").style.width = Math.round(S.step / (steps.length - 1) * 100) + "%";
      $("#rail-count").textContent = "Step " + (S.step + 1) + " of " + steps.length + ": " + steps[S.step].label;
    }
    function go(n, focus) {
      n = Math.max(0, Math.min(steps.length - 1, n));
      S.step = n; S.maxStep = Math.max(S.maxStep, n);
      stage.innerHTML = shell(n, steps[n].render(S, api));
      renderRail();
      if (steps[n].bind) steps[n].bind(S, api);
      // generic binding for checkbox groups
      $all('input[type="checkbox"][data-group]', stage).forEach(function (cb) {
        cb.addEventListener("change", function () {
          var g = cb.getAttribute("data-group"); S[g] = S[g] || {};
          if (cb.checked) S[g][cb.value] = true; else delete S[g][cb.value];
          if (steps[n].onChange) steps[n].onChange(S, api);
        });
      });
      if (focus !== false) {
        var h = $("#step-title");
        var top = stage.getBoundingClientRect().top + window.pageYOffset - 100;
        if (window.pageYOffset > top || window.innerWidth < 980) window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
        if (h) h.focus({ preventScroll: true });
      }
    }
    function tryNext() {
      var st = steps[S.step];
      if (st.ready && !st.ready(S)) { var m = $("#need-msg"); if (m) m.textContent = st.need; toast(st.need); return; }
      go(S.step + 1);
    }
    var api = { go: go, rerender: function () { go(S.step, false); }, state: function () { return S; } };
    stage.addEventListener("click", function (e) {
      var g = e.target.closest("[data-go]"); if (g) { go(Number(g.getAttribute("data-go"))); return; }
      if (e.target.closest("[data-next]")) tryNext();
    });
    railEl.addEventListener("click", function (e) { var g = e.target.closest("[data-go]"); if (g && !g.disabled) go(Number(g.getAttribute("data-go"))); });
    var clr = document.getElementById("clear-all");
    if (clr) clr.addEventListener("click", function () { S = cfg.fresh(); go(0); toast("Everything was cleared."); });
    if (cfg.after) cfg.after();
    go(0, false);
    return api;
  }

  window.TTWizard = { create: create, esc: esc, $: $, $all: $all, chair: chair, pill: pill, checkRow: checkRow, note: note, toast: toast, download: download, copyText: copyText, words: words, checks: checks, radios: radios, field: field, timerBlock: timerBlock, bindTimer: bindTimer };
})();
