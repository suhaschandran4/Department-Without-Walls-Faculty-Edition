# Department Without Walls: Faculty Edition

Practical tools for those who teach, supervise, mentor and assess the next generation of psychiatrists. For teachers of MD, DNB and DPM psychiatry residents, including in small departments with few teachers and missing services. An initiative of the Department of Psychiatry, St. John's Medical College, Bengaluru, and the Indian Teachers of Psychiatry (IToP). The version is given in config.js and on the About page.

Residents use the PG version, at https://suhaschandran4.github.io/Department-without-walls/. This edition links to it wherever a teacher needs to see what residents see, or wants to send a resident something to practise. The two are kept apart so that each has a version written for it. This is not access control: both are on the open web, so write every page as if a resident will read it.

## What is in it

Nineteen rooms in six wings, and a home page that starts from the task in hand.

| File | Room | What it holds |
| --- | --- | --- |
| index.html | Home | What do you need to do? Thirty-one common tasks, in four groups, the rooms by wing, ground rules, what residents see |
| tools.html | Tools desk | Every form, letter and builder, searchable by word or group; eighteen tasks that take less time here. A form opens at tools.html#f: followed by its name |
| teaching.html | Teaching Studio | Plan a session, learning objectives, nine ward and OPD teaching cards, teaching in a crowded OPD, teaching across languages, chairing and moderating seminars, journal clubs and case conferences (with a chair's card and rescuing a session), session kits, twelve methods beyond slides, one session reused eight ways, teaching with other professions, rehearsing an explanation; an open shelf of free teaching material (0.5); how much time do you have, and an unseen-case session (0.7); send an exercise to residents with a link or a QR code, and watch yourself teach (0.11) |
| supervision.html | Supervision Room | Agreements and induction, what residents may do alone (the department's table and one resident's plan), supervising day to day, night calls (with four practice calls), handover between postings, the passport; the department WhatsApp group and a resident on district posting (0.9) |
| therapy.html | Psychotherapy supervision | Setting up, micro-skills, a fictional session to read together, alliance and ruptures, the limits of your training, learning to supervise; a case discussion group for residents (0.5) |
| assessment.html | Assessment Lab | Thirteen workplace methods compared, the two-minute card and four full forms, rating calibration (11 fictional cases), feedback that helps (with a checker), the quarterly review, the learning loop with the PG version; three observed interviews a year, on one sheet (0.5); a written learning goal that the teacher can send to the resident as a file (0.6) |
| exams.html | Examiner's Room | Blueprint and paper coverage, better questions (with a checker and a marking guide), OSCE stations, the structured long case (OSLER, with a mark sheet), stations without a patient (OSPE), examiner calibration (6 fictional answers), mock examinations and an OSCE circuit, being an examiner (six situations to practise), organising the examination (a convenor's checklist), item analysis |
| mentoring.html | Mentoring Room | Starting well, three years of meetings, matching, nine conversations to practise, mentor's notes, groups and peers, boundaries; reference letters (0.9) |
| development.html | Resident Development | When progress stalls, educational plans, a resident ready for more, confidence and ability, mixed results |
| fellows.html | Fellows' Room | For teachers of DM residents and post-doctoral fellows: who they are, designing or reviewing a fellowship, supervising a near-colleague, the fellow as supervisor, assessment, research in a short fellowship, after the fellowship, eight situations to practise |
| research.html | Research Guides' Desk | Your first thesis student, being a co-guide, checks at each stage, meeting agendas and records, ten problems worked through, how much a guide should do, integrity and AI, four rubrics |
| department.html | Department Builder | The year's programme and a dated roster, teaching with few resources, workload, lost teaching, the department's memory, meeting packs and actions, when teachers disagree, small improvements, a position on artificial intelligence, the self-check; induction for the first 30 days, an evidence folder, notes on what went well and a letter to last year's graduates (0.5); feedback from residents, with a reply to the batch (0.6); duty roster check (0.9) |
| safe.html | Safe Learning | A private self-check, the hidden curriculum, a resident in distress, learning from errors, repairing a relationship, equity of opportunity, a charter; after a serious incident, and a case review meeting (0.5) |
| commons.html | Faculty Commons | Teachers helping teachers: a faculty circle (twelve meetings), peer coaching, a new colleague, the only teacher in a college, a colleague in difficulty, when teachers disagree, looking after yourselves, eight situations to practise |
| exchange.html | Faculty Exchange | Proposed formats only: a network, a help clinic, peer review; and how to contribute; a common formative paper and a shared audit, both proposed (0.5) |
| academy.html | Teacher's Academy | Pathways by role, the first 100 days, a developmental framework, the teaching portfolio, feedback on your teaching, reflection, courses and looking after yourself; twelve weeks for senior residents (0.6); a small teaching experiment (0.8); conferences and journals, chairing a session, peer review and judging (0.10); ten chairing situations, an abstract counter, a scientific committee kit, grants and awards, and what the NMC asks of a teacher (0.11) |
| learning.html | The Learning Faculty | Keep learning, a knowledge check with confidence (47 questions), what I no longer teach (16 cards), a lecture register, evidence to teaching, what changed in my teaching, what they asked me, 52 weeks, intellectual challenges |
| lab.html | Practice Lab | Virtual residents (14), dilemmas (8), fifteen difficult topics, nine concepts five ways, fifteen misconceptions |
| edresearch.html | Education Research Desk | Studying your own teaching: scholarship, from a problem to a question, designs and reporting guidelines, measures and validity, ethics with your own residents (six dilemmas), a one-page protocol, reading and writing up, questions worth studying |
| about.html | Notice board | Status, what changed, holding back unreviewed content, what it is not, the proposed review model, your data, corrections, credits and sources |
| review.html | Reviewer's route | For reviewers: a verdict and a comment for each section, five questions, and one Word file to send back. Kept on the reviewer's device |

