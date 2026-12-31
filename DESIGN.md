# 居酒屋ラッシュ — Izakaya Rush

**A high-pressure Japanese listening game.** You run a counter. Customers speak their orders in
Japanese. You have seconds to read the bubble, parse the counter word, grab the right items, and
serve before patience runs out.

No English on the order. No multiple choice. You either understood it or you didn't.

---

## 1. Why this works as a learning tool

Flashcard apps train *recognition in silence with unlimited time*. Real Japanese arrives as
**sound, fast, in a sentence, with a counter attached**. Izakaya Rush trains the thing flashcards
can't:

| Skill | How the game forces it |
|---|---|
| **Listening** | The order is spoken first. The bubble is a crutch you can turn off. |
| **Counters** | 「生ビール**２杯**」 is `nama-biiru **ni-hai**`, but 「３杯」 is `**san-bai**` and 「６杯」 is `**rop-pai**`. You cannot fake this. Serve 3 when they said 2 and you lose the table. |
| **Numbers under pressure** | Quantity is never shown as a digit in the bubble — it's written in kanji/kana. |
| **Vocabulary breadth** | 6 venues × ~25 items = 150+ concrete everyday nouns, all food/drink/shop words you'd actually use in Japan. |
| **Polite register** | Orders rotate through 〜をください / 〜をお願いします / 〜をもらえますか / 〜で / すみません、〜 |
| **Adjectives & modifiers** | Later stages add 冷たい・熱い・大盛り・ホット・アイス・追加 as order modifiers that change which tile is correct. |
| **Set phrases** | Konbini stage adds 温めますか / 袋はいりますか / お箸はおつけしますか as *decisions you must answer*, not vocabulary you read. |

### The pedagogy loop

```
新メニュー (pre-shift)   →   シフト (the rush)   →   反省会 (post-shift review)
 hear + see new words        high-pressure recall      only what you got wrong
      ~20 seconds                 90 seconds              ~20 seconds
```

Every vocabulary item carries a **mastery score (0–5) per player**. The order generator is weighted
to pull in weak items 3× more often than mastered ones, so the game turns into a personalised SRS
that never shows you a "review queue" — it just quietly keeps stabbing at your gaps.

---

## 2. Core loop (what you actually do with your thumbs)

```
┌─────────────────────────────────┐
│  ¥4,200    🔥x3      ⏱ 0:48     │   ← revenue, combo, clock
├─────────────────────────────────┤
│  ●●●○○  ●●●●●  ●●○○○            │   ← patience rings
│  ┌─────┐ ┌─────┐ ┌─────┐        │
│  │ 🧑   │ │ 👩   │ │ 🧓   │        │   ← seats (tap to serve)
│  └─────┘ └─────┘ └─────┘        │
│  「生ビール ふたつと              │   ← speech bubble (tap = replay audio)
│    えだまめ ひとつ ください」      │
├─────────────────────────────────┤
│  TRAY:  🍺×2  🫛×1       [CLEAR] │   ← what you've picked up
├─────────────────────────────────┤
│ 🍺    🍶    🍵    🫛    🍗   🍢  │
│ 生ビール 日本酒 お茶  枝豆  唐揚げ おでん │   ← item tiles (tap to add)
│ 🍟    🥗    🍙    🧊    🍋   🥚  │
└─────────────────────────────────┘
```

1. A customer sits down. The order is **spoken in Japanese** and a bubble appears.
2. Their patience ring starts draining (speed set by stage + customer archetype).
3. You tap item tiles to build a tray. Tap a tray chip to remove it.
4. You tap the **customer** to serve.
   - **Perfect** → ¥ + tip + combo up + 「ありがとう！」
   - **Wrong** → they bark 「ちがいます！」, patience takes a 35% hit, combo resets, and the
     correct tiles flash green for 700 ms (the teaching moment).
5. Patience hits zero → customer storms out, you lose the cover charge, reputation drops.
6. Shift ends on the clock. Revenue vs. target → ★ ★ ★.

