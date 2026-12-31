/**
 * ປະໂຫຍກ — the words that are not nouns.
 *
 * The study section teaches 162 things you can carry on a tray. None of them
 * is a sentence. A customer says 「すみません、ビールを二杯ください」and a
 * learner who knows ビール still only catches ビール: the frame around it —
 * the opener, the を, the ください — is doing the grammatical work and has
 * never been taught anywhere in the app.
 *
 * So this file is the frame. Every string here is one the generator can
 * actually say (see orderGen.ts) or one the shift screen actually prints, and
 * `npm run phrase-check` fails if that stops being true. Teaching a phrase the
 * game never uses would be worse than teaching nothing.
 *
 * Meanings are in Lao. Readings are generated from the kana by laoKana.ts, the
 * same as everywhere else — nothing here stores a transliteration.
 */

export interface Phrase {
  id: string
  ja: string
  /** reading — fed to the speech synthesiser, and to the Lao reading line */
  kana: string
  romaji: string
  /** ຄວາມໝາຍ */
  lo: string
  en: string
  /** when you hear it, in English; the Lao line above carries the meaning */
  note?: string
}

const P = (
  id: string,
  ja: string,
  kana: string,
  romaji: string,
  lo: string,
  en: string,
  note?: string,
): Phrase => ({ id, ja, kana, romaji, lo, en, note })

/* ------------------------------------------------------------------ *
 * The sentence shapes
 *
 * Shown as slots rather than as a rule, because the thing a learner has to
 * do is hear where one part ends and the next begins. The example in each
 * slot is a real item from the game.
 * ------------------------------------------------------------------ */

export type SlotKind = 'opener' | 'item' | 'particle' | 'count' | 'ending'

export interface PatternSlot {
  ja: string
  kana: string
  kind: SlotKind
  /** what this slot *is*, in Lao */
  lo: string
  en: string
}

export interface Pattern {
  id: string
  title: string
  loTitle: string
  slots: PatternSlot[]
  /** the whole sentence, translated */
  lo: string
  en: string
}

export const ORDER_PATTERN: Pattern = {
  id: 'polite',
  title: '注文のかたち',
  loTitle: 'ຮູບປະໂຫຍກຕອນສັ່ງເຄື່ອງ',
  slots: [
    { ja: 'すみません、', kana: 'すみません、', kind: 'opener', lo: 'ຄຳເອີ້ນ', en: 'getting your attention' },
    { ja: 'ビール', kana: 'ビール', kind: 'item', lo: 'ສິ່ງທີ່ຢາກໄດ້', en: 'the thing' },
    { ja: 'を', kana: 'を', kind: 'particle', lo: 'ຊີ້ວ່າ “ສິ່ງນີ້”', en: 'marks it' },
    { ja: '二杯', kana: 'にはい', kind: 'count', lo: 'ຈຳນວນ + ລັກສະນະນາມ', en: 'how many' },
    { ja: 'ください', kana: 'ください', kind: 'ending', lo: 'ຄຳຂໍ', en: 'please' },
  ],
  lo: 'ຂໍໂທດເດີ້, ຂໍເບຍສອງຈອກແດ່',
  en: 'Excuse me — two beers, please.',
}

export const KITCHEN_PATTERN: Pattern = {
  id: 'kitchen',
  title: '厨房のかたち',
  loTitle: 'ຮູບປະໂຫຍກໃນເຮືອນຄົວ',
  slots: [
    { ja: '次、', kana: 'つぎ、', kind: 'opener', lo: 'ຄຳເອີ້ນ', en: 'getting your attention' },
    { ja: '長ねぎ', kana: 'ながねぎ', kind: 'item', lo: 'ສິ່ງທີ່ສັ່ງ', en: 'the thing' },
    { ja: 'を', kana: 'を', kind: 'particle', lo: 'ຊີ້ວ່າ “ສິ່ງນີ້”', en: 'marks it' },
    { ja: '二本', kana: 'にほん', kind: 'count', lo: 'ຈຳນວນ + ລັກສະນະນາມ', en: 'how many' },
    { ja: '持ってきて', kana: 'もってきて', kind: 'ending', lo: 'ຄຳກິລິຍາ — ໃຫ້ເຮັດຫຍັງ', en: 'the verb — what to do' },
  ],
  lo: 'ຕໍ່ໄປ, ເອົາຕົ້ນຜັກບົ່ວໃຫຍ່ສອງຕົ້ນມາໃຫ້ແດ່',
  en: 'Next — bring me two spring onions.',
}

/* ------------------------------------------------------------------ *
 * 丁寧 — the shop register
 * ------------------------------------------------------------------ */

export const POLITE_OPENERS: Phrase[] = [
  P('p_sumimasen', 'すみません、', 'すみません、', 'sumimasen', 'ຂໍໂທດເດີ້', 'excuse me',
    'The safe one. Works to call a waiter, to apologise, to squeeze past someone.'),
  P('p_anoo', 'あのー、', 'あのー、', 'anō', 'ນີ້ແດ່... (ເອີ້ນຄົນ)', 'um, excuse me…',
    'Softer than すみません — someone working up to asking.'),
  P('p_eeto', 'えーと、', 'えーと、', 'ēto', 'ເອີ... (ກຳລັງຄິດ)', 'er, let me see…',
    'Not calling you — thinking. The order is still coming.'),
]

