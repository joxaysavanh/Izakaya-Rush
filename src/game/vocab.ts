import type { CounterId } from './counters'

export type ItemKind = 'food' | 'drink' | 'goods' | 'option'

export interface VocabItem {
  id: string
  /** what the bubble shows */
  ja: string
  /** reading — fed to the speech synthesiser, shown as furigana */
  kana: string
  romaji: string
  en: string
  icon: string
  /** the counter this item is normally ordered with */
  counter: CounterId
  /** yen */
  price: number
  kind: ItemKind
}

const I = (
  id: string,
  ja: string,
  kana: string,
  romaji: string,
  en: string,
  icon: string,
  counter: CounterId,
  price: number,
  kind: ItemKind,
): VocabItem => ({ id, ja, kana, romaji, en, icon, counter, price, kind })

/* ------------------------------------------------------------------ *
 * 屋台ラーメン — Ramen stall
 * ------------------------------------------------------------------ */
const RAMEN: VocabItem[] = [
  I('shoyu_ramen', '醤油ラーメン', 'しょうゆラーメン', 'shōyu rāmen', 'soy sauce ramen', '🍜', 'hai', 800, 'food'),
  I('miso_ramen', '味噌ラーメン', 'みそラーメン', 'miso rāmen', 'miso ramen', '🍲', 'hai', 850, 'food'),
  I('shio_ramen', '塩ラーメン', 'しおラーメン', 'shio rāmen', 'salt ramen', '🥣', 'hai', 800, 'food'),
  I('tonkotsu_ramen', '豚骨ラーメン', 'とんこつラーメン', 'tonkotsu rāmen', 'pork bone ramen', '🍜', 'hai', 900, 'food'),
  I('tsukemen', 'つけ麺', 'つけめん', 'tsukemen', 'dipping noodles', '🍝', 'hai', 900, 'food'),
  I('gyoza', '餃子', 'ぎょうざ', 'gyōza', 'dumplings', '🥟', 'sara', 400, 'food'),
  I('chahan', 'チャーハン', 'チャーハン', 'chāhan', 'fried rice', '🍚', 'sara', 600, 'food'),
  I('gohan', 'ご飯', 'ごはん', 'gohan', 'rice', '🍙', 'tsu', 200, 'food'),
  I('chashu', 'チャーシュー', 'チャーシュー', 'chāshū', 'braised pork slices', '🥓', 'mai', 300, 'food'),
  I('ajitama', '味玉', 'あじたま', 'ajitama', 'seasoned egg', '🥚', 'ko', 120, 'food'),
  I('menma', 'メンマ', 'メンマ', 'menma', 'bamboo shoots', '🎋', 'tsu', 150, 'food'),
  I('nori', '海苔', 'のり', 'nori', 'seaweed sheet', '🟩', 'mai', 100, 'food'),
  I('negi', 'ねぎ', 'ねぎ', 'negi', 'spring onion', '🌿', 'tsu', 100, 'food'),
  I('corn', 'コーン', 'コーン', 'kōn', 'sweetcorn', '🌽', 'tsu', 150, 'food'),
  I('butter', 'バター', 'バター', 'batā', 'butter', '🧈', 'ko', 150, 'food'),
  I('karaage', '唐揚げ', 'からあげ', 'karaage', 'fried chicken', '🍗', 'ko', 450, 'food'),
  I('ramen_beer', 'ビール', 'ビール', 'bīru', 'beer', '🍺', 'hai', 500, 'drink'),
  I('ocha', 'お茶', 'おちゃ', 'ocha', 'green tea', '🍵', 'hai', 150, 'drink'),
  I('mizu', 'お水', 'おみず', 'omizu', 'water', '💧', 'hai', 0, 'drink'),
  I('kaedama', '替え玉', 'かえだま', 'kaedama', 'extra noodles', '➕', 'tsu', 150, 'option'),
  I('oomori', '大盛り', 'おおもり', 'ōmori', 'large portion', '📈', 'tsu', 150, 'option'),
]