**Why tap-to-tray and not drag?** Thumb reachability on a phone. Drag-and-drop on a 6-inch screen
with 12 tiles is misery; tapping is instant, precise, and leaves both hands free to panic.

---

## 3. Progression

### Venues (unlock by total ★)

| # | Venue | Unlock | Teaches | Counters |
|---|---|---|---|---|
| 1 | 🍜 **屋台ラーメン** Ramen Stall | start | 5 words, slow, furigana on | 〜つ |
| 2 | 🏮 **居酒屋** Izakaya | ★6 | drinks + small plates, the big one | 杯 / 本 / 皿 |
| 3 | ☕ **喫茶店** Kissaten | ★16 | hot/cold, sizes, sweets | 杯 / つ / 個 |
| 4 | 🍣 **寿司屋** Sushi Bar | ★28 | fish names, 貫, わさび抜き | 貫 / 皿 |
| 5 | 🥐 **パン屋** Bakery | ★42 | baked goods, bagging | 個 / 斤 / 袋 |
| 6 | 🏪 **コンビニ** Konbini | ★58 | mixed goods + service questions | 点 / 本 / 枚 |
| — | 🔪 **厨房** The Chef's Station | ★3 | **verbs**, ingredients, kitchen tools | 本 / 個 / 枚 / 袋 |

### 厨房 is a track, not a seventh venue

Every shop teaches the same sentence: a customer asks for a thing, politely,
and the thing is the subject of the request. 「枝豆を一皿ください」. Six venues
of that and a learner has a large vocabulary and no verbs at all.

The kitchen inverts it. The chef tells you to **do** something, and the thing
is the object of a verb that lands at the end of the sentence, where Japanese
keeps the part that changes the meaning:

> 「長ねぎを二本**持ってきて**」 bring me two spring onions
> 「お皿を三枚**出して**」 get out three plates
> 「ふきん**取って**」 pass the cloth

Hearing the verb last, after you have already assembled the nouns and numbers,
is the single hardest habit for a learner to build — and it is exactly what a
service counter never asks for.

So it opens at ★3, beside the ramen stall, rather than after 48 stages. It is
listed last in `VENUES` so the six shops keep the targets they were calibrated
against, and carries an explicit `curveRank: 1` so it still *plays* as the
second thing you touch. Its archetypes are 大将 / 板前 / 先輩 / 女将さん / バイト,
and they do not queue, tip, or say thank you. The counters are chosen to break
a habit the shops build: a plate you hand over is 枚, not 皿, because you are
counting the plate and not a serving on it.

### ຮຽນຄຳສັບ — the study section

The game cannot teach a word it is about to test you on under a clock. So
there is a second, separate thing in the app, deliberately outside the loop:

- Every one of the 162 words carries a **Lao** meaning (`src/game/lao.ts`),
  because the people playing this read Lao, and glossing 枝豆 as "edamame"
  teaches nothing to someone who does not already know what edamame is.
- **Every venue is open from the start.** Locking vocabulary behind stars makes
  sense for a game and no sense whatever for someone learning the language.
- Flashcards speak on arrival, hide the meaning until tapped, and drill the
  word's counter at 1 / 2 / 3 / 6 / 8 — the readings that mutate.
- A four-choice quiz runs in three directions: hear it, read the Japanese, or
  read the Lao. The same component runs before a stage, on the words that stage
  introduces, because reading a list once does not stick.

### ການອ່ານເປັນອັກສອນລາວ — the Lao reading line

`shōyu rāmen` is no more readable than しょうゆラーメン to someone who has never
read the Latin alphabet for a living. So under the kana and the romaji there is
a third line, `src/game/laoKana.ts`, which writes the reading in Lao letters:
ໂສຢຸລາເມັງ. It is generated, not authored — 168 hand-written transliterations
would rot the moment a word is added.

