/* Service to Story: transferable skills from military service, in words a civilian hiring manager understands.
   Everything runs in the browser. Nothing is stored or transmitted.
   (c) 2026 Talent Transformation Whisperer, LLC. All rights reserved. */
(function () {
  "use strict";
  var W = window.TTWizard, esc = W.esc, $ = W.$, $all = W.$all, chair = W.chair, checkRow = W.checkRow, note = W.note, field = W.field;

  var CATS = [
    { id: "lead", label: "Leading and developing people", tasks: [
      ["Supervised a team or section", "Supervised and directed a team"],
      ["Wrote performance evaluations or counseled team members", "Conducted performance evaluations and coaching conversations"],
      ["Mentored newer service members", "Mentored and developed early career team members"],
      ["Assigned duties and managed schedules", "Assigned work and managed team schedules"],
      ["Looked out for the welfare and readiness of others", "Supported team wellbeing and readiness"]] },
    { id: "train", label: "Training and instruction", tasks: [
      ["Taught classes or led training sessions", "Designed and delivered training"],
      ["Ran drills, exercises, or rehearsals", "Planned and facilitated hands on exercises"],
      ["Tracked training records or qualifications", "Tracked training completion and certifications"],
      ["Wrote or updated procedures or lesson plans", "Developed procedures and instructional materials"]] },
    { id: "plan", label: "Planning and operations", tasks: [
      ["Planned operations, exercises, or events", "Planned and coordinated complex operations"],
      ["Coordinated across units or departments", "Coordinated across teams and departments"],
      ["Briefed leaders on plans or status", "Briefed senior leaders on plans and progress"],
      ["Adapted plans when conditions changed", "Adapted plans quickly as conditions changed"]] },
    { id: "log", label: "Logistics, supply, and inventory", tasks: [
      ["Managed supplies, equipment, or inventory", "Managed inventory and equipment accountability"],
      ["Ordered, received, or distributed materials", "Handled ordering, receiving, and distribution"],
      ["Coordinated transportation of people or equipment", "Coordinated transportation and logistics"],
      ["Tracked budgets or property records", "Maintained budget and property records"]] },
    { id: "tech", label: "Maintenance and technical work", tasks: [
      ["Maintained, repaired, or inspected equipment or vehicles", "Maintained, repaired, and inspected equipment"],
      ["Troubleshot technical problems", "Diagnosed and resolved technical problems"],
      ["Operated specialized systems or technology", "Operated specialized systems and technology"],
      ["Followed and documented technical procedures", "Followed and documented technical procedures"]] },
    { id: "admin", label: "Administration and records", tasks: [
      ["Processed paperwork, personnel actions, or records", "Processed personnel records and documentation"],
      ["Managed files, reports, or databases", "Managed records, reports, and databases"],
      ["Helped people navigate processes and paperwork", "Guided people through administrative processes"],
      ["Kept sensitive information secure", "Protected confidential information"]] },
    { id: "comm", label: "Communication and coordination", tasks: [
      ["Wrote reports, briefs, or correspondence", "Wrote clear reports and correspondence"],
      ["Operated communications equipment or networks", "Managed communications systems"],
      ["Served as a liaison with other groups or the public", "Served as liaison with partner organizations and the public"],
      ["Worked across languages or cultures", "Communicated across languages and cultures"]] },
    { id: "safety", label: "Safety, risk, and compliance", tasks: [
      ["Conducted inspections or safety checks", "Conducted inspections and safety audits"],
      ["Enforced standards, regulations, or procedures", "Ensured compliance with standards and regulations"],
      ["Assessed risk before tasks or operations", "Assessed and reduced risk"],
      ["Documented or reported incidents", "Documented and reported incidents"]] },
    { id: "health", label: "Health and emergency response", tasks: [
      ["Provided first aid or medical care", "Provided emergency and medical care"],
      ["Responded to emergencies", "Responded calmly and effectively to emergencies"],
      ["Supported the health and readiness of others", "Supported health and readiness programs"]] },
    { id: "sec", label: "Security and protection", tasks: [
      ["Controlled access to facilities or information", "Managed access control and security procedures"],
      ["Monitored for threats or unusual activity", "Monitored and reported security concerns"],
      ["Protected people, property, or equipment", "Protected people, property, and assets"]] },
    { id: "pressure", label: "Working under pressure", tasks: [
      ["Made decisions quickly with incomplete information", "Made sound decisions under time pressure"],
      ["Worked long hours or in demanding conditions", "Performed reliably in demanding conditions"],
      ["Kept a team focused during stressful situations", "Kept teams focused in high stakes situations"],
      ["Met strict deadlines and standards", "Delivered results against strict deadlines and standards"]] }
  ];

  /* Terms civilian readers often stumble on. Each comes with a question, never an automatic replacement. */
  var JARGON = [
    { re: /\b(NCOIC|OIC|S?NCOs?)\b/g, tip: "Describe the responsibility rather than the title: who did you lead, how many, and toward what?" },
    { re: /\b(CO|XO)\b/g, tip: "Try plain terms, such as \"the organization's senior leader\" or \"second in charge.\"" },
    { re: /\b(MOS|AFSC|NEC|MOC)\b/g, tip: "Leave job codes off. Describe the work itself." },
    { re: /\b(platoon|squad|fire team|detachment)s?\b/gi, tip: "Try \"team of [number] people.\"" },
    { re: /\b(battalion|squadron|brigade|regiment)s?\b/gi, tip: "Try \"organization of about [number] people.\"" },
    { re: /\bPCS\b/g, tip: "Try \"relocation.\"" },
    { re: /\b(TDY|TAD)\b/g, tip: "Try \"temporary assignment\" or \"business travel.\"" },
    { re: /\bO?CONUS\b/g, tip: "Try \"within the United States\" or \"international.\"" },
    { re: /\bdeploy(ed|ment|ments)?\b/gi, tip: "If you choose to mention it, try \"an overseas assignment\" or \"a [number] month assignment.\" You decide what to share." },
    { re: /\bsorties?\b/gi, tip: "Try \"flights\" or \"missions flown,\" with a number and an outcome." },
    { re: /\b(FOB|AOR)\b/g, tip: "Try \"location\" or \"region.\"" },
    { re: /\b(NCOERs?|OERs?|EPRs?|OPRs?|FITREPs?|EVALs?)\b/g, tip: "Try \"performance evaluations.\"" },
    { re: /\bPT\b/g, tip: "Try \"physical fitness training.\"" },
    { re: /\b[EOW]-?\d\b/g, tip: "Pay grades do not translate. Describe your responsibility and scope instead." },
    { re: /\b(medal|ribbon|commendation)s?\b/gi, tip: "Say what it was for: \"Recognized with [award] for [what you did and what it achieved].\"" }
  ];
  var OK_ACRO = /^(US|USA|U\.S|IT|HR|CEO|PDF|LLC|GPA|CPR|AED|OSHA|HIPAA|SQL|CDL|EMT|AI|KPI|ROI|STEM|LEED|PMP|CPA|RN|LPN|GED|DOD|VA)$/;

  function fresh() {
    return { step: 0, maxStep: 0, branch: "", years: "", roles: "", known: "", skills: {}, led: "", lead: { people: "", what: "", result: "", trained: "", resources: "" }, leadText: null, bullet: "", pitch: { now: "", past: "", next: "" }, ack: {} };
  }
  function picked(S) {
    var out = [];
    CATS.forEach(function (c) { c.tasks.forEach(function (t, k) { if (S.skills[c.id + "-" + k]) out.push({ cat: c.label, task: t[0], skill: t[1] }); }); });
    return out;
  }
  function leadStarter(S) {
    var l = S.lead;
    var s = "Led a team of " + (l.people.trim() || "[number]") + " " + (l.what.trim() ? l.what.trim().replace(/\.$/, "") : "[responsible for what]");
    if (l.resources.trim()) s += ", accountable for " + l.resources.trim().replace(/\.$/, "");
    s += ", " + (l.result.trim() ? l.result.trim().replace(/\.$/, "") : "[and what changed because you led them]") + ".";
    var out = ["• " + s];
    if (l.trained.trim()) out.push("• Trained " + l.trained.trim().replace(/\.$/, "") + ".");
    return out.join("\n");
  }
  function scan(text) {
    var found = [];
    JARGON.forEach(function (j) { var m = text.match(j.re); if (m) Array.from(new Set(m)).forEach(function (term) { found.push({ term: term, tip: j.tip }); }); });
    var acr = text.match(/\b[A-Z]{2,6}s?\b/g) || [];
    Array.from(new Set(acr)).forEach(function (a) {
      var base = a.replace(/s$/, "");
      if (OK_ACRO.test(base) || found.some(function (f) { return f.term === a; })) return;
      found.push({ term: a, tip: "Spell this out or replace it. A civilian reader may not know this acronym." });
    });
    return found;
  }
  function pitchText(S) { return [S.pitch.now, S.pitch.past, S.pitch.next].map(function (x) { return x.trim(); }).filter(Boolean).join(" "); }

  var steps = [
    {
      label: "Welcome", title: "Welcome. Your service has a story.", nextLabel: "Let's begin",
      render: function () {
        return '<p class="lede">You are the expert on your service. This tool helps you name the transferable skills you built, speak to leadership if you held it, and tell your story in words a civilian hiring manager understands.</p>' +
          '<div class="grid-2" style="gap:1rem;margin:1.5rem 0">' +
          '<div class="note"><strong>What this tool does</strong><ol style="margin:0.3rem 0 0;padding-left:1.2rem"><li>Helps you identify skills you used, in plain language</li><li>Helps you describe leadership by its scope and results</li><li>Flags military terms a civilian reader may not know</li><li>Helps you build a short, confident introduction</li></ol></div>' +
          '<div class="note watch"><strong>What it does not do</strong><p>It does not translate ranks, job codes, or schools, and it never claims a rank equals a civilian title. You describe what you actually did. For occupation matches, it points you to official Department of Labor tools.</p></div></div>' +
          note("stop", "Protect sensitive information", "Never type classified, sensitive, or operational details into any tool, including this one. If you are unsure whether something can be shared, leave it out.") +
          note("good", "Your privacy", "Nothing you type is saved or sent. Close the tab and it is gone.") +
          chair("<p>I have interviewed veterans who undersold themselves because a job title didn't translate. The skills always did. Let's put them in words that land.</p>");
      }
    },
    {
      label: "Your service, in your words", title: "Your service, in your words",
      render: function (S) {
        return '<p class="lede">Everything on this step is optional. It simply helps you think before you start.</p>' +
          '<div class="field"><label for="s-branch">Branch (optional)</label><select id="s-branch" style="max-width:360px"><option value="">Prefer not to say</option>' +
          ["Army", "Navy", "Marine Corps", "Air Force", "Space Force", "Coast Guard", "National Guard", "Reserve"].map(function (b) { return '<option' + (S.branch === b ? " selected" : "") + ">" + b + "</option>"; }).join("") + "</select></div>" +
          field("s-years", "Years of service (optional)", S.years, { hint: "Example: 2016 to 2024." }) +
          field("s-roles", "In plain words, what were your main jobs?", S.roles, { area: true, rows: 90, hint: "Write it the way you would explain it to a friend who never served." }) +
          field("s-known", "What were you known for? What did people count on you for?", S.known, { area: true, rows: 80, hint: "Example: the person everyone came to when the equipment would not work." });
      },
      bind: function (S) {
        $("#s-branch").addEventListener("change", function (e) { S.branch = e.target.value; });
        [["s-years", "years"], ["s-roles", "roles"], ["s-known", "known"]].forEach(function (p) { $("#" + p[0]).addEventListener("input", function (e) { S[p[1]] = e.target.value; }); });
      }
    },
    {
      label: "Transferable skills", title: "Your transferable skills",
      ready: function (S) { return Object.keys(S.skills).length >= 3; }, need: "Check at least three things you did to continue.",
      render: function (S) {
        return '<p class="lede">Check only what you actually did. Most people find more than they expect. Each item maps to language civilian employers use.</p>' +
          CATS.map(function (c) { return W.checks("skills", c.tasks.map(function (t, k) { return { id: c.id + "-" + k, label: t[0] }; }), S.skills, c.label); }).join("") +
          '<div id="sk-count" aria-live="polite"></div>';
      },
      bind: function (S) { $("#sk-count").innerHTML = '<p class="fictional" style="font-style:normal">' + Object.keys(S.skills).length + " checked.</p>"; },
      onChange: function (S) { var el = $("#sk-count"); if (el) el.innerHTML = '<p class="fictional" style="font-style:normal">' + Object.keys(S.skills).length + " checked.</p>"; }
    },
    {
      label: "Civilian language", title: "Your skills, in civilian language",
      render: function (S) {
        var p = picked(S), groups = {};
        p.forEach(function (x) { (groups[x.cat] = groups[x.cat] || []).push(x); });
        return '<p class="lede">These are the skills you identified, in the language civilian job postings use. Keep the ones that are accurate, and look for these same words in the postings you apply to.</p>' +
          Object.keys(groups).map(function (g) {
            return '<h3>' + esc(g) + '</h3><div class="chips">' + groups[g].map(function (x) { return '<span class="chip hit" title="You said: ' + esc(x.task) + '">' + esc(x.skill) + "</span>"; }).join("") + "</div>";
          }).join("") +
          note("watch", "The honesty test", "Could you tell a specific story for each of these in an interview? Keep the ones you can. Accurate beats impressive.") +
          chair("<p>When a posting says \"coordinated across departments\" and you coordinated across units, that is the same skill. Use their words for your real work. That is translation, not exaggeration.</p>");
      }
    },
    {
      label: "Leadership", title: "Leadership, if it applies",
      render: function (S) {
        return '<p class="lede">If you led, supervised, trained, or mentored people, say so with numbers and results. Hiring managers understand scope.</p>' +
          W.radios("led", [{ value: "yes", label: "Yes, I led, supervised, trained, or mentored others" }, { value: "no", label: "Not formally" }], S.led, "Did you lead people?") + '<div id="lead-body"></div>';
      },
      bind: function (S) {
        function body() {
          var box = $("#lead-body");
          if (S.led === "no") { box.innerHTML = note("good", "Leadership is not only a title.", "Did you ever train someone new, take charge of a shift or task, or step up when a leader was out? Those count. If so, choose yes and describe that moment. If not, your skills from the previous step carry plenty of weight on their own."); return; }
          if (S.led !== "yes") { box.innerHTML = ""; return; }
          var l = S.lead;
          box.innerHTML = '<div class="grid-2" style="gap:0 1rem">' + field("l-people", "How many people did you lead?", l.people, { hint: "A number or range, such as 12 or 8 to 15." }) + field("l-trained", "How many people did you train? (optional)", l.trained, { hint: "Example: 40 new team members on safety procedures." }) + "</div>" +
            field("l-what", "What was your team responsible for?", l.what, { hint: "Example: maintaining a fleet of 30 vehicles." }) +
            field("l-res", "Equipment, budget, or resources you were accountable for (optional, only if you can share it)", l.resources, { hint: "Example: equipment valued at about $2 million." }) +
            field("l-result", "What changed because you led them?", l.result, { area: true, rows: 70, hint: "Example: raised our readiness rate from 78 to 96 percent in six months." }) +
            '<h3>Your leadership bullet</h3><p class="fictional" style="font-style:normal">Built only from what you typed. Fill any brackets and edit it until it sounds like you.</p>' +
            '<div class="field"><label for="l-text">Leadership bullet points</label><textarea id="l-text" style="font-family:inherit;min-height:110px"></textarea></div>' +
            '<p><button class="btn btn-outline btn-small" type="button" id="l-rebuild">Rebuild from my answers</button></p>' +
            chair("<p>If you led people, tell me how many and what changed because you led them. \"Led a team of 12 that maintained 30 vehicles and raised readiness to 96 percent\" tells me more than any title could.</p>");
          var ta = $("#l-text"); ta.value = S.leadText != null ? S.leadText : leadStarter(S);
          [["l-people", "people"], ["l-trained", "trained"], ["l-what", "what"], ["l-res", "resources"], ["l-result", "result"]].forEach(function (p) {
            $("#" + p[0]).addEventListener("input", function (e) { l[p[1]] = e.target.value; if (S.leadText == null) ta.value = leadStarter(S); });
          });
          ta.addEventListener("input", function () { S.leadText = ta.value; });
          $("#l-rebuild").addEventListener("click", function () { S.leadText = null; ta.value = leadStarter(S); });
        }
        $all('input[name="led"]').forEach(function (r) { r.addEventListener("change", function () { S.led = r.value; body(); }); });
        body();
      }
    },
    {
      label: "Jargon check", title: "The jargon check",
      render: function (S) {
        return '<p class="lede">Paste a bullet point from your resume or an evaluation line. The check flags terms a civilian reader may not know and asks you a question about each one. You choose the words.</p>' +
          field("j-text", "Your bullet point or paragraph", S.bullet, { area: true, rows: 120, hint: "Example: NCOIC of a 12 person section; managed PCS and TDY actions; earned a Navy Achievement Medal." }) +
          '<div id="j-out" aria-live="polite"></div>' +
          note("", "Some terms are fine to keep", "If you are applying to defense contractors, federal agencies, or veteran focused organizations, some military language may be understood and even welcome. Read the posting and match its language.");
      },
      bind: function (S) {
        var tmr;
        function run() {
          var f = scan(S.bullet), out = "";
          if (!S.bullet.trim()) { $("#j-out").innerHTML = ""; return; }
          out = f.length ? "<h3>" + f.length + " term" + (f.length === 1 ? "" : "s") + " to consider</h3>" + f.map(function (x) { return checkRow("watch", x.term, " " + esc(x.tip)); }).join("") : checkRow("good", "No common military jargon found.", " A civilian reader should be able to follow this.");
          var n = (S.bullet.match(/\d/g) || []).length;
          out += n ? checkRow("good", "Includes numbers.", " Scope and results make your work concrete.") : checkRow("watch", "No numbers yet.", " How many people, how much equipment, how often, or what changed?");
          $("#j-out").innerHTML = out;
        }
        $("#j-text").addEventListener("input", function (e) { S.bullet = e.target.value; clearTimeout(tmr); tmr = setTimeout(run, 350); });
        run();
      }
    },
    {
      label: "Your story", title: "Your story in 45 seconds",
      render: function (S) {
        return '<p class="lede">When someone says \"tell me about yourself,\" try three parts: where you are now, what you bring from your service, and what you are looking for next.</p>' +
          field("p-now", "Present: where you are now", S.pitch.now, { area: true, rows: 70, hint: "Example: I'm transitioning out of eight years of service and finishing a certificate in project management." }) +
          field("p-past", "Past: what you bring", S.pitch.past, { area: true, rows: 70, hint: "Example: I led a 12 person maintenance team and kept a 30 vehicle fleet running and ready." }) +
          field("p-next", "Future: what you are looking for, and why", S.pitch.next, { area: true, rows: 70, hint: "Example: I'm looking for an operations role where I can keep building teams that run well." }) +
          note("", "Your strongest examples count", "Some of your best examples of teamwork and leadership may come from high pressure or combat settings. You do not have to hide them. Lead with what the example shows: trust, communication, a shared plan, and the result. Share only what you are comfortable sharing, and leave out anything sensitive.") +
          '<h3>Read it back</h3><div class="note" id="p-prev"></div>' + W.timerBlock("pitch", 45) +
          note("good", "You set the boundaries", "You decide what to share about your service. If a question feels too personal, it is okay to say, \"I'd rather focus on what I bring to this role,\" and steer back to your skills.");
      },
      bind: function (S) {
        function upd() { var t = pitchText(S); $("#p-prev").innerHTML = t ? "<p>" + esc(t) + '</p><p style="margin:0.6rem 0 0;color:var(--gray);font-size:0.9rem">' + W.words(t) + " words, about " + Math.round(W.words(t) / 2.3) + " seconds at a relaxed pace.</p>" : "<p>Your introduction will appear here as you type.</p>"; }
        [["p-now", "now"], ["p-past", "past"], ["p-next", "next"]].forEach(function (p) { $("#" + p[0]).addEventListener("input", function (e) { S.pitch[p[1]] = e.target.value; upd(); }); });
        upd(); W.bindTimer("pitch", 45);
      }
    },
    {
      label: "Official tools and support", title: "Official tools and support",
      render: function () {
        function link(t, u, d) { return '<div class="rc" style="grid-template-columns:1fr;box-shadow:none"><div class="rc-body"><span class="rc-tag rc-tag-free">Free, official</span><h4>' + t + "</h4><p>" + d + '</p><a class="rc-link" href="' + u + '" rel="noopener" target="_blank">Open ' + t + ' <span class="sr-only">(opens in a new tab)</span><span aria-hidden="true">&#8599;</span></a></div></div>'; }
        return '<p class="lede">For matching your military occupation to civilian careers, use these official U.S. Department of Labor tools alongside the skills you named here.</p>' +
          '<div class="gd-grid">' +
          link("My Next Move for Veterans", "https://www.mynextmove.org/vets/", "Search for careers like your military job by title or code, and explore what those careers involve.") +
          link("O*NET OnLine Military Crosswalk", "https://www.onetonline.org/crosswalk/MOC/", "Connect military occupational codes to related civilian occupations, with detailed skills and tasks for each.") +
          link("CareerOneStop Veteran and Military Transition Center", "https://www.careeronestop.org/Veterans/", "Employment, training, and financial help after military service, including your local American Job Center.") +
          link("U.S. Department of Labor VETS", "https://www.dol.gov/agencies/vets", "The Veterans' Employment and Training Service, with transition and employment programs for veterans and military spouses.") + "</div>" +
          "<h3>People who can help</h3><ol><li>Your installation's transition assistance office, if you are still serving.</li><li>Your campus veteran services office, if you are a student.</li><li>A veteran employment representative at your local American Job Center.</li><li>Veterans already working in the field you want. Most are glad to talk.</li></ol>" +
          note("", "If you are carrying a lot right now", "Transitions are hard. If you or someone you know is in crisis, call or text 988 and press 1 to reach the Veterans Crisis Line, any time, day or night.");
      }
    },
    {
      label: "Your plan", title: "Your Service to Story plan",
      render: function (S) {
        var n = picked(S).length;
        return '<div class="score-hero" style="grid-template-columns:1fr"><div><h3 style="color:#fff;margin-top:0">Your service, in words that land.</h3><p>' + n + " transferable skill" + (n === 1 ? "" : "s") + " named" + (S.led === "yes" ? ", a leadership story with scope and results," : "") + " and an introduction in your own words.</p></div></div>" +
          '<div class="btn-row"><button class="btn btn-gold" type="button" id="dl">Download my plan (.txt)</button><button class="btn btn-outline" type="button" id="pr">Print this page</button></div>' +
          '<h3>Next steps</h3><ol><li>Pick two or three postings and match their language to the skills you named.</li><li>Update your resume, then run it through <a href="../behind-the-queue/">Behind the Queue</a>.</li><li>If a career fair is coming up, plan it with <a href="../fair-ready/">Fair Ready</a>.</li></ol>';
      },
      bind: function (S) {
        $("#dl").addEventListener("click", function () { W.download("Service_to_Story_Plan.txt", plan(S)); });
        $("#pr").addEventListener("click", function () { window.print(); });
      }
    }
  ];

  function plan(S) {
    var L = ["SERVICE TO STORY: MY PLAN", "Career Readiness with Ethical AI | transformationwhisperer.github.io", ""];
    if (S.roles) L.push("MY SERVICE IN MY WORDS", S.roles, "");
    if (S.known) L.push("WHAT I WAS KNOWN FOR", S.known, "");
    L.push("MY TRANSFERABLE SKILLS");
    picked(S).forEach(function (x) { L.push("  " + x.skill + "  (I " + x.task.charAt(0).toLowerCase() + x.task.slice(1) + ")"); });
    if (S.led === "yes") L.push("", "LEADERSHIP", S.leadText != null ? S.leadText : leadStarter(S));
    if (pitchText(S)) L.push("", "MY INTRODUCTION", pitchText(S));
    L.push("", "OFFICIAL TOOLS", "  My Next Move for Veterans: https://www.mynextmove.org/vets/", "  O*NET OnLine Military Crosswalk: https://www.onetonline.org/crosswalk/MOC/", "  CareerOneStop Veteran and Military Transition Center: https://www.careeronestop.org/Veterans/", "  U.S. Department of Labor VETS: https://www.dol.gov/agencies/vets");
    L.push("", "Never include classified, sensitive, or operational details in any application or tool.", "", "Educational tool by Megan O'Connor, SHRM-CP, CPRW, Talent Transformation Whisperer, LLC.");
    return L.join("\r\n");
  }

  W.create({
    fresh: fresh, steps: steps,
    go: {
      "Civilian language": [{ id: "plot", why: "Plot Twist helps anyone with a nonlinear path inventory transferable skills and turn them into a story that sounds like them." }],
      "Your story": [{ id: "gps", why: "Free prompts for researching roles and preparing your story, with AI in the passenger seat and you driving." }],
      "Your plan": [{ id: "hggh", why: "A conversation over coffee about finding your next role at your own pace." }, { id: "ync", why: "A step by step launch kit that ends with a finished resume, cover letter, LinkedIn profile, and interview answers, with a self care plan built in." }]
    }
  });
})();