/* ------------------------------------------------------------------ *
 * 居酒屋 — Izakaya
 * ------------------------------------------------------------------ */
const IZAKAYA: VocabItem[] = [
  I('nama_beer', '生ビール', 'なまビール', 'nama bīru', 'draft beer', '🍺', 'hai', 550, 'drink'),
  I('bin_beer', '瓶ビール', 'びんビール', 'bin bīru', 'bottled beer', '🍻', 'hon', 600, 'drink'),
  I('nihonshu', '日本酒', 'にほんしゅ', 'nihonshu', 'sake', '🍶', 'hai', 700, 'drink'),
  I('atsukan', '熱燗', 'あつかん', 'atsukan', 'hot sake', '♨️', 'hai', 700, 'drink'),
  I('reishu', '冷酒', 'れいしゅ', 'reishu', 'cold sake', '🧊', 'hai', 800, 'drink'),
  I('shochu', '焼酎', 'しょうちゅう', 'shōchū', 'shochu', '🥃', 'hai', 500, 'drink'),
  I('highball', 'ハイボール', 'ハイボール', 'haibōru', 'whisky highball', '🥤', 'hai', 480, 'drink'),
  I('lemon_sour', 'レモンサワー', 'レモンサワー', 'remon sawā', 'lemon sour', '🍋', 'hai', 450, 'drink'),
  I('umeshu', '梅酒', 'うめしゅ', 'umeshu', 'plum wine', '🍑', 'hai', 500, 'drink'),
  I('oolong', 'ウーロン茶', 'ウーロンちゃ', 'ūron cha', 'oolong tea', '🫖', 'hai', 300, 'drink'),
  I('cola', 'コーラ', 'コーラ', 'kōra', 'cola', '🥤', 'hai', 300, 'drink'),
  I('ginger_ale', 'ジンジャーエール', 'ジンジャーエール', 'jinjā ēru', 'ginger ale', '🫚', 'hai', 300, 'drink'),
  I('wine', 'ワイン', 'ワイン', 'wain', 'wine', '🍷', 'hai', 600, 'drink'),
  I('edamame', '枝豆', 'えだまめ', 'edamame', 'edamame', '🫛', 'sara', 350, 'food'),
  I('hiyayakko', '冷奴', 'ひややっこ', 'hiyayakko', 'cold tofu', '🧊', 'sara', 300, 'food'),
  I('iz_karaage', '唐揚げ', 'からあげ', 'karaage', 'fried chicken', '🍗', 'sara', 500, 'food'),
  I('yakitori', '焼き鳥', 'やきとり', 'yakitori', 'grilled chicken skewer', '🍢', 'hon', 180, 'food'),
  I('kushikatsu', '串カツ', 'くしカツ', 'kushikatsu', 'fried skewer', '🍡', 'hon', 200, 'food'),
  I('dashimaki', 'だし巻き卵', 'だしまきたまご', 'dashimaki tamago', 'rolled omelette', '🍳', 'sara', 450, 'food'),
  I('sashimi', '刺身', 'さしみ', 'sashimi', 'sashimi', '🐟', 'sara', 900, 'food'),
  I('iz_gyoza', '餃子', 'ぎょうざ', 'gyōza', 'dumplings', '🥟', 'sara', 400, 'food'),
  I('motsuni', 'もつ煮', 'もつに', 'motsuni', 'stewed offal', '🍲', 'sara', 480, 'food'),
  I('potato', 'フライドポテト', 'フライドポテト', 'furaido poteto', 'fries', '🍟', 'sara', 380, 'food'),
  I('salad', 'サラダ', 'サラダ', 'sarada', 'salad', '🥗', 'sara', 450, 'food'),
  I('oshinko', 'お新香', 'おしんこ', 'oshinko', 'pickles', '🥒', 'sara', 300, 'food'),
  I('mentaiko', '明太子', 'めんたいこ', 'mentaiko', 'spicy cod roe', '🌶️', 'sara', 500, 'food'),
  I('takowasa', 'たこわさ', 'たこわさ', 'takowasa', 'octopus with wasabi', '🐙', 'sara', 420, 'food'),
  I('yaki_onigiri', '焼きおにぎり', 'やきおにぎり', 'yaki onigiri', 'grilled rice ball', '🍙', 'ko', 250, 'food'),
  I('chazuke', 'お茶漬け', 'おちゃづけ', 'ochazuke', 'rice in tea broth', '🍚', 'tsu', 400, 'food'),
  I('nankotsu', '軟骨', 'なんこつ', 'nankotsu', 'chicken cartilage', '🦴', 'sara', 400, 'food'),
  I('shishamo', 'ししゃも', 'ししゃも', 'shishamo', 'smelt fish', '🐠', 'hon', 150, 'food'),
  I('eihire', 'えいひれ', 'えいひれ', 'eihire', 'dried stingray fin', '🪽', 'sara', 450, 'food'),
]

