/* Department Without Walls: Faculty Edition. The one file to edit between releases.
   Nothing in this file is sent anywhere. */
window.DWW_CONFIG = {
  version: '0.9',
  updated: '2026-12-06',
  /* When you change the version, change V at the top of sw.js and the ?v= on every page to match (see README). */

  /* The PG version, which teachers open to see what residents see. Links to its pages start with this. */
  pg: 'https://suhaschandran4.github.io/Department-without-walls/',

  /* Where error reports and suggestions go.
     email: an address that the toolkit team reads.
     form:  the link to an online form, if you prefer one.
     Leave both empty and the report opens as text to copy or share. */
  feedback: { email: '', form: '' },

  /* The line at the top of every page saying this is a draft for review.
     Set to false only for a release that reviewers have checked. */
  draft: true,

  /* Hold back parts that state clinical facts until a reviewer is recorded for each (see about.html#withhold).
     Keep false while reviewers read the draft. Held parts: learning.check, learning.unlearn, learning.bridge, learning.challenge, lab.misconceptions, lab.fiveways, lab.topics, exams.calibrate. */
  withhold: false,
  clinic: { next: '', time: '', link: '', contact: '' },

  /* Who drafted and who reviewed each part.
     Anything not listed shows the team as the drafter and "Awaiting faculty review".
     Keys: a section as page.tab, such as 'supervision.calls' or 'learning.check', or a page, such as 'page.supervision.html'.
     Every section shows its key on its review stamp's error report.
     Example:
     'supervision.calls': { a: 'Dr A. Author, College', r: 'Dr R. Reviewer, College', d: '2027-01-15' } */
  team: "Toolkit team, Department of Psychiatry, St. John's Medical College",
  /* Facts that go out of date, shown on the About page. d is the day each was last checked against its source (YYYY-MM-DD); leave it empty if it has not been checked since it was written. */
  facts: [
    {"t": "The weekly day off and working hours for postgraduate residents", "where": "The department: Duty roster check", "src": "NMC Post-Graduate Medical Education Regulations 2023, and the NMC answers to frequent questions (2024)", "d": "2026-12-07", "how": "Checked against published reports of the regulation and of the NMC answers, not against the Gazette text."},
    {"t": "The National Task Force recommendations on duty hours", "where": "The department: Duty roster check", "src": "Report of the National Task Force on Mental Health and Well-being of Medical Students, NMC, 2024", "d": "2026-12-07", "how": "Checked against published reports of the Task Force report."},
    {"t": "The District Residency Programme", "where": "Clinical supervision: A resident on district posting; Mentoring", "src": "PGMER-2023 and your university", "d": "", "how": ""},
    {"t": "What the regulations say about examiners and examinations", "where": "Examination Room", "src": "PGMER-2023 and university rules", "d": "", "how": ""}
  ],
  credits: {
  }
};