It is a pronunciation aid and it is openly lossy. Lao has no /g/, /dz/ or /ts/,
so the scheme leans on the contrast Lao and Thai already use for Japanese:
**aspiration carries voicing**. か is ຄະ and が is ກະ; た is ທະ and だ is ດະ.
Palatals collapse onto the letters Lao has — し/しゃ → ສ, ち/ちゃ → ຈ, じ → ຊ,
に+glide → ຍ — so しょ and そ both come out ໂສະ, a real collision and a rare one.
Other consonants keep the glide through the ຽ vowels, which is why 餃子 reads
ກຽວຊະ, very nearly the ກ່ຽວຊ່າ a Lao speaker already says.

Two things it is strict about, because they are where a beginner loses the word:

- **Length.** ー, おう/うう, えい and おお all lengthen. ラーメン is ລາເມັງ, not ລະເມັງ.
- **Finals.** ん takes its nasal from what follows, as Lao spelling would — ງ by
  default, ນ before coronals, ມ before labials. っ becomes a final ກ/ດ/ບ. So
  三杯 is ສັມບາຍ and 三皿 is ສັນສະລະ, which is exactly the difference a learner
  needs to hear.

`npm run lao-check` prints every word and every counter phrase through it, so
the whole thing can be proofread in one pass, and fails on a set of known-good
cases if the rules drift.

The line is muted where the meaning is not: the meaning is what the eye should
land on, the reading is a crutch for the mouth. The kana stays above it, always
— the kana is what they are here to learn.

A study answer nudges mastery but is capped just below the threshold at which a
tile drops its label in a shift (`STUDY_CEILING`, see below). Flashcards carry
you to the edge of that line; only the floor takes you over it.

### ຮຽນປະໂຫຍກ — the phrase section

The word section teaches 162 things you can put on a tray. None of them is a
sentence, and a learner who knows ビール hears 「すみません、ビールを二杯ください」
as noise with one familiar word in it. The frame — the opener, the を, the
ください — was doing all the grammatical work and was taught nowhere.

So `src/game/phrases.ts` is the frame, in three parts:

- **注文** — the openers (すみません / あのー / えーと), the three particles the
  generator uses (を / と / で) and the three endings (ください / お願いします /
  もらえますか).
- **厨房** — the chef's openers (おい / 次 / ちょっと) and the five verbs
  (持ってきて / 出して / 取って / ちょうだい / 用意して). This is the register
  difference stated outright: a customer asks for a **thing**, a chef tells you
  to **do** something, so the sentence ends on a verb and you have to listen to
  the end of it.
- **店の声** — いらっしゃいませ, ありがとう, もういい, よし, 遅い, 空席, 手すき.
  Strings a player reads every single shift and has never been told the meaning
  of, which is a strange thing to leave untranslated in a teaching game.

**A sentence is shown as its seams, not as a rule.** `PatternStrip` draws each
slot as its own chip — colour-coded by job, each one tappable and speakable on
its own, with the whole sentence sayable joined up. The thing a beginner cannot
do yet is hear where one part ends and the next begins, so that is the thing
the component draws. The same strip appears in compact form on the pre-shift
screen, as a reminder of the shape the words are about to arrive in.

**Nothing here is invented for the lesson.** `npm run phrase-check` reads the
generator's own opener and ending tables and the shift screen's source, and
fails if the phrase section teaches something the game never says — or if the
game grows a phrase nothing teaches. Teaching a phrase the player will never
hear would be worse than teaching nothing, and a lesson that silently drifts
out of sync with the game is the same bug a year later.

### ຟັງແລ້ວທາຍ — the listening drill

Reading the phrase list does not give you the thing the game demands. Japanese
holds the operative word until the end, so a whole order has to be heard out
before it can be acted on, and 「ビールを二杯**ください**」and
「長ねぎを二本**持ってきて**」are identical for most of their length.

So the drill plays a whole order and asks one question: how did it end. The
prompt is audio and nothing else — no bubble, no text — and the answer is the
last word.

Three things make it honest:

- **The questions are not written.** They come out of `generateShift`, the same
  function the shift screen uses, so a drill question is indistinguishable from
  a real customer and stays that way on its own when the grammar changes.