/* ------------------------------------------------------------------ *
 * 喫茶店 — Kissaten / café
 * ------------------------------------------------------------------ */
const KISSATEN: VocabItem[] = [
  I('hot_coffee', 'ホットコーヒー', 'ホットコーヒー', 'hotto kōhī', 'hot coffee', '☕', 'hai', 450, 'drink'),
  I('ice_coffee', 'アイスコーヒー', 'アイスコーヒー', 'aisu kōhī', 'iced coffee', '🧊', 'hai', 480, 'drink'),
  I('cafe_latte', 'カフェラテ', 'カフェラテ', 'kafe rate', 'cafe latte', '🥛', 'hai', 520, 'drink'),
  I('cappuccino', 'カプチーノ', 'カプチーノ', 'kapuchīno', 'cappuccino', '☕', 'hai', 520, 'drink'),
  I('kocha', '紅茶', 'こうちゃ', 'kōcha', 'black tea', '🫖', 'hai', 450, 'drink'),
  I('milk_tea', 'ミルクティー', 'ミルクティー', 'miruku tī', 'milk tea', '🧋', 'hai', 480, 'drink'),
  I('lemon_tea', 'レモンティー', 'レモンティー', 'remon tī', 'lemon tea', '🍋', 'hai', 480, 'drink'),
  I('matcha_latte', '抹茶ラテ', 'まっちゃラテ', 'matcha rate', 'matcha latte', '🍵', 'hai', 550, 'drink'),
  I('cocoa', 'ココア', 'ココア', 'kokoa', 'hot chocolate', '🍫', 'hai', 480, 'drink'),
  I('orange_juice', 'オレンジジュース', 'オレンジジュース', 'orenji jūsu', 'orange juice', '🍊', 'hai', 450, 'drink'),
  I('cream_soda', 'クリームソーダ', 'クリームソーダ', 'kurīmu sōda', 'melon soda float', '🥤', 'hai', 550, 'drink'),
  I('cheese_cake', 'チーズケーキ', 'チーズケーキ', 'chīzu kēki', 'cheesecake', '🧀', 'ko', 520, 'food'),
  I('short_cake', 'ショートケーキ', 'ショートケーキ', 'shōto kēki', 'strawberry shortcake', '🍰', 'ko', 520, 'food'),
  I('parfait', 'パフェ', 'パフェ', 'pafe', 'parfait', '🍨', 'tsu', 780, 'food'),
  I('purin', 'プリン', 'プリン', 'purin', 'custard pudding', '🍮', 'ko', 400, 'food'),
  I('toast', 'トースト', 'トースト', 'tōsuto', 'toast', '🍞', 'mai', 300, 'food'),
  I('pizza_toast', 'ピザトースト', 'ピザトースト', 'piza tōsuto', 'pizza toast', '🍕', 'mai', 480, 'food'),
  I('napolitan', 'ナポリタン', 'ナポリタン', 'naporitan', 'ketchup spaghetti', '🍝', 'sara', 780, 'food'),
  I('ks_sandwich', 'サンドイッチ', 'サンドイッチ', 'sandoitchi', 'sandwich', '🥪', 'tsu', 580, 'food'),
  I('morning_set', 'モーニングセット', 'モーニングセット', 'mōningu setto', 'morning set', '🍳', 'tsu', 600, 'food'),
  I('anmitsu', 'あんみつ', 'あんみつ', 'anmitsu', 'anmitsu dessert', '🍧', 'tsu', 560, 'food'),
  I('ks_ice', 'アイスクリーム', 'アイスクリーム', 'aisu kurīmu', 'ice cream', '🍦', 'ko', 380, 'food'),
]

