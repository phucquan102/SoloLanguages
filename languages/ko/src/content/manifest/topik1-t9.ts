import type {GrammarRow, Topik1VocabRow} from './topik1.ts';

const unitId = 'ko:unit:t9';
export const t9Slugs = ['menu','want-food','want-drink','short-negative','long-negative','taste','portions','table'] as const;
type Slug = typeof t9Slugs[number];
type Model = readonly [string,string];
type Word = readonly [rr:string, head:string, meaning:string, origin:Topik1VocabRow['origin'], model:number, surface?:string];

export const t9Examples: Record<Slug, readonly Model[]> = {
  menu:[
    ['메뉴판에 비빔밥이 있어요','Trên thực đơn có cơm trộn.'], ['이것은 오늘의 메뉴예요','Đây là thực đơn hôm nay.'],
    ['김치찌개는 한국 음식이에요','Canh kim chi là món Hàn Quốc.'], ['김밥하고 국수를 팔아요','Có bán cơm cuộn và mì.'],
  ],
  'want-food':[
    ['떡볶이를 먹고 싶어요','Tôi muốn ăn bánh gạo cay.'], ['저는 불고기를 먹고 싶어요','Tôi muốn ăn thịt bulgogi.'],
    ['냉면하고 만두를 먹고 싶어요','Tôi muốn ăn mì lạnh và bánh mandu.'], ['라면을 먹고 싶어요?','Bạn muốn ăn mì ăn liền không?'],
  ],
  'want-drink':[
    ['홍차를 마시고 싶어요','Tôi muốn uống trà đen.'], ['요구르트와 두유가 있어요','Có sữa chua uống và sữa đậu nành.'],
    ['탄산수를 마시고 싶어요?','Bạn muốn uống nước có ga không?'], ['레모네이드를 마시고 싶어요','Tôi muốn uống nước chanh pha.'],
  ],
  'short-negative':[
    ['저는 우동을 안 먹어요','Tôi không ăn mì udon.'], ['햄버거하고 피자를 안 먹어요','Tôi không ăn hamburger và pizza.'],
    ['샐러드를 먹어요','Tôi ăn salad.'], ['친구는 샌드위치를 안 먹어요','Bạn tôi không ăn bánh mì kẹp.'],
  ],
  'long-negative':[
    ['저는 돼지고기를 먹지 않아요','Tôi không ăn thịt lợn.'], ['소고기와 닭고기를 팔아요','Có bán thịt bò và thịt gà.'],
    ['생선을 먹지 않아요','Tôi không ăn cá.'], ['새우하고 버섯을 사요','Tôi mua tôm và nấm.'],
  ],
  taste:[
    ['이 카레는 맛있어요','Món cà ri này ngon.'], ['이 음식은 맛없어요','Món này không ngon.'],
    ['고추가 매워요','Ớt cay.'], ['이 국수는 맛이 좋아요','Mì này có vị ngon.'],
  ],
  portions:[
    ['불고기 이 인분 주세요','Cho tôi hai suất bulgogi.'], ['국수 한 그릇 주세요','Cho tôi một bát mì.'],
    ['만두 한 접시 주세요','Cho tôi một đĩa mandu.'], ['국하고 반찬이 있어요','Có canh và món ăn kèm.'],
    ['찌개가 맛있어요','Món canh hầm ngon.'],
  ],
  table:[
    ['숟가락하고 젓가락 주세요','Cho tôi xin thìa và đũa.'], ['냅킨 주세요','Cho tôi xin khăn giấy ăn.'],
    ['물컵이 없어요','Không có cốc uống nước.'], ['앞접시 두 개 주세요','Cho tôi xin hai đĩa nhỏ để dùng riêng.'],
  ],
};
const words: Record<Slug, readonly Word[]> = {
  menu:[
    ['menyupan','메뉴판','bảng thực đơn, quyển thực đơn','mixed',0], ['bibimbap','비빔밥','cơm trộn','native',0],
    ['menyu','메뉴','thực đơn, món trong thực đơn','loan',1], ['gimchijjigae','김치찌개','canh kim chi','native',2], ['eumsik','음식','thức ăn, món ăn','sino',2],
    ['gimbap','김밥','cơm cuộn rong biển','native',3], ['guksu','국수','mì, món mì sợi','native',3],
  ],
  'want-food':[
    ['tteokbokki','떡볶이','bánh gạo xào sốt, tteokbokki','native',0], ['bulgogi','불고기','thịt ướp kiểu bulgogi','native',1],
    ['naengmyeon','냉면','mì lạnh','sino',2], ['mandu','만두','bánh nhân kiểu mandu','sino',2], ['ramyeon','라면','mì ăn liền','loan',3],
  ],
  'want-drink':[
    ['hongcha','홍차','trà đen','sino',0], ['yogureuteu','요구르트','sữa chua (trong bài là loại uống)','loan',1], ['duyu','두유','sữa đậu nành','sino',1],
    ['tansansu','탄산수','nước có ga','sino',2], ['remoneideu','레모네이드','nước chanh pha','loan',3],
  ],
  'short-negative':[
    ['udong','우동','mì udon','loan',0], ['haembeogeo','햄버거','hamburger','loan',1], ['pija','피자','pizza','loan',1],
    ['saelleodeu','샐러드','salad','loan',2], ['saendeuwichi','샌드위치','bánh mì kẹp','loan',3],
  ],
  'long-negative':[
    ['dwaejigogi','돼지고기','thịt lợn','native',0], ['sogogi','소고기','thịt bò','native',1], ['dakgogi','닭고기','thịt gà','native',1],
    ['saengseon','생선','cá dùng làm thức ăn','sino',2], ['saeu','새우','tôm','native',3], ['beoseot','버섯','nấm','native',3],
  ],
  taste:[
    ['kare','카레','cà ri','loan',0], ['masitda','맛있다','ngon','native',0,'맛있어요'], ['madeopda','맛없다','không ngon, dở','native',1,'맛없어요'],
    ['gochu','고추','ớt','native',2], ['maepda','맵다','cay','native',2,'매워요'], ['mat','맛','vị, hương vị','native',3],
  ],
  portions:[
    ['inbun','인분','suất ăn tính theo người','sino',0], ['geureut','그릇','bát, đơn vị một bát thức ăn','native',1], ['jeopsi','접시','đĩa, đơn vị một đĩa thức ăn','native',2],
    ['guk','국','canh','native',3], ['banchan','반찬','món ăn kèm với cơm','sino',3], ['jjigae','찌개','món canh hầm kiểu Hàn','native',4],
  ],
  table:[
    ['sutgarak','숟가락','thìa ăn','native',0], ['jeotgarak','젓가락','đũa','mixed',0], ['naepkin','냅킨','khăn giấy ăn','loan',1],
    ['mulkeop','물컵','cốc uống nước','mixed',2], ['apjeopsi','앞접시','đĩa nhỏ để riêng phần ăn','native',3],
  ],
};
export const t9Rows: readonly Topik1VocabRow[] = t9Slugs.flatMap(slug =>
  words[slug].map(([romanization, hangul, meaning, origin, model, surface]) => {
    const [ko,vi] = t9Examples[slug][model]!;
    return {id:`ko:vocab:${romanization}`, unitId, lessonSlug:`t9-${slug}`, hangul, romanization, pos:surface?'adjective':'noun',
      origin, gloss:{vi:meaning}, example:{ko,vi}, ...(surface?{surfaceForms:[surface]}:{})};
  }));
