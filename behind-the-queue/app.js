/* Behind the Queue
   An educational applicant tracking system simulation.
   Everything runs in the browser. Nothing is stored or transmitted.
   (c) 2026 Talent Transformation Whisperer, LLC. All rights reserved. */
(function () {
  "use strict";

  var D = window.BQ_DATA;
  var stage = document.getElementById("stage");
  var railEl = document.getElementById("rail");
  var HEADSHOT = "../assets/img/megan-oconnor-headshot.jpg";

  /* ---------------- State (memory only) ---------------- */
  function freshState() {
    return {
      step: 0, maxStep: 0,
      jobId: null, customJD: "", customTitle: "",
      knock: {},
      resume: { text: "", source: "", fileName: "", meta: {} },
      cover: { text: "", source: "", fileName: "" },
      tmpl: { photo: null, columns: null, graphics: null, template: null },
      packet: { resumeName: "", coverName: "", hasCover: null, resumeSlot: "", coverSlot: "", fieldTitle: "", fieldDuties: "", days: 2 },
      scan: { seconds: 8 },
      queueView: "arrival"
    };
  }
  var S = freshState();

  /* ---------------- Utilities ---------------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function norm(t) { return " " + String(t || "").toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9+#'\s]/g, " ").replace(/\s+/g, " ") + " "; }
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function termHit(text, term) {
    var t = term.trim().toLowerCase();
    var tail = t.length <= 2 ? "(?=\\s)" : "";
    return new RegExp("\\s" + reEsc(t) + tail).test(text);
  }
  function toast(msg) {
    var t = document.createElement("div");
    t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  }
  function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function chair(html) {
    return '<aside class="chair" aria-label="From the Recruiter\'s Chair"><img src="' + HEADSHOT + '" alt="" width="64" height="64"><div><p class="chair-label">From the Recruiter\'s Chair</p>' + html + "</div></aside>";
  }
  function pill(kind, text) { return '<span class="pill ' + kind + '">' + esc(text) + "</span>"; }
  function checkRow(kind, title, body) {
    var label = { good: "Clear", watch: "Look closer", stop: "Fix this", neutral: "Note" }[kind];
    return '<div class="check-row">' + pill(kind, label) + "<p><strong>" + esc(title) + "</strong>" + body + "</p></div>";
  }

  /* ---------------- Job helpers ---------------- */
  function getJob() {
    if (S.jobId === "custom") return buildCustomJob();
    for (var i = 0; i < D.jobs.length; i++) if (D.jobs[i].id === S.jobId) return D.jobs[i];
    return null;
  }
  function buildCustomJob() {
    var jd = S.customJD || "";
    var lower = norm(jd);
    var prefIdx = jd.search(/prefer|nice to have|bonus|plus:|desired/i);
    var reqPart = prefIdx > 0 ? norm(jd.slice(0, prefIdx)) : lower;
    var prefPart = prefIdx > 0 ? norm(jd.slice(prefIdx)) : "";
    var req = [], pref = [];
    D.skillBank.forEach(function (sk) {
      if (termHit(reqPart, sk)) req.push({ label: titleCase(sk), terms: [sk] });
      else if (prefPart && termHit(prefPart, sk)) pref.push({ label: titleCase(sk), terms: [sk] });
    });
    // collapse duplicates like "excel" and "microsoft excel"
    req = dedupe(req); pref = dedupe(pref);
    var kos = D.customKnockouts.filter(function (k) { return k.test.test(jd); }).slice(0, 4);
    if (!kos.length) kos = [D.customKnockouts[0]];
    return {
      id: "custom", title: S.customTitle || "Your pasted posting", company: "Employer from your posting", location: "", type: "",
      summary: "", duties: [], requiredText: [], preferredText: [], required: req.slice(0, 14), preferred: pref.slice(0, 8),
      docs: { resume: true, cover: /cover letter/i.test(jd) }, knockouts: kos, custom: true
    };
  }
  function dedupe(list) {
    var out = [];
    list.forEach(function (k) {
      var t = k.terms[0];
      var dup = out.some(function (o) { return o.terms[0].indexOf(t) >= 0 || t.indexOf(o.terms[0]) >= 0; });
      if (!dup) out.push(k);
    });
    return out;
  }
  function titleCase(s) {
    var keep = { sql: "SQL", seo: "SEO", hris: "HRIS", hipaa: "HIPAA", ferpa: "FERPA", osha: "OSHA", crm: "CRM", cad: "CAD", html: "HTML", css: "CSS", r: "R", "power bi": "Power BI", autocad: "AutoCAD", quickbooks: "QuickBooks", hubspot: "HubSpot" };
    if (keep[s]) return keep[s];
    return s.replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }
  function knockPassed(job) {
    if (!job) return true;
    return job.knockouts.every(function (k, i) { var a = S.knock[i]; return a && k.pass.indexOf(a) >= 0; });
  }
  function knockAnswered(job) { return job && job.knockouts.every(function (k, i) { return !!S.knock[i]; }); }

  /* ---------------- Resume analysis ---------------- */
  var SECTION_PATTERNS = [
    { key: "Contact", re: null },
    { key: "Education", re: /^\s*(education|academic background|academics)\b/im },
    { key: "Experience", re: /^\s*((work|professional|relevant|employment)\s+)?(experience|history|employment)\b/im },
    { key: "Skills", re: /^\s*((technical|core|key)\s+)?(skills|competencies|proficiencies)\b/im },
    { key: "Leadership or Involvement", re: /^\s*(leadership|involvement|activities|campus involvement|volunteer|service)\b/im },
    { key: "Projects", re: /^\s*(projects|academic projects|relevant projects)\b/im },
    { key: "Certifications", re: /^\s*(certifications?|licenses?|credentials)\b/im },
    { key: "Summary", re: /^\s*(summary|profile|professional summary|objective)\b/im }
  ];
  function analyze() {
    var text = S.resume.text || "";
    var meta = S.resume.meta || {};
    var lines = text.split(/\r?\n/);
    var a = {};
    a.words = (text.match(/\b[\w'’]+\b/g) || []).length;
    a.email = (text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i) || [null])[0];
    a.phone = (text.match(/(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/) || [null])[0];
    a.linkedin = (text.match(/linkedin\.com\/[^\s|,]+/i) || [null])[0];
    a.location = (text.match(/\b[A-Z][a-zA-Z.]+(?:[ ][A-Z][a-zA-Z.]+)*,[ ]?[A-Z]{2}\b/) || [null])[0];
    var firstLine = "";
    for (var i = 0; i < lines.length; i++) { if (lines[i].trim()) { firstLine = lines[i].trim(); break; } }
    a.name = firstLine.length < 50 && !/@|\d{3}/.test(firstLine) ? firstLine : null;
    a.sections = SECTION_PATTERNS.filter(function (s) { return s.re && s.re.test(text); }).map(function (s) { return s.key; });
    a.hasEdu = a.sections.indexOf("Education") >= 0;
    a.hasExp = a.sections.indexOf("Experience") >= 0;
    a.hasSkills = a.sections.indexOf("Skills") >= 0;
    var dateRe = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+(19|20)\d{2}\b|\b(0?[1-9]|1[0-2])\/(19|20)\d{2}\b|\b(19|20)\d{2}\s*(to|through|[–-])\s*((19|20)\d{2}|present|current)\b/gi;
    a.dates = (text.match(dateRe) || []).length;
    // bullets and evidence
    a.bullets = lines.filter(function (l) { return /^\s*([•●▪◦‣\-*–]|\d+\.)\s+\S/.test(l); }).map(function (l) { return l.replace(/^\s*([•●▪◦‣\-*–]|\d+\.)\s+/, "").trim(); });
    if (a.bullets.length < 3) {
      // fall back: lines that start with a past tense verb
      a.bullets = lines.map(function (l) { return l.trim(); }).filter(function (l) { return /^[A-Z][a-z]+ed\b/.test(l) && l.split(" ").length > 3; });
    }
    var numRe = /(\d[\d,.]*\s?(%|percent|k\b)?|\$\s?\d)/i;
    a.metricBullets = a.bullets.filter(function (b) { return numRe.test(b); });
    a.metricRatio = a.bullets.length ? a.metricBullets.length / a.bullets.length : 0;
    // special characters that commonly confuse parsers
    var specials = text.match(/[-]|[☀-➿]|[\u{1F300}-\u{1FAFF}]|[★☆✓✔✗✘►▶◆❖➤➔→⇒]/gu) || [];
    a.specials = Array.from(new Set(specials)).slice(0, 12);
    a.tooShort = a.words < 150;
    a.longLines = lines.filter(function (l) { return l.length > 220; }).length;
    a.cliches = D.cliches.filter(function (c) { return c.pattern.test(text); });
    a.columns = !!meta.columns;
    a.images = meta.images || 0;
    a.tables = !!meta.tables;
    a.scanned = !!meta.scanned;
    return a;
  }
  function keywordMatch(job) {
    var t = norm(S.resume.text);
    function run(list) {
      return (list || []).map(function (k) { return { label: k.label, hit: k.terms.some(function (term) { return termHit(t, term); }) }; });
    }
    var req = run(job.required), pref = run(job.preferred);
    var rh = req.filter(function (k) { return k.hit; }).length, ph = pref.filter(function (k) { return k.hit; }).length;
    return { req: req, pref: pref, reqRatio: req.length ? rh / req.length : 0, prefRatio: pref.length ? ph / pref.length : 0, reqHits: rh, prefHits: ph };
  }

  /* ---------------- Cover letter analysis ---------------- */
  function coverAnalyze(job) {
    var t = S.cover.text || "";
    if (!t.trim()) return null;
    var c = {};
    var words = t.match(/\b[\w'’]+\b/g) || [];
    c.words = words.length;
    c.paras = t.split(/\n\s*\n/).filter(function (x) { return x.trim().length > 40; }).length;
    var low = t.toLowerCase();
    c.company = !!(job && !job.custom && low.indexOf(job.company.toLowerCase()) >= 0);
    c.companyKnown = !!(job && !job.custom);
    var titleWords = job ? job.title.toLowerCase() : "";
    c.role = !!(job && (job.custom ? (S.customTitle && low.indexOf(S.customTitle.toLowerCase()) >= 0) : low.indexOf(titleWords) >= 0));
    c.whom = /to whom it may concern/i.test(t);
    c.greeting = /^\s*(dear|hello|hi|good (morning|afternoon))\b/im.test(t);
    var firstSentence = (t.replace(/^[^\n]*\n+/, "").match(/[^.!?]+[.!?]/) || [""])[0];
    c.genericOpen = /i am writing to|i'?m writing to|please accept (this|my)|i would like to apply|i am (excited|thrilled|eager) to apply|i wish to apply/i.test(firstSentence);
    var sentences = t.replace(/\n+/g, " ").match(/[^.!?]+[.!?]/g) || [];
    c.sentences = sentences.length;
    c.numbers = sentences.filter(function (x) { return /\d/.test(x); }).length;
    c.iStarts = sentences.filter(function (x) { return /^\s*I\b/.test(x); }).length;
    c.close = /look forward|welcome the (chance|opportunity)|happy to (discuss|talk|share)|would (love|welcome) (to|the)|glad to (discuss|talk)/i.test(t);
    c.cliches = D.cliches.filter(function (k) { return k.pattern.test(t); });
    var m = job ? (function () { var nt = norm(t); var req = (job.required || []).map(function (k) { return { label: k.label, hit: k.terms.some(function (term) { return termHit(nt, term); }) }; }); return req; })() : [];
    c.req = m; c.reqHits = m.filter(function (k) { return k.hit; }).length;
    // sentences copied from the resume
    var rnorm = norm(S.resume.text);
    c.echo = sentences.filter(function (x) { var n = norm(x).trim(); return n.split(" ").length >= 6 && rnorm.indexOf(" " + n.split(" ").slice(0, 6).join(" ") + " ") >= 0; }).length;
    return c;
  }
  function coverChecks(c, job) {
    var out = "";
    if (!c) return "";
    if (c.companyKnown) out += c.company ? checkRow("good", "You named the employer.", " A letter that names " + esc(job.company) + " shows it was written for them, not for anyone.") : checkRow("stop", "The employer is not named.", " Name " + esc(job.company) + " in your first paragraph. A letter that could go to any company reads like it went to every company.");
    out += c.role ? checkRow("good", "You named the role.", " The reviewer knows exactly which opening you mean.") : checkRow("watch", "The job title is not named.", " Many recruiters fill several roles at once. Name the exact title" + (job && !job.custom ? ", " + esc(job.title) : "") + ", early in the letter.");
    if (c.whom) out += checkRow("watch", "\"To Whom It May Concern\" feels distant.", " If you can find a name, use it. If not, \"Dear Hiring Manager\" or \"Dear " + (job && !job.custom ? esc(job.company) + " Hiring Team" : "Hiring Team") + "\" is warmer.");
    out += c.genericOpen ? checkRow("watch", "The opening line is one reviewers read all day.", " \"I am writing to apply\" tells them what they already know. Open with why this role, at this organization, matters to you.") : checkRow("good", "Your opening goes beyond \"I am writing to apply.\"", " That first line is your best chance to sound like a person.");
    out += c.numbers >= 1 ? checkRow("good", "At least one specific, measurable detail.", " Evidence in a cover letter makes it more than a summary of adjectives.") : checkRow("stop", "No specific evidence yet.", " Pick one accomplishment from your resume and tell the short story behind it: the situation, what you did, and what changed.");
    if (c.req.length) out += c.reqHits >= 2 ? checkRow("good", "Connected to the posting.", " Your letter speaks to " + c.reqHits + " of the posting's required areas.") : checkRow("watch", "Light connection to the posting.", " Choose one or two requirements from the posting that you have truly done, and show where you did them.");
    if (c.echo) out += checkRow("watch", "Some sentences repeat your resume.", " A cover letter is the place for the story behind a bullet, not the bullet again. Tell them why it mattered.");
    if (c.cliches.length) out += checkRow("watch", "Stock phrases found: " + c.cliches.slice(0, 4).map(function (k) { return k.phrase; }).join(", ") + ".", " Replace each one with something that happened.");
    if (c.sentences && c.iStarts / c.sentences > 0.6) out += checkRow("watch", "Most sentences start with \"I.\"", " Try leading a few with what the employer needs or what you noticed about them.");
    out += c.words >= 200 && c.words <= 420 ? checkRow("good", "A readable length (" + c.words + " words).", " Long enough to tell one real story, short enough to finish.") : checkRow("watch", c.words < 200 ? "Quite short (" + c.words + " words)." : "On the long side (" + c.words + " words).", c.words < 200 ? " Room for one specific story about why you fit." : " Aim for about one page, three or four short paragraphs. Reviewers skim.");
    out += c.close ? checkRow("good", "A warm, forward looking close.", " You invited a next conversation.") : checkRow("watch", "The closing could invite a next step.", " End by saying you would welcome the chance to talk about how you could contribute.");
    return out;
  }

  /* ---------------- Packet checks ---------------- */
  function fileNameCheck(name, kind) {
    var n = (name || "").trim();
    if (!n) return { kind: "stop", msg: "No file name entered yet." };
    var issues = [];
    if (/final|\bv\d|version|copy|\(\d\)|draft|new ?resume|updated/i.test(n)) issues.push("leave out words like final, draft, copy, updated, v2, or (1), which tell a reviewer this file went through a messy process");
    if (/^(resume|cv|cover[ _]?letter|document\d*|untitled)\.(pdf|docx)$/i.test(n)) issues.push("swap a generic name like Resume.pdf for one that is yours, because generic names get lost among hundreds");
    if (!/\.(pdf|docx)$/i.test(n)) issues.push("end with .pdf or .docx unless the employer asks for something else");
    var needWord = kind === "resume" ? /resume|cv/i : /cover/i;
    if (!needWord.test(n)) issues.push("include the word " + (kind === "resume" ? "Resume" : "Cover_Letter") + " so the document type is obvious");
    var base = n.replace(/\.(pdf|docx|doc|txt)$/i, "").replace(/resume|cv|cover|letter/ig, "").replace(/[_\-\s.]+/g, " ").trim();
    if (base.split(" ").filter(function (w) { return /^[a-z]{2,}$/i.test(w); }).length < 2) issues.push("include your first and last name so your file is findable among hundreds");
    if (/[#%&{}\\<>*?$!'":@+`|=]/.test(n)) issues.push("avoid special characters, which some upload systems reject");
    return issues.length ? { kind: issues.length > 1 ? "stop" : "watch", msg: "Try to " + issues.join("; ") + "." } : { kind: "good", msg: "Professional, clear, and easy to find." };
  }
  function seeResume(s) { return /see (my |the |attached )?(resume|cv|attached)|refer to (my )?(resume|cv)|on (my )?resume|^\s*(n\/?a|see above)\s*$/i.test(s || ""); }
  function packetSummary(job) {
    var p = S.packet, out = {};
    out.resumeName = fileNameCheck(p.resumeName, "resume");
    var coverNeeded = job && job.docs.cover;
    out.coverNeeded = coverNeeded;
    if (coverNeeded) {
      if (p.hasCover === "no") out.cover = { kind: "stop", msg: "This posting asks for a cover letter. A missing required document is one of the most common reasons an application is set aside without a full read." };
      else if (p.hasCover === "yes") out.cover = fileNameCheck(p.coverName, "cover");
      else out.cover = { kind: "watch", msg: "Tell us whether you have a cover letter ready." };
    } else {
      out.cover = p.hasCover === "yes" ? fileNameCheck(p.coverName, "cover") : { kind: "good", msg: "Not required for this posting. Including a tailored one is still welcome in many settings." };
    }
    var slotsOk = p.resumeSlot === "resume" && (p.hasCover !== "yes" || p.coverSlot === "cover");
    out.slots = !p.resumeSlot ? { kind: "watch", msg: "Choose an upload slot for your resume." } : slotsOk ? { kind: "good", msg: "Each document is where a reviewer expects to find it." } : { kind: "stop", msg: "A document in the wrong slot can look missing. Reviewers often click straight to the Resume or Cover Letter slot and never open Additional Documents." };
    var fieldsBad = seeResume(p.fieldTitle) || seeResume(p.fieldDuties);
    var fieldsEmpty = !p.fieldTitle.trim() || !p.fieldDuties.trim();
    out.fields = fieldsBad ? { kind: "stop", msg: "Writing \"see resume\" or N/A in a form field can leave that field empty in search results and can read as skipping a step. Paste or type the real information." } : fieldsEmpty ? { kind: "watch", msg: "Complete every application field. Some employers search and filter on form fields, not just the resume." } : { kind: "good", msg: "Fields completed in full." };
    var d = Number(p.days);
    out.timing = d <= 4 ? { kind: "good", msg: "Inside the window I recommend: about 72 to 96 hours from posting." } : { kind: "watch", msg: "Later than the first review window, and still worth sending. Consider a short, polite note to the recruiter if you can find one." };
    return out;
  }

  /* ---------------- Scoring (transparent and educational) ---------------- */
  function scoreAll() {
    var job = getJob(), a = analyze(), m = job ? keywordMatch(job) : null, p = packetSummary(job);
    var parts = [];
    // Readability: 25
    var r = 0, rNotes = [];
    if (a.email) r += 5; else rNotes.push("No email address found.");
    if (a.phone) r += 3; else rNotes.push("No phone number found.");
    r += (a.hasEdu ? 3 : 0) + (a.hasExp ? 3 : 0) + (a.hasSkills ? 3 : 0);
    if (a.dates >= 2) r += 3; else rNotes.push("Few dates the system could read.");
    if (!a.specials.length) r += 2; else rNotes.push("Icons or special symbols found.");
    var layoutIssue = a.columns || a.tables || a.images || S.tmpl.photo === "yes" || S.tmpl.columns === "yes" || S.tmpl.graphics === "yes";
    if (!layoutIssue) r += 3; else rNotes.push("Layout features that can confuse parsers or reviewers.");
    parts.push({ key: "Readable to the system", pts: r, max: 25 });
    // Alignment: 35
    var al = m ? Math.round(m.reqRatio * 27 + m.prefRatio * 8) : 0;
    parts.push({ key: "Aligned to the posting", pts: al, max: 35 });
    // Evidence: 15
    var ev = Math.round(Math.min(1, a.metricRatio / 0.5) * 15);
    parts.push({ key: "Backed by evidence", pts: ev, max: 15 });
    // Packet: 15
    function val(c, w) { return c.kind === "good" ? w : c.kind === "watch" ? Math.round(w / 2) : 0; }
    var pk = val(p.resumeName, 4) + val(p.cover, 3) + val(p.slots, 4) + val(p.fields, 4);
    parts.push({ key: "Complete, clean packet", pts: pk, max: 15 });
    // Voice: 10
    var vo = Math.max(0, 10 - a.cliches.length * 2);
    parts.push({ key: "Sounds like a real person", pts: vo, max: 10 });
    var total = parts.reduce(function (s, x) { return s + x.pts; }, 0);
    return { total: total, parts: parts, a: a, m: m, p: p, job: job, passed: knockPassed(job), rNotes: rNotes };
  }

  /* ---------------- File reading (all local) ---------------- */
  function loadScript(src) {
    return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  function readFile(file) {
    var name = file.name || "";
    var ext = (name.split(".").pop() || "").toLowerCase();
    if (ext === "txt") return file.text().then(function (t) { return { text: t, meta: {} }; });
    if (ext === "docx") {
      return (window.mammoth ? Promise.resolve() : loadScript("../assets/vendor/mammoth.browser.min.js")).then(function () {
        return file.arrayBuffer();
      }).then(function (buf) {
        return Promise.all([window.mammoth.extractRawText({ arrayBuffer: buf }), window.mammoth.convertToHtml({ arrayBuffer: buf })]).then(function (r) {
          var html = r[1].value || "";
          return { text: (r[0].value || "").replace(/\n{3,}/g, "\n\n"), meta: { tables: /<table/i.test(html), images: (html.match(/<img/gi) || []).length } };
        });
      });
    }
    if (ext === "pdf") {
      return import("../assets/vendor/pdf.min.js").then(function (pdfjs) {
        pdfjs.GlobalWorkerOptions.workerSrc = "../assets/vendor/pdf.worker.min.js";
        return file.arrayBuffer().then(function (buf) { return pdfjs.getDocument({ data: buf, isEvalSupported: false }).promise; }).then(function (pdf) {
          var pages = [], colLines = 0, totalLines = 0, images = 0;
          var OPS = pdfjs.OPS;
          var imgOps = [OPS.paintImageXObject, OPS.paintInlineImageXObject, OPS.paintImageMaskXObject].filter(function (x) { return x != null; });
          var seq = Promise.resolve();
          for (var p = 1; p <= Math.min(pdf.numPages, 6); p++) {
            (function (pn) {
              seq = seq.then(function () { return pdf.getPage(pn); }).then(function (page) {
                var vw = page.getViewport({ scale: 1 }).width;
                return Promise.all([page.getTextContent(), page.getOperatorList()]).then(function (res) {
                  var items = res[0].items;
                  var out = "";
                  items.forEach(function (it) { out += it.str; out += it.hasEOL ? "\n" : (it.str && !/\s$/.test(it.str) ? " " : ""); });
                  pages.push(out);
                  // column heuristic: group by y and look for wide horizontal gaps
                  var rows = {};
                  items.forEach(function (it) { if (!it.str.trim()) return; var y = Math.round(it.transform[5] / 3); (rows[y] = rows[y] || []).push({ x: it.transform[4], w: it.width || 0 }); });
                  Object.keys(rows).forEach(function (y) {
                    var r = rows[y].sort(function (a, b) { return a.x - b.x; }); totalLines++;
                    for (var i = 1; i < r.length; i++) { if (r[i].x - (r[i - 1].x + r[i - 1].w) > vw * 0.12) { colLines++; break; } }
                  });
                  res[1].fnArray.forEach(function (fn) { if (imgOps.indexOf(fn) >= 0) images++; });
                });
              });
            })(p);
          }
          return seq.then(function () {
            var text = pages.join("\n\n").replace(/[ \t]+\n/g, "\n");
            var chars = text.replace(/\s/g, "").length;
            return { text: text, meta: { pages: pdf.numPages, columns: totalLines > 8 && colLines / totalLines > 0.25, images: images, scanned: chars < 120 * Math.min(pdf.numPages, 6) } };
          });
        });
      });
    }
    return Promise.reject(new Error("unsupported"));
  }

  /* ---------------- Go deeper: TTW resources by step ---------------- */
  var IMG = "../assets/img/";
  var GO = {
    "Myths and truths": [
      { id: "gps", why: "Ready for the whole picture of using AI in a job search without losing your voice? The free toolkit is built on the GPS Principle: AI navigates, you drive." }
    ],
    "The posting": [
      { id: "firstsearch", why: "New to all of this? This free guide walks through a first job search in six stages, from reading postings to tracking applications." },
      { id: "plot", why: "Not sure how your experience connects to a posting? Plot Twist helps you find the golden thread and inventory your transferable skills." }
    ],
    "The template trap": [
      { id: "ync", why: "Ready to rebuild? Your Next Chapter walks you step by step to a clean, finished resume, cover letter, and LinkedIn profile." }
    ],
    "The sameness test": [
      { id: "plot", why: "The details only you can tell are your golden thread. Plot Twist helps you find them and turn them into a pitch that sounds like you." },
      { id: "cef", why: "Using AI? Check anything it gives you through five lenses, including authenticity and privacy, before it goes on your resume." }
    ],
    "Your application packet": [
      { id: "cctp", why: "For women: Show Up and Stand Out, one of the six workbooks in this series, covers resumes, LinkedIn, interview stories, and your wellbeing during the search." }
    ],
    "The queue": [
      { id: "cpr", why: "Waiting in a queue you cannot see is exhausting. Job Search CPR is a care plan for the search itself." },
      { id: "detox", why: "For the days the waiting drains you, this free grounding workbook helps you steady your energy." }
    ],
    "If you hear no": [
      { id: "hggh", why: "If a hard job or a hard search has shaken your confidence, this guide pairs healing with your next steps, at your own pace." },
      { id: "whole", why: "Free, gentle, and built for anyone returning to work after burnout or a harmful workplace." },
      { id: "unveil", why: "Come back to who you are. The free UNVEIL assessment is a place to start." }
    ]
  };
  function goDeeper(label) {
    var items = GO[label];
    return items && window.TTW ? window.TTW.panel(items, IMG) : "";
  }
  function personalShelf(sc) {
    var picks = [], seen = {};
    function add(id, why) { if (!seen[id]) { seen[id] = 1; picks.push({ id: id, why: why }); } }
    if (!sc.passed) add("hggh", "A screening mismatch is information about fit, not your worth. This guide helps you get clear on roles that fit your life.");
    var ev = sc.parts[2], vo = sc.parts[4], al = sc.parts[1], rd = sc.parts[0], pk = sc.parts[3];
    if (ev.pts / ev.max < 0.6 || vo.pts / vo.max < 0.6) add("plot", "Your coaching questions point to evidence and voice. Plot Twist is built for exactly that: your skills, your story, your words.");
    if (rd.pts / rd.max < 0.8 || pk.pts / pk.max < 0.8) add("ync", "Your coaching questions point to clean, complete materials. Your Next Chapter helps you finish them step by step.");
    if (al.pts / al.max < 0.6) add("firstsearch", "Targeting takes practice. This free guide shows how to read postings and choose roles where your real experience lines up.");
    add("gps", "Keep AI in the passenger seat with free prompts built on the GPS Principle.");
    add("cpr", "However this score landed, take care of yourself through the search. Job Search CPR is your care plan.");
    return picks.slice(0, 4);
  }

  /* ---------------- Steps ---------------- */
  var STEPS = [
    { label: "Welcome", render: stepWelcome },
    { label: "Myths and truths", render: stepMyths },
    { label: "The posting", render: stepPosting, ready: function () { return S.jobId && (S.jobId !== "custom" || S.customJD.trim().length > 200); }, need: "Choose a posting, or paste one that is at least a few sentences long." },
    { label: "Screening questions", render: stepScreen, ready: function () { return knockAnswered(getJob()); }, need: "Answer each screening question to continue." },
    { label: "Your resume", render: stepResume, ready: function () { return S.resume.text.trim().length > 40; }, need: "Add a resume (yours or the sample) to continue." },
    { label: "The parse view", render: stepParse },
    { label: "The template trap", render: stepTemplate, ready: function () { return S.tmpl.photo && S.tmpl.columns && S.tmpl.graphics && S.tmpl.template; }, need: "Answer the four questions about your layout to continue." },
    { label: "Alignment check", render: stepAlign },
    { label: "The sameness test", render: stepSame },
    { label: "The cover letter check", render: stepCover },
    { label: "Your application packet", render: stepPacket, ready: function () { return S.packet.resumeName && S.packet.resumeSlot && S.packet.hasCover && (S.packet.hasCover === "no" || (S.packet.coverName && S.packet.coverSlot)); }, need: "Name your files and choose an upload slot for each document." },
    { label: "The queue", render: stepQueue },
    { label: "The recruiter scan", render: stepScan },
    { label: "Results and revision coach", render: stepResults },
    { label: "If you hear no", render: stepNo }
  ];

  function stepShell(i, title, body, opts) {
    opts = opts || {};
    var prev = i > 0 ? '<button class="btn btn-outline" type="button" data-go="' + (i - 1) + '"><span aria-hidden="true">&larr;</span> Back</button>' : "<span></span>";
    var next = i < STEPS.length - 1 ? '<button class="btn btn-gold" type="button" data-next>' + (opts.nextLabel || "Continue") + ' <span aria-hidden="true">&rarr;</span></button>' : "";
    return '<article class="step" aria-labelledby="step-title"><p class="step-kicker"><span class="chev" aria-hidden="true"></span> Step ' + (i + 1) + " of " + STEPS.length + "</p>" +
      '<h2 id="step-title" tabindex="-1">' + title + "</h2>" + body + goDeeper(STEPS[i].label) +
      '<p class="sr-only" id="need-msg" aria-live="assertive"></p>' +
      '<div class="step-nav no-print">' + prev + next + "</div></article>";
  }

  function stepWelcome(i) {
    var html = '<p class="lede">In about 20 to 30 minutes, you will follow one application from the moment you click Apply to the moment a person reads it.</p>' +
      '<div class="grid-2" style="gap:1rem;margin:1.5rem 0">' +
      '<div class="note"><strong>You will</strong><ol style="margin:0.3rem 0 0;padding-left:1.2rem"><li>Separate ATS myths from what actually happens</li><li>Answer screening questions and see how knockouts work</li><li>Watch a parser read your resume as plain text</li><li>Check your alignment, your files, and your timing</li><li>See where you land in a queue of 150 fictional applicants</li><li>Leave with coaching questions and an action plan</li></ol></div>' +
      '<div class="note good"><strong>Your privacy</strong><p>Your resume is read inside this browser tab only. Nothing is uploaded to a server, saved, or tracked. When you close or refresh the tab, it is gone. If you would rather not use your own resume, there is a fictional sample you can use instead.</p></div></div>' +
      '<div class="note"><strong>Who this is for</strong><p>Early career job seekers, students, recent graduates, career changers, and the career advisors who support them. <a href="#advisor-guide">Advisors, read the guide</a>.</p></div>' +
      chair("<p>I have sat in the recruiter's chair for years, and I still volunteer as one. I built this so you can see what I see. Not to scare you. To take the mystery out of it, so you can put your energy where it actually matters.</p><p>Megan O'Connor, SHRM-CP, CPRW</p>") +
      '<p class="fictional">This is an educational simulation, not a real applicant tracking system. Real systems are configured differently by every employer. All employers, postings, and applicants are fictional.</p>';
    return stepShell(i, "Welcome. Let's go behind the queue.", html, { nextLabel: "Let's begin" });
  }

  function stepMyths(i) {
    var cards = D.myths.map(function (m, k) {
      return '<div class="myth" id="myth-' + k + '"><span class="myth-label">Myth</span><p class="myth-text">' + esc(m.myth) + '</p>' +
        '<button class="reveal" type="button" aria-expanded="false" aria-controls="truth-' + k + '">Reveal the truth</button>' +
        '<div class="truth" id="truth-' + k + '" hidden><span class="truth-label">What actually happens</span><p>' + esc(m.truth) + '</p><small>Source: ' + esc(m.src) + "</small></div></div>";
    }).join("");
    var html = '<p class="lede">An applicant tracking system, or ATS, is software employers use to collect, organize, search, and move applications through a hiring process. It is a filing cabinet with a search bar, set up differently by every employer. It is not a robot judge.</p>' +
      '<p>Tap each myth to reveal what actually happens. Full sources are listed in APA format at the bottom of this page.</p>' +
      '<p class="fictional" style="font-style:normal"><strong>Research last reviewed:</strong> ' + esc(D.lastReviewed) + '. Hiring technology changes quickly, so these findings are checked and updated regularly.</p>' +
      '<div class="myths">' + cards + "</div>" +
      '<p style="margin-top:1rem"><button class="btn btn-outline btn-small" type="button" id="reveal-all">Reveal all</button></p>' +
      chair("<p>Here is what I wish every job seeker knew. When I recruited, I reviewed every application before a single rejection went out, not only the ones the system ranked first. Not every employer works that way, and that is exactly why a clear, honest application matters.</p>");
    return stepShell(i, "Myths and truths about the ATS", html);
  }

  function stepPosting(i) {
    var cards = D.jobs.map(function (j) {
      return '<div class="job-card"><input type="radio" name="job" id="job-' + j.id + '" value="' + j.id + '"' + (S.jobId === j.id ? " checked" : "") + '>' +
        '<label for="job-' + j.id + '"><span class="jt">' + esc(j.title) + '</span><span class="jc">' + esc(j.company) + " &middot; " + esc(j.location) + '</span><span class="js">' + esc(j.summary) + "</span></label></div>";
    }).join("") +
      '<div class="job-card"><input type="radio" name="job" id="job-custom" value="custom"' + (S.jobId === "custom" ? " checked" : "") + '>' +
      '<label for="job-custom"><span class="jt">Paste a real posting</span><span class="jc">Any job you are considering</span><span class="js">Paste the full text of a posting. The simulation will pull out common skills and likely screening questions. It is less precise than the samples, and it never leaves your browser.</span></label></div>';
    var html = '<p class="lede">Every application starts with a posting. Choose one of four fictional entry level postings, or paste a real one you are considering.</p>' +
      '<fieldset><legend>Choose a job posting</legend><div class="jobs">' + cards + "</div></fieldset>" +
      '<div id="posting-detail"></div>' +
      chair("<p>Read the whole posting twice. The first time, ask yourself, can I do this job? The second time, notice the words they repeat. Those repeated words are telling you what they care about most.</p>");
    return stepShell(i, "The posting", html);
  }
  function postingDetail() {
    var box = $("#posting-detail"); if (!box) return;
    if (S.jobId === "custom") {
      box.innerHTML = '<div class="field"><label for="custom-title">Job title (optional)</label><input type="text" id="custom-title" value="' + esc(S.customTitle) + '" autocomplete="off"></div>' +
        '<div class="field"><label for="custom-jd">Paste the full job posting</label><span class="hint" id="custom-jd-hint">Include the duties, requirements, and preferred qualifications. Remove anything personal.</span><textarea id="custom-jd" aria-describedby="custom-jd-hint" style="font-family:inherit">' + esc(S.customJD) + "</textarea></div>";
      $("#custom-jd").addEventListener("input", function (e) { S.customJD = e.target.value; S.knock = {}; });
      $("#custom-title").addEventListener("input", function (e) { S.customTitle = e.target.value; });
      return;
    }
    var j = getJob(); if (!j) { box.innerHTML = ""; return; }
    function ul(a) { return "<ul>" + a.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; }
    box.innerHTML = '<div class="posting"><div class="posting-head"><h3>' + esc(j.title) + "</h3><p>" + esc(j.company) + " &middot; " + esc(j.location) + " &middot; " + esc(j.type) + '</p></div><div class="posting-body"><p>' + esc(j.summary) + "</p><h4>What you will do</h4>" + ul(j.duties) + "<h4>Required</h4>" + ul(j.requiredText) + "<h4>Preferred</h4>" + ul(j.preferredText) +
      "<h4>How to apply</h4><p>Submit a resume" + (j.docs.cover ? " and a cover letter" : "") + ' through our online application.</p><p class="fictional">Fictional employer and posting, created for learning.</p></div></div>';
  }

  function stepScreen(i) {
    var j = getJob();
    var qs = j.knockouts.map(function (k, n) {
      var opts = k.options.map(function (o, m) {
        var id = "ko-" + n + "-" + m;
        return '<label class="choice" for="' + id + '"><input type="radio" name="ko-' + n + '" id="' + id + '" value="' + esc(o) + '"' + (S.knock[n] === o ? " checked" : "") + "> " + esc(o) + "</label>";
      }).join("");
      return '<fieldset><legend>' + (n + 1) + ". " + esc(k.q) + "</legend>" + opts + '<div class="ko-result" id="ko-res-' + n + '" aria-live="polite"></div></fieldset>';
    }).join("");
    var html = '<p class="lede">Before anyone reads your resume, many applications ask screening questions. Employers decide which answers move forward. These are often called knockout questions.</p>' +
      '<div class="note watch"><strong>Answer as yourself, honestly.</strong><p>This is practice. Choose the answer that is true for you. You will see how each answer would be handled.</p></div>' + qs +
      '<div id="ko-summary" aria-live="polite"></div>' +
      chair("<p>Knockout questions are where I watched strong candidates disappear, and usually not because they were unqualified. They rushed, missed the word OR, or answered no to customer service experience after waiting tables for three years. Slow down here.</p><p>And never stretch the truth. An honest no protects you from a job that will not fit your life.</p><p>One more thing from my side of the table. When I saw a high number of candidates screened out by one question, I treated it as a red flag about my own process, not about them. I would go through my own system as a fake candidate to find what was confusing. If a question here confuses you, that tells you something about the question, not about you.</p>");
    return stepShell(i, "Screening questions", html);
  }
  function updateKnock() {
    var j = getJob(); if (!j) return;
    j.knockouts.forEach(function (k, n) {
      var box = $("#ko-res-" + n); if (!box) return;
      var a = S.knock[n];
      if (!a) { box.innerHTML = ""; return; }
      var ok = k.pass.indexOf(a) >= 0;
      box.innerHTML = '<div class="note ' + (ok ? "good" : "watch") + '"><strong>' + (ok ? "This answer moves forward in this simulation." : "This answer would likely route the application to a group that does not meet a stated requirement.") + "</strong><p>" + esc(k.why) + "</p></div>";
    });
    var sum = $("#ko-summary");
    if (sum && knockAnswered(j)) {
      sum.innerHTML = knockPassed(j) ? '<div class="note good"><strong>You cleared the screening questions.</strong><p>Your application moves on to the parser.</p></div>' :
        '<div class="note"><strong>One or more answers did not meet a stated requirement.</strong><p>In many real systems, that would end this application for this role. Keep going anyway. You will still learn how the rest of the process reads your materials, and you will see this reflected honestly in the queue.</p></div>';
    }
  }

  function stepResume(i) {
    var src = S.resume.source;
    var html = '<p class="lede">Now add the resume you would send. Choose whichever option feels right.</p>' +
      '<div class="tabs" role="tablist" aria-label="How to add a resume">' +
      '<button type="button" role="tab" id="tab-upload" aria-controls="panel-upload" aria-selected="' + (src !== "paste" && src !== "sample") + '">Upload a file</button>' +
      '<button type="button" role="tab" id="tab-paste" aria-controls="panel-paste" aria-selected="' + (src === "paste") + '">Paste text</button>' +
      '<button type="button" role="tab" id="tab-sample" aria-controls="panel-sample" aria-selected="' + (src === "sample") + '">Use the sample resume</button></div>' +
      '<div role="tabpanel" id="panel-upload" aria-labelledby="tab-upload"' + (src === "paste" || src === "sample" ? " hidden" : "") + '>' +
      '<div class="dropzone" id="dropzone"><p><strong>Drop a PDF, Word (.docx), or text file here</strong><br>or choose one from your device.</p><label for="file-in" class="sr-only">Choose a resume file</label><input type="file" id="file-in" accept=".pdf,.docx,.txt"><p class="fictional" style="margin-top:0.8rem">Read on your device only. Not uploaded anywhere.</p></div>' +
      '<div id="file-status" aria-live="polite"></div></div>' +
      '<div role="tabpanel" id="panel-paste" aria-labelledby="tab-paste"' + (src === "paste" ? "" : " hidden") + '>' +
      '<div class="field"><label for="paste-in">Paste your resume text</label><span class="hint" id="paste-hint">Pasting skips the parser, so you will not see layout problems. Uploading your actual file is the better test when you can.</span><textarea id="paste-in" aria-describedby="paste-hint">' + (src === "paste" ? esc(S.resume.text) : "") + "</textarea></div></div>" +
      '<div role="tabpanel" id="panel-sample" aria-labelledby="tab-sample"' + (src === "sample" ? "" : " hidden") + '>' +
      '<p>Jordan Rivera is a fictional recent graduate. The sample includes several common early career habits on purpose, so there is plenty to learn from.</p>' +
      '<button class="btn btn-ink" type="button" id="use-sample">Load the sample resume</button><div id="sample-status" aria-live="polite"></div></div>' +
      '<div id="resume-loaded"></div>' +
      chair("<p>Use the version you would actually send. Not the one you plan to fix someday. That is the one we can learn the most from.</p>");
    return stepShell(i, "Your resume", html);
  }
  function resumeLoadedNote() {
    var box = $("#resume-loaded"); if (!box) return;
    if (!S.resume.text.trim()) { box.innerHTML = ""; return; }
    var label = S.resume.source === "sample" ? "the sample resume (Jordan Rivera)" : S.resume.fileName ? S.resume.fileName : "your pasted text";
    box.innerHTML = '<div class="note good"><strong>Ready.</strong><p>Loaded ' + esc(label) + ". Continue when you are ready to see what the parser sees.</p></div>";
  }
  function setResume(text, source, fileName, meta) {
    S.resume = { text: text || "", source: source, fileName: fileName || "", meta: meta || {} };
    if (fileName && !S.packet.resumeName) S.packet.resumeName = fileName;
    if (source === "sample" && !S.packet.resumeName) S.packet.resumeName = "resume final v2.pdf";
    resumeLoadedNote();
  }

  function stepParse(i) {
    var a = analyze(), meta = S.resume.meta || {};
    var plain = esc(S.resume.text);
    a.specials.forEach(function (ch) { plain = plain.split(esc(ch)).join('<span class="flag">' + esc(ch) + "</span>"); });
    if (a.email) plain = plain.replace(esc(a.email), "<mark>" + esc(a.email) + "</mark>");
    if (a.phone) plain = plain.replace(esc(a.phone), "<mark>" + esc(a.phone) + "</mark>");
    function row(k, v) { return "<tr><th scope=\"row\">" + k + "</th><td>" + (v ? esc(v) : '<span class="pill stop">Not found</span>') + "</td></tr>"; }
    var table = '<table class="fields-table"><caption class="sr-only">Fields the simulated parser extracted</caption><tbody>' +
      row("Name (first line)", a.name) + row("Email", a.email) + row("Phone", a.phone) + row("City and state", a.location) + row("LinkedIn", a.linkedin) +
      "<tr><th scope=\"row\">Sections recognized</th><td>" + (a.sections.length ? esc(a.sections.join(", ")) : '<span class="pill stop">None</span>') + "</td></tr>" +
      "<tr><th scope=\"row\">Dates recognized</th><td>" + a.dates + "</td></tr>" +
      "<tr><th scope=\"row\">Words</th><td>" + a.words + "</td></tr></tbody></table>";
    var checks = "";
    checks += a.email && a.phone ? checkRow("good", "Contact information is readable.", " The system found an email and phone number in the body of the document.") : checkRow("stop", "Contact information is missing or unreadable.", " Some systems skip text in headers, footers, text boxes, and images. Put your name, email, and phone in the main body as plain text.");
    checks += a.hasExp && a.hasEdu ? checkRow("good", "Standard section headings.", " Headings like Education, Experience, and Skills help a parser sort your information and help a human find it fast.") : checkRow("watch", "Some standard headings were not recognized.", " Creative headings such as \"My Journey\" can confuse a parser. Use plain labels: Education, Experience, Skills, Leadership, Projects.");
    if (meta.scanned) checks += checkRow("stop", "Very little text could be read from this PDF.", " It may be a scanned image or exported as a picture. Many systems cannot read text inside images. Export your resume directly from your word processor instead.");
    if (a.columns) checks += checkRow("stop", "This file looks like it uses columns.", " Notice the plain text on the left. Many parsers read straight across the page, so two columns can blend into scrambled lines. A single column reads cleanly everywhere.");
    if (a.tables) checks += checkRow("watch", "Tables were found.", " Text inside tables does not always come through in the right order. A single column without tables is safest.");
    if (a.images) checks += checkRow("watch", "Images or graphics were found (" + a.images + ").", " A parser cannot read words inside pictures, icons, or skill bars. If one of these is a photo, see the next step.");
    if (a.specials.length) checks += checkRow("watch", "Icons or special symbols were found.", " These characters are highlighted in red on the left: " + esc(a.specials.join(" ")) + ". Icon fonts and symbols can turn into boxes or disappear. Simple round bullets and plain words are safer.");
    if (a.tooShort && !meta.scanned) checks += checkRow("watch", "This resume is quite short.", " That may be fine for a first job. Make sure each experience includes what you did and how it went.");
    if (S.resume.source === "paste") checks += checkRow("neutral", "You pasted text, so layout was not tested.", " To see how your real file reads, go back and upload the PDF or Word document you would send.");
    var html = '<p class="lede">This is roughly what a parser pulls out of your file: plain text, in the order it reads it, with no fonts, colors, or design. Then it tries to sort that text into fields.</p>' +
      '<div class="parse-grid"><div><h3 style="margin-top:0">What the system reads</h3><div class="plain" tabindex="0" role="region" aria-label="Plain text extracted from your resume">' + (plain || "(No text found)") + '</div></div><div><h3 style="margin-top:0">What it filled in</h3>' + table + "</div></div>" +
      "<h3>What this tells us</h3>" + checks +
      chair("<p>This plain text view is close to what I would see when I clicked into an application in many systems. If your contact information is missing here, or your jobs are scrambled together, the system was not being cruel. It simply could not read the design.</p>");
    return stepShell(i, "The parse view", html);
  }

  function stepTemplate(i) {
    var a = analyze();
    function q(key, text, hint) {
      var v = S.tmpl[key];
      return '<fieldset><legend>' + text + "</legend>" + (hint ? '<p class="hint" style="margin:0 0 0.4rem;color:var(--gray);font-size:0.92rem">' + hint + "</p>" : "") +
        ["yes", "no", "unsure"].map(function (o) { var id = "t-" + key + "-" + o; return '<label class="choice" for="' + id + '"><input type="radio" name="t-' + key + '" id="' + id + '" value="' + o + '"' + (v === o ? " checked" : "") + "> " + { yes: "Yes", no: "No", unsure: "Not sure" }[o] + "</label>"; }).join("") + "</fieldset>";
    }
    var detected = [];
    if (a.columns) detected.push("columns"); if (a.images) detected.push("images or graphics"); if (a.tables) detected.push("tables");
    var html = '<p class="lede">Design choices can quietly work against you, with the parser and with the person. Answer these about the resume you would send.</p>' +
      (detected.length ? '<div class="note watch"><strong>From your file</strong><p>The parser detected: ' + esc(detected.join(", ")) + ".</p></div>" : "") +
      q("photo", "Does your resume include a photo of you?") +
      q("columns", "Does it use two or more columns or a sidebar?") +
      q("graphics", "Does it use icons, skill bars, charts, or colored graphic blocks?") +
      q("template", "Did it start from a heavily designed template, the kind sold on online marketplaces or built in a design app?", "There is nothing wrong with using a template. Some are built for looks, not for reading.") +
      '<div id="tmpl-feedback" aria-live="polite"></div>' +
      chair("<p>Where I recruited, we could not consider applications that included a photo, because of bias concerns. I also watched beautifully designed resumes lose out to simple ones, over and over.</p><p>Black and white. One column. A clean, readable font. No typos. Simple is not boring. Simple is readable.</p>") +
      '<details><summary>Applying outside the United States?</summary><p>Norms differ by country. In some places, a photo and personal details are expected on a CV. In the United States, most employers prefer no photo, no age, and no marital status. If you are applying internationally, research the norms for that country and that employer, and ask a career advisor who knows the region.</p></details>';
    return stepShell(i, "The template trap", html);
  }
  function tmplFeedback() {
    var box = $("#tmpl-feedback"); if (!box) return;
    var t = S.tmpl, out = "";
    if (t.photo === "yes") out += checkRow("stop", "Remove the photo for U.S. applications.", " Many U.S. employers set aside resumes with photos to protect against bias. Let your experience introduce you.");
    if (t.columns === "yes") out += checkRow("stop", "Move to a single column.", " Columns and sidebars are among the most common causes of scrambled parsing. Put skills in their own section near the bottom instead of a sidebar.");
    if (t.graphics === "yes") out += checkRow("watch", "Replace graphics with words.", " A skill bar cannot tell a reviewer what you did. A sentence can: \"Built weekly reports in Excel using pivot tables.\"");
    if (t.template === "yes") out += checkRow("watch", "Consider rebuilding in a plain document.", " Copy your words into a blank document with one column, clear headings, and one readable font. Many career centers offer simple, tested templates.");
    if (!out && t.photo && t.columns && t.graphics && t.template) out = checkRow("good", "Clean and readable.", " Your layout choices make it easy for both systems and people to read you.");
    box.innerHTML = out;
  }

  function stepAlign(i) {
    var j = getJob(), m = keywordMatch(j), a = analyze();
    function chips(list) { return '<div class="chips">' + list.map(function (k) { return '<span class="chip ' + (k.hit ? "hit" : "miss") + '">' + (k.hit ? '<span aria-hidden="true">&#10003;</span><span class="sr-only">Found:</span> ' : '<span class="sr-only">Not found:</span>') + esc(k.label) + "</span>"; }).join("") + "</div>"; }
    var reqPct = Math.round(m.reqRatio * 100), prefPct = Math.round(m.prefRatio * 100);
    var evPct = Math.round(a.metricRatio * 100);
    var html = '<p class="lede">Many systems let a recruiter search or sort applications by how closely they match the posting. Here is how your resume lines up with <strong>' + esc(j.title) + "</strong>.</p>" +
      (j.custom ? '<div class="note"><strong>Using your pasted posting</strong><p>Skills were pulled automatically using a common skills list, so a few may be missing or imperfect. Read the posting yourself, too.</p></div>' : "") +
      "<h3>Required qualifications</h3>" +
      '<div class="meter-label"><span>' + m.reqHits + " of " + m.req.length + " found</span><span>" + reqPct + '%</span></div><div class="meter" role="img" aria-label="' + reqPct + ' percent of required terms found"><i style="width:' + reqPct + '%"></i></div>' + chips(m.req) +
      "<h3>Preferred qualifications</h3>" +
      '<div class="meter-label"><span>' + m.prefHits + " of " + m.pref.length + " found</span><span>" + prefPct + '%</span></div><div class="meter" role="img" aria-label="' + prefPct + ' percent of preferred terms found"><i style="width:' + prefPct + '%"></i></div>' + chips(m.pref) +
      "<h3>Evidence</h3>" +
      "<p>Of the " + a.bullets.length + " bullet points the system found, " + a.metricBullets.length + " include a number, such as how many, how often, how much, or how fast.</p>" +
      '<div class="meter-label"><span>Bullets with a number</span><span>' + evPct + '%</span></div><div class="meter" role="img" aria-label="' + evPct + ' percent of bullets include a number"><i style="width:' + evPct + '%"></i></div>' +
      '<div class="note"><strong>How to read this</strong><p>A missing term only matters if it describes something you have truly done. If it does, name it in plain words where it happened. If it does not, leave it off and be ready to say how you would learn it. Never add a skill you cannot defend in an interview.</p></div>' +
      chair("<p>Matching words is not the goal. Telling the truth in the employer's language is. If a keyword describes something you have genuinely done, say it clearly. If it does not, leave it off. I would rather meet an honest beginner than an impressive stranger who cannot explain their own resume.</p>");
    return stepShell(i, "Alignment check", html);
  }

  function stepSame(i) {
    var a = analyze();
    var list = a.cliches.length ? a.cliches.map(function (c) { return '<div class="coach-q"><p class="cq-area">Found: ' + esc(c.phrase) + "</p><p>" + esc(c.ask) + "</p></div>"; }).join("") :
      '<div class="note good"><strong>No common stock phrases found.</strong><p>Your wording does not lean on the phrases that show up again and again in a stack of applications.</p></div>';
    var html = '<p class="lede">AI tools and popular templates tend to produce the same polished phrases. One sounds fine. Fifty in a row sound like no one.</p>' +
      chair("<p>In one stack of about 150 applicants, I counted 40 to 50 that used the same template, the same font, and nearly the same bullet points. AI made them polished, and it also made them invisible.</p><p>The details only you can tell, the place, the people, the problem you solved, are the ones that made me stop scrolling.</p>") +
      "<h3>The cliche check</h3><p>The simulation looked for phrases reviewers see constantly. For each one found, here is a question to ask yourself instead of a replacement phrase. The answer should be your own.</p>" + list +
      '<h3>The sameness test</h3><p>Read your summary and your top three bullets out loud. Then ask:</p><ol><li>Could another applicant paste these exact words onto their resume and have them still be true?</li><li>Is there a name, a number, a place, or a moment in each one that belongs only to you?</li><li>Would you use these words if you were telling a friend about the job?</li></ol>' +
      '<div class="note"><strong>About AI</strong><p>Using AI to think, brainstorm, or check your work can be part of an ethical process. Letting it write a version of you that you cannot defend is where applications start to sound the same. The governing question is simple: could you defend every word of this in an interview?</p></div>';
    return stepShell(i, "The sameness test", html);
  }

  function stepCover(i) {
    var j = getJob(), src = S.cover.source;
    var html = '<p class="lede">Many applications ask for a cover letter, and the ones that don\'t often still welcome one. A strong letter does one job your resume can\'t: it tells the story behind your evidence and why <em>this</em> employer.</p>' +
      (j && j.docs.cover ? '<div class="note watch"><strong>This posting asks for a cover letter.</strong><p>Leaving out a required document is one of the most common reasons an application is set aside.</p></div>' : '<div class="note"><strong>Optional for this posting.</strong><p>You can skip this step, or check a letter you plan to use elsewhere.</p></div>') +
      '<div class="tabs" role="tablist" aria-label="How to add a cover letter">' +
      '<button type="button" role="tab" id="ctab-upload" aria-controls="cpanel-upload" aria-selected="' + (src !== "paste" && src !== "sample") + '">Upload a file</button>' +
      '<button type="button" role="tab" id="ctab-paste" aria-controls="cpanel-paste" aria-selected="' + (src === "paste") + '">Paste text</button>' +
      '<button type="button" role="tab" id="ctab-sample" aria-controls="cpanel-sample" aria-selected="' + (src === "sample") + '">Use the sample letter</button></div>' +
      '<div role="tabpanel" id="cpanel-upload" aria-labelledby="ctab-upload"' + (src === "paste" || src === "sample" ? " hidden" : "") + '><div class="dropzone" id="cdropzone"><p><strong>Drop a PDF, Word (.docx), or text file here</strong><br>or choose one from your device.</p><label for="cfile-in" class="sr-only">Choose a cover letter file</label><input type="file" id="cfile-in" accept=".pdf,.docx,.txt"><p class="fictional" style="margin-top:0.8rem">Read on your device only. Not uploaded anywhere.</p></div><div id="cfile-status" aria-live="polite"></div></div>' +
      '<div role="tabpanel" id="cpanel-paste" aria-labelledby="ctab-paste"' + (src === "paste" ? "" : " hidden") + '><div class="field"><label for="cpaste-in">Paste your cover letter</label><textarea id="cpaste-in" style="font-family:inherit">' + (src === "paste" ? esc(S.cover.text) : "") + "</textarea></div></div>" +
      '<div role="tabpanel" id="cpanel-sample" aria-labelledby="ctab-sample"' + (src === "sample" ? "" : " hidden") + '><p>A fictional letter from Jordan Rivera, written with common habits on purpose.</p><button class="btn btn-ink" type="button" id="cuse-sample">Load the sample letter</button></div>' +
      '<div id="cover-results" aria-live="polite"></div>' +
      chair("<p>When I read a cover letter, I am looking for one thing a resume can't give me: proof that you chose us. Name the company. Name the role. Tell me one true story that connects what you've done to what we need.</p><p>Three short paragraphs that sound like you will always beat one page of polished phrases that could belong to anyone.</p>");
    return stepShell(i, "The cover letter check", html, { nextLabel: S.cover.text ? "Continue" : "Continue (or skip)" });
  }
  function renderCoverResults() {
    var box = $("#cover-results"); if (!box) return;
    var j = getJob(), c = coverAnalyze(j);
    if (!c) { box.innerHTML = ""; return; }
    if (!S.packet.hasCover) S.packet.hasCover = "yes";
    if (!S.packet.coverName && S.cover.fileName) S.packet.coverName = S.cover.fileName;
    box.innerHTML = "<h3>What a reviewer notices</h3>" + coverChecks(c, j);
  }

  function stepPacket(i) {
    var j = getJob(), p = S.packet;
    function slotSel(id, val) {
      return '<select id="' + id + '"><option value="">Choose a slot</option>' +
        [["resume", "Resume / CV"], ["cover", "Cover Letter"], ["additional", "Additional Documents"]].map(function (o) { return '<option value="' + o[0] + '"' + (val === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>";
    }
    var html = '<p class="lede">Your documents arrive as a packet: files, upload slots, and form fields. Small details here shape the first impression before anyone reads a word.</p>' +
      '<div class="mock-form"><div class="mf-head"><span>Application: ' + esc(j.title) + "</span><span>" + esc(j.company) + "</span></div><div class=\"mf-body\">" +
      "<h3>1. Name your files</h3>" +
      '<div class="field"><label for="p-rname">Resume file name, exactly as it is saved</label><span class="hint" id="p-rname-hint">Example: Jordan_Rivera_Resume.pdf</span><input type="text" id="p-rname" aria-describedby="p-rname-hint" value="' + esc(p.resumeName) + '" autocomplete="off"><div id="p-rname-res" aria-live="polite"></div></div>' +
      '<fieldset><legend>This posting ' + (j.docs.cover ? "<strong>requires</strong> a cover letter" : "does not require a cover letter") + ". Do you have one ready?</legend>" +
      ["yes", "no"].map(function (o) { return '<label class="choice" for="p-hc-' + o + '"><input type="radio" name="p-hc" id="p-hc-' + o + '" value="' + o + '"' + (p.hasCover === o ? " checked" : "") + "> " + (o === "yes" ? "Yes" : "No") + "</label>"; }).join("") + "</fieldset>" +
      '<div id="p-cover-wrap"' + (p.hasCover === "yes" ? "" : " hidden") + '><div class="field"><label for="p-cname">Cover letter file name</label><span class="hint" id="p-cname-hint">Example: Jordan_Rivera_Cover_Letter.pdf</span><input type="text" id="p-cname" aria-describedby="p-cname-hint" value="' + esc(p.coverName) + '" autocomplete="off"><div id="p-cname-res" aria-live="polite"></div></div></div>' +
      "<h3>2. Upload each document to a slot</h3>" +
      '<div class="field"><label for="p-rslot">Where does your resume go?</label>' + slotSel("p-rslot", p.resumeSlot) + "</div>" +
      '<div class="field" id="p-cslot-wrap"' + (p.hasCover === "yes" ? "" : " hidden") + '><label for="p-cslot">Where does your cover letter go?</label>' + slotSel("p-cslot", p.coverSlot) + "</div>" +
      '<div id="p-slot-res" aria-live="polite"></div>' +
      "<h3>3. Complete the application fields</h3>" +
      '<div class="field"><label for="p-ftitle">Most recent job title</label><input type="text" id="p-ftitle" value="' + esc(p.fieldTitle) + '" autocomplete="off"></div>' +
      '<div class="field"><label for="p-fduties">Describe your duties in this role</label><textarea id="p-fduties" style="min-height:110px;font-family:inherit">' + esc(p.fieldDuties) + '</textarea></div><div id="p-field-res" aria-live="polite"></div>' +
      "</div></div>" +
      "<h3>4. Timing</h3><p>How long after the posting went live would you submit?</p>" +
      '<div class="timeline" aria-hidden="true"><div class="tl-track"></div><div class="tl-sweet" style="left:0;width:' + (4 / 14 * 100) + '%"></div><div class="tl-you" id="tl-you" style="left:' + (p.days / 14 * 100) + '%"></div><div class="tl-labels"><span>Posted</span><span>Day 4</span><span>Day 7</span><span>Day 14</span></div></div>' +
      '<label for="p-days" class="sr-only">Days after posting</label><input type="range" id="p-days" min="0" max="14" step="1" value="' + p.days + '" aria-valuetext="' + p.days + ' days after posting">' +
      '<p id="p-days-out" aria-live="polite"></p>' +
      '<div class="note"><strong>Why the early window matters</strong><p>Applications pile up fast. A Federal Reserve Bank of St. Louis analysis of nearly 80 million applications found that 41 percent arrived within 48 hours of posting and 56 percent within 96 hours (Restrepo-Echavarría &amp; Samaniego de la Parra, 2017). That data came mostly from technology, finance, engineering, and other professional roles, so your field may move differently.</p></div>' +
      chair("<p>File names, upload slots, and form fields feel small. They are not small to the person opening 150 files. A file called resume final v2 (1) sitting in the cover letter slot tells me a story before I read a word.</p><p>And please, never type \"see resume\" in an application field. Some systems search those fields, and to a reviewer it can read like a skipped step.</p>") +
      chair("<p>My recommendation on timing: submit within about 72 to 96 hours of a posting going live. That gives you time to tailor your materials and still land in the first review. If you find a great posting on day ten, apply anyway. Late is not the same as never.</p>");
    return stepShell(i, "Your application packet", html);
  }
  function updatePacket() {
    var p = S.packet, j = getJob(), ps = packetSummary(j);
    function res(id, c) { var b = $(id); if (b) b.innerHTML = '<div class="note ' + (c.kind === "good" ? "good" : c.kind === "stop" ? "stop" : "watch") + '"><p>' + esc(c.msg) + "</p></div>"; }
    if (p.resumeName) res("#p-rname-res", ps.resumeName); else $("#p-rname-res").innerHTML = "";
    if (p.hasCover === "yes" && p.coverName) res("#p-cname-res", fileNameCheck(p.coverName, "cover"));
    else if ($("#p-cname-res")) $("#p-cname-res").innerHTML = "";
    if (p.hasCover === "no" && j.docs.cover) res("#p-slot-res", ps.cover);
    else if (p.resumeSlot) res("#p-slot-res", ps.slots); else $("#p-slot-res").innerHTML = "";
    if (p.fieldTitle || p.fieldDuties) res("#p-field-res", ps.fields); else $("#p-field-res").innerHTML = "";
    var d = Number(p.days), hrs = d * 24;
    var out = $("#p-days-out");
    if (out) out.innerHTML = "<strong>Day " + d + "</strong> (about " + hrs + " hours). " + esc(ps.timing.msg);
    var you = $("#tl-you"); if (you) you.style.left = (d / 14 * 100) + "%";
  }

  /* ---------------- Queue ---------------- */
  function buildQueue(sc) {
    var rnd = mulberry(hashStr(S.resume.text.slice(0, 400) + (S.jobId || "")));
    var people = [];
    for (var k = 0; k < 149; k++) {
      var u = Math.max(1e-6, rnd());
      var day = Math.min(13, Math.floor(-Math.log(u) * 3.2));
      var ko = rnd() < 0.18;
      var g = (rnd() + rnd() + rnd() - 1.5) * 2; // rough normal
      var score = Math.max(12, Math.min(96, Math.round(58 + g * 14)));
      people.push({ day: day, ko: ko, score: score, you: false });
    }
    people.push({ day: Number(S.packet.days), ko: !sc.passed, score: sc.total, you: true });
    return people;
  }
  function stepQueue(i) {
    var sc = scoreAll();
    var q = buildQueue(sc);
    S._queue = q;
    var eligible = q.filter(function (p) { return !p.ko; }).sort(function (a, b) { return b.score - a.score || a.day - b.day; });
    var kos = q.filter(function (p) { return p.ko; }).length;
    var you = q[q.length - 1];
    var rank = you.ko ? null : eligible.indexOf(you) + 1;
    var firstBatch = q.filter(function (p) { return p.day <= 4; }).length;
    var html = '<p class="lede">Your application is one of 150 for this role. Every other applicant here is fictional, created to show how volume, screening, sorting, and timing interact.</p>' +
      '<div class="queue-wrap"><div class="queue-legend" aria-hidden="true"><span><i style="background:#F5B60A"></i> You</span><span><i style="background:#C9C9C9"></i> Arrived in the first 96 hours</span><span><i style="background:#5A5A5F"></i> Arrived later</span><span><i style="background:#2E2E31;outline:1px dashed #666"></i> Did not meet a screening requirement</span></div>' +
      '<div class="tabs" role="group" aria-label="Queue view"><button type="button" id="qv-arrival" aria-pressed="' + (S.queueView === "arrival") + '" style="background:' + (S.queueView === "arrival" ? "var(--gold)" : "#2A2A2D") + ';color:' + (S.queueView === "arrival" ? "#111" : "#fff") + ';border-color:#444">By arrival day</button><button type="button" id="qv-sorted" aria-pressed="' + (S.queueView === "sorted") + '" style="background:' + (S.queueView === "sorted" ? "var(--gold)" : "#2A2A2D") + ';color:' + (S.queueView === "sorted" ? "#111" : "#fff") + ';border-color:#444">Sorted by match score</button></div>' +
      '<div class="queue" id="queue" role="img" aria-label="' + esc(queueAlt(q, rank, kos)) + '"></div>' +
      '<div class="queue-stats"><div class="stat"><b>150</b><span>applications</span></div><div class="stat"><b>' + kos + '</b><span>did not meet a screening requirement</span></div><div class="stat"><b>' + firstBatch + '</b><span>arrived within 96 hours</span></div><div class="stat"><b>' + (rank ? "#" + rank : "Screened") + "</b><span>" + (rank ? "your place among " + eligible.length + " when sorted" : "out by a screening answer") + "</span></div></div></div>" +
      '<div id="queue-story"></div>' +
      chair("<p>Some employers sort by match score. Some read in the order applications arrive. Some read the first fifty and close the posting. As a recruiter, I read every one before rejections went out.</p><p>The queue is real, but it is not the whole story, and it is never a measure of your worth.</p>");
    return stepShell(i, "The queue", html);
  }
  function queueAlt(q, rank, kos) {
    return "A field of 150 dots representing applications. " + kos + " did not meet a screening requirement. " + (rank ? "Your application is number " + rank + " when sorted by match score." : "Your application was screened out by a screening answer.");
  }
  function layoutQueue() {
    var box = $("#queue"); if (!box || !S._queue) return;
    var q = S._queue, W = box.clientWidth || 600;
    var cols, dot, gap = 4, pos = [], H;
    if (S.queueView === "arrival") {
      var colW = W / 14; var per = 3;
      dot = Math.max(6, Math.min(14, Math.floor(colW / per) - gap));
      var counts = new Array(14).fill(0);
      var maxRows = 0;
      q.forEach(function (p) { var c = counts[p.day]++; var r = Math.floor(c / per); maxRows = Math.max(maxRows, r + 1); pos.push({ day: p.day, c: c, r: r }); });
      H = maxRows * (dot + gap) + 26;
      pos = pos.map(function (o) { return { x: o.day * colW + (o.c % per) * (dot + gap) + (colW - per * (dot + gap)) / 2, y: H - 26 - (o.r + 1) * (dot + gap) }; });
      var labels = "";
      for (var d = 0; d < 14; d += 1) labels += '<span style="position:absolute;left:' + (d * colW) + "px;width:" + colW + 'px;bottom:0;text-align:center;font-size:0.72rem;color:' + (d <= 4 ? "#F5B60A" : "#9A9A9A") + '">' + (d === 0 ? "Day 0" : d) + "</span>";
      box.dataset.labels = labels;
    } else {
      cols = W < 500 ? 10 : 15; dot = Math.max(8, Math.min(18, Math.floor(W / cols) - gap));
      var order = q.map(function (p, idx) { return idx; }).sort(function (a, b) {
        var A = q[a], B = q[b]; if (A.ko !== B.ko) return A.ko ? 1 : -1; return B.score - A.score || A.day - B.day;
      });
      var rows = Math.ceil(q.length / cols); H = rows * (dot + gap) + 4;
      var spread = (W - cols * (dot + gap)) / 2;
      pos = new Array(q.length);
      order.forEach(function (idx, n) { pos[idx] = { x: spread + (n % cols) * (dot + gap), y: Math.floor(n / cols) * (dot + gap) }; });
      box.dataset.labels = "";
    }
    box.style.height = H + "px";
    box.style.setProperty("--qd", dot + "px");
    if (!box.children.length || box.children.length !== q.length + 1) {
      box.innerHTML = '<div class="qlabels" aria-hidden="true"></div>' + q.map(function (p) {
        var cls = "qdot" + (p.you ? " you" : p.ko ? " ko" : p.day <= 4 ? " first" : "");
        return '<span class="' + cls + '" aria-hidden="true"></span>';
      }).join("");
    }
    box.firstChild.innerHTML = box.dataset.labels || "";
    var dots = box.querySelectorAll(".qdot");
    q.forEach(function (p, n) { dots[n].style.left = pos[n].x + "px"; dots[n].style.top = pos[n].y + "px"; });
    var story = $("#queue-story");
    if (story) {
      var you = q[q.length - 1];
      var msg;
      if (you.ko) msg = '<div class="note"><strong>What this means</strong><p>One of your screening answers did not meet a requirement this employer set, so in many systems your application would be placed in a group a recruiter may never open for this role. That is about fit with this posting, not your value. Read screening questions closely, and look for roles where your honest answers line up.</p></div>';
      else if (S.queueView === "arrival") msg = '<div class="note"><strong>Arrival tells a story, too</strong><p>Applications pile up fastest in the first few days. You arrived on day ' + you.day + ". " + (you.day <= 4 ? "You are in the first wave, which is often the first group a recruiter reviews." : "Many recruiters have started reviewing by now. You are still in the stack, and a strong, clear application can still be read.") + " Now switch to the sorted view.</p></div>";
      else msg = '<div class="note"><strong>Sorted by match</strong><p>When an employer sorts by match, a clear, aligned, evidence rich resume rises. That is the part you control. If you are lower than you hoped, the next steps will show you exactly why, and the fixes are usually small.</p></div>';
      story.innerHTML = msg;
    }
  }

  /* ---------------- Recruiter scan ---------------- */
  var scanTimer = null;
  function stepScan(i) {
    var html = '<p class="lede">After all of that, a person opens your file. In the Ladders 2018 eye tracking study, recruiters spent an average of 7.4 seconds on an initial screen. Let\'s try it from their side.</p>' +
      '<div class="field"><label for="scan-secs">How long should the scan last?</label><select id="scan-secs" style="max-width:280px">' +
      [[8, "8 seconds, like a real first glance"], [15, "15 seconds"], [30, "30 seconds"], [0, "No time limit"]].map(function (o) { return '<option value="' + o[0] + '"' + (S.scan.seconds === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></div>" +
      '<div class="scan-box"><div class="scan-head"><span>The recruiter\'s first glance</span><span class="scan-timer" id="scan-timer" aria-live="off">--</span><span class="btn-row"><button class="btn btn-gold btn-small" type="button" id="scan-start">Start the scan</button><button class="btn btn-ghost btn-small" type="button" id="scan-pause" hidden>Pause</button></span></div>' +
      '<div class="scan-page blur" id="scan-page" aria-hidden="true">' + esc(scanText(S.resume.text)) + "</div></div>" +
      '<div id="scan-after" hidden><div class="field"><label for="scan-recall">What do you remember? Write anything that stuck: a title, a number, a skill.</label><textarea id="scan-recall" style="min-height:100px;font-family:inherit"></textarea></div>' +
      '<button class="btn btn-ink" type="button" id="scan-reveal">Show what stood out</button><div id="scan-reveal-out" aria-live="polite"></div></div>' +
      chair("<p>The first glance is not where I decided to hire someone. It is where I decided to keep reading. Clear headings, a recent title I could find, and a number or two that showed what you accomplished. That is all the first glance needs.</p>");
    return stepShell(i, "The recruiter scan", html);
  }
  function scanText(t) { return (t || "").split(/\r?\n/).slice(0, 26).join("\n"); }
  function startScan() {
    var page = $("#scan-page"), timer = $("#scan-timer"), secs = Number(S.scan.seconds);
    page.classList.remove("blur"); page.setAttribute("aria-hidden", "false"); page.setAttribute("tabindex", "0");
    $("#scan-start").hidden = true;
    $("#scan-after").hidden = true;
    if (!secs) { timer.textContent = "No limit"; $("#scan-pause").hidden = true; $("#scan-after").hidden = false; return; }
    var left = secs; timer.textContent = left + "s";
    var paused = false;
    var pauseBtn = $("#scan-pause"); pauseBtn.hidden = false; pauseBtn.textContent = "Pause";
    pauseBtn.onclick = function () { paused = !paused; pauseBtn.textContent = paused ? "Resume" : "Pause"; };
    clearInterval(scanTimer);
    scanTimer = setInterval(function () {
      if (paused) return;
      left--; timer.textContent = left + "s";
      if (left <= 0) {
        clearInterval(scanTimer);
        page.classList.add("blur"); page.setAttribute("aria-hidden", "true"); page.removeAttribute("tabindex");
        timer.textContent = "Time";
        pauseBtn.hidden = true;
        var st = $("#scan-start"); st.hidden = false; st.textContent = "Try again";
        $("#scan-after").hidden = false;
        $("#scan-recall").focus();
      }
    }, 1000);
  }
  function revealScan() {
    var a = analyze();
    var top = scanText(S.resume.text);
    var PH = "\u0000PHONE\u0000";
    var safe = a.phone ? top.split(a.phone).join(PH) : top;
    var html = esc(safe).replace(/\$?\d[\d,.]*\s?(%|percent)?/g, function (mt) { return /^(19|20)\d{2}$/.test(mt.trim()) ? mt : '<span class="num">' + mt + "</span>"; })
      .replace(/^(\s*[A-Z][A-Z &]{3,})$/gm, '<span class="head">$1</span>');
    if (a.phone) html = html.split(PH).join(esc(a.phone));
    var page = $("#scan-page"); page.classList.remove("blur"); page.setAttribute("aria-hidden", "false"); page.innerHTML = html;
    var lines = S.resume.text.split(/\r?\n/), recent = "";
    var expIdx = lines.findIndex(function (l) { return /^\s*((work|professional|relevant)\s+)?experience\b/i.test(l); });
    if (expIdx >= 0) for (var k = expIdx + 1; k < lines.length; k++) if (lines[k].trim()) { recent = lines[k].trim(); break; }
    if (a.phone) top = top.split(a.phone).join(" ");
    var nums = (top.match(/\$?\d[\d,.]*\s?(%|percent)?/g) || []).filter(function (n) { return !/^(19|20)\d{2}$/.test(n.trim()); });
    var out = "<h3>What a reviewer most likely caught</h3>";
    out += checkRow(a.name ? "good" : "watch", "Your name", a.name ? ": " + esc(a.name) : " was hard to spot at the top.");
    out += checkRow(recent ? "good" : "watch", "Your most recent role", recent ? ": " + esc(recent) : " was not easy to find. Clear headings help the eye land there.");
    out += checkRow(nums.length >= 2 ? "good" : "watch", "Numbers in the top of the page", nums.length ? ": " + esc(nums.slice(0, 6).join(", ")) + ". Numbers pull the eye, which is why they are highlighted above." : ". None appeared. Numbers are among the first things an eye catches.");
    out += checkRow(a.sections.length >= 3 ? "good" : "watch", "Section headings", a.sections.length ? ": " + esc(a.sections.join(", ")) : ". Few were recognized. Headings act like signposts during a fast scan.");
    out += '<div class="note"><strong>Compare</strong><p>Look at what you remembered. Did it match what you most want a recruiter to know about you? If not, move that evidence higher on the page.</p></div>';
    $("#scan-reveal-out").innerHTML = out;
  }

  /* ---------------- Results ---------------- */
  function coachQuestions(sc) {
    var qs = [], a = sc.a, m = sc.m, p = sc.p;
    if (!sc.passed) qs.push(["Screening", "Which screening question did not fit? Is it something that could change (like a schedule), or a sign this role is not the right match right now?"]);
    if (!a.email || !a.phone) qs.push(["Readability", "Where is your contact information in the original file? Could you move it out of a header, text box, or image and into the first lines of the page?"]);
    if (a.columns || S.tmpl.columns === "yes") qs.push(["Readability", "What would your resume look like as a single column? Which sidebar content could become its own section near the bottom?"]);
    if (S.tmpl.photo === "yes") qs.push(["Readability", "For U.S. applications, what would it take to remove the photo and let your experience introduce you?"]);
    if (!a.hasExp || !a.hasEdu) qs.push(["Readability", "Which of your headings could be renamed to a standard label, like Experience, Education, or Skills?"]);
    if (m) {
      var miss = m.req.filter(function (k) { return !k.hit; }).slice(0, 4).map(function (k) { return k.label; });
      if (miss.length) qs.push(["Alignment", "The posting asks for " + miss.join(", ") + ". For each one: have you actually done it, in a job, class, project, club, or volunteer role? If yes, where exactly, and what happened? If no, what would you say in an interview about learning it?"]);
    }
    if (a.metricRatio < 0.5) qs.push(["Evidence", "Pick one bullet. How many people, items, hours, dollars, or days were involved? How did things change because you were there?"]);
    if (a.cliches.length) qs.push(["Voice", "Which of these phrases would you never say out loud: " + a.cliches.slice(0, 3).map(function (c) { return c.phrase; }).join(", ") + "? What actually happened that made you want to use it?"]);
    if (p.resumeName.kind !== "good") qs.push(["Packet", "What would a clean file name look like for you? Try FirstName_LastName_Resume.pdf."]);
    if (p.cover.kind === "stop") qs.push(["Packet", "This posting asks for a cover letter. What is one specific reason you want this role at this employer? That reason is the heart of your letter."]);
    if (p.fields.kind !== "good") qs.push(["Packet", "Which application fields could you prepare ahead of time in a document, so you can paste complete answers instead of writing see resume?"]);
    var cv = coverAnalyze(sc.job);
    if (cv) {
      if (cv.companyKnown && !cv.company) qs.push(["Cover letter", "What drew you to " + sc.job.company + " specifically? One honest sentence about that belongs in your first paragraph."]);
      if (!cv.numbers) qs.push(["Cover letter", "Which one accomplishment would you most want this employer to hear about? What was the situation, what did you do, and what changed?"]);
      if (cv.genericOpen) qs.push(["Cover letter", "If you met the hiring manager in a hallway, what would your first sentence be? Start your letter there."]);
    } else if (sc.job && sc.job.docs.cover && sc.p.cover.kind !== "stop") {
      qs.push(["Cover letter", "This posting asks for a cover letter. What is one specific reason you want this role at this employer? That reason is the heart of your letter."]);
    }
    if (!qs.length) qs.push(["Next level", "Which single accomplishment are you proudest of? Is it in the top third of your resume where a fast scan will find it?"]);
    return qs;
  }
  function guardedPrompt(sc) {
    var gaps = [];
    if (sc.m) gaps = gaps.concat(sc.m.req.filter(function (k) { return !k.hit; }).slice(0, 4).map(function (k) { return "possible experience with " + k.label; }));
    if (sc.a.metricRatio < 0.5) gaps.push("numbers and results for my bullet points");
    if (sc.a.cliches.length) gaps.push("replacing general phrases with specific examples");
    if (!gaps.length) gaps.push("making my strongest accomplishment easier to find");
    var title = sc.job ? sc.job.title : "an entry level role";
    return "I am preparing my resume for a " + title + " role. Please act as a career coach, not a writer.\n\n" +
      "Rules for this conversation:\n" +
      "1. Do not rewrite my resume or write new bullet points for me.\n" +
      "2. Do not invent, assume, or exaggerate any experience, skill, or number.\n" +
      "3. Ask me one question at a time, up to five questions, to help me find specific, truthful evidence for these areas:\n   - " + gaps.join("\n   - ") + "\n" +
      "4. After I answer, tell me where that evidence might belong on my resume, and let me write the words myself.\n" +
      "5. If I do not have experience in an area, help me think about how I could honestly talk about learning it.\n" +
      "6. Remind me to check every suggestion, because I must be able to defend every word in an interview.";
  }
  function stepResults(i) {
    var sc = scoreAll();
    S._sc = sc;
    var circ = 2 * Math.PI * 88, off = circ * (1 - sc.total / 100);
    var bars = sc.parts.map(function (p) {
      var pct = Math.round(p.pts / p.max * 100);
      return '<div class="bar-row"><b>' + esc(p.key) + '</b><div class="meter" role="img" aria-label="' + p.pts + " of " + p.max + ' points"><i style="width:' + pct + '%"></i></div><span class="pts">' + p.pts + " / " + p.max + "</span></div>";
    }).join("");
    var qs = coachQuestions(sc).map(function (q) { return '<div class="coach-q"><p class="cq-area">' + esc(q[0]) + "</p><p>" + esc(q[1]) + "</p></div>"; }).join("");
    var html = '<div class="score-hero"><div class="ring" role="img" aria-label="Simulation score ' + sc.total + ' out of 100"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88" fill="none" stroke="#2A2A2D" stroke-width="18"/><circle cx="100" cy="100" r="88" fill="none" stroke="#F5B60A" stroke-width="18" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><div class="ring-num"><div><b>' + sc.total + '</b><span>simulation score<br>out of 100</span></div></div></div>' +
      '<div><h3 style="color:#fff;margin-top:0">' + (sc.passed ? "Your application reached a human." : "A screening answer stopped this application.") + "</h3><p>" + esc(resultLine(sc)) + '</p><p style="font-size:0.9rem;color:#BDBDBD;margin:0">This score is a teaching tool with the weights shown below. It is not how any real employer scores applicants, and it does not predict an outcome.</p></div></div>' +
      "<h3>How the score was built</h3><div class=\"bars\">" + bars + "</div>" +
      "<h3>Your revision coach</h3><p>Instead of rewriting your resume, here are questions to answer in your own words. Your answers are your next draft.</p>" + qs +
      chair("<p>Pick one or two of these and change them today. That is enough. Progress you can explain beats perfection you cannot.</p>") +
      "<h3>Optional: practice with your campus approved AI tool</h3>" +
      '<div class="note watch"><strong>Before you paste anything into an AI tool</strong><ol style="margin:0.3rem 0 0;padding-left:1.2rem"><li>Use the AI tool your school or employer approves, and follow its guidance.</li><li>Remove your name, phone, email, address, and anyone else\'s personal information.</li><li>Keep the pen. Treat every suggestion as a question to check, not an answer to copy.</li></ol></div>' +
      '<p>This prompt asks the AI to coach you with questions and to never write or invent for you.</p>' +
      '<div class="prompt-box" id="g-prompt" tabindex="0" role="region" aria-label="Guarded AI prompt">' + esc(guardedPrompt(sc)) + "</div>" +
      '<div class="btn-row" style="margin-top:0.8rem"><button class="btn btn-ink btn-small" type="button" id="copy-prompt">Copy the prompt</button></div>' +
      "<h3>Your resource shelf</h3><p>Based on your results, these are the next steps Megan would point you toward. Free resources are marked Free.</p>" +
      (window.TTW ? window.TTW.panel(personalShelf(sc), IMG, "Picked for you") : "") +
      '<p style="font-size:0.95rem">Are you a career advisor? See <a href="#advisor-guide">resources for advisors</a> at the bottom of this page.</p>' +
      "<h3>Take your plan with you</h3><p>Download a plain text action plan to your own device, or print this page. Nothing is kept here.</p>" +
      '<div class="btn-row"><button class="btn btn-gold" type="button" id="dl-plan">Download my action plan (.txt)</button><button class="btn btn-outline" type="button" id="print-plan">Print this page</button></div>';
    return stepShell(i, "Results and revision coach", html, { nextLabel: "One more thing" });
  }
  function resultLine(sc) {
    if (!sc.passed) return "One of your answers did not meet a requirement for this posting. Your materials still earned this score, and it carries over to roles where your honest answers fit.";
    if (sc.total >= 80) return "Clear, aligned, and well supported. Your materials are doing their job. Focus on tailoring and timing.";
    if (sc.total >= 60) return "A solid foundation with a few clear opportunities. The coaching questions below point to the fastest wins.";
    return "There is real room to grow here, and that is good news, because most of these fixes are small and within your control.";
  }
  function planText() {
    var sc = S._sc || scoreAll();
    var lines = [];
    lines.push("BEHIND THE QUEUE: MY ACTION PLAN");
    lines.push("Career Readiness with Ethical AI | transformationwhisperer.github.io");
    lines.push("");
    lines.push("Posting: " + (sc.job ? sc.job.title + " (" + sc.job.company + ")" : ""));
    lines.push("Screening questions: " + (sc.passed ? "cleared" : "one or more answers did not meet a stated requirement"));
    lines.push("Simulation score: " + sc.total + " / 100 (a teaching tool, not a prediction)");
    sc.parts.forEach(function (p) { lines.push("  " + p.key + ": " + p.pts + " / " + p.max); });
    lines.push("");
    lines.push("QUESTIONS TO ANSWER IN MY OWN WORDS");
    coachQuestions(sc).forEach(function (q, n) { lines.push((n + 1) + ". [" + q[0] + "] " + q[1]); });
    if (sc.m) {
      lines.push("");
      lines.push("REQUIRED TERMS NOT FOUND (only add what is true for me)");
      sc.m.req.filter(function (k) { return !k.hit; }).forEach(function (k) { lines.push("  " + k.label); });
    }
    lines.push("");
    lines.push("PACKET CHECKLIST");
    lines.push("  File name: FirstName_LastName_Resume.pdf");
    lines.push("  Every document in its correct upload slot");
    lines.push("  Every form field completed. Never write \"see resume.\"");
    lines.push("  Submit within about 72 to 96 hours of posting when possible (Megan O'Connor's recommendation)");
    lines.push("  No photo for U.S. applications. One column, black and white, readable font, no typos.");
    lines.push("");
    lines.push("RESOURCES TO GO DEEPER (by Megan O'Connor)");
    if (window.TTW) personalShelf(sc).forEach(function (p) { var r = window.TTW.R[p.id]; lines.push("  " + r.title + (r.kind === "free" ? " (free)" : r.kind === "book" ? " (book)" : " (program)") + ": " + r.url); });
    lines.push("  Free AI Career Academy: " + (window.TTW ? window.TTW.ACADEMY : "https://transformwithttw.com/ai-career-academy"));
    lines.push("");
    lines.push("THE GOVERNING QUESTION");
    lines.push("Could I defend every word of this in an interview?");
    lines.push("");
    lines.push("Educational simulation by Megan O'Connor, SHRM-CP, CPRW, Talent Transformation Whisperer, LLC.");
    lines.push("Not a real applicant tracking system. Does not predict any hiring decision.");
    return lines.join("\r\n");
  }

  function stepNo(i) {
    var html = '<p class="lede">Every job search includes some no answers and some silence. Here is what is often true behind them.</p>' +
      '<div class="grid-2" style="gap:1rem;margin:1.2rem 0">' +
      '<div class="note"><strong>Reasons that have nothing to do with you</strong><ol style="margin:0.3rem 0 0;padding-left:1.2rem"><li>An internal candidate was already chosen.</li><li>The budget or the role changed after it was posted.</li><li>The posting stayed open after a decision was made.</li><li>Hundreds of people applied, and the team stopped early.</li><li>A screening setting filtered for something narrow.</li></ol></div>' +
      '<div class="note good"><strong>What you can do next</strong><ol style="margin:0.3rem 0 0;padding-left:1.2rem"><li>Send a short thank you if you interviewed, and ask to be considered for future roles.</li><li>Keep a simple tracker of where you applied and when.</li><li>Ask a career advisor to review one application with you.</li><li>Reach out to one person at an organization you admire.</li><li>Rest. A job search is work, and you are allowed to pause.</li></ol></div></div>' +
      chair("<p>I have sent rejection emails, and I have received them. Neither one ever told the whole story about the person on the other end.</p><p>Your worth was never measured by a queue. Take what you learned here, keep your voice, and keep going at a pace you can sustain.</p>") +
      '<div class="card" style="background:var(--ink);color:#fff;border:none;margin-top:1.5rem"><h3 style="color:#fff">Want more support?</h3><p style="color:#ddd">If you are a student or alum, your campus career center can help. For more free resources on career readiness, ethical AI, and healing from hard job searches, visit Talent Transformation Whisperer.</p><div class="btn-row"><a class="btn btn-gold" href="https://transformwithttw.com/" rel="noopener">Visit transformwithttw.com</a><button class="btn btn-ghost" type="button" id="restart">Start over with a new posting</button></div></div>';
    return stepShell(i, "If you hear no", html);
  }

  /* ---------------- Rendering and navigation ---------------- */
  function renderRail() {
    railEl.innerHTML = STEPS.map(function (s, n) {
      var cur = n === S.step ? ' aria-current="step"' : "";
      var dis = n > S.maxStep ? " disabled" : "";
      var done = n < S.step || (n <= S.maxStep && n !== S.step) ? " done" : "";
      return '<li><button type="button" data-go="' + n + '" class="' + done.trim() + '"' + cur + dis + '><span class="lbl">' + esc(s.label) + "</span></button></li>";
    }).join("");
    $("#rail-bar").style.width = Math.round(S.step / (STEPS.length - 1) * 100) + "%";
    $("#rail-count").textContent = "Step " + (S.step + 1) + " of " + STEPS.length + ": " + STEPS[S.step].label;
  }
  function go(n, focus) {
    n = Math.max(0, Math.min(STEPS.length - 1, n));
    clearInterval(scanTimer);
    S.step = n; S.maxStep = Math.max(S.maxStep, n);
    stage.innerHTML = STEPS[n].render(n);
    renderRail();
    bindStep(n);
    if (focus !== false) {
      var h = $("#step-title");
      var top = stage.getBoundingClientRect().top + window.pageYOffset - 100;
      if (window.pageYOffset > top || window.innerWidth < 980) window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });
      if (h) h.focus({ preventScroll: true });
    }
  }
  function tryNext() {
    var st = STEPS[S.step];
    if (st.ready && !st.ready()) {
      var m = $("#need-msg"); if (m) m.textContent = st.need;
      toast(st.need);
      return;
    }
    go(S.step + 1);
  }

  function bindStep(n) {
    var label = STEPS[n].label;
    if (label === "Myths and truths") {
      $all(".myth .reveal").forEach(function (b) {
        b.addEventListener("click", function () {
          var t = document.getElementById(b.getAttribute("aria-controls"));
          var open = t.hidden; t.hidden = !open; b.setAttribute("aria-expanded", String(open));
          b.textContent = open ? "Hide the truth" : "Reveal the truth";
          b.closest(".myth").classList.toggle("open", open);
        });
      });
      $("#reveal-all").addEventListener("click", function () { $all(".myth .reveal").forEach(function (b) { if (b.getAttribute("aria-expanded") === "false") b.click(); }); });
    }
    if (label === "The posting") {
      postingDetail();
      $all('input[name="job"]').forEach(function (r) { r.addEventListener("change", function () { if (S.jobId !== r.value) S.knock = {}; S.jobId = r.value; postingDetail(); }); });
    }
    if (label === "Screening questions") {
      updateKnock();
      $all('fieldset input[type="radio"]').forEach(function (r) { r.addEventListener("change", function () { var k = Number(r.name.split("-")[1]); S.knock[k] = r.value; updateKnock(); }); });
    }
    if (label === "Your resume") {
      resumeLoadedNote();
      var tabs = $all('[role="tab"]');
      function selectTab(tab) {
        tabs.forEach(function (t) { var on = t === tab; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute("aria-controls")).hidden = !on; });
      }
      tabs.forEach(function (t, k) {
        t.tabIndex = t.getAttribute("aria-selected") === "true" ? 0 : -1;
        t.addEventListener("click", function () { selectTab(t); });
        t.addEventListener("keydown", function (e) {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var nx = tabs[(k + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; selectTab(nx); nx.focus(); e.preventDefault(); }
        });
      });
      var fin = $("#file-in"), dz = $("#dropzone"), status = $("#file-status");
      function handle(file) {
        if (!file) return;
        status.innerHTML = '<div class="note"><p>Reading ' + esc(file.name) + " on your device...</p></div>";
        if (file.size > 10 * 1024 * 1024) { status.innerHTML = '<div class="note stop"><strong>That file is larger than 10 MB.</strong><p>Many application systems reject files this large. A text resume is usually well under 1 MB. Large files often mean images or heavy design.</p></div>'; return; }
        readFile(file).then(function (r) {
          setResume(r.text, "file", file.name, r.meta);
          status.innerHTML = "";
        }).catch(function (err) {
          var ext = (file.name.split(".").pop() || "").toLowerCase();
          status.innerHTML = '<div class="note stop"><strong>That file could not be read here.</strong><p>' + (ext === "doc" ? "Older .doc files are not supported. Save it as .docx or PDF and try again." : "Please try a PDF, a .docx, or a .txt file, or paste your text instead.") + "</p></div>";
        });
      }
      fin.addEventListener("change", function () { handle(fin.files[0]); });
      ["dragenter", "dragover"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add("drag"); }); });
      ["dragleave", "drop"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove("drag"); }); });
      dz.addEventListener("drop", function (e) { handle(e.dataTransfer.files[0]); });
      $("#paste-in").addEventListener("input", function (e) { setResume(e.target.value, "paste", "", {}); });
      $("#use-sample").addEventListener("click", function () { setResume(D.sampleResume, "sample", "", {}); if (!S.jobId) S.jobId = "marketing"; $("#sample-status").innerHTML = ""; });
    }
    if (label === "The cover letter check") {
      renderCoverResults();
      var ctabs = $all('[role="tab"]');
      function cselect(tab) { ctabs.forEach(function (t) { var on = t === tab; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute("aria-controls")).hidden = !on; }); }
      ctabs.forEach(function (t, k) {
        t.tabIndex = t.getAttribute("aria-selected") === "true" ? 0 : -1;
        t.addEventListener("click", function () { cselect(t); });
        t.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var nx = ctabs[(k + (e.key === "ArrowRight" ? 1 : ctabs.length - 1)) % ctabs.length]; cselect(nx); nx.focus(); e.preventDefault(); } });
      });
      var cfin = $("#cfile-in"), cdz = $("#cdropzone"), cst = $("#cfile-status");
      function chandle(file) {
        if (!file) return;
        cst.innerHTML = '<div class="note"><p>Reading ' + esc(file.name) + " on your device...</p></div>";
        readFile(file).then(function (r) { S.cover = { text: r.text, source: "file", fileName: file.name }; cst.innerHTML = ""; renderCoverResults(); })
          .catch(function () { cst.innerHTML = '<div class="note stop"><strong>That file could not be read here.</strong><p>Please try a PDF, a .docx, or a .txt file, or paste your text instead.</p></div>'; });
      }
      cfin.addEventListener("change", function () { chandle(cfin.files[0]); });
      ["dragenter", "dragover"].forEach(function (ev) { cdz.addEventListener(ev, function (e) { e.preventDefault(); cdz.classList.add("drag"); }); });
      ["dragleave", "drop"].forEach(function (ev) { cdz.addEventListener(ev, function (e) { e.preventDefault(); cdz.classList.remove("drag"); }); });
      cdz.addEventListener("drop", function (e) { chandle(e.dataTransfer.files[0]); });
      var ctimer;
      $("#cpaste-in").addEventListener("input", function (e) { S.cover = { text: e.target.value, source: "paste", fileName: "" }; clearTimeout(ctimer); ctimer = setTimeout(renderCoverResults, 400); });
      $("#cuse-sample").addEventListener("click", function () { S.cover = { text: D.sampleCover, source: "sample", fileName: "" }; if (!S.packet.coverName) S.packet.coverName = "cover letter.docx"; renderCoverResults(); });
    }
    if (label === "The template trap") {
      tmplFeedback();
      $all('fieldset input[type="radio"]').forEach(function (r) { r.addEventListener("change", function () { S.tmpl[r.name.slice(2)] = r.value; tmplFeedback(); }); });
    }
    if (label === "Your application packet") {
      updatePacket();
      var p = S.packet;
      $("#p-rname").addEventListener("input", function (e) { p.resumeName = e.target.value; updatePacket(); });
      $("#p-cname").addEventListener("input", function (e) { p.coverName = e.target.value; updatePacket(); });
      $all('input[name="p-hc"]').forEach(function (r) { r.addEventListener("change", function () { p.hasCover = r.value; $("#p-cover-wrap").hidden = r.value !== "yes"; $("#p-cslot-wrap").hidden = r.value !== "yes"; updatePacket(); }); });
      $("#p-rslot").addEventListener("change", function (e) { p.resumeSlot = e.target.value; updatePacket(); });
      $("#p-cslot").addEventListener("change", function (e) { p.coverSlot = e.target.value; updatePacket(); });
      $("#p-ftitle").addEventListener("input", function (e) { p.fieldTitle = e.target.value; updatePacket(); });
      $("#p-fduties").addEventListener("input", function (e) { p.fieldDuties = e.target.value; updatePacket(); });
      var rng = $("#p-days");
      rng.addEventListener("input", function () { p.days = Number(rng.value); rng.setAttribute("aria-valuetext", p.days + " days after posting"); updatePacket(); });
    }
    if (label === "The queue") {
      layoutQueue();
      function setView(v) {
        S.queueView = v;
        [["qv-arrival", "arrival"], ["qv-sorted", "sorted"]].forEach(function (b) { var el = $("#" + b[0]); var on = b[1] === v; el.setAttribute("aria-pressed", String(on)); el.style.background = on ? "var(--gold)" : "#2A2A2D"; el.style.color = on ? "#111" : "#fff"; });
        layoutQueue();
      }
      $("#qv-arrival").addEventListener("click", function () { setView("arrival"); });
      $("#qv-sorted").addEventListener("click", function () { setView("sorted"); });
    }
    if (label === "The recruiter scan") {
      $("#scan-secs").addEventListener("change", function (e) { S.scan.seconds = Number(e.target.value); });
      $("#scan-start").addEventListener("click", startScan);
      $("#scan-reveal").addEventListener("click", revealScan);
    }
    if (label === "Results and revision coach") {
      $("#copy-prompt").addEventListener("click", function () {
        var txt = $("#g-prompt").textContent;
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast("Prompt copied. Remember to remove personal details first."); })
          .catch(function () { var r = document.createRange(); r.selectNodeContents($("#g-prompt")); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); toast("Selected. Press Ctrl+C or Command+C to copy."); });
      });
      $("#dl-plan").addEventListener("click", function () {
        var blob = new Blob([planText()], { type: "text/plain;charset=utf-8" });
        var url = URL.createObjectURL(blob), aEl = document.createElement("a");
        aEl.href = url; aEl.download = "Behind_the_Queue_Action_Plan.txt"; aEl.textContent = "Download action plan"; aEl.hidden = true; document.body.appendChild(aEl); aEl.click();
        setTimeout(function () { URL.revokeObjectURL(url); aEl.remove(); }, 500);
      });
      $("#print-plan").addEventListener("click", function () { window.print(); });
    }
    if (label === "If you hear no") {
      $("#restart").addEventListener("click", function () { var keep = S.resume; S = freshState(); S.resume = keep; S.maxStep = 2; go(2); });
    }
  }

  stage.addEventListener("click", function (e) {
    var g = e.target.closest("[data-go]"); if (g) { go(Number(g.getAttribute("data-go"))); return; }
    if (e.target.closest("[data-next]")) tryNext();
  });
  railEl.addEventListener("click", function (e) {
    var g = e.target.closest("[data-go]"); if (g && !g.disabled) go(Number(g.getAttribute("data-go")));
  });
  $("#clear-all").addEventListener("click", function () {
    S = freshState(); go(0); toast("Everything was cleared.");
  });
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (STEPS[S.step].label === "The queue") layoutQueue(); }, 150); });

  // Advisor resources
  var adv = document.getElementById("advisor-resources");
  if (adv && window.TTW) adv.innerHTML = window.TTW.panel([
    { id: "cydew" }, { id: "wd" }, { id: "wdrepro" }, { id: "srt" }, { id: "nmr" }, { id: "consult" }
  ], IMG, "Resources for advisors and hiring teams");

  // Sources (APA 7)
  var srcEl = document.getElementById("sources");
  var lr = document.getElementById("last-reviewed"); if (lr) lr.textContent = D.lastReviewed;
  if (srcEl) srcEl.innerHTML = D.sources.map(function (s) { return "<li>" + s.apa + ' <a href="' + s.url + '" rel="noopener">' + esc(s.url) + "</a></li>"; }).join("");

  go(0, false);
})();
