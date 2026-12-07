import type { GrammarRow, Topik1VocabRow } from './topik1.ts';

const unitId = 'ko:unit:t8';
export const t8Slugs = ['market', 'prices', 'value', 'requests', 'lists', 'stationery', 'pairs', 'checkout'] as const;
type Slug = typeof t8Slugs[number];
type Pair = readonly [string, string];
type Word = readonly [rr: string, ko: string, vi: string, origin: Topik1VocabRow['origin'], example: number, pos?: Topik1VocabRow['pos'], polite?: string];

// Each model sentence is also used on the cards for the words it illustrates.
export const t8Examples: Record<Slug, readonly Pair[]> = {
  market: [
    ['시장에서 신발을 사요', 'Tôi mua giày ở chợ.'], ['마트에서 과일을 팔아요', 'Ở siêu thị có bán trái cây.'],
    ['백화점에서 옷을 사요', 'Tôi mua quần áo ở cửa hàng bách hóa.'], ['옷가게에서 일해요', 'Tôi làm việc ở tiệm quần áo.'],
  ],
  prices: [
    ['이 바지는 얼마예요?', 'Quần này giá bao nhiêu?'], ['치마가 만 원이에요', 'Váy giá mười nghìn won.'],
    ['셔츠 가격표가 여기 있어요', 'Nhãn giá áo sơ mi ở đây.'], ['그 코트는 오만 원이에요', 'Áo khoác dài đó giá năm mươi nghìn won.'],
  ],
  value: [
    ['이 티셔츠는 싸요', 'Áo thun này rẻ.'], ['그 목도리는 비싸요', 'Khăn quàng đó đắt.'],
    ['양말이 싸요', 'Tất rẻ.'], ['이 장갑은 만 원이에요', 'Găng tay này giá mười nghìn won.'],
  ],
  requests: [
    ['봉투 주세요', 'Cho tôi xin túi.'], ['영수증 주세요', 'Cho tôi xin hóa đơn.'],
    ['딸기 한 개 주세요', 'Cho tôi một quả dâu tây.'], ['복숭아 두 개 주세요', 'Cho tôi hai quả đào.'],
    ['배가 있어요. 수박이 있어요', 'Có lê. Có dưa hấu.'],
  ],
  lists: [
    ['양파하고 감자를 사요', 'Tôi mua hành tây và khoai tây.'], ['당근하고 호박을 팔아요', 'Có bán cà rốt và bí ngô.'],
    ['오렌지하고 레몬 주세요', 'Cho tôi cam và chanh vàng.'], ['감자하고 당근이 있어요', 'Có khoai tây và cà rốt.'],
  ],
  stationery: [
    ['문구점에서 자와 지우개를 사요', 'Tôi mua thước và tẩy ở cửa hàng văn phòng phẩm.'], ['필통과 색연필을 사요', 'Tôi mua hộp bút và bút chì màu.'],
    ['풀과 공책이 있어요', 'Có hồ dán và vở.'], ['지우개와 필통 주세요', 'Cho tôi tẩy và hộp bút.'],
  ],
  pairs: [
    ['운동화 한 켤레 주세요', 'Cho tôi một đôi giày thể thao.'], ['구두 두 켤레가 있어요', 'Có hai đôi giày tây.'],
    ['이 슬리퍼는 오천 원이에요', 'Dép lê này giá năm nghìn won.'], ['부츠하고 샌들을 팔아요', 'Có bán bốt và xăng đan.'],
  ],
  checkout: [
    ['계산대에 현금이 있어요', 'Ở quầy thanh toán có tiền mặt.'], ['카드와 상품권이 있어요', 'Có thẻ và phiếu mua hàng.'],
    ['거스름돈은 이천 원이에요', 'Tiền trả lại là hai nghìn won.'], ['잔돈이 없어요', 'Tôi không có tiền lẻ.'],
    ['오늘은 할인이 있어요', 'Hôm nay có giảm giá.'],
  ],
};
const words: Record<Slug, readonly Word[]> = {
  market: [
    ['sijang','시장','chợ','sino',0], ['sada','사다','mua','native',0,'verb','사요'], ['sinbal','신발','giày dép','native',0],
    ['mateu','마트','siêu thị','loan',1], ['palda','팔다','bán','native',1,'verb','팔아요'], ['baekhwajeom','백화점','cửa hàng bách hóa','sino',2], ['otgage','옷가게','tiệm quần áo','native',3],
  ],
  prices: [
    ['eolma','얼마','bao nhiêu (giá, số lượng)','native',0], ['baji','바지','quần dài','native',0], ['chima','치마','váy','native',1],
    ['syeocheu','셔츠','áo sơ mi','loan',2], ['gagyeokpyo','가격표','nhãn giá, bảng giá','sino',2], ['koteu','코트','áo khoác dài','loan',3],
  ],
  value: [
    ['tisyeocheu','티셔츠','áo thun','loan',0], ['ssada','싸다','rẻ','native',0,'adjective','싸요'], ['mokdori','목도리','khăn quàng cổ','native',1],
    ['bissada','비싸다','đắt','native',1,'adjective','비싸요'], ['yangmal','양말','tất, vớ','sino',2], ['janggap','장갑','găng tay','sino',3],
  ],
  requests: [
    ['bongtu','봉투','túi đựng, phong bì','sino',0], ['yeongsujeung','영수증','hóa đơn, biên lai','sino',1],
    ['ttalgi','딸기','dâu tây','native',2], ['boksunga','복숭아','quả đào','native',3], ['bae','배','quả lê','native',4], ['subak','수박','dưa hấu','native',4],
  ],
  lists: [
    ['yangpa','양파','hành tây','mixed',0], ['gamja','감자','khoai tây','sino',0], ['danggeun','당근','cà rốt','native',1], ['hobak','호박','bí ngô','native',1],
    ['orenji','오렌지','cam','loan',2], ['remon','레몬','chanh vàng','loan',2],
  ],
  stationery: [
    ['mungujeom','문구점','cửa hàng văn phòng phẩm','sino',0], ['ja','자','thước kẻ','native',0], ['jiugae','지우개','cục tẩy','native',0],
    ['piltong','필통','hộp bút','sino',1], ['saengnyeonpil','색연필','bút chì màu','sino',1], ['pul','풀','hồ dán','native',2],
  ],
  pairs: [
    ['undonghwa','운동화','giày thể thao','sino',0], ['kyeolle','켤레','đôi (giày, tất, găng tay)','native',0], ['gudu','구두','giày tây, giày da','native',1],
    ['seullipeo','슬리퍼','dép lê','loan',2], ['bucheu','부츠','bốt','loan',3], ['saendeul','샌들','xăng đan','loan',3],
  ],
  checkout: [
    ['gyesandae','계산대','quầy thanh toán','sino',0], ['hyeongeum','현금','tiền mặt','sino',0], ['kadeu','카드','thẻ','loan',1],
    ['sangpumgwon','상품권','phiếu mua hàng','sino',1], ['geoseureumdon','거스름돈','tiền thối lại','native',2], ['jandon','잔돈','tiền lẻ','native',3],
    ['harin','할인','giảm giá, chiết khấu','sino',4],
  ],
};
export const t8Rows: readonly Topik1VocabRow[] = t8Slugs.flatMap(slug =>
  words[slug].map(([romanization, hangul, meaning, origin, exampleIndex, pos, polite]) => {
    const [ko, vi] = t8Examples[slug][exampleIndex]!;
    return {id: `ko:vocab:${romanization}`, unitId, lessonSlug: `t8-${slug}`, hangul, romanization, pos: pos ?? 'noun', origin,
      gloss: {vi: meaning}, example: {ko, vi}, ...(polite ? {surfaceForms: [polite]} : {})};
  }));
