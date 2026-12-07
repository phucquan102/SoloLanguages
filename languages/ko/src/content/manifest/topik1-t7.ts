import type {Topik1VocabRow,GrammarRow} from './topik1.ts';
const UNIT='ko:unit:t7';
// Explicit forms rather than a general-purpose Korean conjugation algorithm.
const verbs=[
 ['stem-a','gada','가다','가요','갑니다','갑니까','가','đi'],['stem-a','oda','오다','와요','옵니다','옵니까','와','đến'],['stem-a','mannada','만나다','만나요','만납니다','만납니까','만나','gặp'],
 ['stem-eo','meokda','먹다','먹어요','먹습니다','먹습니까','먹어','ăn'],['stem-eo','ikda','읽다','읽어요','읽습니다','읽습니까','읽어','đọc'],['stem-eo','ipda','입다','입어요','입습니다','입습니까','입어','mặc'],
 ['contractions','boda','보다','봐요','봅니다','봅니까','봐','xem'],['contractions','masida','마시다','마셔요','마십니다','마십니까','마셔','uống'],['contractions','gidarida','기다리다','기다려요','기다립니다','기다립니까','기다려','đợi'],
 ['hada','hada','하다','해요','합니다','합니까','해','làm'],['hada','gongbuhada','공부하다','공부해요','공부합니다','공부합니까','공부해','học'],['hada','ilhada','일하다','일해요','일합니다','일합니까','일해','làm việc'],['hada','undonghada','운동하다','운동해요','운동합니다','운동합니까','운동해','tập thể dục'],
 ['action-place','suyeonghada','수영하다','수영해요','수영합니다','수영합니까','수영해','bơi'],['spacing','sseuda','쓰다','써요','씁니다','씁니까','써','viết'],
] as const;
const full:Readonly<Record<string,string>>={보다:'보아요',마시다:'마시어요',기다리다:'기다리어요',하다:'하여요',공부하다:'공부하여요',일하다:'일하여요',운동하다:'운동하여요',수영하다:'수영하여요'};
export const t7VerbForms=verbs.map(([lesson,romanization,lemma,polite,formal,formalQuestion,casual,meaning])=>({lesson,romanization,lemma,polite,formal,formalQuestion,casual,meaning}));
const rows:Topik1VocabRow[]=t7VerbForms.map(v=>({id:`ko:vocab:${v.romanization}`,unitId:UNIT,lessonSlug:`t7-${v.lesson}`,hangul:v.lemma,romanization:v.romanization,pos:'verb',origin:['공부하다','운동하다','수영하다'].includes(v.lemma)?'mixed':'native',surfaceForms:[v.polite,...full[v.lemma]?[full[v.lemma]!]:[]],gloss:{vi:v.meaning},example:{ko:`저는 ${v.polite}`,vi:`Tôi ${v.meaning}.`}}));
type N=readonly [string,string,string,string,string];
const nouns=(lesson:string,list:readonly N[]):Topik1VocabRow[]=>list.map(([romanization,hangul,meaning,ko,vi])=>({id:`ko:vocab:${romanization}`,unitId:UNIT,lessonSlug:`t7-${lesson}`,hangul,romanization,pos:'noun',origin:['드라마','카페','메모'].includes(hangul)?'loan':'sino',gloss:{vi:meaning},example:{ko,vi}}));
export const t7Rows:readonly Topik1VocabRow[]=[
 ...rows.filter(x=>['t7-stem-a','t7-stem-eo','t7-contractions','t7-hada'].includes(x.lessonSlug)),
 ...nouns('objects',[['yeonghwa','영화','phim','영화를 봐요','Tôi xem phim.'],['deurama','드라마','phim truyền hình, kịch','드라마를 봐요','Tôi xem phim truyền hình.'],['nokcha','녹차','trà xanh','녹차를 마셔요','Tôi uống trà xanh.']]),
 ...rows.filter(x=>x.lessonSlug==='t7-action-place'),...nouns('action-place',[['kape','카페','quán cà phê','카페에서 공부해요','Tôi học ở quán cà phê.'],['undongjang','운동장','sân thể thao','운동장에서 운동해요','Tôi tập thể dục ở sân thể thao.'],['suyeongjang','수영장','hồ bơi','수영장에서 수영해요','Tôi bơi ở hồ bơi.']]),
 ...rows.filter(x=>x.lessonSlug==='t7-spacing'),...nouns('spacing',[['pyeonji','편지','lá thư','편지를 써요','Tôi viết thư.'],['daneo','단어','từ, từ vựng','단어를 써요','Tôi viết từ.']]),
 ...nouns('read-write',[['memo','메모','ghi chú','메모를 써요','Tôi viết ghi chú.'],['munjang','문장','câu văn','문장을 읽어요','Tôi đọc câu.'],['jemok','제목','tiêu đề','이것은 제목이에요','Đây là tiêu đề.']]),
];
const slugs=['stem-a','stem-eo','contractions','hada','objects','action-place','spacing','read-write'];
const patterns=['Từ điển: V다 → bỏ 다 → 어간; ㅏ/ㅗ + 아요; 가다→가요, 오다→와요, 만나다→만나요','Gốc có nguyên âm khác ㅏ/ㅗ + 어요: 먹다→먹어요, 읽다→읽어요, 입다→입어요','Rút gọn: 보다→봐요, 마시다→마셔요, 기다리다→기다려요','하다→해요; 공부하다→공부해요, 일하다→일해요, 운동하다→운동해요','Danh từ có patchim + 을 / không có patchim + 를; N을/를 + V','Nơi hành động + 에서 + V; nơi tồn tại + 에 있어요; đích đến + 에 가요','N + tiểu từ viết liền; tách trước động từ; 쓰다→써요 (ㅡ rơi ở từ này)','Chủ đề + thời gian + nơi 에서 + tân ngữ 을/를 + V; 메모 · 문장 · 제목'];
export const t7GrammarManifest:readonly GrammarRow[]=slugs.map((slug,i)=>({id:`ko:grammar:t7-${slug}`,unitId:UNIT,lessonSlug:`t7-${slug}`,pattern:patterns[i]!,forms:i===4?['을','를']:i===5?['에서']:[],gloss:{vi:['gốc từ và nhóm 아요','nhóm 어요','rút gọn nguyên âm','nhóm 하다','tân ngữ','nơi hành động','khoảng trắng và 써요','đọc viết đoạn ngắn'][i]!}}));