- **No new vocabulary.** Orders are built from items this player has already
  met, best-known first, so the nouns are never the obstacle. A profile with
  nothing learned yet falls back to the register's opening stage — the only
  words the game can promise are not new, because they are the first it teaches.
- **No invented distractors.** The choices are every ending that register
  really uses: three for a shop, five for the kitchen. A wrong answer is always
  something a customer could have said instead.

One deliberate departure from the shift: the generator weights ください and
お願いします twice each, so ten straight orders can easily never say
もらえますか — and a drill you pass by always guessing ください teaches nothing.
It therefore generates a surplus of real orders and takes them round-robin by
ending. Every sentence asked is still exactly one the generator produced; only
which of them get asked is balanced. `phrase-check` fails if ten questions ever
miss an ending.

The reveal puts the sentence back together in its pieces — items in amber,
counts in green, particles faint, the ending underlined — which is the same
decomposition `PatternStrip` teaches, now applied to a sentence the player has
just heard rather than to an example.

### The crutches come off as you learn

The bubble said 枝豆 and the tile said 枝豆 — a shape match, no comprehension
required. Three crutches were stacked, and they now come away one at a time as
an item's mastery rises:

| mastery | tile shows | what you must know |
|---|---|---|
| < 3 | picture + 漢字 | nothing — training wheels |
| 3 – 4.5 | picture only | that 枝豆 *is* the green pods |
| ≥ 4.5 | えだまめ only | how 枝豆 is *read* |

Katakana words stop at picture-only: their reading is the glyph the bubble is
already showing, so a "reading" tier would hand the crutch straight back.

The board is also reshuffled **every shift**, seeded off its own hash so that
two phones playing one challenge code get an identical layout — while nobody's
thumb can learn that beer is top-left. Seeding it separately from the shift's
own rng is what keeps the measured targets valid: the customer stream is
untouched, and `npm run calibrate` reproduces `targets.ts` exactly.

### Stages within a venue (1–8)

Each stage ratchets **four dials independently**, so difficulty grows along the axis you're weakest
on rather than all at once:

| Dial | Stage 1 | Stage 8 |
|---|---|---|
| Items on the board | 5 | 18 |
| Items per order | 1 | 3 |
| Max quantity | 1 | 6 |
| Seats | 2 | 4 |
| Patience | 26 s | 14 s |
| Demand vs. quick hands | ×1.1 | ×1.6 |
| Furigana | forced on | off |
| Bubble delay | instant | 1.4 s after audio (listen first!) |
| Modifiers | none | 大盛り / 替え玉 / わさび抜き / レジ袋 |

### The sentences have to be right

Orders are generated, so the grammar rules are in code rather than in a script:

- A counter is adverbial, so **を never follows it**. 「ビール一杯をください」is wrong; the game
  emits 「ビール一杯ください」or 「ビールを一杯ください」, picking one habit per sentence the way a
  real speaker is consistent inside one breath. (This was a live bug — worth keeping a test eye on.)
- Modifier options take で (「大盛りで」「わさび抜きで」); object options are counted normally
  (「レジ袋一枚」「お箸一つ」).
- Lines join with と, and endings rotate between ください / お願いします / もらえますか with
  openers すみません / あのー / えーと.
- Counters are chosen to be what a person would actually say: おでん一つ, not おでん一点.

Stage 8 of every venue is a **「聞き取り」 (listening-only) stage** — no bubble at all, audio only.
That's the real exam, and it's where the game stops being a reading test.

### The floor is always oversubscribed

The single most important balance rule: **more customers arrive than anyone can serve.** Arrival
gaps are not hand-drawn, they are derived — the stage works out how long one order takes quick
hands (`420 ms` to read, `430 ms` a tap, one tap per unit plus one to hand the tray over) and then
sends customers *faster than that*, from ×1.1 on stage 1 to ×1.6 on stage 8.

Everything else follows from it:

- **Score measures skill.** When the floor empties, a beginner and an expert both serve everyone
  and finish within 2% of each other — the score stops meaning anything and 3★ becomes
  unreachable by design. An early build had exactly that bug: rookie ¥5,872, ace ¥5,969.
