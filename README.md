# SchemeFinder – Government Scheme Assistant

A chatbot that asks a few questions and lists Indian government schemes (Central + major states) you may be eligible for, with official application links.

- **Languages:** English, தமிழ், and Tanglish typing ("naan oru vivasayi, 45 vayasu, 2 acre nilam irukku").
- **Engine:** deterministic rule-based matching – works fully offline, no database.
- **Optional AI:** set `ANTHROPIC_API_KEY` and free-text answers are also parsed by Claude. If the key is missing or the API fails, it silently falls back to the built-in keyword parser.
- **Privacy:** answers are never stored or logged on the server.
- **UI:** navy + saffron government-style design, hero landing, guided chat with progress bar and Back button, rich result cards (tabs, filters, search, save, print), mobile-first, dark-mode aware.
- **Stack:** Python 3.9+, Flask, vanilla JS (no build step).

## Run
```bash
python -m venv venv
venv\Scripts\activate          # Windows   (Mac/Linux: source venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env         # Mac/Linux: cp .env.example .env   (add API key if you want AI assist)
python app.py                  # open http://127.0.0.1:5000
```
Tests: `python -m unittest discover -s tests`

## Features
- **Scheme detail page** – tap *Details* on any card: who can apply (plain language), **document checklist** (tick items off), **how-to-apply steps**, help points (CSC locator, TN e-Sevai for Tamil Nadu, myScheme), official source and dates. Each scheme has a shareable link, e.g. `/#s-pm-kisan`.
- **Share on WhatsApp** – share the whole result list or a single scheme.
- **Voice input** – 🎤 button (Tamil or English follows the UI language). Uses the browser's built-in speech recognition, so it appears only in supported browsers (Chrome, Edge, Safari).
- **Family-member mode** – *+ Family member* checks schemes for a parent, spouse or child; state, category and income are reused, and results appear as tabs.
- **Data freshness** – every scheme shows the data-updated date and its source site. `python check_links.py` records which links respond, and the app then shows "Link verified on <date>".

## How it works
1. Chat asks: state → age → gender → occupation → category → income → situations (BPL, rural, land, etc.). Every question can be skipped; any answer can be typed in free text.
2. `matcher.match()` checks each scheme's rules in `data/schemes.json`:
   - a rule that **fails** removes the scheme;
   - rules that are **unknown** (skipped) give "May be eligible – confirm details";
   - all rules passed gives "Likely eligible", with the reasons shown.
3. Results can be filtered, searched, printed or saved as PDF.

## Guidance data (`data/guidance.json`)
Documents, apply-step types (`online` / `bank` / `office` / `health`) and the `updated` date live here. Each scheme maps like `"pm-kisan":"online:aadhaar,bank,land,mobile"`. The app refuses to start if a scheme has no guidance entry, so the two files cannot drift apart. Change `updated` after you re-review the data. Document lists are indicative, not official.

## Add or edit a scheme (`data/schemes.json`)
```json
{"id":"my-scheme","n":"English name","ta":"தமிழ் பெயர்","c":"women","b":"Benefit","bt":"பலன்","u":"https://official.site",
 "r":{"st":"Tamil Nadu","age":[18,60],"inc":250000,"g":"female","cat":["SC","ST"],"occ":["student"],"req":["bpl"],
      "gc":{"g":"female","cat":["SC","ST"]}}}
```
`r` keys (all optional, all must pass): `st` state · `age` [min,max] · `inc` max yearly income · `g` gender · `cat` categories · `occ` occupations · `req` required situations (`disability bpl pregnant no_house girl_child widow rural land minority`) · `gc` woman OR one of the categories. An empty `r` means open to all. The app validates this file on startup.

## Important – please read
- Scheme rules, amounts and portals change often. **I could not verify the links live while building this.** Run `python check_links.py` before launch, and review `schemes.json` against the official portals (also see https://www.myscheme.gov.in). Income bands in the chat are approximations; typing the exact value is more accurate.
- This tool is indicative guidance, not an official eligibility decision.

## Deploy
`pip install -r requirements.txt && python app.py` uses Waitress (production-grade, cross-platform). Set `HOST=0.0.0.0` and `PORT` as needed, and put it behind HTTPS (Render, Railway, or any VPS). Set `ANTHROPIC_API_KEY` as an environment variable on the host, never in the browser code.

## Files
```
app.py            Flask server + JSON API (/api/meta, /api/parse, /api/match, /api/scheme/<id>, /api/health)
guidance.py       documents, steps, help points, eligibility text, link status
matcher.py        rule engine, Tamil/Tanglish keyword parser, optional Claude parser
data/schemes.json scheme database (57 schemes)
data/guidance.json documents + apply steps per scheme
static/           chat UI (index.html, style.css, app.js)
tests/            unit + API tests
check_links.py    link checker
```
