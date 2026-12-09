/* Everything Counts: caregiving, volunteering, community leadership, and time away, named with honesty and confidence.
   Everything runs in the browser. Nothing is stored or transmitted.
   (c) 2026 Talent Transformation Whisperer, LLC. All rights reserved. */
(function () {
  "use strict";
  var W = window.TTWizard, esc = W.esc, $ = W.$, $all = W.$all, chair = W.chair, checkRow = W.checkRow, note = W.note, field = W.field;

  var EXP = [
    { id: "kids", label: "Raising or caring for children", title: "Family Caregiver", reason: "I stepped away from paid work to care for my children.", tasks: [
      ["Managed schedules for school, activities, and appointments", "Coordinated complex schedules for multiple people"],
      ["Kept a household budget", "Managed a budget and tracked expenses"],
      ["Advocated with teachers, doctors, or schools", "Advocated effectively with professionals and institutions"],
      ["Taught, tutored, or homeschooled", "Planned and delivered instruction"],
      ["Calmed conflicts and hard moments", "Stayed calm and resolved conflict under pressure"],
      ["Organized events, carpools, or groups of families", "Organized events and coordinated groups of people"]] },
    { id: "adult", label: "Caring for a family member or loved one", title: "Family Caregiver", reason: "I took time to care for a family member.", tasks: [
      ["Coordinated appointments with doctors and specialists", "Coordinated services across multiple providers"],
      ["Managed paperwork, insurance, or benefits", "Managed documentation and navigated insurance and benefits systems"],
      ["Kept track of routines, schedules, and records", "Maintained accurate records and daily routines"],
      ["Kept family members updated", "Communicated clearly with multiple stakeholders"],
      ["Researched services and resources", "Researched and evaluated resources and options"],
      ["Handled emergencies or sudden changes", "Responded calmly to urgent situations and shifting priorities"]] },
    { id: "volunteer", label: "Volunteering", title: "Volunteer", reason: "I spent this time volunteering in my community.", tasks: [
      ["Recruited or trained other volunteers", "Recruited and trained volunteers"],
      ["Planned or ran events", "Planned and executed events"],
      ["Raised money or collected donations", "Supported fundraising and donor relations"],
      ["Served the public directly", "Provided direct service to community members"],
      ["Kept records, rosters, or inventory", "Maintained records and inventory"],
      ["Led a team or project", "Led teams and projects"]] },
    { id: "community", label: "Community, faith, or school leadership", title: "Community Leader", reason: "I spent this time leading in my community.", tasks: [
      ["Held an officer or board role", "Served in an officer or board role"],
      ["Ran meetings", "Facilitated meetings and group decisions"],
      ["Managed a budget or treasury", "Managed organizational funds and reporting"],
      ["Spoke to groups or taught classes", "Presented to groups and taught classes"],
      ["Wrote newsletters, emails, or social media posts", "Wrote and managed communications across channels"],
      ["Built partnerships with other organizations", "Built community partnerships"]] },
    { id: "household", label: "Running a household", title: "Household Manager", reason: "I spent this time managing our household.", tasks: [
      ["Managed bills, budgets, and financial planning", "Managed budgets and financial planning"],
      ["Planned a move, renovation, or other big project", "Planned and managed complex projects"],
      ["Negotiated with contractors, landlords, or service providers", "Negotiated with vendors and service providers"],
      ["Handled repairs and solved problems as they came up", "Troubleshot problems and coordinated repairs"]] },
    { id: "freelance", label: "Freelance, gig, or informal work", title: "Independent Contractor", reason: "I worked independently during this time.", tasks: [
      ["Found and kept my own clients or customers", "Developed and retained clients"],
      ["Set prices and sent invoices", "Managed pricing, invoicing, and payments"],
      ["Managed my own schedule and deadlines", "Managed an independent workload and deadlines"],
      ["Delivered a service or product people relied on", "Delivered reliable service to customers"],
      ["Promoted my work online or by word of mouth", "Marketed services and built a customer base"]] },
    { id: "health", label: "Time away for health or recovery", title: "Career Break", reason: "I took time away to focus on my health.", tasks: [
      ["Kept learning through courses, reading, or certifications", "Pursued continuous learning"],
      ["Navigated complex systems and paperwork", "Navigated complex systems and documentation"],
      ["Set priorities and protected my time and energy", "Set clear priorities and managed time with intention"],
      ["Stayed connected to my field or network", "Maintained professional connections"]] },
    { id: "move", label: "Relocation or a family transition", title: "Career Break", reason: "My family relocated, and I took time to get us settled.", tasks: [
      ["Planned a move across cities, states, or countries", "Planned and executed a complex relocation"],
      ["Learned new systems, places, or languages", "Adapted quickly to new environments"],
      ["Built a new network from scratch", "Built relationships in a new community"],
      ["Supported family members through the change", "Supported others through transition"]] },
    { id: "learning", label: "Education or training", title: "Student", reason: "I focused full time on my education and training.", tasks: [
      ["Completed courses or a degree", "Completed relevant coursework"],
      ["Earned a certification or license", "Earned a professional certification"],
      ["Completed projects or built a portfolio", "Completed applied projects"],
      ["Learned new software or tools", "Learned new software and tools"]] },
    { id: "layoff", label: "A job loss or layoff", title: "Career Break", reason: "My position was eliminated in a layoff.", tasks: [
      ["Kept my skills current while searching", "Kept skills current through independent learning"],
      ["Did contract, temporary, or part time work", "Completed contract and temporary assignments"],
      ["Volunteered or helped others in my field", "Contributed to my professional community"],
      ["Got clear on what I want next", "Defined clear career goals"]] },
    { id: "milspouse", label: "Military spouse or military family life", title: "Military Spouse", reason: "As a military spouse, our family moved several times, and I managed our household through those transitions.", tasks: [
      ["Managed frequent moves", "Managed multiple relocations and fast transitions"],
      ["Ran the household during long absences", "Managed a household independently with full responsibility"],
      ["Volunteered with family support or community groups", "Supported community and family support programs"],
      ["Built new support networks after each move", "Built networks quickly in new communities"],
      ["Worked remotely or in a portable career", "Worked effectively in remote and portable roles"]] }
  ];
  function exp(id) { for (var i = 0; i < EXP.length; i++) if (EXP[i].id === id) return EXP[i]; }
  function chosen(S) { return EXP.filter(function (e) { return S.exps[e.id]; }); }
  function taskKey(e, k) { return e.id + "-" + k; }

  function fresh() {
    return { step: 0, maxStep: 0, exps: {}, tasks: {}, scope: {}, proud: {}, keep: {}, bullets: {}, gap: "", gapExp: "", why: "", answer: "", answerEdited: false, entry: { title: "", start: "", end: "" } };
  }
  function skillsFor(S, e) {
    return e.tasks.map(function (t, k) { return { key: taskKey(e, k), task: t[0], skill: t[1] }; }).filter(function (x) { return S.tasks[x.key]; });
  }
  function keptSkills(S) {
    var out = [];
    chosen(S).forEach(function (e) { skillsFor(S, e).forEach(function (x) { if (S.keep[x.key] !== false) out.push(x); }); });
    return out;
  }
  function bulletStarter(S, e) {
    var sk = skillsFor(S, e).filter(function (x) { return S.keep[x.key] !== false; });
    if (!sk.length) return "";
    var lines = sk.slice(0, 3).map(function (x, i) {
      var line = "• " + x.skill;
      if (i === 0 && S.scope[e.id]) line += " (" + S.scope[e.id].trim().replace(/\.$/, "") + ")";
      return line;
    });
    if (S.proud[e.id]) lines.push("• [Turn this into a result in your own words: " + S.proud[e.id].trim().replace(/\.$/, "") + "]");
    return lines.join("\n");
  }
  function defaultAnswer(S) {
    var e = exp(S.gapExp) || chosen(S)[0];
    var sk = keptSkills(S).slice(0, 2).map(function (x) { return x.skill.charAt(0).toLowerCase() + x.skill.slice(1); });
    var a = (e ? e.reason : "I took a planned break from paid work.") + " ";
    a += sk.length ? "During that time, I " + sk.join(" and ") + ". " : "During that time, I [one thing you did or learned]. ";
    a += "Now I'm ready to return, and I'm excited about this role because " + (S.why.trim() ? S.why.trim().replace(/\.$/, "") : "[why this role, in your words]") + ".";
    return a;
  }

  var steps = [
    {
      label: "Welcome", title: "Welcome. Everything counts.", nextLabel: "Let's begin",
      render: function () {
        return '<p class="lede">Experience does not stop counting because it was not paid. Caregiving, volunteering, leading in your community, running a household, and time away to heal all build real skills. This tool helps you name them with honesty and confidence.</p>' +
          '<div class="grid-2" style="gap:1rem;margin:1.5rem 0">' +
          '<div class="note"><strong>You will</strong><ol style="margin:0.3rem 0 0;padding-left:1.2rem"><li>Choose the experiences that are part of your story</li><li>Name what you actually did</li><li>Find the workplace language for it</li><li>Shape a short, honest answer about time away, on your terms</li><li>Decide where it belongs on your resume and LinkedIn</li></ol></div>' +
          '<div class="note good"><strong>Your privacy, your choice</strong><p>Nothing you type is saved or sent. And you decide what to share. You never owe an employer medical details, information about your family members, or any reason that does not feel safe to share.</p></div></div>' +
          chair("<p>When I read a resume with a caregiving or volunteer entry, I don't see an empty space. I see someone who managed schedules, budgets, and hard moments without a team behind them.</p><p>That is experience. Let's name it.</p>");
      }
    },
    {
      label: "Your experiences", title: "What is part of your story?",
      ready: function (S) { return chosen(S).length > 0; }, need: "Choose at least one experience to continue.",
      render: function (S) {
        return '<p class="lede">Choose every experience that applies, recent or not. You can keep anything private later.</p>' +
          W.checks("exps", EXP.map(function (e) { return { id: e.id, label: e.label }; }), S.exps, "Experiences outside of a traditional paid job") +
          note("", "Service members and veterans", 'If your experience is military service, <a href="../service-to-story/">Service to Story</a> is built for you. Military spouses and families are welcome right here.');
      }
    },
    {
      label: "What you did", title: "What did you actually do?",
      ready: function (S) { return Object.keys(S.tasks).length > 0; }, need: "Check at least one thing you did to continue.",
      render: function (S) {
        return '<p class="lede">Check what is true. Plain words are perfect. Then add a little scope, like how many people or how often, and one moment you are proud of.</p>' +
          chosen(S).map(function (e) {
            return '<div class="card" style="margin:1.2rem 0;box-shadow:none"><h3 style="margin-top:0">' + esc(e.label) + "</h3>" +
              W.checks("tasks", e.tasks.map(function (t, k) { return { id: taskKey(e, k), label: t[0] }; }), S.tasks, "What I did", "") +
              field("sc-" + e.id, "How many people, how often, or for how long? (optional)", S.scope[e.id], { hint: "Example: for three children over four years, or weekly for two years." }) +
              field("pr-" + e.id, "One moment I am proud of (optional)", S.proud[e.id], { area: true, rows: 70, hint: "Example: I got my father's care team talking to each other, and his appointments went from chaotic to calm." }) + "</div>";
          }).join("");
      },
      bind: function (S) {
        chosen(S).forEach(function (e) {
          $("#sc-" + e.id).addEventListener("input", function (ev) { S.scope[e.id] = ev.target.value; });
          $("#pr-" + e.id).addEventListener("input", function (ev) { S.proud[e.id] = ev.target.value; });
        });
      }
    },
    {
      label: "Workplace language", title: "Your skills, in workplace language",
      render: function (S) {
        var html = '<p class="lede">Here is what you told me, next to the language employers use for the same work. Keep only what is true for you. Then shape a few bullet points in your own words.</p>';
        chosen(S).forEach(function (e) {
          var sk = skillsFor(S, e);
          if (!sk.length) return;
          html += '<div class="card" style="margin:1.2rem 0;box-shadow:none"><h3 style="margin-top:0">' + esc(e.label) + '</h3><table class="fields-table"><caption class="sr-only">Your words and workplace language for ' + esc(e.label) + '</caption><thead><tr><th scope="col">You said</th><th scope="col">Workplace language</th><th scope="col">Keep it?</th></tr></thead><tbody>' +
            sk.map(function (x) { return "<tr><td>" + esc(x.task) + "</td><td><strong>" + esc(x.skill) + '</strong></td><td><label class="choice" for="keep-' + x.key + '" style="padding:0"><input type="checkbox" id="keep-' + x.key + '" data-keep="' + x.key + '"' + (S.keep[x.key] === false ? "" : " checked") + '><span class="sr-only">Keep ' + esc(x.skill) + "</span></label></td></tr>"; }).join("") +
            "</tbody></table>" +
            field("bl-" + e.id, "Bullet points, starting from your answers. Edit them until they sound like you.", S.bullets[e.id] != null ? S.bullets[e.id] : bulletStarter(S, e), { area: true, rows: 120 }) +
            '<p><button class="btn btn-outline btn-small" type="button" data-reset="' + e.id + '">Rebuild from my answers</button></p></div>';
        });
        html += chair("<p>Use the employer's language for the work, and keep the story true. \"Coordinated services across four providers\" is not an exaggeration. It is an accurate description of hard work that most people never see.</p>") +
          note("watch", "The honesty test", "Could you tell the story behind every bullet in an interview? If not, soften it or leave it off. Accurate beats impressive.");
        return html;
      },
      bind: function (S, api) {
        $all("[data-keep]").forEach(function (cb) { cb.addEventListener("change", function () { S.keep[cb.getAttribute("data-keep")] = cb.checked; }); });
        chosen(S).forEach(function (e) { var t = $("#bl-" + e.id); if (t) t.addEventListener("input", function (ev) { S.bullets[e.id] = ev.target.value; }); });
        $all("[data-reset]").forEach(function (b) { b.addEventListener("click", function () { delete S.bullets[b.getAttribute("data-reset")]; api.rerender(); }); });
      }
    },
    {
      label: "The gap, on your terms", title: "Talking about time away, on your terms",
      render: function (S) {
        var html = '<p class="lede">If there is a stretch of time without paid work on your resume, a short, honest answer helps an interviewer move on to what matters: what you bring now.</p>' +
          W.radios("gap", [{ value: "yes", label: "Yes, I want to prepare an answer" }, { value: "no", label: "No, I don't have a gap to explain" }, { value: "unsure", label: "I'm not sure yet" }], S.gap, "Is there a gap you want to be ready to talk about?") + '<div id="gap-body"></div>';
        return html;
      },
      bind: function (S) {
        function body() {
          var box = $("#gap-body");
          if (S.gap !== "yes") { box.innerHTML = S.gap === "unsure" ? note("", "That's okay.", "Many people find it helpful to prepare anyway, so the question never catches them off guard. Choose yes to try it.") : ""; return; }
          var opts = chosen(S).map(function (e) { return '<option value="' + e.id + '"' + (S.gapExp === e.id ? " selected" : "") + ">" + esc(e.label) + "</option>"; }).join("");
          box.innerHTML = '<div class="field"><label for="g-exp">Which experience best describes the time away?</label><select id="g-exp">' + opts + "</select></div>" +
            field("g-why", "Why are you excited about the roles you are applying for now?", S.why, { hint: "One honest sentence. Example: I want to use my organizing skills on a team that serves families." }) +
            "<h3>The three sentence answer</h3><p>One honest sentence about the time away. One about what you did or kept sharp. One that turns toward the job. Edit it freely.</p>" +
            '<div class="field"><label for="g-answer">Your answer</label><textarea id="g-answer" style="font-family:inherit;min-height:130px"></textarea></div>' +
            '<p><button class="btn btn-outline btn-small" type="button" id="g-rebuild">Rebuild from my answers</button></p>' +
            note("good", "You decide how much to share", "A brief reason is enough. You never owe anyone medical details or private family information. If a reason does not feel safe to share, \"I took a planned break, and I'm ready and excited to return\" is a complete answer.") +
            chair("<p>I never needed the details. What I needed to know was that you're ready now, and what you bring. Two or three honest sentences, said without apology, then turn the conversation toward the job.</p>");
          if (!S.gapExp && chosen(S)[0]) S.gapExp = chosen(S)[0].id;
          var ta = $("#g-answer"); ta.value = S.answerEdited ? S.answer : defaultAnswer(S);
          $("#g-exp").addEventListener("change", function (e) { S.gapExp = e.target.value; if (!S.answerEdited) { ta.value = defaultAnswer(S); S.answer = ta.value; } });
          $("#g-why").addEventListener("input", function (e) { S.why = e.target.value; if (!S.answerEdited) { ta.value = defaultAnswer(S); S.answer = ta.value; } });
          ta.addEventListener("input", function () { S.answer = ta.value; S.answerEdited = true; });
          $("#g-rebuild").addEventListener("click", function () { S.answerEdited = false; ta.value = defaultAnswer(S); S.answer = ta.value; });
          S.answer = ta.value;
        }
        $all('input[name="gap"]').forEach(function (r) { r.addEventListener("change", function () { S.gap = r.value; body(); }); });
        body();
      }
    },
    {
      label: "Resume and LinkedIn", title: "Where it goes on your resume and LinkedIn",
      render: function (S) {
        var e = exp(S.gapExp) || chosen(S)[0];
        if (!S.entry.title && e) S.entry.title = e.title;
        return '<p class="lede">There is more than one honest way to show this experience. Choose what fits your story and the role.</p>' +
          '<div class="grid-2" style="gap:0 1rem">' + field("en-title", "Entry title", S.entry.title, { hint: "Examples: Family Caregiver, Volunteer Coordinator, Career Break." }) +
          '<div class="grid-2" style="gap:0 1rem">' + field("en-start", "Start year", S.entry.start) + field("en-end", "End year or Present", S.entry.end) + "</div></div>" +
          "<h3>Option 1: A dated entry in your experience</h3><p>Best when the experience is recent or built skills the role needs.</p>" +
          '<div class="plain" id="en-preview" tabindex="0" role="region" aria-label="Resume entry preview"></div>' +
          "<h3>Option 2: A volunteer or community section</h3><p>Best for volunteering and leadership roles, especially alongside paid work.</p>" +
          "<h3>Option 3: One line in your summary</h3><p>Best when you would rather keep the focus on what comes next. Example: <em>Returning to the workforce after a planned family caregiving break, bringing strong scheduling, advocacy, and coordination skills.</em></p>" +
          note("", "On LinkedIn", "LinkedIn lets you add a career break to your experience section, and volunteer roles have their own section. Use the same honest language you use on your resume.") +
          note("watch", "A gap with no explanation is also okay", "Some people choose to leave dates as they are and talk about it only if asked. That is a valid choice. Prepare your three sentence answer either way.");
      },
      bind: function (S) {
        function prev() {
          var lines = [(S.entry.title || "Entry title") + " | " + (S.entry.start || "Start") + " to " + (S.entry.end || "End")];
          var e = exp(S.gapExp) || chosen(S)[0];
          var b = e ? (S.bullets[e.id] != null ? S.bullets[e.id] : bulletStarter(S, e)) : "";
          $("#en-preview").textContent = lines.concat(b ? b.split("\n") : ["• Your bullet points from the earlier step appear here."]).join("\n");
        }
        [["en-title", "title"], ["en-start", "start"], ["en-end", "end"]].forEach(function (p) { $("#" + p[0]).addEventListener("input", function (ev) { S.entry[p[1]] = ev.target.value; prev(); }); });
        prev();
      }
    },
    {
      label: "Practice out loud", title: "Practice out loud",
      render: function (S) {
        var a = S.gap === "yes" ? (S.answer || defaultAnswer(S)) : "";
        return '<p class="lede">Say it out loud three times. The first time feels strange. By the third, it sounds like you.</p>' +
          (a ? '<div class="note" style="font-size:1.05rem"><p>' + esc(a) + "</p></div>" + W.timerBlock("gp", 45) : note("", "No gap answer prepared", "Try saying your strongest bullet point out loud instead, then the story behind it.")) +
          "<h3>Then reflect</h3><ol><li>Which sentence felt most natural? Which felt forced?</li><li>Did you apologize anywhere? You don't need to.</li><li>Did your answer end by turning toward the job?</li></ol>";
      },
      bind: function () { W.bindTimer("gp", 45); }
    },
    {
      label: "Your plan", title: "Your Everything Counts plan",
      render: function (S) {
        var n = keptSkills(S).length;
        return '<div class="score-hero" style="grid-template-columns:1fr"><div><h3 style="color:#fff;margin-top:0">Look at what you named.</h3><p>' + n + " skill" + (n === 1 ? "" : "s") + " in workplace language, drawn from " + chosen(S).length + " part" + (chosen(S).length === 1 ? "" : "s") + " of your story. Every one of them counts.</p></div></div>" +
          '<div class="btn-row"><button class="btn btn-gold" type="button" id="dl">Download my plan (.txt)</button><button class="btn btn-outline" type="button" id="pr">Print this page</button></div>' +
          '<h3>Next steps</h3><ol><li>Add your strongest bullets to your resume where they fit best.</li><li>Run your updated resume through <a href="../behind-the-queue/">Behind the Queue</a>.</li><li>Practice your three sentence answer with someone you trust.</li></ol>';
      },
      bind: function (S) {
        $("#dl").addEventListener("click", function () { W.download("Everything_Counts_Plan.txt", plan(S)); });
        $("#pr").addEventListener("click", function () { window.print(); });
      }
    }
  ];

  function plan(S) {
    var L = ["EVERYTHING COUNTS: MY PLAN", "Career Readiness with Ethical AI | transformationwhisperer.github.io", ""];
    chosen(S).forEach(function (e) {
      L.push(e.label.toUpperCase());
      skillsFor(S, e).forEach(function (x) { if (S.keep[x.key] !== false) L.push("  " + x.skill + "  (you said: " + x.task + ")"); });
      var b = S.bullets[e.id] != null ? S.bullets[e.id] : bulletStarter(S, e);
      if (b) L.push("  Bullet points:", b.split("\n").map(function (x) { return "    " + x; }).join("\r\n"));
      L.push("");
    });
    if (S.gap === "yes") L.push("MY THREE SENTENCE ANSWER", S.answer || defaultAnswer(S), "");
    if (S.entry.title) L.push("RESUME ENTRY", S.entry.title + " | " + (S.entry.start || "") + " to " + (S.entry.end || ""), "");
    L.push("Remember: you decide what to share. You never owe anyone medical details or private family information.", "", "Educational tool by Megan O'Connor, SHRM-CP, CPRW, Talent Transformation Whisperer, LLC.");
    return L.join("\r\n");
  }

  W.create({
    fresh: fresh, steps: steps,
    go: {
      "Workplace language": [{ id: "plot", why: "Plot Twist is built for nonlinear paths and gaps: find the golden thread, inventory your transferable skills, and tell your story with confidence." }],
      "The gap, on your terms": [
        { id: "whole", why: "Free, gentle, and built for anyone returning to work after burnout or a hard season." },
        { id: "ync", why: "A step by step launch kit for your return, ending with finished materials and a self care plan built in." }
      ],
      "Your plan": [
        { id: "hggh", why: "Healing and job searching, together, at your own pace." },
        { id: "unveil", why: "Come back to who you are. The free UNVEIL assessment is a place to start." }
      ]
    }
  });
})();