- **Thinking is safe, dithering is expensive.** Customers queue behind the noren without losing
  patience, so taking ten seconds to sound out 「六杯」 costs you a customer you never met — not
  the one you were halfway through. That is why patience could be made *more* generous (26 s → 14 s
  rather than 22 s → 9 s) at the same time as demand went up.
- **The gauge is visible.** `のれん N人待ち` in the HUD is the pressure read-out.

### Four people wait, the rest walk on

The queue is capped at four. Past that, arrivals take one look at the line and walk on — no
penalty, they were never served. Without the cap the door gauge read `9+` from the second minute
of every shift: a number that cannot be acted on and tells the player nothing. Capped, it sits at
3–4 and reads as *a busy pub*, which is the fantasy. The result screen reports how many walked on,
because that number is the headroom left on the table.

### Targets are measured, not guessed

`src/game/targets.ts` is generated. `npm run calibrate` replays all 48 stages eight times each with
a simulated **reference player** (knows the words, ~2 taps a second, slips on one order in ten) and
writes down what they earn. That number *is* the 目標 (the 2★ line); 1★ is 45% of it and 3★ is 125%.

The three simulated players are **anchored to a real first play**, not invented. The first human
to play scored ¥6,997 on ramen stage 1; the rookie model reproduces that within 4%. That anchor
mattered: the original models were all faster than a real beginner, so the ladder sat about twice
too high and that genuine first shift earned **zero stars** — stage 2 stayed locked after a real
person played the game properly. The stars now read:

| Star | Line | Who clears it |
|---|---|---|
| ★ | 0.40 × 目標 | a first-timer who kept the shop open |
| ★★ | the 目標 itself | someone who knows the venue's words |
| ★★★ | 1.35 × 目標 | fast and accurate |

Saved stars are re-derived from the player's best takings every time the game loads, so a rebalance
never leaves someone locked out of a stage they have in fact cleared.

`npm run balance` then plays every stage as three archetypes and prints which star each lands on:

```
  s1 目標 ¥ 20700 | rookie ¥ 11020 ★ | reference ¥ 20737 ★★ | ace ¥ 34953 ★★★
```

A healthy ladder reads rookie ★ / reference ★★ / ace ★★★ through the first four stages, with the
beginner expected to fall away from stage 5 on. All 48 stages currently read clean.

