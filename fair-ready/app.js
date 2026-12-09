/* Fair Ready: a career fair, start to finish.
   Everything runs in the browser. Nothing is stored or transmitted.
   (c) 2026 Talent Transformation Whisperer, LLC. All rights reserved. */
(function () {
  "use strict";
  var W = window.TTWizard, esc = W.esc, $ = W.$, $all = W.$all, chair = W.chair, checkRow = W.checkRow, note = W.note, field = W.field;
  var MAX = 6;

  function fresh() {
    return {
      step: 0, maxStep: 0,
      goals: {}, field: "", seeking: "",
      targets: [blankTarget()],
      intro: { now: "", past: "", next: "" },
      qs: {}, myQ: "",
      pack: {},
      order: null,
      contacts: [],
      done: false
    };
  }
  function blankTarget() { return { name: "", does: "", roles: "", why: "", ask: "", warm: false }; }
  function named(S) { return S.targets.filter(function (t) { return t.name.trim(); }); }

  var GOALS = [
    { id: "explore", label: "Explore careers and learn what is out there" },
    { id: "intern", label: "Find an internship or co op" },
    { id: "job", label: "Find a full time or part time job" },
    { id: "practice", label: "Practice talking with employers" },
    { id: "network", label: "Build relationships for later" }
  ];
  var QUESTIONS = {
    "About the work": [
      "What does a typical week look like for someone new in this role?",
      "What do people who do well here have in common?",
      "What skills would you love to see more of in candidates like me?",
      "What projects might a new hire help with in their first few months?"
    ],
    "About growth and culture": [
      "How do new employees learn the ropes here?",
      "What do you enjoy most about working here?",
      "How does your team support people who are early in their careers?"
    ],
    "About next steps": [
      "What is the best way to apply for the roles we talked about?",
      "When do you usually start reviewing applications for these roles?",
      "May I follow up with you by email or on LinkedIn? What is the best way to reach you?"
    ]
  };
  var PACK = [
    { id: "copies", label: "Clean copies of my resume", hint: "Enough for my target list, plus a few extras for surprises." },
    { id: "folder", label: "A folder or padfolio", hint: "Keeps resumes crisp and gives you a place for notes and business cards." },
    { id: "pen", label: "A pen and something to write on" },
    { id: "list", label: "My target list and questions", hint: "Download your plan at the end of this tool and print it or keep it on your phone." },
    { id: "intro", label: "My introduction, practiced out loud at least three times" },
    { id: "linkedin", label: "My LinkedIn profile updated (optional)", hint: "Some recruiters look you up the same day." },
    { id: "phone", label: "A charged phone" },
    { id: "water", label: "Water and a small snack", hint: "Fairs are louder and longer than people expect. Fuel helps." },
    { id: "outfit", label: "An outfit that is clean, comfortable, and a step polished for my field" },
    { id: "access", label: "Any accommodation I need, requested ahead of time", hint: "Seating, a quieter space, an interpreter, or anything else. Contact the event organizer early." }
  ];

  function introText(S) {
    var a = [S.intro.now, S.intro.past, S.intro.next].map(function (x) { return x.trim(); }).filter(Boolean);
    return a.join(" ");
  }
  function orderList(S) {
    var t = named(S);
    if (!S.order || S.order.length !== t.length) {
      var warm = t.filter(function (x) { return x.warm; }), rest = t.filter(function (x) { return !x.warm; });
      S.order = warm.concat(rest).map(function (x) { return S.targets.indexOf(x); });
    }
    return S.order.map(function (k) { return S.targets[k]; }).filter(Boolean);
  }
  function syncContacts(S) {
    var t = orderList(S);
    t.forEach(function (x) {
      if (!S.contacts.some(function (c) { return c.company === x.name; })) S.contacts.push({ company: x.name, person: "", title: "", detail: "", next: "", how: "Email" });
    });
  }
  function thankYou(c, S) {
    var first = (c.person || "").trim().split(" ")[0] || "";
    var greet = first ? "Dear " + c.person.trim() + "," : "Dear " + (c.company || "Hiring Team") + " Team,";
    var you = S.seeking ? S.seeking : "the roles we discussed";
    var lines = [greet, "",
      "Thank you for taking time to talk with me at the career fair" + (c.company ? " at the " + c.company + " table" : "") + ". " + (c.detail ? "I especially appreciated hearing about " + c.detail.trim().replace(/\.$/, "") + "." : "[Add one specific thing you talked about.]"),
      "",
      (S.intro.past ? "[In your own words, connect one strength to what you learned. For example, something from: " + S.intro.past.trim().replace(/\.$/, "") + ".]" : "[In your own words, connect one strength to what you learned about the team.]"),
      "",
      (c.next ? "As you suggested, " + c.next.trim().replace(/\.$/, "") + ". " : "") + "I am interested in " + you + " and would welcome the chance to continue our conversation.",
      "", "Thank you again,", "[Your name]", "[Phone] | [Email] | [LinkedIn]"];
    return lines.join("\n");
  }
  function linkedinNote(c) {
    var first = (c.person || "").trim().split(" ")[0];
    return "Hi" + (first ? " " + first : "") + ", thank you for talking with me at the career fair" + (c.company ? " about " + c.company : "") + ". " + (c.detail ? "I enjoyed hearing about " + c.detail.trim().replace(/\.$/, "") + ". " : "") + "I'd love to stay connected.";
  }

  var steps = [
    {
      label: "Welcome", title: "Welcome. Let's get you fair ready.", nextLabel: "Let's begin",
      render: function () {
        return '<p class="lede">A career fair is a room full of open doors. This tool walks you through all of it: before, during, and after. You will leave with a plan you can print or keep on your phone.</p>' +
          '<div class="grid-2" style="gap:1rem;margin:1.5rem 0">' +
          '<div class="note"><strong>You will</strong><ol style="margin:0.3rem 0 0;padding-left:1.2rem"><li>Set a goal that fits where you are</li><li>Build a short target list of employers</li><li>Shape a 30 second introduction in your own words</li><li>Choose questions worth asking</li><li>Pack, plan your route, and protect your energy</li><li>Write thank you notes that people remember</li></ol></div>' +
          '<div class="note good"><strong>Your privacy</strong><p>Everything you type stays in this browser tab. Nothing is saved or sent. Download your plan before you close the tab, because closing it erases your work.</p></div></div>' +
          chair("<p>I have stood on both sides of the career fair table. The students I remember were rarely the most polished. They were the ones who knew one real thing about us and asked one real question.</p><p>That is very doable, and this tool will get you there.</p>");
      }
    },
    {
      label: "Your goal", title: "Start with your goal",
      ready: function (S) { return Object.keys(S.goals).length > 0; }, need: "Choose at least one goal to continue.",
      render: function (S) {
        return '<p class="lede">Your goal shapes everything else: who you visit, what you ask, and what counts as a great day. There is no wrong answer here.</p>' +
          W.checks("goals", GOALS, S.goals, "What do you want from this fair?", "Choose all that fit.") +
          field("f-field", "Your major, field, or area of interest", S.field, { hint: "Example: marketing, nursing, undecided but curious about healthcare." }) +
          field("f-seeking", "The kind of role you are looking for (optional)", S.seeking, { hint: "Example: a summer internship in digital marketing. Leave it blank if you are exploring." }) +
          note("", "Exploring is a real goal.", "If you are early in school or still deciding, success might be three good conversations and one new idea. That counts.");
      },
      bind: function (S) {
        $("#f-field").addEventListener("input", function (e) { S.field = e.target.value; });
        $("#f-seeking").addEventListener("input", function (e) { S.seeking = e.target.value; });
      }
    },
    {
      label: "Your target list", title: "Build your target list",
      ready: function (S) { return named(S).length > 0; }, need: "Add at least one employer to continue.",
      render: function (S) {
        var cards = S.targets.map(function (t, k) {
          return '<fieldset class="target" data-k="' + k + '"><legend>Employer ' + (k + 1) + (t.name ? ": " + esc(t.name) : "") + "</legend>" +
            field("t-name-" + k, "Employer name", t.name) +
            field("t-does-" + k, "What do they do, in one sentence?", t.does, { hint: "Their own website and recent news are the best places to look." }) +
            field("t-roles-" + k, "Roles they are hiring for", t.roles) +
            field("t-why-" + k, "Why I am interested", t.why) +
            field("t-ask-" + k, "One specific question for them", t.ask, { hint: "Something their website did not answer." }) +
            '<label class="choice" for="t-warm-' + k + '"><input type="checkbox" id="t-warm-' + k + '"' + (t.warm ? " checked" : "") + "> Make this my warm up conversation (a lower stakes first stop)</label>" +
            (S.targets.length > 1 ? '<p><button class="btn btn-outline btn-small" type="button" data-remove="' + k + '">Remove this employer</button></p>' : "") + "</fieldset>";
        }).join("");
        return '<p class="lede">Most fairs publish the list of employers attending ahead of time. Choose three to five that fit your goal. A short, researched list beats wandering the whole room.</p>' + cards +
          (S.targets.length < MAX ? '<p><button class="btn btn-ink btn-small" type="button" id="add-target">Add another employer</button></p>' : "") +
          chair("<p>When someone walks up already knowing what we do and asks about something specific, the conversation changes. I stop giving the speech and start having a real exchange. Ten minutes of research buys that.</p>");
      },
      bind: function (S, api) {
        S.targets.forEach(function (t, k) {
          ["name", "does", "roles", "why", "ask"].forEach(function (f) {
            $("#t-" + f + "-" + k).addEventListener("input", function (e) { t[f] = e.target.value; S.order = null; });
          });
          $("#t-warm-" + k).addEventListener("change", function (e) { t.warm = e.target.checked; S.order = null; });
        });
        var add = $("#add-target"); if (add) add.addEventListener("click", function () { S.targets.push(blankTarget()); S.order = null; api.rerender(); var k = S.targets.length - 1; $("#t-name-" + k).focus(); });
        $all("[data-remove]").forEach(function (b) { b.addEventListener("click", function () { S.targets.splice(Number(b.getAttribute("data-remove")), 1); S.order = null; api.rerender(); }); });
      }
    },
    {
      label: "Your introduction", title: "Your 30 second introduction",
      render: function (S) {
        return '<p class="lede">Think of it as a handshake in words: who you are now, one thing you have done, and what you are looking for. Then stop and let it become a conversation.</p>' +
          field("i-now", "Present: who you are right now", S.intro.now, { area: true, rows: 70, hint: "Example: Hi, I'm Jordan. I'm a senior studying communication." }) +
          field("i-past", "Past: one experience or skill that fits", S.intro.past, { area: true, rows: 70, hint: "Example: Last year I ran social media for our campus recreation center and grew our audience by about 70 percent." }) +
          field("i-next", "Future: what you are looking for, and why them", S.intro.next, { area: true, rows: 70, hint: "Example: I'm looking for a marketing role where I can keep building content, and I noticed your team runs community events." }) +
          note("", "Lead with what you can do", "Employers at community job fairs say the same thing: start with what you can do and how you have done it. Name the value of your work, not only the duties. Instead of \"I ran the packaging line,\" try \"I kept the packaging line running and trained new team members.\" Needs like your schedule or an accommodation are valid, and they are usually easier to discuss once an employer knows what you bring.") +
          '<h3>Read it back</h3><div class="note" id="intro-preview"></div>' + W.timerBlock("intro", 30) +
          chair("<p>Your introduction is not a performance. I am not grading your delivery. I am listening for one real thing I can ask you about. Give me that, then ask me a question.</p>");
      },
      bind: function (S) {
        function upd() {
          var t = introText(S), n = W.words(t);
          var secs = Math.round(n / 2.3);
          $("#intro-preview").innerHTML = t ? "<p>" + esc(t) + '</p><p style="margin:0.6rem 0 0;color:var(--gray);font-size:0.9rem">' + n + " words, about " + secs + " seconds at a relaxed pace. " + (n > 95 ? "That is a little long. Try trimming to one experience." : n < 35 ? "Room to add one specific detail." : "A comfortable length.") + "</p>" : "<p>Your introduction will appear here as you type.</p>";
        }
        [["i-now", "now"], ["i-past", "past"], ["i-next", "next"]].forEach(function (p) { $("#" + p[0]).addEventListener("input", function (e) { S.intro[p[1]] = e.target.value; upd(); }); });
        upd(); W.bindTimer("intro", 30);
      }
    },
    {
      label: "Questions worth asking", title: "Questions worth asking",
      render: function (S) {
        var html = '<p class="lede">Good questions show curiosity and give you information you can use later in a cover letter or interview. Choose a few you would genuinely like answered.</p>';
        Object.keys(QUESTIONS).forEach(function (g, gi) {
          html += W.checks("qs", QUESTIONS[g].map(function (q, k) { return { id: gi + "-" + k, label: q }; }), S.qs, g);
        });
        html += field("q-mine", "Write one question that is completely yours", S.myQ, { hint: "Your target list questions will also be in your plan." }) +
          '<div class="grid-2" style="gap:1rem;margin-top:1rem">' +
          note("watch", "Save these for later", "Questions the employer's website already answers, and detailed questions about pay and benefits, usually fit better later in the process, unless the recruiter raises them first.") +
          note("good", "If they say \"apply online\"", "That is not a brush off. For most recruiters it is the only door they are allowed to use. Ask which role to apply for, then mention your conversation in your application.") + "</div>";
        return html;
      },
      bind: function (S) { $("#q-mine").addEventListener("input", function (e) { S.myQ = e.target.value; }); }
    },
    {
      label: "Pack and prepare", title: "Pack and prepare",
      render: function (S) {
        return '<p class="lede">A little preparation the night before frees your attention for the conversations that matter.</p>' +
          W.checks("pack", PACK, S.pack, "Your checklist", "Check things off as you go. Your plan download will include this list.") +
          '<div id="pack-count" aria-live="polite"></div>' +
          note("", "About what to wear", "Aim for clean, comfortable, and one step more polished than everyday wear in your field. You do not need expensive clothes. If professional clothing is a barrier, ask your career center; many campuses and community organizations offer free professional clothing.") +
          chair("<p>I have never once remembered what a student wore. I remember whether they looked me in the eye, knew something about us, and followed up. Comfortable shoes help more than you think.</p>");
      },
      bind: function (S) { var u = function () { var n = Object.keys(S.pack).length; $("#pack-count").innerHTML = '<p class="fictional" style="font-style:normal">' + n + " of " + PACK.length + " ready.</p>"; }; u(); },
      onChange: function (S) { var el = $("#pack-count"); if (el) el.innerHTML = '<p class="fictional" style="font-style:normal">' + Object.keys(S.pack).length + " of " + PACK.length + " ready.</p>"; }
    },
    {
      label: "Day of game plan", title: "Your day of game plan",
      render: function (S) {
        var list = orderList(S);
        var rows = list.map(function (t, k) {
          return '<li class="check-row" style="align-items:center"><span class="pill ' + (k === 0 && t.warm ? "good" : "neutral") + '">' + (k + 1) + '</span><p style="flex:1"><strong>' + esc(t.name) + "</strong>" + (t.warm ? " (warm up)" : "") + (t.ask ? '<span style="display:block;font-size:0.9rem;color:var(--gray)">Ask: ' + esc(t.ask) + "</span>" : "") + "</p>" +
            '<span class="btn-row"><button class="btn btn-outline btn-small" type="button" data-up="' + k + '"' + (k === 0 ? " disabled" : "") + ' aria-label="Move ' + esc(t.name) + ' earlier">Up</button><button class="btn btn-outline btn-small" type="button" data-down="' + k + '"' + (k === list.length - 1 ? " disabled" : "") + ' aria-label="Move ' + esc(t.name) + ' later">Down</button></span></li>';
        }).join("");
        return '<p class="lede">Put your route in order. Start with a warm up conversation to settle your nerves, then visit your top choices while you still have energy.</p>' +
          '<ol style="list-style:none;padding:0;margin:0 0 1rem">' + rows + "</ol>" +
          "<h3>During each conversation</h3><ol><li>Offer your introduction, then ask one of your questions.</li><li>Listen for one detail you can mention later.</li><li>Ask for the person's name and the best way to follow up.</li><li>Step aside and jot down that detail right away. You will not remember it by the end of the day.</li></ol>" +
          "<h3>Protect your energy</h3><ol><li>Take a short break after every two or three conversations.</li><li>Long lines are normal. Visit a shorter line and come back.</li><li>If you feel overwhelmed, step outside for five minutes. The fair will still be there.</li></ol>" +
          note("", "Your conversation log", "On the next step you can record who you met and what you talked about. If you are reading this before the fair, download or print your plan so you have the log with you.");
      },
      bind: function (S, api) {
        $all("[data-up]").forEach(function (b) { b.addEventListener("click", function () { var k = Number(b.getAttribute("data-up")); var o = S.order; var t = o[k - 1]; o[k - 1] = o[k]; o[k] = t; api.rerender(); }); });
        $all("[data-down]").forEach(function (b) { b.addEventListener("click", function () { var k = Number(b.getAttribute("data-down")); var o = S.order; var t = o[k + 1]; o[k + 1] = o[k]; o[k] = t; api.rerender(); }); });
      }
    },
    {
      label: "Follow up and thank you", title: "Follow up and thank you notes",
      render: function (S) {
        syncContacts(S);
        var cards = S.contacts.map(function (c, k) {
          return '<fieldset><legend>' + esc(c.company || "Contact " + (k + 1)) + "</legend>" +
            '<div class="grid-2" style="gap:0 1rem">' + field("c-person-" + k, "Person you talked with", c.person) + field("c-title-" + k, "Their title (if you got it)", c.title) + "</div>" +
            field("c-detail-" + k, "One specific thing you talked about", c.detail, { hint: "Example: the new community events program they are launching this spring." }) +
            field("c-next-" + k, "The next step they suggested", c.next, { hint: "Example: I applied for the marketing internship on their careers page." }) +
            '<h4 style="margin:1rem 0 0.4rem">Thank you note starter</h4><p class="fictional" style="font-style:normal">Built only from what you typed. Fill in the brackets and edit until it sounds like you.</p>' +
            '<div class="prompt-box" id="ty-' + k + '" tabindex="0" role="region" aria-label="Thank you note starter for ' + esc(c.company) + '"></div>' +
            '<p class="btn-row" style="margin-top:0.6rem"><button class="btn btn-ink btn-small" type="button" data-copy="ty-' + k + '">Copy the note</button><button class="btn btn-outline btn-small" type="button" data-copy="li-' + k + '">Copy a LinkedIn note</button></p>' +
            '<div class="prompt-box" id="li-' + k + '" tabindex="0" role="region" aria-label="LinkedIn note for ' + esc(c.company) + '" style="margin-top:0.4rem"></div>' +
            '<div id="ty-check-' + k + '"></div></fieldset>';
        }).join("");
        return '<p class="lede">Aim to follow up within 24 hours, while you are still fresh in their mind. A short note that mentions something specific you discussed is rare, and rare is memorable.</p>' + cards +
          chair("<p>After a fair, I might have talked with a hundred people. The thank you notes that mentioned something we actually discussed are the ones I forwarded to the hiring manager.</p><p>Keep it short. Make it specific. Send it.</p>");
      },
      bind: function (S) {
        S.contacts.forEach(function (c, k) {
          function upd() {
            $("#ty-" + k).textContent = thankYou(c, S);
            $("#li-" + k).textContent = linkedinNote(c);
            var chk = "";
            chk += c.person.trim() ? checkRow("good", "Addressed to a real person.", "") : checkRow("watch", "No name yet.", " If you did not catch a name, \"Dear [Company] Team\" works, and next time ask for a card.");
            chk += c.detail.trim().length > 12 ? checkRow("good", "Includes a specific detail.", " This is what makes a note memorable.") : checkRow("stop", "Add one specific detail from your conversation.", "");
            $("#ty-check-" + k).innerHTML = chk;
          }
          ["person", "title", "detail", "next"].forEach(function (f) { $("#c-" + f + "-" + k).addEventListener("input", function (e) { c[f] = e.target.value; upd(); }); });
          upd();
        });
        $all("[data-copy]").forEach(function (b) { b.addEventListener("click", function () { W.copyText($("#" + b.getAttribute("data-copy")).textContent, "Copied. Make it yours before you send it."); }); });
      }
    },
    {
      label: "Your fair plan", title: "Your fair plan",
      render: function (S) {
        var t = orderList(S);
        return '<p class="lede">Here is everything in one place. Download it, print it, or keep it on your phone for the day of the fair.</p>' +
          '<div class="score-hero" style="grid-template-columns:1fr"><div><h3 style="color:#fff;margin-top:0">You are fair ready.</h3><p>' + t.length + " employer" + (t.length === 1 ? "" : "s") + " on your list, a " + W.words(introText(S)) + " word introduction, " + (Object.keys(S.qs).length + (S.myQ ? 1 : 0)) + " questions, and " + Object.keys(S.pack).length + " of " + PACK.length + " items packed.</p></div></div>" +
          '<div class="btn-row"><button class="btn btn-gold" type="button" id="dl">Download my fair plan (.txt)</button><button class="btn btn-outline" type="button" id="pr">Print this page</button></div>' +
          "<h3>After the fair</h3><ol><li>Send your thank you notes within a day or two.</li><li>Apply to the roles you discussed, and mention the conversation.</li><li>Add a reminder to check in if you have not heard anything in two weeks.</li><li>Be proud of yourself. Walking up to a stranger's table takes courage.</li></ol>" +
          '<p>Want to check your resume before you print copies? <a href="../behind-the-queue/">Run it through Behind the Queue</a>.</p>';
      },
      bind: function (S) {
        $("#dl").addEventListener("click", function () { W.download("Fair_Ready_Plan.txt", plan(S)); });
        $("#pr").addEventListener("click", function () { window.print(); });
      }
    }
  ];

  function plan(S) {
    var L = [], qsAll = [];
    Object.keys(QUESTIONS).forEach(function (g, gi) { QUESTIONS[g].forEach(function (q, k) { if (S.qs[gi + "-" + k]) qsAll.push(q); }); });
    if (S.myQ.trim()) qsAll.push(S.myQ.trim());
    L.push("FAIR READY: MY CAREER FAIR PLAN", "Career Readiness with Ethical AI | transformationwhisperer.github.io", "");
    L.push("MY GOAL: " + GOALS.filter(function (g) { return S.goals[g.id]; }).map(function (g) { return g.label; }).join("; "));
    if (S.field) L.push("FIELD: " + S.field);
    if (S.seeking) L.push("LOOKING FOR: " + S.seeking);
    L.push("", "MY ROUTE");
    orderList(S).forEach(function (t, k) {
      L.push((k + 1) + ". " + t.name + (t.warm ? " (warm up)" : ""));
      if (t.does) L.push("   What they do: " + t.does);
      if (t.roles) L.push("   Roles: " + t.roles);
      if (t.why) L.push("   Why I'm interested: " + t.why);
      if (t.ask) L.push("   My question: " + t.ask);
    });
    L.push("", "MY INTRODUCTION", introText(S) || "(not written yet)", "", "QUESTIONS WORTH ASKING");
    qsAll.forEach(function (q, k) { L.push((k + 1) + ". " + q); });
    L.push("", "CHECKLIST");
    PACK.forEach(function (p) { L.push((S.pack[p.id] ? "[x] " : "[ ] ") + p.label); });
    L.push("", "CONVERSATION LOG");
    (S.contacts.length ? S.contacts : orderList(S).map(function (t) { return { company: t.name, person: "", detail: "", next: "" }; })).forEach(function (c) {
      L.push(c.company, "   Person: " + (c.person || "______________________"), "   What we talked about: " + (c.detail || "______________________"), "   Next step: " + (c.next || "______________________"), "");
    });
    L.push("Send thank you notes within a day or two. Mention one specific thing you discussed.", "", "Educational tool by Megan O'Connor, SHRM-CP, CPRW, Talent Transformation Whisperer, LLC.");
    return L.join("\r\n");
  }

  W.create({
    fresh: fresh, steps: steps,
    go: {
      "Your target list": [{ id: "firstsearch", why: "Researching employers is stage by stage in this free guide, including how to find roles that fit your goals." }],
      "Your introduction": [{ id: "plot", why: "Plot Twist teaches a present, past, future formula for tell me about yourself and helps you find the thread that ties your experiences together." }],
      "Pack and prepare": [{ id: "cctp", why: "For women: Show Up and Stand Out, one of six workbooks in this series, covers resumes, LinkedIn, interview stories, and your wellbeing during the search." }],
      "Your fair plan": [
        { id: "cpr", why: "Fairs take energy. Job Search CPR is a care plan for the whole search." },
        { id: "gps", why: "Free prompts for researching employers and preparing conversations, with AI in the passenger seat." }
      ]
    }
  });
})();