const grammar: Record<Slug, readonly [string,string,readonly string[]]> = {
  menu:['N은/는 한국 음식이에요; 메뉴판에 N이/가 있어요','đọc tên món trên thực đơn',[]],
  'want-food':['Gốc động từ + 고 싶어요; 먹다 → 먹고 싶어요','nói mình muốn làm gì',['고','싶어요']],
  'want-drink':['N을/를 마시고 싶어요? → N을/를 마시고 싶어요','hỏi người nghe muốn uống gì',[]],
  'short-negative':['N을/를 안 먹어요 / 안 마셔요','phủ định ngắn trước động từ',['안']],
  'long-negative':['Gốc động từ + 지 않아요; 먹지 않아요 / 마시지 않아요','phủ định dài',['지','않아요']],
  taste:['맛있어요 / 맛없어요; 맵다 → 매워요','miêu tả vị và nhận diện từ chỉ cay',[]],
  portions:['N + 일/이 인분; N + 한/두 그릇 hoặc 접시 + 주세요','gọi suất, bát và đĩa',[]],
  table:['N 주세요; N이/가 없어요; N + số + 개 주세요','xin đồ dùng tại bàn',[]],
};
export const t9GrammarManifest: readonly GrammarRow[] = t9Slugs.map(slug => ({
  id:`ko:grammar:t9-${slug}`, unitId, lessonSlug:`t9-${slug}`, pattern:grammar[slug][0], gloss:{vi:grammar[slug][1]}, forms:grammar[slug][2],
}));