Two earlier attempts failed and are worth remembering: an analytic formula over average prices
produced targets that **no perfect run could reach** (101–104% of a shift's maximum revenue), and a
tip-based quality spread couldn't separate players either, because when everyone serves everyone,
tips differ by only a few per cent. Throughput is the only honest differentiator.

### Endless modes

- **ラッシュアワー Rush Hour** — endless, patience shrinks every 30 s, leaderboard per venue.
- **常連 Regulars** — only your weakest 12 words, infinite patience, pure drill.

---

## 4. The two-player system (zero backend, zero cost)

You and your partner play on **separate phones** with **no server**, using
**deterministic seeded shifts**.

Every shift is generated from a single integer seed. Same seed → byte-identical shift: same
customers, same orders, same arrival times, same patience. So a score is comparable if and only if
the seed matches.

### Challenge codes

Finish a shift → the game mints a code:

```
IZ2-4K9FQ3-1240
 │    │       └── your score
 │    └────────── venue + stage + seed (base36)
 └─────────────── format version
```

Paste it in LINE / WhatsApp / iMessage. Your partner opens the game, hits **挑戦 Challenge**, pastes
the code, and plays **the exact same shift** with your score as a **ghost bar** creeping along the
top of their screen in real time. Beating it mid-shift gives a 「追い越した！」 flash.

A code is also a link: `…/izakaya-rush/?c=IZ2-4K9FQ3-1240`. Tap it in chat → the PWA opens straight
into the challenge. **This is the whole multiplayer system.** It costs nothing to run and works on
aeroplane mode.

### Head-to-head board

Imported codes are stored locally, so the home screen keeps a running rivalry:

```
    YOU  ━━━━━━━━━━━━━━  7 wins
   HER   ━━━━━━━━━━━━━━━━━━━━━  11 wins     😤
```

---

## 5. The viral hook: 今日のシフト (Daily Shift)

One shift per calendar day, seeded from the UTC date, **identical for every player on Earth**.
Venue and stage rotate on a weekly cycle. One attempt. Then you get a share card:

```
居酒屋ラッシュ #412  ★★☆
¥6,340 · 11/13 served · 🔥x7

🟩🟩🟨🟩🟩🟥🟩🟩🟩🟨🟩🟩🟥
counters 9/11 · listening-only

izakaya-rush.app
```

Emoji grid = per-customer result (🟩 perfect / 🟨 slow / 🟥 wrong or walked out). Spoiler-free,
instantly legible, and it posts cleanly to X / Threads / Discord. It's the Wordle mechanic applied
to Japanese listening: one shared puzzle a day, a bragging-rights grid, and a number your friends
can beat.

---

## 6. Feel / juice

Learning games die when they feel like homework, so the budget goes into:

- **Audio first.** Order is spoken before the bubble renders. Tap the bubble to hear it again —
  unlimited replays, but the clock is running, so replaying costs you money.
- **Customer archetypes** with different voices and patience:
  サラリーマン (fast, impatient, orders beer), 学生 (slow, cheap, big orders),
  おばあちゃん (very patient, mumbles — slower speech rate), 観光客 (weird accent, simple orders),
  常連 (regular — orders 「いつもの」 and you must *remember* their usual from last time).
- **The lantern.** Combo lights the 提灯 at the top of the screen; at 🔥x5 the whole bar warms up.
- **WebAudio SFX**, synthesised at runtime (no audio files to download): tile tap, correct chime,
  angry buzz, door chime 「いらっしゃいませ」.
- **Haptics** on iOS where available.

---

## 7. Technical shape

| Concern | Decision |
|---|---|
| Stack | Vite + React 19 + TypeScript, no game engine |
| Rendering | Plain DOM + CSS transforms. 60 fps is trivial at this element count, and DOM gives free text layout for Japanese. |
| State | Mutable engine object + `useSyncExternalStore`. No immutable churn in the rAF loop. |
| Audio | `speechSynthesis` with a `ja-JP` voice (Kyoko on iOS, free, on-device). SFX via `AudioContext` oscillators. Zero audio assets. |
| Speech text | TTS is fed the **kana** reading, not the kanji, so counter readings are guaranteed correct (二杯 → にはい, never にばい). |
| Persistence | `localStorage` per profile: progress, ★, mastery scores, rivalry record. |
| Offline | `vite-plugin-pwa` precaches the whole app. Fully playable on a plane. |
| Hosting | Static. GitHub Pages / Netlify / Cloudflare Pages — **$0 forever**. |
| iPhone | `100dvh`, `viewport-fit=cover`, safe-area insets, `user-scalable=no`, `apple-mobile-web-app-capable`. Installs to Home Screen with its own icon and no browser chrome. |

### Why not Expo

Expo Web ships React Native Web, which costs ~100 KB of shim to give us worse text layout for
Japanese, worse CSS animation, and a `<Text>`/`<View>` abstraction we don't need — the game is a
DOM app. The PWA result on iPhone is identical. If the game ever justifies an App Store build,
the game logic in `src/game/` is pure TypeScript with no DOM dependency and ports in an afternoon.

---

## 8. Roadmap beyond v1

- **おまかせ mode** — the customer says 「おまかせで」 and you must build a *plausible* order; scored
  on category fit, not exact match.
- **Kitchen chain** — some items need cooking: tap 🍳, wait, plate it. Adds real time-management.
- **Keigo layer** — your own replies become the input: pick the right 敬語 response to
  「お会計お願いします」.
- **Custom word packs** — import a CSV of your own vocab and the game builds a venue around it.
  This is the feature that makes it useful to every Japanese learner, not just ours.
- **Community daily** — if there's ever a reason to pay for a server: a global daily leaderboard.
