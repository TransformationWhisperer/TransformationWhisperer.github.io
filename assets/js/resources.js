/* Talent Transformation Whisperer resource library
   One source of truth for every book, free resource, and program
   shown on this site. Update links and descriptions here only.
   (c) 2026 Talent Transformation Whisperer, LLC. All rights reserved. */
(function () {
  "use strict";
  var SITE = "https://transformwithttw.com/";
  var ACADEMY = "https://transformwithttw.com/ai-career-academy";
  var STORE = "https://transformwithttw.com/store";

  var R = {
    /* ---------- Books on Amazon ---------- */
    "hggh": {
      kind: "book", title: "Heal, Grow, and Get Hired",
      sub: "A Trauma-Informed Career Clarity Guide for Breaking Free from Bad Bosses",
      img: "books/heal-grow-and-get-hired.jpg", url: "https://www.amazon.com/dp/B0F3W2S3FX",
      blurb: "Healing and job searching, together, at your own pace. A conversation over coffee for anyone ready to find their next role after a hard one.",
      audience: "seeker"
    },
    "cpr": {
      kind: "book", title: "Job Search CPR",
      sub: "Revive Your Confidence, Protect Your Peace, and Reclaim Your Career",
      img: "books/job-search-cpr.jpg", url: "https://www.amazon.com/dp/B0FBRZ3NLD",
      blurb: "A trauma informed care plan for job seekers who are done with burnout and ghosting. Stay well while you search.",
      audience: "seeker"
    },
    "plot": {
      kind: "book", title: "Plot Twist",
      sub: "How I Pivoted, Packaged My Skills, and Landed the Career I Was Meant For",
      img: "books/plot-twist.jpg", url: "https://www.amazon.com/dp/B0FCCCH8LR",
      blurb: "Find the golden thread in your pivots and gaps, inventory your transferable skills, and answer tell me about yourself in a voice that is unmistakably yours.",
      audience: "seeker"
    },
    "cydew": {
      kind: "book", title: "Can You Defend Every Word?",
      sub: "Ethical AI for Career Advisors Who Coach, Teach, and Build",
      img: "books/can-you-defend-every-word.jpg", url: "https://www.amazon.com/dp/B0HQH99BTN",
      blurb: "The book behind these tools. One governing question, a framework built on the student's own voice, and practical models for appointments, workshops, courses, and AI coaching tools.",
      audience: "advisor"
    },
    "wd": {
      kind: "book", title: "Who's Driving?",
      sub: "Coaching Conversations, Program Building, and Reproducible Tools for Career Practitioners",
      img: "books/whos-driving.jpg", url: "https://www.amazon.com/dp/B0HSSL1J16",
      blurb: "The companion to Can You Defend Every Word?, with coaching guides and student worksheets side by side for every appointment type. The fillable reproducibles are free in the AI Career Academy.",
      audience: "advisor"
    },
    "nmr": {
      kind: "book", title: "No More Robots: Hire Like a Real Human",
      sub: "An Unapologetic Guide to Ditching Soulless Systems and Hiring with Radical Humanity",
      img: "books/no-more-robots.jpg", url: "https://www.amazon.com/dp/B0F4KPMB3B",
      blurb: "A love letter to recruiters and hiring managers. Trauma informed, heart led hiring where AI assists and humans decide. The other side of everything in Behind the Queue.",
      audience: "recruiter"
    },

    /* ---------- Free on transformwithttw.com ---------- */
    "gps": {
      kind: "free", title: "Your AI GPS Career Toolkit", sub: "Smart Tools. Strategic Prompts. Real Results.",
      url: ACADEMY, where: "AI Career Academy",
      blurb: "The GPS Principle in action: AI navigates, you drive. Prompts and tools for every stage of a search, built so your voice stays yours."
    },
    "firstsearch": {
      kind: "free", title: "How to Conduct a First Time Job Search", sub: "A Guide and Workbook for College Students",
      url: ACADEMY, where: "AI Career Academy",
      blurb: "Six stages from first idea to first offer, with a fillable workbook. Written with first generation college students in mind."
    },
    "cef": {
      kind: "free", title: "Critical Evaluation Framework and AI Ethics Quiz", sub: "For career educators, adaptable for students",
      url: ACADEMY, where: "AI Career Academy",
      blurb: "Five lenses for checking AI output before it goes into a resume: accuracy, relevance, bias, authenticity, and privacy. A ready made classroom pair."
    },
    "wdrepro": {
      kind: "free", title: "Who's Driving? Reproducibles", sub: "Fillable PDF of every worksheet",
      url: ACADEMY, where: "AI Career Academy",
      blurb: "Every reproducible worksheet from Who's Driving?, free and fillable, ready for your next appointment or workshop."
    },
    "odr": {
      kind: "free", title: "Organize, Don't Replace", sub: "AI Tools That Protect Student Voice",
      url: ACADEMY, where: "AI Career Academy",
      blurb: "A build guidebook for faculty and career educators, in three tiers, for AI tools that organize a student's thinking instead of replacing it."
    },
    "detox": {
      kind: "free", title: "Job Search Detox", sub: "A Grounding Workbook to Rebuild Your Energy, Confidence & Strategy",
      url: "https://transformwithttw.com/store/ols/categories/the-free-career-coaching-library", where: "Free Career Coaching Library",
      blurb: "For the days the search has drained you. A gentle workbook to steady your energy before you send one more application."
    },
    "whole": {
      kind: "free", title: "Whole Again at Work", sub: "A Gentle Re-Entry to Career Confidence After Burnout & Betrayal",
      url: "https://transformwithttw.com/store/ols/categories/the-free-career-coaching-library", where: "Free Career Coaching Library",
      blurb: "For anyone returning to work after burnout or a harmful workplace. Rebuild trust in yourself at your own pace."
    },
    "empowered": {
      kind: "free", title: "The Empowered Resume, Cover Letter, and LinkedIn Profile", sub: "Strategic Guides for Women in Management",
      url: "https://transformwithttw.com/store/ols/categories/the-free-career-coaching-library", where: "Free Career Coaching Library",
      blurb: "A matching set of three free guides for women in management who are ready to tell their story with strategy and confidence."
    },
    "unveil": {
      kind: "free", title: "The UNVEIL Assessment", sub: "Free when you join the TTW email list",
      url: SITE, where: "transformwithttw.com",
      blurb: "Start with who you are. Sign up on the homepage to take the free UNVEIL assessment and get Megan's follow up notes in your inbox."
    },

    /* ---------- Programs in the TTW store ---------- */
    "ync": {
      kind: "program", title: "Your Next Chapter", sub: "A self paced job seeker launch kit",
      url: "https://transformwithttw.com/store/ols/categories/self-paced-programs", where: "TTW Store, Self Paced Programs",
      blurb: "Built on Heal, Grow, and Get Hired, Job Search CPR, and Plot Twist. Work step by step, like having a coach beside you, and finish with a resume, cover letter, LinkedIn headline and About, interview answers, and a self care plan."
    },
    "cctp": {
      kind: "program", title: "She Leads Whole", sub: "The complete career transformation series for women",
      url: "https://transformwithttw.com/store/ols/categories/xn---empowered-career-healing--leadership-for-women-vf122c", where: "TTW Store, She Leads Whole",
      blurb: "Six workbooks, including Show Up and Stand Out, Reignite Your Career, and Heal to Lead, each paired with its own interactive online course and a certificate of completion. Finish the series for the Certified Career Transformation Professional certificate of completion."
    },
    "bst": {
      kind: "program", title: "Both Sides of the Table", sub: "A trauma informed recruiting program",
      url: "https://transformwithttw.com/store/ols/categories/team-training-and-certificates", where: "TTW Store, Team Training and Self Paced Programs",
      blurb: "Sit in the candidate's chair, rewrite real hiring messages, check interview questions, and build the business case for humane hiring. Available as a department edition and an individual edition."
    },
    "srt": {
      kind: "program", title: "Summer Road Trip", sub: "Professional development for career practitioner teams",
      url: "https://transformwithttw.com/store/ols/categories/team-training-and-certificates", where: "TTW Store, Team Training",
      blurb: "A semester long department kit built on Can You Defend Every Word? and Who's Driving?, earning the Ethical AI Career Practitioner Certificate of completion."
    },
    "consult": {
      kind: "program", title: "Workshops, Speaking, and Custom Builds", sub: "Work with Megan",
      url: SITE, where: "transformwithttw.com",
      blurb: "Bring ethical AI for career readiness and trauma informed career development to your campus, workforce board, nonprofit, or HR team."
    }
  };

  var KIND = { book: "Book on Amazon", free: "Free", program: "TTW program" };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* base: path prefix to /assets/img/, e.g. "assets/img/" or "../assets/img/" */
  function card(id, base, opts) {
    var r = R[id]; if (!r) return "";
    opts = opts || {};
    var media = r.img
      ? '<img class="rc-cover" src="' + base + r.img + '" alt="" width="420" height="650" loading="lazy">'
      : '<span class="rc-icon rc-' + r.kind + '" aria-hidden="true">' + (r.kind === "free" ? "FREE" : "TTW") + "</span>";
    var cta = r.kind === "book" ? "View on Amazon" : r.kind === "free" ? "Get it free" : "Learn more";
    var where = r.where ? '<span class="rc-where">' + esc(r.where) + "</span>" : "";
    return '<article class="rc rc-' + r.kind + (opts.wide ? " rc-wide" : "") + '">' + media +
      '<div class="rc-body"><span class="rc-tag rc-tag-' + r.kind + '">' + KIND[r.kind] + "</span>" +
      "<h4>" + esc(r.title) + "</h4>" + (opts.sub !== false && r.sub ? '<p class="rc-sub">' + esc(r.sub) + "</p>" : "") +
      "<p>" + esc(opts.why || r.blurb) + "</p>" +
      '<a class="rc-link" href="' + r.url + '" rel="noopener" target="_blank">' + cta + ' <span class="sr-only">: ' + esc(r.title) + " (opens in a new tab)</span><span aria-hidden=\"true\">&#8599;</span></a>" + where + "</div></article>";
  }

  /* A labeled "Go deeper" panel. items: [{id, why}] */
  function panel(items, base, heading) {
    return '<aside class="go-deeper" aria-label="' + esc(heading || "Go deeper with Talent Transformation Whisperer") + '">' +
      '<p class="gd-label"><span class="chev" aria-hidden="true"></span> ' + esc(heading || "Go deeper") + "</p>" +
      '<div class="gd-grid">' + items.map(function (it) { return card(it.id, base, { why: it.why, sub: false }); }).join("") + "</div>" +
      '<p class="gd-note">Resources by Megan O\'Connor. Items marked Free cost nothing; books and programs are paid. Links open in a new tab, and your work here stays put.</p></aside>';
  }

  window.TTW = { R: R, card: card, panel: panel, SITE: SITE, ACADEMY: ACADEMY, STORE: STORE };
})();
