# Which proof is more beautiful?

A small website for collecting judgments of mathematical beauty. Readers see two proofs of the same theorem side by side, choose the one they find more beautiful, say how strongly, and can say why. A second page fits a weighted scoring rule to their answers.

- Study: https://lachlanchu.github.io/proof-beauty/
- Fitting page: https://lachlanchu.github.io/proof-beauty/analysis.html
- Answers go to the Google Sheet *Proof beauty responses* (tab *responses*) in the owner's Google Drive.

## What is in this repository

| File | What it does | Will you edit it? |
|---|---|---|
| `index.html`, `app.js` | The study itself | Rarely |
| `pairs.js` | The theorems, proofs, step outlines, feature scores, each pair's field and level, and the background levels readers can pick | Yes: this is where new pairs go |
| `config.js` | Where answers are sent, pairs per reader, and the contact address shown in the footer and on the last screen | Rarely |
| `analysis.html`, `analysis.js` | The page that fits the weights to the answers | No |
| `style.css` | How both pages look | Only if you want to |
| `apps_script.gs` | A copy of the code that writes answers into the Google Sheet (the live copy lives in the Sheet's Apps Script project) | Only together with the live copy |

KaTeX, which typesets the mathematics, loads from the jsDelivr CDN at a pinned version, and the browser checks each file against a hash, so a changed file would be refused rather than run.

## How a reader's pairs are chosen

The bank holds 26 pairs. Each has a **field** (one of the eight areas on the background screen) and a **tier**: 1 needs nothing beyond high school, 2 needs calculus, linear algebra or a first proofs course, 3 is advanced undergraduate. Every field has at least one pair at every tier.

| Background answer | Hardest tier shown |
|---|---|
| High school or below; no answer | 1 |
| Early undergraduate; something else | 2 |
| Advanced undergraduate; graduate student; PhD or faculty | 3 |

This table lives in `pairs.js` (`levels` and `noAnswerTier`), and both pages read it from there.

Each reader sees 10 pairs (`pairsPerSession` in `config.js`), or more if they pick more areas than that:

1. For every area the reader picks, one pair from that area at the hardest tier they are shown.
2. The rest at random from the pairs they are shown, favouring their own tier.
3. All in random order, with the two proofs of each pair randomly placed on the left or right.

Readers at tier 1 can see only the 10 tier-1 pairs, so every one of them sees all ten. Readers at higher tiers also see some easier pairs, on purpose: the same pair judged by readers of different backgrounds is what lets you compare their tastes.

## What gets recorded

One row per pair answered, sent the moment the reader moves on, so a reader who stops halfway still counts.

**Delivery is confirmed.** The page reads the Sheet's reply to every answer. Until an answer is confirmed, it is kept in the reader's browser (localStorage) and resent: three more times within a few seconds, again if the reader clicks *Try sending again* on the last screen, and again the next time that browser opens the study. The last screen says *All 10 of your answers have arrived* only when the Sheet has confirmed every one; otherwise it says how many have not arrived and offers to resend or download them. Resending is safe: the Sheet stores each (session, trial) once and answers a repeat with `ok 0 duplicate`.

**Answers are checked before they are stored.** The script refuses anything not shaped like an answer from this page (wrong types, unknown views, a skipped pair with a choice, a choice that is neither of the two proofs, and so on) and names the field it objected to. It cannot tell a real reader from someone imitating the page; nothing anonymous can.

 Columns: when it arrived, the reader's session id (random, not linked to anything), the pair, its field and tier, whether it was chosen because of an area the reader picked, which proof was on each side, which was chosen, how strongly, "can't follow", "seen before", the reason, which view (full or steps) was showing when they chose, how often they switched views, time spent in each view, their background answers. No names, emails, or IP addresses.

## Fitting the weights

1. In the Google Sheet: open the *responses* tab, then **File → Download → Comma-separated values (.csv)**.
2. Open the fitting page and choose that file. Nothing is uploaded; the page works in your browser.
3. Click **Fit weights to the responses**.

Three things matter most when reading the results:

- **Leave-one-pair-out log-loss** is the honest score. The in-sample numbers always flatter the fit; this one asks whether weights learned from some pairs predict a pair they have not seen.
- **The directions note.** The answers can only inform the weights in directions where some pair's two proofs differ. With 26 pairs this is usually all nine, but a feature that moves in step with another across the whole bank cannot be told apart from it.
- **The filters.** Compare readers who chose from the steps view with those who read the full proofs (the view recorded is the one showing when the reader picked a proof), readers who already knew a proof with those who didn't, and the three tiers. If the fitted weights differ a lot between groups, the groups are judging different things.
- **What is left out.** Under the file picker the page says how many answers it set aside and why: marked "can't follow"; inconsistent (two proofs not from the pair named, the same proof twice, an invalid strength); a repeat of an answer already loaded; or from another version of the proof bank. Answers from other versions are left out by default, because their proofs or scores may differ from the current `pairs.js`; the *Proof bank* menu can include them, scored with the current bank.

## Adding or changing pairs

Open `pairs.js` on GitHub and click the pencil icon. Each pair has an id, a field, a tier, a theorem, and two proofs, each with a full version, a list of steps, and nine feature scores from 0 to 2; the rubric for each feature is at the top of the file.

- Write both proofs in the same plain style, at about the same level of polish, so readers judge the argument and not the prose.
- Score features **before** looking at any answers, and ideally have a second person score them without seeing yours.
- `length` is counted, not judged: the number of sentences in the full version (0 for four or fewer, 1 for five to seven, 2 for eight or more).
- Keep at least one pair for every field at every tier, or a reader who picks that field may not get a pair from it.
- When you change pairs or scores, change `version` at the top of the file (for example to `"pilot-4"`), and change the `?v=` endings (currently `?v=pilot-3c`) in `index.html` and `analysis.html` to match, so browsers fetch the new files instead of using copies they saved earlier. Every answer records the version it was given under, and the fitting page uses only the current version unless told otherwise.
- Math goes between `\(` and `\)` for inline formulas and between `\[` and `\]` for displayed ones, as in LaTeX. Inside `String.raw` backticks, never type a backtick or a dollar sign followed by `{`.

GitHub Pages republishes the site a minute or so after each commit.

## Changing the Sheet's script

The live script is in the Sheet: **Extensions → Apps Script**. If you change it, also use **Deploy → Manage deployments → pencil → Version: New version → Deploy**; otherwise the old code keeps running at the same address. Keep `apps_script.gs` in this repository in step with it.

The web-app address in `config.js` lets anyone *add* rows, which is how readers' answers arrive, but not read them; only people who can open the Sheet can read the answers. Because anyone with the address can add rows, a stranger could add junk; the script refuses anything that is not shaped like an answer, the fitting page ignores rows naming proofs not in `pairs.js`, and you can delete rows by hand.

## Before collecting real data

If the results might be published or presented as research, ask Columbia's IRB whether the study needs review before you send the link out. For anonymous surveys the answer is often that it is exempt, but at most universities that determination is made by the IRB, not by the researcher.