export const PARTICLES: Phrase[] = [
  P('pt_wo', 'を', 'を', 'o', 'ຊີ້ວ່າ “ສິ່ງນີ້ແຫຼະ”', 'marks the thing being asked for',
    'Comes before the number, never after the counter. 「ビールを二杯」, never 「ビール二杯を」.'),
  P('pt_to', 'と', 'と', 'to', 'ແລະ (ເຊື່ອມສອງສິ່ງ)', 'and — joins two items',
    'Two things in one order: 「ビールを二杯とご飯を一つ」. Hear it and expect a second item.'),
  P('pt_de', 'で', 'で', 'de', 'ແບບ... (ບອກວິທີ, ບໍ່ແມ່ນສິ່ງຂອງ)', 'as / make it that way',
    'For how, not what: 「大盛りで」make it large, 「わさび抜きで」hold the wasabi. No counter follows.'),
]

export const POLITE_ENDINGS: Phrase[] = [
  P('e_kudasai', 'ください', 'ください', 'kudasai', 'ຂໍ...ແດ່', 'please (give me)',
    'The plain request. Most orders end here.'),
  P('e_onegai', 'お願いします', 'おねがいします', 'onegai shimasu', 'ລົບກວນແດ່ / ຂໍຝາກ', 'please — a shade politer',
    'Literally "I make a request of you". Interchangeable with ください in a shop.'),
  P('e_moraemasu', 'もらえますか', 'もらえますか', 'moraemasu ka', 'ຂໍໄດ້ບໍ່?', 'could I get…?',
    'A question, so the voice rises at the end. Same meaning, gentler.'),
]

/* ------------------------------------------------------------------ *
 * 厨房 — the chef register
 * ------------------------------------------------------------------ */

export const KITCHEN_OPENERS_PHRASES: Phrase[] = [
  P('k_oi', 'おい、', 'おい、', 'oi', 'ເຮ້ຍ! (ບໍ່ສຸພາບ)', 'oi —',
    'Blunt. A boss says it to you; you do not say it back.'),
  P('k_tsugi', '次、', 'つぎ、', 'tsugi', 'ຕໍ່ໄປ', 'next —',
    'He has finished with the last thing. Another order is coming now.'),
  P('k_chotto', 'ちょっと、', 'ちょっと、', 'chotto', 'ນີ້ແດ່ / ບຶດໜຶ່ງ', 'hey, a second —',
    'The same ちょっと that means "a little". Here it just means "oi", politely.'),
]

export const KITCHEN_VERBS: Phrase[] = [
  P('k_mottekite', '持ってきて', 'もってきて', 'motte kite', 'ເອົາມາໃຫ້ແດ່', 'bring it here',
    '持つ hold + 来る come. Hold it and come — bring it.'),
  P('k_dashite', '出して', 'だして', 'dashite', 'ເອົາອອກມາ', 'get it out',
    'Out of the fridge, out of the store cupboard. The thing exists, go and produce it.'),
  P('k_totte', '取って', 'とって', 'totte', 'ສົ່ງໃຫ້ແດ່', 'pass it to me',
    'It is within reach. Pick it up and hand it over.'),
  P('k_choudai', 'ちょうだい', 'ちょうだい', 'chōdai', 'ຂໍແດ່ (ແບບກັນເອງ)', 'gimme',
    'The casual ください. Family, friends, and a chef who has known you a while.'),
  P('k_youishite', '用意して', 'よういして', 'yōi shite', 'ກະກຽມໄວ້', 'get it ready',
    'Not "bring it" — "have it standing by". 用意 is preparation.'),
]

/* ------------------------------------------------------------------ *
 * シフトの声 — what the shift itself says to you
 *
 * These are not orders and cannot be served. They are the four or five
 * strings a player reads every single shift without ever being told what
 * they mean, which is a strange thing to leave untranslated.
 * ------------------------------------------------------------------ */

export const SHIFT_VOICES: Phrase[] = [
  P('v_irasshai', 'いらっしゃいませ！', 'いらっしゃいませ！', 'irasshaimase', 'ຍິນດີຕ້ອນຮັບ!', 'welcome!',
    'On the countdown, as the doors open. The shop says it to the customer — you never say it to staff.'),
  P('v_shikomi', '仕込み、始めるぞ！', 'しこみ、はじめるぞ！', 'shikomi, hajimeru zo', 'ຕຽມເຄື່ອງ, ເລີ່ມເລີຍ!', 'prep — here we go!',
    'The kitchen version of the same moment. 仕込み is the prep done before service.'),
  P('v_arigatou', 'ありがとう！', 'ありがとう！', 'arigatō', 'ຂອບໃຈ!', 'thanks!',
    'You served them what they asked for.'),
  P('v_mouii', 'もういい！', 'もういい！', 'mō ii', 'ພໍແລ້ວ! (ບໍ່ຖ້າແລ້ວ)', "that's it — forget it!",
    'Patience ran out. Literally "already enough" — they are leaving.'),
  P('v_yoshi', 'よし！', 'よし！', 'yoshi', 'ດີ! ໄດ້ແລ້ວ!', 'good!',
    'The chef is satisfied. As warm as the kitchen gets.'),
  P('v_osoi', '遅い！', 'おそい！', 'osoi', 'ຊ້າ!', 'too slow!',
    'The kitchen does not walk out. It just tells you.'),
  P('v_kuuseki', '空席', 'くうせき', 'kūseki', 'ບ່ອນນັ່ງຫວ່າງ', 'empty seat',
    'Printed on a seat with nobody in it.'),
  P('v_tesuki', '手すき', 'てすき', 'tesuki', 'ຫວ່າງຢູ່', 'idle, free',
    'The kitchen version: 手 hands + すき free. Nothing on this station yet.'),
]

