import type { Topik1VocabRow, GrammarRow } from './topik1.ts';

const UNIT = 'ko:unit:t4';
const sino = new Set(['수','개','계란','귤','명','직원','동료','동갑','병','잔','권','음료','생수','잡지','만화책','소설','교과서','수첩']);
const loan = new Set(['빵','바나나','주스','콜라']);
const contexts: Record<string, readonly [string,string]> = {
  수:['수는 하나예요','Số lượng là một.'], 개:['사과 한 개예요','Là một quả táo.'], 빵:['빵 스무 개예요','Là hai mươi cái bánh.'], 계란:['계란 두 개예요','Là hai quả trứng.'], 귤:['귤 세 개예요','Là ba quả quýt.'], 바나나:['바나나 네 개예요','Là bốn quả chuối.'], 과일:['과일 스물한 개예요','Là hai mươi mốt quả trái cây.'],
  명:['학생 두 명이에요','Là hai học sinh.'], 손님:['손님 세 명이에요','Là ba vị khách.'], 직원:['직원 두 명이에요','Là hai nhân viên.'], 이웃:['이웃 한 명이에요','Là một người hàng xóm.'], 동료:['동료 네 명이에요','Là bốn đồng nghiệp.'], 어른:['어른 다섯 명이에요','Là năm người lớn.'], 살:['저는 스무 살이에요','Tôi 20 tuổi.'], 나이:['제 나이는 서른 살이에요','Tuổi của tôi là 30.'], 동갑:['우리는 동갑이에요','Chúng tôi cùng tuổi.'],
  병:['물 한 병이에요','Là một chai nước.'], 잔:['커피 두 잔이에요','Là hai ly cà phê.'], 주스:['주스 세 잔이에요','Là ba ly nước ép.'], 콜라:['콜라 네 병이에요','Là bốn chai cô la.'], 음료:['이것은 음료예요','Đây là đồ uống.'], 생수:['생수 두 병이에요','Là hai chai nước uống.'],
  권:['책 한 권이에요','Là một quyển sách.'], 잡지:['잡지 두 권이에요','Là hai quyển tạp chí.'], 만화책:['만화책 세 권이에요','Là ba quyển truyện tranh.'], 소설:['소설 네 권이에요','Là bốn quyển tiểu thuyết.'], 교과서:['교과서 다섯 권이에요','Là năm quyển sách giáo khoa.'], 수첩:['수첩 두 권이에요','Là hai quyển sổ tay.'],
};
type Entry = readonly [slug: string, word: string, reading: string, meaning: string];
const group = (lesson: string, entries: readonly Entry[], pos: Topik1VocabRow['pos'] = 'noun'): Topik1VocabRow[] => entries.map(([slug, hangul, romanization, meaning]) => ({
  id: `ko:vocab:${slug}`, unitId: UNIT, lessonSlug: `t4-${lesson}`, hangul, romanization, pos,
  gloss: { vi: meaning }, origin: sino.has(hangul) ? 'sino' : loan.has(hangul) ? 'loan' : 'native', example: { ko: contexts[hangul]?.[0] ?? hangul, vi: contexts[hangul]?.[1] ?? meaning },
}));