/* ------------------------------------------------------------------ *
 * 寿司屋 — Sushi bar
 * ------------------------------------------------------------------ */
const SUSHI: VocabItem[] = [
  I('maguro', 'まぐろ', 'まぐろ', 'maguro', 'tuna', '🍣', 'kan', 200, 'food'),
  I('chutoro', '中トロ', 'ちゅうトロ', 'chūtoro', 'medium fatty tuna', '🍣', 'kan', 400, 'food'),
  I('otoro', '大トロ', 'おおトロ', 'ōtoro', 'fatty tuna belly', '🍣', 'kan', 600, 'food'),
  I('salmon', 'サーモン', 'サーモン', 'sāmon', 'salmon', '🐟', 'kan', 180, 'food'),
  I('ebi', 'えび', 'えび', 'ebi', 'prawn', '🍤', 'kan', 180, 'food'),
  I('ika', 'いか', 'いか', 'ika', 'squid', '🦑', 'kan', 160, 'food'),
  I('tako', 'たこ', 'たこ', 'tako', 'octopus', '🐙', 'kan', 160, 'food'),
  I('anago', 'あなご', 'あなご', 'anago', 'conger eel', '🍣', 'kan', 280, 'food'),
  I('unagi', 'うなぎ', 'うなぎ', 'unagi', 'freshwater eel', '🍱', 'kan', 350, 'food'),
  I('su_tamago', '玉子', 'たまご', 'tamago', 'egg', '🥚', 'kan', 120, 'food'),
  I('ikura', 'いくら', 'いくら', 'ikura', 'salmon roe', '🟠', 'kan', 400, 'food'),
  I('uni', 'うに', 'うに', 'uni', 'sea urchin', '🟡', 'kan', 600, 'food'),
  I('hotate', 'ほたて', 'ほたて', 'hotate', 'scallop', '🐚', 'kan', 250, 'food'),
  I('hamachi', 'はまち', 'はまち', 'hamachi', 'yellowtail', '🍣', 'kan', 220, 'food'),
  I('aji', 'あじ', 'あじ', 'aji', 'horse mackerel', '🐟', 'kan', 180, 'food'),
  I('saba', 'さば', 'さば', 'saba', 'mackerel', '🐟', 'kan', 180, 'food'),
  I('kanpachi', 'かんぱち', 'かんぱち', 'kanpachi', 'amberjack', '🍣', 'kan', 240, 'food'),
  I('negitoro', 'ねぎとろ巻き', 'ねぎとろまき', 'negitoro maki', 'minced tuna roll', '🍥', 'hon', 320, 'food'),
  I('kappa', 'かっぱ巻き', 'かっぱまき', 'kappa maki', 'cucumber roll', '🥒', 'hon', 220, 'food'),
  I('tekka', '鉄火巻き', 'てっかまき', 'tekka maki', 'tuna roll', '🍥', 'hon', 320, 'food'),
  I('chawanmushi', '茶碗蒸し', 'ちゃわんむし', 'chawanmushi', 'savoury egg custard', '🍲', 'tsu', 380, 'food'),
  I('misoshiru', 'みそ汁', 'みそしる', 'misoshiru', 'miso soup', '🥣', 'hai', 200, 'food'),
  I('agari', 'あがり', 'あがり', 'agari', 'green tea (sushi slang)', '🍵', 'hai', 0, 'drink'),
  I('gari', 'ガリ', 'ガリ', 'gari', 'pickled ginger', '🫚', 'sara', 0, 'food'),
  I('wasabi_nuki', 'わさび抜き', 'わさびぬき', 'wasabi nuki', 'no wasabi', '🚫', 'tsu', 0, 'option'),
]

