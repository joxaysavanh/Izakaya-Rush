/**
 * かな → ອັກສອນລາວ — a Lao reading line for Japanese kana.
 *
 * This is a *pronunciation aid*, not a reversible romanisation. It exists so a
 * Lao speaker who cannot yet read kana, and who finds `shōyu rāmen` just as
 * foreign as しょうゆラーメン, can still get the sound of a word out of their
 * own alphabet. It sits under the kana, never instead of it — the kana is what
 * they are here to learn.
 *
 * Choices worth knowing about, because they are deliberate and lossy:
 *
 *  - Aspiration carries the voicing contrast, the way Thai and Lao normally
 *    transcribe Japanese: か is ຄະ (aspirated) and が is ກະ (plain), た is ທະ
 *    and だ is ດະ. Lao has no /g/ or /dz/, so this is the closest honest pair.
 *  - Palatals collapse onto the letters Lao already has: し/しゃ → ສ, ち/ちゃ →
 *    ຈ, じ/じゃ → ຊ, に+glide → ຍ. So しょ and そ both read ໂສະ. A real
 *    collision, and a rare one.
 *  - Other consonants keep the glide the Tai way, through the ຽ vowels: きゃ →
 *    ຄຽ, きゅ → ຄິວ, ぎょ → ກຽວ. ぎょうざ comes out ກຽວຊະ, which is very close
 *    to the ກ່ຽວຊ່າ a Lao speaker already says.
 *  - つ and す are both ສຸ. Lao has no /ts/.
 *  - ん picks its nasal from what follows, as Lao spelling would: ງ by default,
 *    ນ before coronals, ມ before labials. ラーメン → ລາເມັງ.
 *  - っ becomes a final stop on the syllable before it: ດ, ກ or ບ.
 *
 * Long vowels are the one thing it is strict about, because that is where a
 * beginner actually loses the word: ー, おう/うう, えい and おお all lengthen.
 */

type Vowel = 'a' | 'i' | 'u' | 'e' | 'o' | 'ya' | 'yu' | 'yo'

/** [before the consonant, after it] — Lao vowels wrap, so both halves matter. */
interface Shape {
  short: [string, string]
  long: [string, string]
  /** short form when a final consonant follows (ん, っ) */
  shortCoda: [string, string]
  longCoda: [string, string]
}

const VOWELS: Record<Vowel, Shape> = {
  a: { short: ['', 'ະ'], long: ['', 'າ'], shortCoda: ['', 'ັ'], longCoda: ['', 'າ'] },
  i: { short: ['', 'ິ'], long: ['', 'ີ'], shortCoda: ['', 'ິ'], longCoda: ['', 'ີ'] },
  u: { short: ['', 'ຸ'], long: ['', 'ູ'], shortCoda: ['', 'ຸ'], longCoda: ['', 'ູ'] },
  e: { short: ['ເ', 'ະ'], long: ['ເ', ''], shortCoda: ['ເ', 'ັ'], longCoda: ['ເ', ''] },
  o: { short: ['ໂ', 'ະ'], long: ['ໂ', ''], shortCoda: ['', 'ົ'], longCoda: ['ໂ', ''] },
  ya: { short: ['', 'ຽ'], long: ['', 'ຽ'], shortCoda: ['', 'ຽ'], longCoda: ['', 'ຽ'] },
  yu: { short: ['', 'ິວ'], long: ['', 'ິວ'], shortCoda: ['', 'ິວ'], longCoda: ['', 'ິວ'] },
  yo: { short: ['', 'ຽວ'], long: ['', 'ຽວ'], shortCoda: ['', 'ຽວ'], longCoda: ['', 'ຽວ'] },
}

/** kana -> [Lao consonant letter, vowel] */
const MORA: Record<string, [string, Vowel]> = {
  あ: ['ອ', 'a'], い: ['ອ', 'i'], う: ['ອ', 'u'], え: ['ອ', 'e'], お: ['ອ', 'o'],
  か: ['ຄ', 'a'], き: ['ຄ', 'i'], く: ['ຄ', 'u'], け: ['ຄ', 'e'], こ: ['ຄ', 'o'],
  が: ['ກ', 'a'], ぎ: ['ກ', 'i'], ぐ: ['ກ', 'u'], げ: ['ກ', 'e'], ご: ['ກ', 'o'],
  さ: ['ສ', 'a'], し: ['ສ', 'i'], す: ['ສ', 'u'], せ: ['ສ', 'e'], そ: ['ສ', 'o'],
  ざ: ['ຊ', 'a'], じ: ['ຊ', 'i'], ず: ['ຊ', 'u'], ぜ: ['ຊ', 'e'], ぞ: ['ຊ', 'o'],
  た: ['ທ', 'a'], ち: ['ຈ', 'i'], つ: ['ສ', 'u'], て: ['ທ', 'e'], と: ['ທ', 'o'],
  だ: ['ດ', 'a'], ぢ: ['ຊ', 'i'], づ: ['ຊ', 'u'], で: ['ດ', 'e'], ど: ['ດ', 'o'],
  な: ['ນ', 'a'], に: ['ນ', 'i'], ぬ: ['ນ', 'u'], ね: ['ນ', 'e'], の: ['ນ', 'o'],
  は: ['ຮ', 'a'], ひ: ['ຮ', 'i'], ふ: ['ຟ', 'u'], へ: ['ຮ', 'e'], ほ: ['ຮ', 'o'],
  ば: ['ບ', 'a'], び: ['ບ', 'i'], ぶ: ['ບ', 'u'], べ: ['ບ', 'e'], ぼ: ['ບ', 'o'],
  ぱ: ['ພ', 'a'], ぴ: ['ພ', 'i'], ぷ: ['ພ', 'u'], ぺ: ['ພ', 'e'], ぽ: ['ພ', 'o'],
  ま: ['ມ', 'a'], み: ['ມ', 'i'], む: ['ມ', 'u'], め: ['ມ', 'e'], も: ['ມ', 'o'],
  や: ['ຢ', 'a'], ゆ: ['ຢ', 'u'], よ: ['ຢ', 'o'],
  ら: ['ລ', 'a'], り: ['ລ', 'i'], る: ['ລ', 'u'], れ: ['ລ', 'e'], ろ: ['ລ', 'o'],
  わ: ['ວ', 'a'], ゐ: ['ວ', 'i'], ゑ: ['ວ', 'e'], を: ['ອ', 'o'],
  ゔ: ['ວ', 'u'],
}