export interface PhraseGroup {
  id: string
  /** Japanese heading */
  title: string
  loTitle: string
  enTitle: string
  /** one line on what this group is for, in Lao */
  lo: string
  phrases: Phrase[]
}

export interface PhraseSection {
  id: 'order' | 'kitchen' | 'voices'
  tab: string
  title: string
  loTitle: string
  sub: string
  pattern?: Pattern
  groups: PhraseGroup[]
}

export const PHRASE_SECTIONS: PhraseSection[] = [
  {
    id: 'order',
    tab: '🏮 注文',
    title: '注文',
    loTitle: 'ການສັ່ງເຄື່ອງ',
    sub: 'What a customer says',
    pattern: ORDER_PATTERN,
    groups: [
      {
        id: 'openers',
        title: '呼びかけ',
        loTitle: 'ຄຳເອີ້ນ',
        enTitle: 'Getting your attention',
        lo: 'ຄຳທີ່ເວົ້າກ່ອນ — ຍັງບໍ່ທັນສັ່ງ, ພຽງແຕ່ເອີ້ນ.',
        phrases: POLITE_OPENERS,
      },
      {
        id: 'particles',
        title: '助詞',
        loTitle: 'ຄຳຊ່ວຍ',
        enTitle: 'The little words that do the work',
        lo: 'ສັ້ນທີ່ສຸດ ແຕ່ບອກວ່າຄຳໃດເຮັດໜ້າທີ່ຫຍັງ.',
        phrases: PARTICLES,
      },
      {
        id: 'endings',
        title: '文末',
        loTitle: 'ທ້າຍປະໂຫຍກ',
        enTitle: 'How a request ends',
        lo: 'ພາສາຍີ່ປຸ່ນເກັບສ່ວນສຳຄັນໄວ້ທ້າຍສຸດ — ຕ້ອງຟັງໃຫ້ຈົບ.',
        phrases: POLITE_ENDINGS,
      },
    ],
  },
  {
    id: 'kitchen',
    tab: '🔪 厨房',
    title: '厨房',
    loTitle: 'ເຮືອນຄົວ',
    sub: 'What the chef says',
    pattern: KITCHEN_PATTERN,
    groups: [
      {
        id: 'k_openers',
        title: '呼びかけ',
        loTitle: 'ຄຳເອີ້ນ',
        enTitle: 'Getting your attention',
        lo: 'ໃນເຮືອນຄົວບໍ່ມີຄຳສຸພາບ — ມີແຕ່ສັ້ນ ແລະ ໄວ.',
        phrases: KITCHEN_OPENERS_PHRASES,
      },
      {
        id: 'verbs',
        title: '動詞',
        loTitle: 'ຄຳກິລິຍາ',
        enTitle: 'The verb at the end',
        lo: 'ນີ້ແມ່ນຄວາມຕ່າງໃຫຍ່: ລູກຄ້າຂໍ “ສິ່ງຂອງ”, ແຕ່ເຈົ້າຄົວສັ່ງໃຫ້ “ເຮັດ”. ຟັງຄຳສຸດທ້າຍ.',
        phrases: KITCHEN_VERBS,
      },
    ],
  },
  {
    id: 'voices',
    tab: '🔊 店の声',
    title: '店の声',
    loTitle: 'ສຽງໃນຮ້ານ',
    sub: 'What you read every shift',
    groups: [
      {
        id: 'voices',
        title: 'シフトの声',
        loTitle: 'ສຽງໃນຊິບ',
        enTitle: 'Said to you during a shift',
        lo: 'ຄຳເຫຼົ່ານີ້ຂຶ້ນທຸກຮອບ ແຕ່ບໍ່ເຄີຍມີໃຜແປໃຫ້.',
        phrases: SHIFT_VOICES,
      },
    ],
  },
]

export const ALL_PHRASES: Phrase[] = PHRASE_SECTIONS.flatMap((s) =>
  s.groups.flatMap((g) => g.phrases),
)

/** The whole example sentence of a pattern, as the synthesiser should say it. */
export function patternSpeech(pattern: Pattern): string {
  return pattern.slots.map((s) => s.kana).join('')
}

export function patternJa(pattern: Pattern): string {
  return pattern.slots.map((s) => s.ja).join('')
}