/* ------------------------------------------------------------------ *
 * パン屋 — Bakery
 * ------------------------------------------------------------------ */
const BAKERY: VocabItem[] = [
  I('shokupan', '食パン', 'しょくパン', 'shokupan', 'sliced white loaf', '🍞', 'kin', 320, 'food'),
  I('anpan', 'あんパン', 'あんパン', 'anpan', 'red bean bun', '🥯', 'ko', 160, 'food'),
  I('cream_pan', 'クリームパン', 'クリームパン', 'kurīmu pan', 'custard bun', '🥐', 'ko', 170, 'food'),
  I('melon_pan', 'メロンパン', 'メロンパン', 'meron pan', 'melon bun', '🍈', 'ko', 180, 'food'),
  I('curry_pan', 'カレーパン', 'カレーパン', 'karē pan', 'curry bun', '🥟', 'ko', 200, 'food'),
  I('croissant', 'クロワッサン', 'クロワッサン', 'kurowassan', 'croissant', '🥐', 'ko', 220, 'food'),
  I('katsu_sando', 'カツサンド', 'カツサンド', 'katsu sando', 'pork cutlet sandwich', '🥪', 'ko', 480, 'food'),
  I('tamago_sando', 'たまごサンド', 'たまごサンド', 'tamago sando', 'egg sandwich', '🥚', 'ko', 320, 'food'),
  I('korokke_pan', 'コロッケパン', 'コロッケパン', 'korokke pan', 'croquette roll', '🥔', 'ko', 240, 'food'),
  I('yakisoba_pan', '焼きそばパン', 'やきそばパン', 'yakisoba pan', 'fried noodle roll', '🍝', 'ko', 260, 'food'),
  I('denish', 'デニッシュ', 'デニッシュ', 'denisshu', 'danish pastry', '🥮', 'ko', 260, 'food'),
  I('baguette', 'バゲット', 'バゲット', 'bagetto', 'baguette', '🥖', 'hon', 320, 'food'),
  I('donut', 'ドーナツ', 'ドーナツ', 'dōnatsu', 'doughnut', '🍩', 'ko', 180, 'food'),
  I('cinnamon_roll', 'シナモンロール', 'シナモンロール', 'shinamon rōru', 'cinnamon roll', '🌀', 'ko', 240, 'food'),
  I('choco_cornet', 'チョココロネ', 'チョココロネ', 'choko korone', 'chocolate cornet', '🍫', 'ko', 190, 'food'),
  I('bagel', 'ベーグル', 'ベーグル', 'bēguru', 'bagel', '🥯', 'ko', 240, 'food'),
  I('scone', 'スコーン', 'スコーン', 'sukōn', 'scone', '🧁', 'ko', 260, 'food'),
  I('fruit_sando', 'フルーツサンド', 'フルーツサンド', 'furūtsu sando', 'fruit sandwich', '🍓', 'ko', 420, 'food'),
  I('bk_coffee', 'コーヒー', 'コーヒー', 'kōhī', 'coffee', '☕', 'hai', 300, 'drink'),
  I('bk_fukuro', '袋', 'ふくろ', 'fukuro', 'bag', '🛍️', 'mai', 5, 'option'),
]

/* ------------------------------------------------------------------ *
 * コンビニ — Convenience store
 * ------------------------------------------------------------------ */