/** i-row kana whose Lao letter is already palatal, so ゃゅょ needs no glide. */
const PALATAL: Record<string, string> = { し: 'ສ', ち: 'ຈ', じ: 'ຊ', ぢ: 'ຊ', に: 'ຍ' }

const SMALL_VOWEL: Record<string, Vowel> = { ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o' }
const SMALL_GLIDE: Record<string, Vowel> = { ゃ: 'ya', ゅ: 'yu', ょ: 'yo' }
/** the plain vowel a glide collapses to, after a palatal letter */
const GLIDE_PLAIN: Record<Vowel, Vowel> = {
  ya: 'a', yu: 'u', yo: 'o', a: 'a', i: 'i', u: 'u', e: 'e', o: 'o',
}

/** Lao finals, chosen the way Lao spelling chooses them. */
const CORONAL = 'さしすせそざじずぜぞただちつてとだぢづでどなにぬねのらりるれろ'
const LABIAL = 'ばびぶべぼぱぴぷぺぽまみむめも'
const STOP_K = 'かきくけこがぎぐげご'
const STOP_P = 'ぱぴぷぺぽばびぶべぼ'

/** Japanese punctuation, in the shapes a Lao reader expects. */
const PUNCTUATION: Record<string, string> = {
  '、': ', ',
  '。': '.',
  '！': '!',
  '？': '?',
  '・': ' ',
  '　': ' ',
}

function katakanaToHiragana(s: string): string {
  let out = ''
  for (const ch of s) {
    const c = ch.codePointAt(0)!
    // ァ(0x30A1) .. ヶ(0x30F6) map onto ぁ(0x3041) .. ゖ(0x3096)
    out += c >= 0x30a1 && c <= 0x30f6 ? String.fromCodePoint(c - 0x60) : ch
  }
  return out
}

/** Which nasal ん takes, given what follows it. Nothing following means velar. */
function nasalBefore(following: string | undefined): string {
  if (!following) return 'ງ'
  if (CORONAL.includes(following)) return 'ນ'
  if (LABIAL.includes(following)) return 'ມ'
  return 'ງ'
}

function syllable(consonant: string, vowel: Vowel, long: boolean, coda: string): string {
  const shape = VOWELS[vowel]
  const [before, after] = coda ? (long ? shape.longCoda : shape.shortCoda) : long ? shape.long : shape.short
  return before + consonant + after + coda
}

/**
 * The Lao reading of a kana string. Anything it cannot read — kanji, latin,
 * punctuation — is passed through untouched, so a mixed string still renders.
 */
export function laoReading(kana: string): string {
  const src = katakanaToHiragana(kana)
  let out = ''
  let i = 0

  while (i < src.length) {
    const ch = src[i]
    const base = MORA[ch]

    if (!base) {
      // punctuation gets its Lao-script equivalent; anything else passes through
      out += PUNCTUATION[ch] ?? ch
      i += 1
      continue
    }

    let [consonant, vowel] = base
    i += 1

    // ゃゅょ / ぁぃぅぇぉ fuse with the mora before them
    const next = src[i]
    if (next && (SMALL_GLIDE[next] || SMALL_VOWEL[next])) {
      const glide = SMALL_GLIDE[next]
      if (glide) {
        const palatal = PALATAL[ch]
        if (palatal) {
          consonant = palatal
          vowel = GLIDE_PLAIN[glide]
        } else {
          vowel = glide
        }
      } else {
        vowel = SMALL_VOWEL[next]
      }
      i += 1
    }

    // long vowels: ー, おう/うう, えい, おお
    let long = false
    const after = src[i]
    if (after === 'ー') {
      long = true
      i += 1
    } else if (
      (after === 'う' && (vowel === 'o' || vowel === 'u' || vowel === 'yo' || vowel === 'yu')) ||
      (after === 'お' && vowel === 'o') ||
      (after === 'い' && (vowel === 'e' || vowel === 'i'))
    ) {
      long = true
      i += 1
    }

    // ん and っ become a final consonant on this syllable
    let coda = ''
    /** a nasal that could not fit, because the syllable already has a final */
    let spare = ''
    if (src[i] === 'ん') {
      coda = nasalBefore(src[i + 1])
      i += 1
    } else if (src[i] === 'っ') {
      const following = src[i + 1]
      coda = following && STOP_K.includes(following) ? 'ກ' : following && STOP_P.includes(following) ? 'ບ' : 'ດ'
      i += 1
    } else if (src[i] === 'い' && vowel === 'a' && !long) {
      // あい is a glide in speech, and -າຍ is how Lao writes it
      long = true
      coda = 'ຍ'
      i += 1
      if (src[i] === 'ん') {
        // ワイン: one Lao syllable takes one final, so the ん trails after it
        spare = nasalBefore(src[i + 1])
        i += 1
      }
    }

    out += syllable(consonant, vowel, long, coda) + spare
  }

  return out
}
