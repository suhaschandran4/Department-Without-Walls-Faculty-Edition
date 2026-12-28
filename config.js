/* Department Without Walls: Faculty Edition. The one file to edit between releases.
   Nothing in this file is sent anywhere. */
window.DWW_CONFIG = {
  version: '0.31',
  updated: '2026-12-29',
  /* When you change the version, change V at the top of sw.js and the ?v= on every page to match (see README). */

  /* The PG version, which teachers open to see what residents see. Links to its pages start with this. */
  pg: 'https://suhaschandran4.github.io/Department-without-walls/',

  /* Where error reports and suggestions go.
     email: an address that the toolkit team reads.
     form:  the link to an online form, if you prefer one.
     Leave both empty and the report opens as text to copy or share. */
  feedback: { email: 'suhas.c@stjohns.in', form: '' },

  /* The line at the top of every page that called the toolkit a draft for review. Off since version 0.24, 20 December 2026, on the
     author's decision, while review continues: each section's stamp still says whether a teacher has checked it.
     true brings the line back. */
  draft: false,

  /* Hold back parts that state clinical facts until a reviewer is recorded for each (see about.html#withhold).
     Keep false while reviewers are reading. Held parts: learning.check, learning.unlearn, learning.bridge, learning.challenge, lab.misconceptions, lab.fiveways, lab.topics, exams.calibrate. */
  withhold: false,
  clinic: { next: '', time: '', link: '', contact: '' },

  /* Who drafted and who reviewed each part.
     Anything not listed shows the team as the drafter and "Awaiting faculty review".
     Keys: a section as page.tab, such as 'supervision.calls' or 'learning.check', or a page, such as 'page.supervision.html'.
     Every section shows its key on its review stamp's error report.
     Example:
     'supervision.calls': { a: 'Dr A. Author, College', r: 'Dr R. Reviewer, College', d: '2027-01-15' } */
  team: "Toolkit team, Department of Psychiatry, St. John's Medical College",
  /* One line shown on the home page to someone who used an earlier version. Rewrite it at each release. */
  news: 'What a page says about saving your work now follows what this device is set to. New: Four voices in five minutes, Morning report in six minutes and What our residents brought back.',
  /* Facts that go out of date, shown on the About page. d is the day each was last checked against its source (YYYY-MM-DD); leave it empty if it has not been checked since it was written. */
  facts: [
    {"t": "The awards of the Indian Psychiatric Society: who may enter, what is sent, and the zonal awards", "where": "Teacher's Academy: IPS awards", "src": "Indian Psychiatric Society, Awards page and notices; the ANCIPS 2027 website; the awards pages of the five zonal branches", "d": "2026-12-13", "how": "Read through a web reader on that day and reworded. The national page was read twice. Zonal rules were read for the South, North and Central zones; for the East and West zones the names alone. State branches were not read. Nothing was checked with the Society."},
    {"t": "The weekly day off and working hours for postgraduate residents", "where": "The department: Duty roster check", "src": "NMC Post-Graduate Medical Education Regulations 2023, and the NMC answers to frequent questions (2024)", "d": "2026-12-07", "how": "Checked against published reports of the regulation and of the NMC answers, not against the Gazette text."},
    {"t": "The National Task Force recommendations on duty hours", "where": "The department: Duty roster check", "src": "Report of the National Task Force on Mental Health and Well-being of Medical Students, NMC, 2024", "d": "2026-12-07", "how": "Checked against published reports of the Task Force report."},
    {"t": "The District Residency Programme", "where": "Clinical supervision: A resident on district posting; Mentoring", "src": "PGMER-2023 and your university", "d": "", "how": ""},
    {"t": "What the regulations say about examiners and examinations", "where": "Examination Room", "src": "PGMER-2023 and university rules", "d": "", "how": ""},
    {"t": "Eligibility, promotion, publications and who may guide a postgraduate student", "where": "Teacher's Academy: What the NMC asks of a teacher", "src": "NMC Medical Institutions (Qualifications of Faculty) Regulations 2025, and the NMC answers to frequent questions (October 2025)", "d": "2026-12-13", "how": "Read from a copy of the Gazette notification hosted by a medical college, by web fetch. The copy on the NMC website could not be opened, and the NMC notice of 17 July 2026 on deciding eligibility has not been read."},
    {"t": "The activities in the Assessment Lab", "where": "Assessment Lab: Activities", "src": "Chauhan VS and colleagues, Industrial Psychiatry Journal, 2022", "d": "2026-12-18", "how": "Read in full from PubMed Central on that day. 44 of the activities the paper calls vital, reworded and grouped by its sections."},
    {"t": "The CIWA-Ar scale, and why it is not used for a person with delirium", "where": "Session kits: alcohol withdrawal; the answer cards", "src": "American Society of Addiction Medicine. Clinical practice guideline on alcohol withdrawal management. 2020", "d": "2026-12-23", "how": "Recommendations II.12 and VI.9 were read on the guideline's own pages. Recommendation I.6 (the scale measures severity and is not a diagnostic tool) was read on 23 December 2026 through an automated summary of the first part of the guideline, not on the page itself."},
    {"t": "Thiamine and glucose in alcohol withdrawal: which comes first", "where": "Facilitator guide and session kit on alcohol use disorders; the answer cards", "src": "American Society of Addiction Medicine. Clinical practice guideline on alcohol withdrawal management. 2020. Recommendation V.7", "d": "2026-12-23", "how": "Read on 23 December 2026 through an automated summary of the first part of the guideline, not on the page itself: thiamine and glucose may be given in either order or together. A teacher should check the page before relying on it."},
    {"t": "Confidentiality and discharge planning under the Mental Healthcare Act, 2017 (sections 23 and 98)", "where": "Safe Learning: After a serious incident", "src": "Mental Healthcare Act, 2017, sections 23 and 98", "d": "2026-12-23", "how": "The section headings and the opening words of sections 23(1), 23(2)(a) and 98(3) were read in search-result extracts on 23 December 2026; India Code could not be opened that day. The pages name the sections and do not quote them. The full text is still to be read."},
    {"t": "Searching only for what confirms a first diagnosis: the study behind Two interviews", "where": "Practice Lab: Two interviews", "src": "Mendel R, Traut-Mattausch E, Jonas E, Leucht S, Kane JM, Maino K, Kissling W, Hamann J. Confirmation bias: why psychiatrists stick to wrong preliminary diagnoses. Psychol Med. 2011;41(12):2651-9. doi:10.1017/S0033291711000808", "d": "2026-12-24", "how": "The abstract was read in PubMed on 24 December 2026: an experimental task given to 75 psychiatrists and 75 medical students, in which a confirmatory search went with fewer correct diagnoses. The full paper was not read."},
    {"t": "Prompting in oral examinations: the paper behind Who did the thinking?", "where": "Examiner's Room: Who did the thinking?", "src": "Pearce J, Chiavaroli N. Prompting candidates in oral assessment contexts: a taxonomy and guiding principles. J Med Educ Curric Dev. 2020;7:2382120520948881. doi:10.1177/2382120520948881", "d": "2026-12-24", "how": "Named by the outside reviewer who wrote the exercise. The record was found in PubMed on 24 December 2026 and its title, authors and journal match. Only the opening of the abstract was read; the paper itself was not."},
    {"t": "Referrals that reach the district: the figure beside Will the plan work here?", "where": "Teaching Studio: Will the plan work here?", "src": "Munikrishnappa D, Reddy KS, Manjunatha N, Kumar CN, Math SB, Thirthalli J. District Mental Health Programme Link Clinic: experience from an academic neuropsychiatric institute of India. Indian J Community Med. 2025;50(Suppl 2):S169-S172. doi:10.4103/ijcm.ijcm_668_23", "d": "2026-12-25", "how": "The abstract was read in PubMed on 25 December 2026: of 343 patients referred from one tertiary centre to their District Mental Health Programme, integration was possible for 32.6%. One service, not a national figure. The full paper was not read."},
    {"t": "Papers the reviewer named for Four voices and Two examiners", "where": "Teaching Studio and Examiner's Room", "src": "Suhas S, and ten others. Clinical Linguistic Proficiency Program: an innovation to bridge language incompatibility in the training of psychiatric residents. Indian J Psychol Med. 2024;46(5):480-484. doi:10.1177/02537176241273749 Grover S, Avasthi A. Consultation-liaison psychiatry services: a survey of medical institutes in India. Indian J Psychiatry. 2018;60(3):300-306. doi:10.4103/psychiatry.IndianJPsychiatry_256_17 Howes OD, and fifty others. Treatment-resistant schizophrenia: Treatment Response and Resistance in Psychosis (TRRIP) Working Group consensus guidelines on diagnosis and terminology. Am J Psychiatry. 2017;174(3):216-229. doi:10.1176/appi.ajp.2016.16050503 Lambiase PD, and twenty others. British Heart Rhythm Society clinical practice guidelines on the management of patients developing QT prolongation on antipsychotic medication. Arrhythm Electrophysiol Rev. 2019;8(3):161-165. doi:10.15420/aer.2019.8.3.G1", "d": "2026-12-25", "how": "Named by the outside reviewer as the basis of the exercise. Each record was found in PubMed on 25 December 2026, and its title, authors and journal match. None of these papers was read for the page, so no statement in the exercise has been checked against them."},
    {"t": "Parts built from a note, a catalogue of 500 ideas and its companion", "where": "Who supplied the answer?, and the other parts added on 28 December 2026", "src": "Three documents received on 28 December 2026: a note, Psychiatry Residency 500 Innovation Catalogue, and its companion After 500", "d": "2026-12-28", "how": "The note was read whole. The companion's first seven pages, its three practice sheets, its trial and its limits were read in full, and its other paired exercises and proposals by title. The catalogue was read for its frame only. The three papers the note cites were not looked up, and nothing in these parts rests on them. The people and the wording are the builder's."}
  ],
  credits: {
  }
};