const KONBINI: VocabItem[] = [
  I('onigiri', 'おにぎり', 'おにぎり', 'onigiri', 'rice ball', '🍙', 'ko', 150, 'food'),
  I('bento', '弁当', 'べんとう', 'bentō', 'bento box', '🍱', 'ko', 580, 'food'),
  I('kb_sandwich', 'サンドイッチ', 'サンドイッチ', 'sandoitchi', 'sandwich', '🥪', 'ko', 320, 'food'),
  I('cup_men', 'カップ麺', 'カップめん', 'kappu men', 'cup noodles', '🍜', 'ko', 240, 'food'),
  I('karaage_bou', 'からあげ棒', 'からあげぼう', 'karaage bō', 'chicken on a stick', '🍗', 'hon', 160, 'food'),
  I('nikuman', '肉まん', 'にくまん', 'nikuman', 'steamed pork bun', '🥟', 'ko', 150, 'food'),
  I('oden', 'おでん', 'おでん', 'oden', 'oden', '🍢', 'tsu', 120, 'food'),
  I('kb_ice', 'アイス', 'アイス', 'aisu', 'ice cream', '🍦', 'ko', 200, 'food'),
  I('kb_purin', 'プリン', 'プリン', 'purin', 'pudding', '🍮', 'ko', 180, 'food'),
  I('pet_ocha', 'お茶', 'おちゃ', 'ocha', 'bottled tea', '🍵', 'hon', 150, 'drink'),
  I('gyunyu', '牛乳', 'ぎゅうにゅう', 'gyūnyū', 'milk', '🥛', 'hon', 220, 'drink'),
  I('kb_coffee', 'コーヒー', 'コーヒー', 'kōhī', 'coffee', '☕', 'hon', 180, 'drink'),
  I('kan_beer', '缶ビール', 'かんビール', 'kan bīru', 'canned beer', '🍺', 'hon', 230, 'drink'),
  I('denchi', '電池', 'でんち', 'denchi', 'battery', '🔋', 'ko', 400, 'goods'),
  I('kasa', '傘', 'かさ', 'kasa', 'umbrella', '☂️', 'hon', 600, 'goods'),
  I('kitte', '切手', 'きって', 'kitte', 'postage stamp', '📮', 'mai', 110, 'goods'),
  I('zasshi', '雑誌', 'ざっし', 'zasshi', 'magazine', '📖', 'ko', 580, 'goods'),
  I('shinbun', '新聞', 'しんぶん', 'shinbun', 'newspaper', '📰', 'mai', 160, 'goods'),
  I('tissue', 'ティッシュ', 'ティッシュ', 'tisshu', 'tissues', '🧻', 'ko', 120, 'goods'),
  I('chocolate', 'チョコレート', 'チョコレート', 'chokorēto', 'chocolate', '🍫', 'ko', 160, 'food'),
  I('potechi', 'ポテトチップス', 'ポテトチップス', 'poteto chippusu', 'crisps', '🥔', 'fukuro', 160, 'food'),
  I('hashi', 'お箸', 'おはし', 'ohashi', 'chopsticks', '🥢', 'tsu', 0, 'option'),
  I('reji_bukuro', 'レジ袋', 'レジぶくろ', 'reji bukuro', 'carrier bag', '🛍️', 'mai', 5, 'option'),
  I('spoon', 'スプーン', 'スプーン', 'supūn', 'spoon', '🥄', 'hon', 0, 'option'),
]

/* ------------------------------------------------------------------ *
 * 厨房 — The chef's station
 *
 * Not a shop. The 大将 barks for ingredients and equipment, and the
 * sentences are built from verbs rather than 「ください」: 持ってきて,
 * 出して, 取って, 用意して. That is the half of the language a service
 * counter never teaches you.
 *
 * The counters here are chosen to break assumptions: a plate is 枚, not
 * 皿, when you are handing over the plate itself rather than a serving
 * on it — and a cloth is 枚 for the same reason.
 * ------------------------------------------------------------------ */
