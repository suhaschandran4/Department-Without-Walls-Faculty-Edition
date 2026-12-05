/* Department Without Walls: Faculty Edition. The one file to edit between releases.
   Nothing in this file is sent anywhere. */
window.DWW_CONFIG = {
  version: '0.4',
  updated: '2026-12-05',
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
  credits: {
  }
};