| Code | What it does |
| --- | --- |
| config.js | The one file to edit between releases: version, where error reports go, the PG version's address, the withhold switch, and who drafted and reviewed each part |
| faculty.js, faculty2.js | Tools carried over from 0.1: appraisal, thesis stages, facilitator guides, roster, the two-minute card, contribution, the year table, logs, OSCE station and blueprint |
| faculty3.js | The forms engine, the tools library, three plain text checkers, and print, copy and Word buttons for any guide. Forms marked as shared can be saved as a file and opened in the same form in the PG edition (0.5) |
| faculty4.js | Fictional scenarios, rating calibration and the private knowledge check |
| faculty5.js | The builders and registers: session plan, objectives, reuse, supervision plan, learning loop, paper coverage, item analysis, OSCE circuit, difficulties, thesis agendas, workload, lost teaching, equity, meetings, lecture register, 52 weeks, annual report, annual programme |
| fdata1.js | 74 forms and letters from 0.2, and the tools list |
| fdata2.js | 45 scenarios from 0.2 and 17 calibration cases |
| fdata3.js | Knowledge-check questions and the 52 weeks |
| fdata4.js | Templates for the builders, the learning loop, thesis agendas and meeting packs |
| fdata5.js | Added in 0.3 and 0.4: 24 more forms (98 in all), 32 more scenarios (77 in all) and new tool entries. Generated from the build script, so edit the source rather than this file |
| fdata6.js | Added in 0.5 and 0.6: 12 more forms (110 in all), 3 more scenarios (80 in all) and new tool entries. Generated from build/f2/data6.py and build/shared6.py, which also feeds the PG edition |
| review.js, reviewmap.js | The reviewer's route and its list of rooms and sections. reviewmap.js is written by the build |
| faculty7.js | Send an exercise and sets of exercises, Who is talking, and the two teaching transcripts (0.11, sets in 0.12) |
| exercises.js | The list of resident exercises a teacher can send. The same file is in the PG Edition, where the front door reads it to show a set: keep the two copies the same (0.12) |
| ipsawards.js | The awards of the Indian Psychiatric Society: the list, the zonal awards and the day they were read. The same file is in the PG Edition. Check it against the Society's pages every year, and change the date in the file and in config.js (0.13) |
| shell.js, last part | What the papers say (0.14): the 65 references shown on the About page and the short notes placed beside sections. Made by build/ev22.py from a list checked on 14 December 2026; the same in the PG Edition. Unreviewed: 16 papers were read in full and the rest are marked |
| shell.js, last part again | The exercise and private note of 0.15 (Find the fault; Heard, not yet read), Ctrl and K for search, and a stricter check when a backup is restored. From build/drills.js; the same file serves the PG Edition. Fictional, unreviewed |
| shell.js, inside the search code | The spelling fallback of 0.16: when a search finds nothing, a misspelt word is swapped for the nearest word in the index, and the search says so. From build/sp24.py; no outside library. |
| styles.css, last lines | The fade between pages of 0.16, through the browser's own @view-transition rule, off for reduced motion. From build/sp24.py. |
| shell.js, the list named REAL_WORDS | Real words the spelling fallback must leave alone (caste, death, fraud and about 400 more). Made by build/guard24.py from three sources: the toolkit's own text, a short hand-written list of sensitive words (build/sens24.txt), and the commonest English words (SCOWL sizes 10 and 20, by Kevin Atkinson). The SCOWL notice sits in the comment above the list and must stay there. After any change to the search entries, run build/guard24.py with both local servers up, then build again. |
| core.js, one attribute | Every dialogue box takes its heading as its name (aria-labelledby), so a screen reader announces it. From 0.16. |
| fulltext.js | The words of every section, for the search of every word (0.17). Made by build/ft25.py, which opens every tab in a browser and records the text seen when the section opens. Text inside tools is not in it. Remake it whenever the text changes: build/post25.sh. |
| shell.js, the last part (from build/more25.js) | Added in 0.17: the search of every word and the marks on arrival (?find=), the abbreviation meanings (edit the list AB here, in the build copy), the tour, the Skip to the content button, the focus kept inside a dialogue box, and the names given to regions and headings for screen readers. |
| shell.js, the very last part (from build/more26.js) | Added in PG 0.26 and Faculty 0.18: changed since you last read it (the readh store, on the reader's own device only), the soft change between tabs, the Search shortcut (?search=1), Listen (the device's own voices only), the pocket cards in Case Studio (PG), and the how-to films (HOW, with HOWON filled in by build/p26.py; ?how= opens one). The prefetch rule in each page's head and the app's shortcuts in manifest.json come from build/p26.py. |
| film.mp4, film.jpg | The 45-second film (0.25 in the PG Edition, 0.17 in the Faculty Edition) and its cover picture. Made by launch/teaser in the build source (teaser.html filmed by render.py, then a 720 by 1280 copy). The website copy ends "Free for every psychiatry department", not the launch date. A card on the home page opens it in a dialogue box (shell.js, from build/more25.js); the offline worker never handles it (sw.js), so it streams from the server in pieces and is never kept on the device. build/film25.py copies the files in and places the card. |
| shell.js, the part from build/more27.js | Added in Faculty 0.19 and PG 0.27: a save that fails is said at once, with a button to save a backup; on the teacher's own device the browser is asked to keep the site's data; About, Your data says how much room the work takes and can send the backup through the share sheet; a note inside the browsers of Instagram, Facebook and LinkedIn; ?present=1 shows clicks and the pointer to an audience; Show of phones (Teaching Studio), a poll with a QR code to the PG Edition; a clock for chairing that can float above slides; teachers' pocket cards, eight to an A4 sheet; the two-minute card filled from a resident's request (assessment.html#observe:w=...); Set up your residents (Department Builder), which makes the department link. Listen now marks the part being read. |
| shell.js, the last part (from build/more28.js) | Added in Faculty 0.20 and PG 0.28: the self-reported line on every Word file, CSV export and printed page; the risk class on every review stamp, and, with withhold on, sections of the higher class held back; the programme form's example values; the recovery list for lost teaching (stored under lostdebt); Where you are as a teacher (stored under fitf); the activities map with its links to the two-minute card, from Chauhan et al. 2022. The reflection after a session is the form teachrefl, added at the end of fdata6.js. Nothing is fetched from another website. |
| shell.js, the last part (from build/more29.js), and library.js | Added in Faculty 0.21 and PG 0.29: the shared library that both editions read, written to library.js from build/lib29.py (the same file in both sites), and the views drawn from it: the question that fits the year, a ready activity for the time you have, One case, three years, and the two QR codes of the identical patient (lab.html now loads qr.js). The contradictions, alternative rounds, what did not work, the explanation rubric, what each common question tests, when help hurts, the four system failures and beyond counting diagnoses are written into the pages. Nothing is fetched from another website. |
| shell.js, the last part (from build/p30.py), styles.css and the fonts folder | Added in Faculty 0.22 and PG 0.30: the second review's fixes (After the examination checks every mark, asks what a blank means and keeps tied totals together, so the order of the rows never changes a result; the blueprint uses the paper check's areas, gives whole numbers that keep the totals and carries itself into the paper check, which lists marks with an unknown level as unclassified), the audit's corrections (evidence types that say who saw what, Task-specific supervision and entrustment planning, a suggestion marked as one and a rule naming its source, Find a tool first on the Tools desk, one rule statement), and the look of room and tool pages: Source Serif 4 for titles and Inter for text, the home page keeping Barlow. |
| faculty3.js, faculty5.js, faculty6.js, fdata1.js, sw.js and shell.js, the last part (from build/p31.py, build/more27.js and build/faculty6.js) | Added in Faculty 0.23 and PG 0.31, from the 71-page review of the live sites: forms never keep a draft with what looks like an identifier, mark a fictional example on every file, copy, print and shared file, ask before an example or a shared file replaces typed text, make no dated record from an empty form, and say in which edition a shared file opens; Observed procedure records what was seen of each step; Set up your residents makes no link until every date fits the course, offers four semesters for a two-year course, keeps a typed date and reworks an untouched one, starts a new batch, dates the link and says what changed; the duty roster check stops on impossible numbers, leaves blanks out and names rows left out; After the examination stops on a repeated candidate code, an unnamed question or marks with no question; search and the Tools desk know more words and put help first. Tests: qa/v31.py. |
| index.html, about.html, config.js, shell.js, styles.css, faculty.js, faculty3.js, faculty4.js, faculty5.js, faculty7.js, fdata6.js and the foot of every page (from build/p32.py) | Added in Faculty 0.24 and PG 0.32, on the author's decisions of 20 December 2026: the home page opens with six first tasks above the film and the tour; Report an error opens an email to the address in config.js and copies the report; About names the reviewers so far; and the line that called the toolkit a draft for review is off (draft: false), with the same words taken out of footers, prints and saved files. The foot of every page now says to check every rule against current NMC, NBEMS and university notices. The review stamps are unchanged. |
| CITATION.cff | Added in 0.19. The citation of this version, for the repository's Cite this repository box. Not in the offline copy. |
| sechash.js | Added in 0.18 (PG 0.26). A fingerprint of the text of each section, made by build/ft25.py when the site is built (each section opened on its own, with the clock stopped and the random numbers fixed). The same fingerprint is in each section's data-h attribute. A teacher's own device keeps the fingerprint of each section when it is read; when a later version changes the text, the section, its tab and the home page say so. Nothing is sent anywhere. |
| howform.mp4, howbackup.mp4 and their .jpg covers | Added in 0.18. Short how-to films (16 and 20 seconds, silent): filling the two-minute feedback card, and keeping a backup. Filmed again for 0.24, from the pages as they now look; the 45-second film (film.mp4) had its sixth scene made again for 0.24, without the words "It is a draft". Filmed from the toolkit itself on a phone-sized screen with made-up entries, by launch/howfilms/make.py in the build source. A link sits in the part of the page each one shows, and the tour offers them; each has a text version in its dialogue box. Like film.mp4, the offline worker never stores them. |
| Text fixes of 0.17 | After a fresh reading of every section on 18 December 2026, the corrections are kept as before-and-after blocks in build/fix25.txt and applied by build/fix25.py at the end of the build. The build stops if a block no longer matches. No teacher has checked these corrections. |
| every page, a small script in the head | Keeps an interrupted fade (a second tap while one page is giving way to the next) from being logged as an error by the browser. From build/sp24.py. |
| fhome.js | The home page: the box that finds a task, the optional role and Show all. Edit the six tasks suggested for each role here (0.12) |
| qr.js | Draws the QR code on the Send an exercise page and in Classroom view. qrcode-generator by Kazuhiko Arase, MIT licence: keep its notice with the file (0.11) |
| abscount.js | The abstract counter, shared with the PG Edition (0.11) |
| health.js | Written by the build: the editor's health report on the reviewer's route (0.11) |
| curriculum.js, clinical.js, learn.js | Shared with the PG version, unchanged: session kits and viva cards for the facilitator guides |
| styles.css, core.js, shell.js | Design and helpers; the floor plan, search, draft line, review stamps and held content |
| manifest.json, sw.js, icon-192.png, icon-512.png | Lets the site be added to a phone's home screen and used offline |
| stjohns.png, itop.png | The two logos |
| fonts (a folder) | Three typefaces, each with its licence (all three under the SIL Open Font License 1.1): Barlow (the home page), Source Serif 4 (titles of room pages) and Inter (text of room pages). Fifteen files. Upload the folder as it is |

