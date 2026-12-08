/* Behind the Queue: content and fictional data
   Every employer, posting, and applicant here is fictional.
   Talent Transformation Whisperer, LLC. All rights reserved. */

window.BQ_DATA = {

  /* ---------- Fictional job postings ---------- */
  jobs: [
    {
      id: "marketing",
      title: "Marketing Coordinator",
      company: "Kestrel Ridge Outfitters",
      location: "Evansville, IN (hybrid)",
      type: "Full time, entry level",
      summary: "Support a small, friendly marketing team at a regional outdoor gear retailer. You will plan social content, help run in store events, and report on what is working.",
      duties: [
        "Plan and schedule posts on Instagram, Facebook, and TikTok using a content calendar",
        "Write clear, on brand copy for social media, email newsletters, and the website",
        "Coordinate logistics for in store events and community partnerships",
        "Pull monthly reports from Google Analytics and social media dashboards",
        "Keep projects on track and communicate updates to the team"
      ],
      requiredText: [
        "Bachelor's degree in marketing, communications, or a related field, or equivalent experience",
        "Experience creating social media content (internships, campus roles, and freelance work count)",
        "Strong writing and communication skills",
        "Comfort with Microsoft Excel or Google Sheets"
      ],
      preferredText: [
        "Email marketing experience",
        "Familiarity with Canva or Adobe Creative Cloud",
        "Event planning experience",
        "Basic understanding of SEO"
      ],
      required: [
        { label: "Social media", terms: ["social media", "instagram", "tiktok", "facebook", "linkedin page"] },
        { label: "Content calendar", terms: ["content calendar", "editorial calendar", "posting schedule"] },
        { label: "Copywriting", terms: ["copywriting", "copy", "wrote", "writing", "captions"] },
        { label: "Google Analytics", terms: ["google analytics", "analytics", "insights", "metrics dashboard"] },
        { label: "Excel or Google Sheets", terms: ["excel", "google sheets", "spreadsheet"] },
        { label: "Project coordination", terms: ["coordinat", "project management", "managed projects", "organized"] },
        { label: "Communication", terms: ["communicat", "presented", "presentation"] },
        { label: "Reporting", terms: ["report", "reporting", "tracked results"] }
      ],
      preferred: [
        { label: "Email marketing", terms: ["email marketing", "newsletter", "mailchimp", "constant contact", "email campaign"] },
        { label: "Canva or Adobe", terms: ["canva", "adobe", "photoshop", "illustrator", "indesign"] },
        { label: "Event planning", terms: ["event", "events"] },
        { label: "SEO", terms: ["seo", "search engine"] }
      ],
      docs: { resume: true, cover: true },
      knockouts: [
        { q: "Are you legally authorized to work in the United States?", options: ["Yes", "No"], pass: ["Yes"], why: "Employers are required to verify that new hires are authorized to work. Some employers can sponsor visas and some cannot, and the posting or the recruiter can tell you which." },
        { q: "Do you have experience creating social media content? Internships, campus roles, and freelance work count.", options: ["Yes", "No"], pass: ["Yes"], why: "This is a minimum qualification turned into a question. Notice that it tells you what counts. Read every screening question all the way to the end." },
        { q: "This role includes evening and weekend events about twice a month. Are you able to work this schedule?", options: ["Yes", "No", "I would need to discuss it"], pass: ["Yes", "I would need to discuss it"], why: "Schedule questions are common knockouts. Answer honestly. A schedule that does not work for you is not a personal failure, it is a mismatch." }
      ]
    },
    {
      id: "patient",
      title: "Patient Access Representative",
      company: "Lanternwood Community Health",
      location: "Henderson, KY (on site)",
      type: "Full time, entry level",
      summary: "Be the first friendly face patients see. You will check patients in, verify insurance, schedule appointments, and keep records accurate and private.",
      duties: [
        "Greet and register patients with warmth and patience",
        "Verify insurance eligibility and collect copays",
        "Schedule and confirm appointments across several departments",
        "Enter patient information accurately in the electronic health record",
        "Protect patient privacy under HIPAA at all times"
      ],
      requiredText: [
        "High school diploma or GED",
        "Customer service experience in any setting",
        "Accurate data entry and comfort with computers",
        "Able to work rotating shifts, including some weekends"
      ],
      preferredText: [
        "Experience with an electronic health record such as Epic or Cerner",
        "Medical terminology",
        "Bilingual in English and Spanish",
        "Insurance verification experience"
      ],
      required: [
        { label: "Customer service", terms: ["customer service", "guest service", "customers", "guests", "patrons", "clients"] },
        { label: "Scheduling", terms: ["schedul", "appointments", "booking", "calendar"] },
        { label: "Data entry", terms: ["data entry", "entered", "records", "recordkeeping", "database"] },
        { label: "HIPAA and confidentiality", terms: ["hipaa", "confidential", "privacy", "sensitive information"] },
        { label: "Microsoft Office", terms: ["microsoft office", "excel", "word", "outlook"] },
        { label: "Communication", terms: ["communicat", "phone", "front desk"] },
        { label: "Multitasking", terms: ["multitask", "fast paced", "high volume", "prioritiz"] },
        { label: "Cash handling", terms: ["cash", "payments", "copay", "point of sale", "register"] }
      ],
      preferred: [
        { label: "Electronic health records", terms: ["electronic health record", "ehr", "emr", "epic", "cerner"] },
        { label: "Medical terminology", terms: ["medical terminology"] },
        { label: "Spanish", terms: ["spanish", "bilingual"] },
        { label: "Insurance verification", terms: ["insurance", "eligibility", "verification"] }
      ],
      docs: { resume: true, cover: false },
      knockouts: [
        { q: "Do you have a high school diploma or GED?", options: ["Yes", "No"], pass: ["Yes"], why: "Education minimums are one of the most common knockout questions. If you are close to finishing, say so in your application and ask the recruiter how they handle it." },
        { q: "This role works rotating shifts, including some weekends. Are you available?", options: ["Yes", "No"], pass: ["Yes"], why: "Healthcare front desks run on coverage. Schedule fit is often screened before anything else." },
        { q: "Do you have customer service experience in any setting (retail, food service, campus jobs, volunteering)?", options: ["Yes", "No"], pass: ["Yes"], why: "Look at what counts here. Many early career applicants say no to questions like this when their restaurant or campus job is exactly what the employer means." }
      ]
    },
    {
      id: "data",
      title: "Junior Data Analyst",
      company: "Fernhollow Freight",
      location: "Louisville, KY (hybrid, 3 days on site)",
      type: "Full time, entry level",
      summary: "Help a growing logistics team turn shipping data into clear decisions. You will clean data, build dashboards, and explain what the numbers mean to people who are not analysts.",
      duties: [
        "Write SQL queries to pull shipment and delivery data",
        "Clean and validate data sets in Excel and Python",
        "Build and maintain dashboards in Tableau or Power BI",
        "Prepare weekly reports and present findings to operations leaders",
        "Document data sources and processes"
      ],
      requiredText: [
        "Bachelor's degree in a quantitative field, or equivalent experience",
        "Working knowledge of SQL",
        "Advanced Excel skills, including pivot tables and lookups",
        "Experience with a data visualization tool"
      ],
      preferredText: [
        "Python or R",
        "Statistics coursework",
        "Logistics or supply chain exposure",
        "Experience presenting data to non technical audiences"
      ],
      required: [
        { label: "SQL", terms: ["sql", "mysql", "postgres", "queries"] },
        { label: "Excel", terms: ["excel", "pivot table", "vlookup", "xlookup", "spreadsheet"] },
        { label: "Data visualization", terms: ["tableau", "power bi", "powerbi", "dashboard", "data visualization", "looker"] },
        { label: "Data cleaning", terms: ["data cleaning", "cleaned", "clean data", "validated", "data quality"] },
        { label: "Reporting", terms: ["report", "reporting"] },
        { label: "Analysis", terms: ["analy", "insights", "trends"] },
        { label: "Communication", terms: ["communicat", "presented", "presentation", "explained"] },
        { label: "Documentation", terms: ["document", "documentation", "process notes"] }
      ],
      preferred: [
        { label: "Python or R", terms: ["python", "pandas", " r ", "rstudio"] },
        { label: "Statistics", terms: ["statistic", "regression"] },
        { label: "Logistics or supply chain", terms: ["logistics", "supply chain", "shipping", "warehouse", "inventory"] },
        { label: "Presenting to non technical audiences", terms: ["non technical", "stakeholders", "leadership team", "presented to"] }
      ],
      docs: { resume: true, cover: false },
      knockouts: [
        { q: "Are you legally authorized to work in the United States?", options: ["Yes", "No"], pass: ["Yes"], why: "Employers are required to verify work authorization. Some employers sponsor visas and some do not. When you are unsure, ask the recruiter directly." },
        { q: "This role requires working on site in Louisville three days a week. Can you meet this requirement?", options: ["Yes", "No"], pass: ["Yes"], why: "Location and hybrid schedules are frequent knockouts. If you plan to relocate, many forms give you a place to say so." },
        { q: "Do you have a bachelor's degree in a quantitative field OR equivalent experience?", options: ["Yes", "No"], pass: ["Yes"], why: "Read the word OR carefully. Equivalent experience often counts, and early career applicants frequently screen themselves out by missing it." }
      ]
    },
    {
      id: "hr",
      title: "Human Resources Assistant",
      company: "Bluegill Bend Credit Union",
      location: "Owensboro, KY (on site)",
      type: "Full time, entry level",
      summary: "Support a people first HR team. You will help new employees feel welcome, keep records accurate and confidential, and keep hiring moving.",
      duties: [
        "Schedule interviews and communicate with candidates",
        "Prepare onboarding materials and lead new hire paperwork",
        "Maintain employee records in the HRIS with strict confidentiality",
        "Answer employee questions or route them to the right person",
        "Help plan employee engagement events"
      ],
      requiredText: [
        "Associate degree or two years of related experience",
        "Excellent judgment with confidential information",
        "Organized and comfortable with Microsoft Excel",
        "Warm, professional communication"
      ],
      preferredText: [
        "Coursework in human resources or a SHRM student membership",
        "Experience with an HRIS",
        "Payroll exposure",
        "Bilingual in English and Spanish"
      ],
      required: [
        { label: "Onboarding", terms: ["onboard", "new hire", "orientation"] },
        { label: "Interview scheduling", terms: ["schedul", "interviews", "calendar"] },
        { label: "Confidentiality", terms: ["confidential", "sensitive information", "privacy", "ferpa", "hipaa"] },
        { label: "Recordkeeping", terms: ["records", "recordkeeping", "filing", "data entry", "database"] },
        { label: "Microsoft Excel", terms: ["excel", "spreadsheet", "microsoft office"] },
        { label: "Customer service", terms: ["customer service", "front desk", "customers", "guests", "students"] },
        { label: "Communication", terms: ["communicat", "presented", "email"] },
        { label: "Organization", terms: ["organiz", "prioritiz", "coordinat"] }
      ],
      preferred: [
        { label: "HR coursework or SHRM", terms: ["shrm", "human resources", "hr "] },
        { label: "HRIS", terms: ["hris", "workday", "paycom", "adp", "bamboohr", "ukg"] },
        { label: "Payroll", terms: ["payroll", "timekeeping", "timesheets"] },
        { label: "Spanish", terms: ["spanish", "bilingual"] }
      ],
      docs: { resume: true, cover: true },
      knockouts: [
        { q: "Do you have an associate degree OR two years of related experience?", options: ["Yes", "No"], pass: ["Yes"], why: "Related experience is broader than many people think. Front desk work, student staff roles, and administrative jobs often count." },
        { q: "Are you able to work on site Monday through Friday, 8:00 to 4:30?", options: ["Yes", "No"], pass: ["Yes"], why: "On site schedules are screened early. Answer honestly. A mismatch here is information, not a judgment of your worth." },
        { q: "Are you willing to maintain strict confidentiality of employee and member information?", options: ["Yes", "No"], pass: ["Yes"], why: "Some screening questions are about values and expectations rather than experience." }
      ]
    }
  ],

  /* Generic knockouts for a pasted posting, triggered by phrases found in it */
  customKnockouts: [
    { test: /authoriz(ed|ation) to work|sponsorship|visa/i, q: "Are you legally authorized to work in the country where this job is located?", options: ["Yes", "No"], pass: ["Yes"], why: "Work authorization is verified for every hire. If you need sponsorship, ask the recruiter whether this employer offers it." },
    { test: /driver'?s licen[cs]e|valid licen[cs]e|reliable transportation/i, q: "This posting mentions a driver's license or reliable transportation. Do you meet that requirement?", options: ["Yes", "No"], pass: ["Yes"], why: "Transportation requirements are a common knockout for field, delivery, and travel roles." },
    { test: /weekend|evening|overtime|shift|on call/i, q: "This posting mentions evenings, weekends, shifts, or overtime. Can you work that schedule?", options: ["Yes", "No", "I would need to discuss it"], pass: ["Yes", "I would need to discuss it"], why: "Schedule questions are often screened first. Honest answers protect you from a role that will not fit your life." },
    { test: /bachelor|associate|degree|diploma|ged/i, q: "Do you meet the education requirement listed (including any 'or equivalent experience' option)?", options: ["Yes", "No"], pass: ["Yes"], why: "Read for the word OR. Equivalent experience often counts." },
    { test: /\b\d+\+?\s*(years?|yrs)\b/i, q: "The posting lists a number of years of experience. Do you meet it, counting internships, part time work, and relevant volunteer roles?", options: ["Yes", "No", "Close to it"], pass: ["Yes", "Close to it"], why: "Many employers treat years of experience as a guide, not a wall. Some systems, however, are set up to screen on it." },
    { test: /travel/i, q: "This role mentions travel. Are you able to travel as described?", options: ["Yes", "No"], pass: ["Yes"], why: "Travel requirements are common screening questions." },
    { test: /certif|licensed|license required/i, q: "Do you hold any certification or license the posting requires?", options: ["Yes", "No", "In progress"], pass: ["Yes", "In progress"], why: "If a credential is in progress, many forms let you say so. Include the expected completion date on your resume." }
  ],

  /* Common skill phrases for keyword discovery in a pasted posting */
  skillBank: [
    "customer service","communication","teamwork","leadership","project management","time management","problem solving","critical thinking","attention to detail","organization","scheduling","data entry","microsoft office","microsoft excel","excel","word","powerpoint","outlook","google workspace","google sheets","sql","python","r","tableau","power bi","data analysis","data visualization","reporting","budgeting","accounting","quickbooks","payroll","onboarding","recruiting","hris","confidentiality","hipaa","ferpa","social media","content creation","copywriting","seo","email marketing","canva","adobe","photoshop","illustrator","graphic design","event planning","sales","crm","salesforce","hubspot","cash handling","point of sale","inventory","logistics","supply chain","forklift","safety","osha","quality control","troubleshooting","technical support","help desk","networking","javascript","java","html","css","cad","autocad","research","writing","editing","public speaking","presentation","training","coaching","mentoring","tutoring","lesson planning","classroom management","case management","crisis intervention","bilingual","spanish","patient care","electronic health records","epic","medical terminology","insurance verification","grant writing","fundraising","volunteer coordination","community outreach","marketing","analytics","google analytics","customer relationship","conflict resolution","multitasking","documentation","compliance","policy","procurement","negotiation","stakeholder"
  ],

  /* Overused phrases: what to ask yourself instead */
  cliches: [
    { phrase: "results driven", pattern: /results[\s-]?(driven|oriented)/i, ask: "Which result? Name one, with a number if you have it." },
    { phrase: "detail oriented", pattern: /detail[\s-]?oriented/i, ask: "Where did your attention to detail catch a mistake or protect something important?" },
    { phrase: "team player", pattern: /team[\s-]?player/i, ask: "What did your team accomplish, and what was your part in it?" },
    { phrase: "hard working / hardworking", pattern: /hard[\s-]?working/i, ask: "What did your hard work make possible for someone else?" },
    { phrase: "self starter", pattern: /self[\s-]?starter/i, ask: "What did you start without being asked?" },
    { phrase: "go getter", pattern: /go[\s-]?getter/i, ask: "What did you go and get?" },
    { phrase: "proven track record", pattern: /proven track record/i, ask: "What is the record? Show one entry from it." },
    { phrase: "passionate", pattern: /passionate/i, ask: "What do you do because of that passion? Actions say it better than adjectives." },
    { phrase: "dynamic", pattern: /\bdynamic\b/i, ask: "What changed because you were there?" },
    { phrase: "fast paced environment", pattern: /fast[\s-]?paced environment/i, ask: "How fast? How many customers, tickets, or tasks in a shift or a week?" },
    { phrase: "think outside the box", pattern: /outside the box/i, ask: "What was the new idea, and what happened when you tried it?" },
    { phrase: "synergy", pattern: /synerg/i, ask: "Who worked together, and what did it produce?" },
    { phrase: "spearheaded", pattern: /spearhead/i, ask: "Would you say this word out loud in an interview? Led, started, or launched may sound more like you." },
    { phrase: "leveraged", pattern: /leverag/i, ask: "Used is usually clearer. What did you use, and for what?" },
    { phrase: "utilized", pattern: /utiliz/i, ask: "Used is usually clearer and shorter." },
    { phrase: "responsible for", pattern: /responsible for/i, ask: "Responsible for describes the job. What did you actually do, and how did it go?" },
    { phrase: "helped with", pattern: /helped with/i, ask: "What was your specific part? Name the task you owned." },
    { phrase: "seamlessly", pattern: /seamless/i, ask: "This word appears often in AI drafts. What really happened, step by step?" },
    { phrase: "meticulous", pattern: /meticulous/i, ask: "This word appears often in AI drafts. Show the care instead of naming it." },
    { phrase: "robust", pattern: /\brobust\b/i, ask: "This word appears often in AI drafts. What made it strong?" },
    { phrase: "in today's world / ever evolving", pattern: /in today'?s|ever[\s-]?(evolving|changing)|rapidly evolving/i, ask: "Openers like this are common in AI drafts. Start with what you did." },
    { phrase: "tapestry / delve / foster", pattern: /\btapestry\b|\bdelve|\bfoster(ed|ing)?\b/i, ask: "These words appear often in AI drafts. Would you use them in conversation?" },
    { phrase: "references available upon request", pattern: /references (are )?available/i, ask: "Employers assume this. Use the space for evidence instead, and keep a separate reference page ready." },
    { phrase: "excellent communication skills", pattern: /excellent (written and verbal |verbal and written )?communication skills/i, ask: "Show it: who did you communicate with, about what, and what happened?" }
  ],

  lastReviewed: "December 8, 2026",

  /* Myths and truths. Sources are listed in APA 7 at the end of the page. */
  myths: [
    {
      myth: "75% of resumes are rejected by a robot before a human ever sees them.",
      truth: "That number has circulated for more than a decade without a published study behind it. Fortune traced it to Preptel, a job search services company, and in 2025, 23 of 25 U.S. recruiters interviewed by Enhancv said their systems do not automatically reject resumes for formatting, content, or design. The honest picture has a second half, though. A Harvard Business School and Accenture study of 8,720 workers and 2,275 executives found that the screening questions, filters, and rigid requirements employers set up do keep many qualified people from being seen. Few systems reject on their own. The rules employers give them can.",
      src: "Fortune, 2014; Vasileva, 2025; Fuller et al., 2021"
    },
    {
      myth: "There is one ATS, and one secret trick beats it.",
      truth: "There are many applicant tracking systems, and each employer sets up its own questions, filters, and sorting. No format or hack works everywhere. Clear, honest, well organized documents work across the most systems and with the most humans.",
      src: "Recruiter experience"
    },
    {
      myth: "Any AI help on my resume will hurt me.",
      truth: "Jobscan reported in 2026 that no major ATS detects AI generated resumes, and the separate detection tools some recruiters use are unreliable. Research also shows the right kind of help can work: in a field experiment with nearly half a million jobseekers, writing assistance that fixed errors and made resumes clearer raised the chance of being hired by about 8 percent. That help clarified people's own words. It did not write for them. Clarity helps. Sameness, when dozens of applicants submit the same generated phrases, is what a reviewer notices.",
      src: "Canzano, 2026; Wiles et al., 2025"
    },
    {
      myth: "Paste the job description in white text so the system ranks me higher.",
      truth: "Hidden text is still text. Parsers read it, and recruiters often see it in the plain text view. It can make an honest candidate look dishonest. Use the employer's real words only where they describe your real experience.",
      src: "Recruiter experience"
    },
    {
      myth: "A fancy, colorful design will help me stand out.",
      truth: "In the Ladders 2018 eye tracking study, recruiters spent an average of 7.4 seconds on an initial screen. Simple layouts with clear headings performed best, while cluttered layouts and multiple columns did poorly. Stand out with evidence, not decoration.",
      src: "O'Donnell, 2018"
    },
    {
      myth: "A professional photo helps a recruiter connect with me.",
      truth: "In the United States, most employers prefer resumes without photos. Research shows why: in a field experiment that sent 5,312 CVs to 2,656 job openings, adding a photo changed callback rates based on appearance, and the effect even ran in opposite directions for men and women. A photo invites judgments you cannot control. Let your experience introduce you.",
      src: "Ruffle & Shtudiner, 2015"
    },
    {
      myth: "It does not matter when I apply, as long as the posting is open.",
      truth: "Applications arrive fast. A Federal Reserve Bank of St. Louis analysis of nearly 80 million applications found 41 percent arrived within 48 hours of posting and 56 percent within 96 hours. That data came mostly from professional fields like technology and finance, so your field may differ. A strong application sent later can still be read, but early is a real advantage when you can manage it.",
      src: "Restrepo-Echavarría & Samaniego de la Parra, 2017"
    },
    {
      myth: "If I never hear back, it means I was not good enough.",
      truth: "Silence and rejection often have nothing to do with you. Roles get filled internally, budgets change, postings stay open after a decision, and volume is high. Your worth is not measured by a queue.",
      src: "Recruiter experience"
    }
  ],

  sources: [
    { apa: "Canzano, E. (2026, May 13). <i>Can ATS detect AI resumes in 2026? Here's the real answer.</i> Jobscan.", url: "https://www.jobscan.co/blog/can-ats-detect-ai-resume/" },
    { apa: "Fuller, J. B., Raman, M., Sage-Gavin, E., &amp; Hines, K. (2021). <i>Hidden workers: Untapped talent.</i> Harvard Business School Project on Managing the Future of Work and Accenture.", url: "https://pw.hks.harvard.edu/post/hidden-workers-untapped-talent" },
    { apa: "<i>How to keep your resume from getting lost in cyberspace.</i> (2014, August 22). Fortune.", url: "https://fortune.com/2014/08/22/how-to-keep-your-resume-from-getting-lost-in-cyberspace/" },
    { apa: "O'Donnell, R. (2018, November 8). <i>Eye tracking study shows recruiters look at resumes for 7 seconds.</i> HR Dive.", url: "https://www.hrdive.com/news/eye-tracking-study-shows-recruiters-look-at-resumes-for-7-seconds/541582/" },
    { apa: "Restrepo-Echavarría, P., &amp; Samaniego de la Parra, B. (2017, November 13). How quickly do people apply for jobs? <i>On the Economy.</i> Federal Reserve Bank of St. Louis.", url: "https://www.stlouisfed.org/on-the-economy/2017/november/how-quickly-people-apply-jobs" },
    { apa: "Ruffle, B. J., &amp; Shtudiner, Z. (2015). Are good-looking people more employable? <i>Management Science, 61</i>(8), 1760–1776.", url: "https://doi.org/10.1287/mnsc.2014.1927" },
    { apa: "Vasileva, D. (2025, November 3). <i>Does the ATS reject your resume? 25 recruiters explain what really happens.</i> Enhancv.", url: "https://enhancv.com/blog/does-ats-reject-resumes/" },
    { apa: "Wiles, E., Munyikwa, Z. T., &amp; Horton, J. J. (2025). Algorithmic writing assistance on jobseekers' resumes increases hires. <i>Management Science, 71</i>(12), 10144–10164.", url: "https://doi.org/10.1287/mnsc.2024.04528" }
  ],

  /* Fictional sample cover letter. Written with common habits on purpose. */
  sampleCover:
`To Whom It May Concern,

I am writing to apply for the open position at your company. I am a results driven and passionate recent graduate with excellent communication skills, and I believe I would be a great fit for your team.

During my time as a Social Media Intern, I was responsible for social media posts and helped with events. I also have experience in customer service from my job as a server.

I am a hard working team player and I am confident that my skills make me an ideal candidate. Thank you for your time and consideration.

Sincerely,
Jordan Rivera`,

  /* Fictional sample resume for demonstrations. Written with common early career habits on purpose. */
  sampleResume:
`JORDAN RIVERA
Evansville, IN | jordan.rivera@example.com | (555) 555-0142 | linkedin.com/in/jordanriveraexample

SUMMARY
Results driven and passionate recent graduate with a proven track record of success. Detail oriented team player who thrives in a fast paced environment.

EDUCATION
Bachelor of Science in Communication Studies, May 2026
State University, Anytown, IN
GPA: 3.4

EXPERIENCE
Social Media Intern, Campus Recreation Center, Anytown, IN
August 2025 to May 2026
• Responsible for social media posts
• Created a content calendar for Instagram and TikTok
• Grew Instagram followers from 1,200 to 2,050 in one semester
• Helped with events

Server, Riverside Grill, Anytown, IN
June 2023 to Present
• Provided excellent customer service in a fast paced environment
• Trained 6 new servers on the menu and point of sale system

LEADERSHIP
Vice President, Public Relations Student Society, August 2024 to May 2026
• Spearheaded marketing for fundraising events

SKILLS
Canva, Microsoft Office, Social Media, Communication, Teamwork

References available upon request`
};