const KITCHEN: VocabItem[] = [
  I('kt_negi', '長ねぎ', 'ながねぎ', 'naganegi', 'spring onion', '🌱', 'hon', 120, 'food'),
  I('kt_tamago', '卵', 'たまご', 'tamago', 'egg', '🥚', 'ko', 30, 'food'),
  I('kt_sara', 'お皿', 'おさら', 'osara', 'plate', '🍽️', 'mai', 0, 'goods'),
  I('kt_shoyu', '醤油', 'しょうゆ', 'shōyu', 'soy sauce', '🍶', 'hon', 300, 'food'),
  I('kt_houchou', '包丁', 'ほうちょう', 'hōchō', 'kitchen knife', '🔪', 'hon', 0, 'goods'),
  I('kt_tamanegi', '玉ねぎ', 'たまねぎ', 'tamanegi', 'onion', '🧅', 'ko', 80, 'food'),
  I('kt_ninjin', 'にんじん', 'にんじん', 'ninjin', 'carrot', '🥕', 'hon', 70, 'food'),
  I('kt_butaniku', '豚肉', 'ぶたにく', 'butaniku', 'pork', '🥓', 'mai', 180, 'food'),
  I('kt_fukin', 'ふきん', 'ふきん', 'fukin', 'kitchen cloth', '🧽', 'mai', 0, 'goods'),
  I('kt_jagaimo', 'じゃがいも', 'じゃがいも', 'jagaimo', 'potato', '🥔', 'ko', 60, 'food'),
  I('kt_nabe', '鍋', 'なべ', 'nabe', 'pot', '🍲', 'ko', 0, 'goods'),
  I('kt_shio', '塩', 'しお', 'shio', 'salt', '🧂', 'tsu', 50, 'food'),
  I('kt_daikon', '大根', 'だいこん', 'daikon', 'daikon radish', '🥬', 'hon', 150, 'food'),
  I('kt_toriniku', '鶏肉', 'とりにく', 'toriniku', 'chicken', '🍗', 'tsu', 200, 'food'),
  I('kt_abura', '油', 'あぶら', 'abura', 'cooking oil', '🫗', 'hon', 250, 'food'),
  I('kt_ninniku', 'にんにく', 'にんにく', 'ninniku', 'garlic', '🧄', 'tsu', 40, 'food'),
  I('kt_kome', 'お米', 'おこめ', 'okome', 'uncooked rice', '🌾', 'fukuro', 900, 'food'),
  I('kt_donburi', '丼', 'どんぶり', 'donburi', 'large bowl', '🥣', 'ko', 0, 'goods'),
  I('kt_shouga', '生姜', 'しょうが', 'shōga', 'ginger', '🫚', 'tsu', 60, 'food'),
  I('kt_gyuniku', '牛肉', 'ぎゅうにく', 'gyūniku', 'beef', '🥩', 'mai', 400, 'food'),
  I('kt_kyabetsu', 'キャベツ', 'キャベツ', 'kyabetsu', 'cabbage', '🥬', 'ko', 180, 'food'),
  I('kt_satou', '砂糖', 'さとう', 'satō', 'sugar', '🥄', 'fukuro', 70, 'food'),
  I('kt_koshou', 'こしょう', 'こしょう', 'koshō', 'pepper', '🌶️', 'hon', 90, 'food'),
  I('kt_zaru', 'ざる', 'ざる', 'zaru', 'strainer', '🧺', 'ko', 0, 'goods'),
]

export const ALL_ITEMS: VocabItem[] = [
  ...RAMEN,
  ...IZAKAYA,
  ...KISSATEN,
  ...SUSHI,
  ...BAKERY,
  ...KONBINI,
  ...KITCHEN,
]

export const ITEMS_BY_ID: Record<string, VocabItem> = Object.fromEntries(
  ALL_ITEMS.map((i) => [i.id, i]),
)

export function getItem(id: string): VocabItem {
  const it = ITEMS_BY_ID[id]
  if (!it) throw new Error(`unknown item: ${id}`)
  return it
}

export const VENUE_ITEM_POOLS = {
  ramen: RAMEN,
  izakaya: IZAKAYA,
  kissaten: KISSATEN,
  sushi: SUSHI,
  bakery: BAKERY,
  konbini: KONBINI,
  kitchen: KITCHEN,
} as const

/** Distinct vocabulary words across every venue (ids are per-venue, words repeat). */
export const UNIQUE_WORD_COUNT = new Set(ALL_ITEMS.map((i) => i.ja)).size