## Putting it online

Use a new repository in the same GitHub account, so that the two versions sit side by side.

1. On GitHub, choose New repository. Name it Department-Without-Walls-Faculty-Edition, make it Public, and create it.
2. Choose "uploading an existing file". Upload every file in this folder, and the fonts folder with its twelve font files and three licences inside it. Commit.
3. Open Settings, then Pages. Under "Build and deployment", choose "Deploy from a branch", pick main and / (root), and save.
4. After a minute or two the site is at https://suhaschandran4.github.io/Department-Without-Walls-Faculty-Edition/.

To update from an earlier version, upload every file again, replacing the old ones. Nothing saved on teachers' devices is lost: thesis meeting records from 0.1 move into the new thesis meeting form the first time the Research Guides' Desk opens.

## Two versions on one address

Both versions live under suhaschandran4.github.io, so one browser treats them as one site. They are kept apart by name: the Faculty Edition saves under dwwf. and keeps its offline copy as dwwf-v0.11, and the PG version uses dww. and dww-v. A backup from one is refused by the other, and erasing one leaves the other alone.

One known gap: when the PG version (0.12) updates its offline copy, it clears every offline copy on the address, the Faculty Edition's included. Nothing typed is lost, and the Faculty Edition saves its offline copy again on the next visit. PG 0.13 fixes this.