/** One owner per word. Counter 개 is a separate sense from Hangul's 개 ‘dog’. */
export const t4Rows: readonly Topik1VocabRow[] = [
  ...group('native-small', [['hana','하나','hana','một (số thuần Hàn)'],['dul','둘','dul','hai (số thuần Hàn)'],['set','셋','set','ba (số thuần Hàn)'],['net','넷','net','bốn (số thuần Hàn)']], 'numeral'),
  ...group('native-small', [['su-number','수','su','số lượng']]),
  ...group('native-large', [['daseot','다섯','daseot','năm (số thuần Hàn)'],['yeoseot','여섯','yeoseot','sáu (số thuần Hàn)'],['ilgop','일곱','ilgop','bảy (số thuần Hàn)'],['yeodeol','여덟','yeodeol','tám (số thuần Hàn)'],['ahop','아홉','ahop','chín (số thuần Hàn)'],['yeol','열','yeol','mười (số thuần Hàn)']], 'numeral'),
  ...group('native-tens', [['seumul','스물','seumul','hai mươi (số thuần Hàn)'],['seoreun','서른','seoreun','ba mươi (số thuần Hàn)'],['maheun','마흔','maheun','bốn mươi (số thuần Hàn)'],['swin','쉰','swin','năm mươi (số thuần Hàn)'],['yesun','예순','yesun','sáu mươi (số thuần Hàn)'],['ilheun','일흔','ilheun','bảy mươi (số thuần Hàn)'],['yeodeun','여든','yeodeun','tám mươi (số thuần Hàn)'],['aheun','아흔','aheun','chín mươi (số thuần Hàn)']], 'numeral'),
  ...group('counter-gae', [['gae-counter','개','gae','cái, quả (đơn vị đếm chung)'],['ppang','빵','ppang','bánh mì, bánh'],['gyeran','계란','gyeran','trứng'],['gyul','귤','gyul','quýt'],['banana','바나나','banana','chuối'],['gwail','과일','gwail','trái cây']]),
  ...group('people', [['myeong','명','myeong','người (đơn vị đếm)'],['sonnim','손님','sonnim','khách'],['jigwon','직원','jigwon','nhân viên'],['iut','이웃','iut','hàng xóm'],['dongnyo','동료','dongnyo','đồng nghiệp'],['eoreun','어른','eoreun','người lớn']]),
  ...group('age', [['sal','살','sal','tuổi (đơn vị đếm)'],['nai','나이','nai','tuổi tác'],['donggap','동갑','donggap','cùng tuổi']]),
  ...group('bottles-cups', [['byeong','병','byeong','chai, lọ (đơn vị đếm)'],['jan','잔','jan','cốc, ly (đơn vị đếm đồ uống)'],['juseu','주스','juseu','nước ép'],['kolla','콜라','kolla','nước cô la'],['eumnyo','음료','eumnyo','đồ uống'],['saengsu','생수','saengsu','nước uống đóng chai']]),
  ...group('books', [['gwon','권','gwon','quyển (đơn vị đếm sách)'],['japji','잡지','japji','tạp chí'],['manhwachaek','만화책','manhwachaek','truyện tranh'],['soseol','소설','soseol','tiểu thuyết'],['gyogwaseo','교과서','gyogwaseo','sách giáo khoa'],['sucheop','수첩','sucheop','sổ tay']]),
];

export const t4GrammarManifest: readonly GrammarRow[] = [
  { id:'ko:grammar:t4-native-small', unitId:UNIT, lessonSlug:'t4-native-small', pattern:'하나 · 둘 · 셋 · 넷; số thuần Hàn khi đếm', forms:[], gloss:{vi:'đếm một đến bốn'} },
  { id:'ko:grammar:t4-native-large', unitId:UNIT, lessonSlug:'t4-native-large', pattern:'다섯 · 여섯 · 일곱 · 여덟 · 아홉 · 열; 열 + số đơn vị', forms:[], gloss:{vi:'số năm đến mười và mười một đến mười chín'} },
  { id:'ko:grammar:t4-native-tens', unitId:UNIT, lessonSlug:'t4-native-tens', pattern:'스물 · 서른 · 마흔 · 쉰 · 예순 · 일흔 · 여든 · 아흔 + số đơn vị', forms:[], gloss:{vi:'số thuần Hàn đến 99'} },
  { id:'ko:grammar:t4-counter-gae', unitId:UNIT, lessonSlug:'t4-counter-gae', pattern:'Danh từ + 한/두/세/네/스무 + 개; số ghép: 스물한 개', forms:['한','두','세','네','스무'], gloss:{vi:'rút gọn số trước đơn vị đếm'} },
  { id:'ko:grammar:t4-people', unitId:UNIT, lessonSlug:'t4-people', pattern:'Danh từ chỉ người + số thuần Hàn + 명; 몇 명이에요?', forms:[], gloss:{vi:'đếm người'} },
  { id:'ko:grammar:t4-age', unitId:UNIT, lessonSlug:'t4-age', pattern:'저는 + số thuần Hàn + 살이에요; 스무 살 / 스물한 살', forms:[], gloss:{vi:'nói tuổi và không đổi 스물 thành 스무 trong 21'} },
  { id:'ko:grammar:t4-bottles-cups', unitId:UNIT, lessonSlug:'t4-bottles-cups', pattern:'Đồ uống + số thuần Hàn + 병/잔; 한 병 / 두 잔', forms:[], gloss:{vi:'đếm chai và ly đồ uống'} },
  { id:'ko:grammar:t4-books', unitId:UNIT, lessonSlug:'t4-books', pattern:'Sách, vở + số thuần Hàn + 권; 몇 권이에요?', forms:[], gloss:{vi:'đếm sách và tổng hợp lượng từ'} },
];
