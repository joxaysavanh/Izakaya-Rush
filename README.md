# 居酒屋ラッシュ · Izakaya Rush

A Japanese listening / vocabulary game shaped like a time-management arcade game. Customers walk
in, order out loud in Japanese (kanji + kana only, never English), and you have to put the right
things on the tray before their patience runs out.

It is a plain web app — no accounts, no server, no App Store, no cost. It installs to an iPhone
Home Screen as a PWA and runs offline.

See [DESIGN.md](DESIGN.md) for why it is built the way it is.

---

## Run it on your machine

```powershell
npm install
```

```powershell
npm run dev
```

Then open <http://localhost:5173>. Chrome's device toolbar at 375 × 812 is a good stand-in for an
iPhone while developing.

## Put it on the iPhones

The app has to be served over HTTPS for the Home Screen install and the service worker to work, so
pick one of these. Both are free.

### Option A — GitHub Pages (set up already)

The repository is wired to <https://github.com/joxaysavanh/Izakaya-Rush> and
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds and publishes on every push
to `main`. You never have to build by hand: the workflow sets `BASE_PATH` from the repository name,
so the site lands at the right sub-path even if the repo is renamed.

```powershell
git push -u origin main
```

**One manual step, once:** in the repository's **Settings → Pages**, set **Source** to
**GitHub Actions**. The workflow genuinely cannot do this for you — `GITHUB_TOKEN` is not permitted
to create a Pages site, so a first run before this switch is flipped fails at `configure-pages`
with *Resource not accessible by integration*. Flip it, re-run the workflow, and it is the last
time anyone touches it.

The first deploy takes about a minute and the game is live at:

<https://joxaysavanh.github.io/Izakaya-Rush/>

Every later `git push` re-deploys it.

To build the exact same thing locally — useful for checking the sub-path before pushing:

```powershell
$env:BASE_PATH = "/Izakaya-Rush/"; npm run build
```

```powershell
$env:BASE_PATH = "/Izakaya-Rush/"; npm run preview
```

### Option B — Netlify drop (no git at all)

```powershell
npm run build
```

Open <https://app.netlify.com/drop> and drag the `dist` folder onto the page. You get an HTTPS URL
in about ten seconds.

### Then, on each phone

1. Open the URL in **Safari** (not Chrome — iOS only installs from Safari).
2. Share button → **Add to Home Screen**.
3. Launch it from the Home Screen icon. It runs full screen, offline, with no browser chrome.

The first launch needs a network connection; after that the service worker serves everything from
the phone.

> **Sound:** iOS only allows speech after a tap, so the first tap of a session unlocks it. If no
> Japanese voice is installed, go to **Settings → Accessibility → Spoken Content → Voices →
> Japanese** and download one. The game checks for this and tells you in 設定 if it is missing.

---

## Playing together on two phones, with no server

Two ways, both built on the fact that a shift is generated from a seed — the same code on two
phones produces byte-identical customers, orders and arrival times.

- **挑戦 Challenge** — finish a shift, copy the code (`IZ2-14K9FQ3X-ZT`), send it to her in any chat
  app. She pastes it on her Home screen and plays *your exact shift* with your score as a ghost
  marker on her progress bar. The code is also a link, so tapping it just works.
- **今日のシフト Daily** — one shift a day, seeded from the UTC date, identical for everyone in the
  world. One attempt, then you get a Wordle-style emoji grid to post.

The head-to-head record lives in 対戦成績 on the Home screen.

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server with hot reload |
| `npm run build` | Typecheck, bundle, and generate the service worker into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run icons` | Regenerate the app icons (procedural PNGs, no image library) |
| `npm run calibrate` | Replay all 48 stages with a simulated player and rewrite `src/game/targets.ts` |
| `npm run balance` | Print the star a rookie / reference / ace player lands on, stage by stage |
| `npm run sentences` | Print sample generated orders per venue — the grammar spot-check |
| `node scripts/run-ts.mjs scripts/board-check.mts` | Prove the per-shift tile shuffle is seeded and leaves the customer stream alone |
| `npm run lao-check` | Print the Lao reading of every word and counter phrase, and check the known-good cases |
| `npm run phrase-check` | Prove the phrase section teaches every opener, particle, ending and shift voice the game actually says — and nothing it does not; also that the listening drill is answerable and uses no unknown words |

`calibrate` and `balance` are the balance tools. Stage targets are **measured from simulated play**,
never hand-written — if you change prices, spawn rates, patience or the tip formula, re-run
`npm run calibrate` and then `npm run balance` to see what it did to the ladder.

---

## Project map

```
src/
  game/        pure logic, no DOM — this is where the game actually lives
    rng.ts         seeded mulberry32; the whole multiplayer system rests on it
    counters.ts    11 Japanese counters with every irregular reading flagged
    vocab.ts       162 items across six venues and the kitchen
    lao.ts         ພາສາລາວ — a Lao meaning for every word, plus the counters
    laoKana.ts     かな → ອັກສອນລາວ — the Lao reading line under every reading
    phrases.ts     ປະໂຫຍກ — the frame around a word: openers, particles, endings, verbs
    endingDrill.ts ຟັງແລ້ວທາຍ — listening questions built by the real order generator
    board.ts       per-shift tile shuffle, and how much help a tile still gives
    venues.ts      venue ladder, stage dials, archetypes, star thresholds
    targets.ts     GENERATED by npm run calibrate
    orderGen.ts    builds grammatical orders and the speech string
    engine.ts      the shift: arrivals, patience, tray, serving, scoring
    code.ts        challenge codes
    daily.ts       daily shift + emoji share grid
    drill.ts       a bespoke stage built from your ten weakest words
  audio/       speech synthesis (fed kana, never kanji) and runtime-synthesised SFX
  store/       localStorage profiles, mastery scores, head-to-head record
  screens/     one file per screen (StudyScreen and PhraseScreen are the study section)
  components/  shared bits (MatchQuiz, EndingDrill, PatternStrip — the three teaching pieces)
scripts/       icon generation and the balance simulator
```

Three rules worth not breaking:

1. **Lao text never gets `letter-spacing` or `text-transform`.** Tone marks sit above the
   consonant; tracking pulls them off it. Put `.lo` on anything carrying Lao — it pins the font
   stack, `letter-spacing: 0` and a taller line — and remember `.section-label` needs it too,
   because uppercase and wide tracking are right for Latin and wrong for Lao.
2. **Speech is fed kana, never kanji.** `二杯` read by a TTS voice can come out `にばい`; the kana
   string `にはい` cannot. Every item and every counter carries its reading.
3. **Targets are generated.** Hand-editing `targets.ts` makes the star lines lie.