## Data and privacy

No login, no server, no tracking, and no artificial intelligence. Everything a teacher types stays in their own browser on that device. Notes about residents use initials and record what was agreed, not health details or complaints. No patient identifiers anywhere: forms refuse text that looks like a hospital or ID number. Debriefs, repair plans, error debriefs, educational plans and the forms about colleagues keep nothing at all. No form asks for anyone's health, including teachers' own. Mentor's notes keep only what was agreed, by initials, on the mentor's own device.

No page loads anything from another website. Keep it that way.

## Recording a review, and holding back unreviewed content

Every section shows who drafted it and whether it has been reviewed. Its key is the page and the tab, such as supervision.calls or learning.check. Tier 1 sections state clinical facts, rules or law, or speak to a resident in difficulty; they show "Not yet checked by a teacher" and are reviewed first. To record a reviewer, add a line under credits in config.js:

    'supervision.calls': { a: 'Dr A. Author, College', r: 'Dr R. Reviewer, College', d: '2027-01-15' },

Eight parts state clinical facts and can be held back until reviewed: learning.check, learning.unlearn, learning.bridge, learning.challenge, lab.topics, lab.fiveways, lab.misconceptions and exams.calibrate. Set withhold to true in config.js to switch off every one that has no reviewer yet. Keep it false while reviewers are reading.

The facilitator guides show draft key points from the PG version's viva cards, labelled as drafts. They lose the label when 'cards' has a reviewer.

## Releasing a new version

1. In config.js, change version and updated, and rewrite news: the one line shown on the home page to someone who used the earlier version.
2. In sw.js, change V to the same version.
3. In every page, replace ?v=0.17 with the new version.
4. Add a "What changed in version" entry on the About page.
5. Upload every file.

## Before a wider release

- Remove `<meta name="robots" content="noindex">` from every page.
- draft in config.js has been false since version 0.24 (20 December 2026, the author's decision while review continues), so no page carries the line that called the toolkit a draft. Each section's stamp still says whether a teacher has checked it: record reviewers under credits, and a section reads as reviewed only then. Setting draft to true brings the line back.
- Consider setting withhold to true for a public release, until the clinical parts are reviewed.
- feedback in config.js holds the author's address since version 0.24: Report an error opens an email to it and copies the report. Change the address there when a shared one exists.

## Who made this

Conceived, designed and built by Dr Suhas Chandran, Department of Psychiatry, St. John's Medical College, Bengaluru, with the help of Claude, an AI model made by Anthropic, which wrote the code and drafted much of the text under his direction. The toolkit itself contains no AI.