const grammar: Record<Slug, readonly [string, string, readonly string[]]> = {
  market: ['N에서 N을/를 사요 / 팔아요', 'mua và bán tại một nơi', []],
  prices: ['N은/는 얼마예요? → [số Hán-Hàn] 원이에요', 'hỏi và báo giá', []],
  value: ['N이/가 싸요 / 비싸요; đối chiếu với N은/는', 'miêu tả giá rẻ và đắt', []],
  requests: ['N (을/를) 주세요 / N + số + loại từ + 주세요', 'xin món hàng hoặc biên lai', ['주세요']],
  lists: ['N하고 N + tiểu từ; N하고 N 주세요', 'liệt kê bằng 하고', ['하고']],
  stationery: ['N có patchim + 과; N kết thúc bằng nguyên âm + 와', 'liệt kê bằng 와/과', ['와','과']],
  pairs: ['N + 한/두/세/네 + 켤레; 한 켤레에 + giá', 'đếm đôi và đọc đơn giá', []],
  checkout: ['거스름돈은 [số Hán-Hàn] 원이에요; N + 주세요', 'đọc hóa đơn, tính tiền trả lại', []],
};
export const t8GrammarManifest: readonly GrammarRow[] = t8Slugs.map(slug => ({
  id: `ko:grammar:t8-${slug}`, unitId, lessonSlug: `t8-${slug}`, pattern: grammar[slug][0], gloss: {vi: grammar[slug][1]}, forms: grammar[slug][2],
}));
