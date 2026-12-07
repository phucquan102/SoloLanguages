/** Original AI draft, checked against NIKL, 2026-12-02.
 * (으)로: Sejong2 teacher guide, c_file_name=b29c6837-dee9-4f2a-918e-3f8edbb3c46a_0.pdf p107.
 * Requests: https://klp.korean.go.kr/kcenter/search/dgrammar/view.do?id=779&mode=view
 * 출구: KRdict ParaWordNo72138; 정류장[정뉴장]: ParaWordNo62519.
 * All routes/times are authored classroom examples, not live travel information.
 */
import type {GrammarRow,Topik1VocabRow} from './topik1.ts';
const unitId='ko:unit:t15';
export const t15Slugs=['transport','travel-time','stations','directions','polite-requests','crossings','transfers','route-reading'] as const;
type Slug=typeof t15Slugs[number];
export const t15Examples:Record<Slug,readonly (readonly [string,string])[]>={
 transport:[['버스로 학교에 가요. 지하철로 회사에 가요','Tôi đi học bằng xe buýt. Tôi đến công ty bằng tàu điện ngầm.'],['택시로 역에 가요. 집으로 가요','Tôi đến ga bằng taxi. Tôi đi về hướng nhà.'],['기차로 부산에 가요','Tôi đến Busan bằng tàu hỏa.'],['비행기로 한국에 가요','Tôi đến Hàn Quốc bằng máy bay.'],['자전거로 공원에 가요','Tôi đến công viên bằng xe đạp.']],
 'travel-time':[['역에서 학교까지 십오 분 걸려요','Từ ga đến trường mất mười lăm phút.'],['집에서 회사까지 한 시간 걸려요','Từ nhà đến công ty mất một giờ.'],['출발 시간은 오전 열 시예요. 도착 시간은 오전 열 시 십 분이에요','Giờ xuất phát là mười giờ sáng. Giờ đến là mười giờ mười phút sáng.'],['역에서 공원까지 얼마나 걸려요?','Từ ga đến công viên mất bao lâu?']],
 stations:[['일 번 출구가 여기에 있어요','Cửa ra số một ở đây.'],['버스 정류장은 학교 앞에 있어요','Trạm xe buýt ở trước trường.'],['공항 입구는 여기에 있어요','Lối vào sân bay ở đây.'],['이 노선으로 공항에 가요','Tôi đi theo tuyến này đến sân bay.']],
 directions:[['오른쪽으로 가요','Tôi đi về bên phải.'],['왼쪽으로 돌아요','Tôi rẽ trái.'],['이 길로 똑바로 가요','Tôi đi thẳng theo đường này.'],['이 길로 쭉 가요','Tôi cứ đi thẳng theo đường này.']],
 'polite-requests':[['버스를 타세요','Hãy lên xe buýt.'],['여기에 앉으세요. 여기에서 기다리세요','Hãy ngồi ở đây. Hãy đợi ở đây.'],['이 역에서 내리세요','Hãy xuống ở ga này.'],['집에 돌아가세요. 여기에서 멈추세요','Hãy quay về nhà. Hãy dừng ở đây.'],['이 길로 걸으세요. 선생님께서 버스를 타세요','Hãy đi bộ theo đường này. Thầy/cô lên xe buýt (mô tả kính trọng).']],
 crossings:[['횡단보도를 건너세요','Hãy qua vạch sang đường.'],['신호등은 횡단보도 앞에 있어요','Đèn tín hiệu ở trước vạch sang đường.'],['학교는 길 건너편에 있어요','Trường ở phía bên kia đường.'],['교차로에서 직진하세요','Hãy đi thẳng tại giao lộ.']],
 transfers:[['이 역에서 환승해요','Tôi chuyển tuyến ở ga này.'],['지하철을 갈아타요. 승강장은 역 안에 있어요','Tôi đổi tàu điện ngầm. Sân chờ ở bên trong ga.'],['기차 지연 안내문을 읽어요','Tôi đọc thông báo chậm tàu.'],['기차는 오전 열 시에 출발해요. 오전 열 시 십 분에 도착해요','Tàu xuất phát lúc mười giờ sáng. Tàu đến lúc mười giờ mười phút sáng.']],
 'route-reading':[['지도와 약도를 봐요','Tôi xem bản đồ và sơ đồ chỉ đường.'],['방향과 거리를 읽어요. 역에서 학교까지의 거리는 삼백 미터예요','Tôi đọc hướng và khoảng cách. Khoảng cách từ ga đến trường là ba trăm mét.'],['사거리는 학교 앞에 있어요. 삼거리는 역 앞에 있어요','Ngã tư ở trước trường. Ngã ba ở trước ga.'],['건물 모퉁이에서 오른쪽으로 가요. 거리는 이 킬로미터예요','Tôi đi sang phải ở góc tòa nhà. Khoảng cách là hai kilômét.']],
};
export const t15OwnForms=[
 ['걸리다','걸려요','걸렸어요','걸립니다','걸립니까',1],['돌다','돌아요','돌았어요','돕니다','돕니까',3],
 ['타다','타요','탔어요','탑니다','탑니까',4],['앉다','앉아요','앉았어요','앉습니다','앉습니까',4],['돌아가다','돌아가요','돌아갔어요','돌아갑니다','돌아갑니까',4],['멈추다','멈춰요','멈췄어요','멈춥니다','멈춥니까',4],
 ['건너다','건너요','건넜어요','건넙니다','건넙니까',5],['직진하다','직진해요','직진했어요','직진합니다','직진합니까',5],
 ['환승하다','환승해요','환승했어요','환승합니다','환승합니까',6],['갈아타다','갈아타요','갈아탔어요','갈아탑니다','갈아탑니까',6],['도착하다','도착해요','도착했어요','도착합니다','도착합니까',6],['출발하다','출발해요','출발했어요','출발합니다','출발합니까',6],
].map(([lemma,polite,past,formal,formalQuestion,at])=>({lemma:lemma as string,polite:polite as string,past:past as string,formal:formal as string,formalQuestion:formalQuestion as string,at:at as number}));
/** Same -세요 surface can describe an honored subject or request action. Keep the formal speech acts separate. */
export const t15RequestForms=[
 ['가다','가세요','가십니다','가십니까','가십시오','가',4],['오다','오세요','오십니다','오십니까','오십시오','와',4],['보다','보세요','보십니다','보십니까','보십시오','봐',4],['사다','사세요','사십니다','사십니까','사십시오','사',4],
 ['읽다','읽으세요','읽으십니다','읽으십니까','읽으십시오','읽어',4],['쓰다','쓰세요','쓰십니다','쓰십니까','쓰십시오','써',4],['기다리다','기다리세요','기다리십니다','기다리십니까','기다리십시오','기다려',4],
 ['타다','타세요','타십니다','타십니까','타십시오','타',4],['내리다','내리세요','내리십니다','내리십니까','내리십시오','내려',4],['앉다','앉으세요','앉으십니다','앉으십니까','앉으십시오','앉아',4],['돌아가다','돌아가세요','돌아가십니다','돌아가십니까','돌아가십시오','돌아가',4],['멈추다','멈추세요','멈추십니다','멈추십니까','멈추십시오','멈춰',4],['걷다','걸으세요','걸으십니다','걸으십니까','걸으십시오','걸어',4],['돌다','도세요','도십니다','도십니까','도십시오','돌아',4],
 ['건너다','건너세요','건너십니다','건너십니까','건너십시오','건너',5],['직진하다','직진하세요','직진하십니다','직진하십니까','직진하십시오','직진해',5],
 ['환승하다','환승하세요','환승하십니다','환승하십니까','환승하십시오','환승해',6],['갈아타다','갈아타세요','갈아타십니다','갈아타십니까','갈아타십시오','갈아타',6],['도착하다','도착하세요','도착하십니다','도착하십니까','도착하십시오','도착해',6],['출발하다','출발하세요','출발하십니다','출발하십니까','출발하십시오','출발해',6],
].map(([lemma,polite,formal,formalQuestion,formalRequest,casual,at])=>({lemma:lemma as string,polite:polite as string,alternative:(polite as string).replace(/세요$/u,'셔요'),formal:formal as string,formalQuestion:formalQuestion as string,formalRequest:formalRequest as string,casual:casual as string,at:at as number}));
type Word=readonly [rr:string,ko:string,vi:string,pos:Topik1VocabRow['pos'],origin:Topik1VocabRow['origin'],model:number,pronunciation?:string];
const words:Record<Slug,readonly Word[]>={
 transport:[['beoseu','버스','xe buýt','noun','loan',0],['jihacheol','지하철','tàu điện ngầm','noun','sino',0],['taeksi','택시','taxi','noun','loan',1,'택씨'],['bihaenggi','비행기','máy bay','noun','sino',3],['jajeongeo','자전거','xe đạp','noun','sino',4]],
 'travel-time':[['geollida','걸리다','mất thời gian; mắc bệnh (tùy ngữ cảnh)','verb','native',0],['eolmana','얼마나','bao lâu, bao nhiêu (mức độ)','adverb','native',3],['chulbal','출발','sự xuất phát','noun','sino',2],['dochak','도착','sự đến nơi','noun','sino',2]],
 stations:[['jeongnyujang','정류장','trạm dừng xe','noun','sino',1,'정뉴장'],['gonghang','공항','sân bay','noun','sino',2],['chulgu','출구','lối ra','noun','sino',0],['noseon','노선','tuyến đường, tuyến xe','noun','sino',3]],
 directions:[['oreunjjok','오른쪽','bên phải','noun','native',0],['oenjjok','왼쪽','bên trái','noun','native',1],['ttokbaro','똑바로','thẳng (hướng đi)','adverb','native',2,'똑빠로'],['gil','길','đường','noun','native',2],['jjuk','쭉','cứ đi thẳng (theo ngữ cảnh)','adverb','native',3],['dolda','돌다','rẽ, quay','verb','native',1]],
 'polite-requests':[['tada','타다','lên, đi (xe)','verb','native',0],['anda','앉다','ngồi','verb','native',1,'안따'],['doragada','돌아가다','quay về','verb','native',3],['meomchuda','멈추다','dừng','verb','native',3]],
 crossings:[['geonneoda','건너다','đi qua, băng qua','verb','native',0],['hoengdanbodo','횡단보도','vạch sang đường','noun','sino',0],['sinhodeung','신호등','đèn tín hiệu giao thông','noun','sino',1],['geonneopyeon','건너편','phía bên kia','noun','native',2],['jikjinhada','직진하다','đi thẳng','verb','mixed',3,'직찐하다'],['gyocharo','교차로','giao lộ','noun','sino',3]],
 transfers:[['hwanseunghada','환승하다','chuyển tuyến, chuyển phương tiện','verb','mixed',0],['garatada','갈아타다','đổi tàu/xe','verb','native',1],['seunggangjang','승강장','sân chờ tàu/xe','noun','sino',1],['jiyeon','지연','sự chậm trễ','noun','sino',2],['dochakada','도착하다','đến nơi','verb','mixed',3,'도차카다'],['chulbalhada','출발하다','xuất phát','verb','mixed',3]],
 'route-reading':[['banghyang','방향','hướng','noun','sino',1],['geori','거리','khoảng cách (nghĩa đang học)','noun','native',1],['sageori','사거리','ngã tư','noun','mixed',2],['samgeori','삼거리','ngã ba','noun','mixed',2],['motungi','모퉁이','góc (tòa nhà, đường)','noun','native',3],['yakdo','약도','sơ đồ chỉ đường','noun','sino',0,'약또'],['miteo','미터','mét','noun','loan',1],['killomiteo','킬로미터','kilômét','noun','loan',3]],
};
export const t15Rows:readonly Topik1VocabRow[]=t15Slugs.flatMap(slug=>words[slug].map(([rr,hangul,meaning,pos,origin,model,pronunciation])=>{
 const [ko,vi]=t15Examples[slug][model]!;const form=t15OwnForms.find(f=>f.lemma===hangul);const request=t15RequestForms.filter(f=>f.lemma===hangul&&f.at<=t15Slugs.indexOf(slug));
 return{id:`ko:vocab:${rr}`,unitId,lessonSlug:`t15-${slug}`,hangul,romanization:rr,pos,origin,gloss:{vi:meaning},example:{ko,vi},...(pronunciation?{pronunciation}:{}),...(form?{surfaceForms:[form.polite,form.past,...request.flatMap(f=>[f.polite,f.alternative])]}:{})};
}));
const grammar:Record<Slug,readonly [string,string,readonly string[]]>={
 transport:['N(으)로 + nơi đến에 가요; 지하철로 (ㄹ + 로)','nói phương tiện di chuyển',['으로','로']],
 'travel-time':['N에서 N까지 + thời lượng + 걸려요; 얼마나 걸려요','phân biệt điểm đầu, điểm cuối và thời lượng',['에서','까지']],
 stations:['Số Hán-Hàn + 번 + 출구; 입구 khác 출구','đọc biển ga và trạm dừng',['번']],
 directions:['오른쪽/왼쪽으로; 길로 똑바로/쭉 가요','đọc và nói hướng đi',[]],
 'polite-requests':['V-(으)세요: 타세요/앉으세요/걸으세요; mô tả kính ngữ khác yêu cầu','đưa lời yêu cầu và giữ đúng ý định giao tiếp',['타세요','앉으세요','걸으세요']],
 crossings:['횡단보도를 건너세요; 교차로에서 직진하세요','đọc chỉ dẫn với địa điểm và hướng',[]],
 transfers:['환승해요/갈아타요; 출발해요/도착해요; 지연 안내','đọc thông báo và phân biệt đổi tuyến, xuất phát, đến',[]],
 'route-reading':['N에서 N까지의 거리; hướng + khoảng cách 미터/킬로미터','đọc tuyến đường và số đo, giữ đúng điểm xuất phát',['까지의']],
};
export const t15GrammarManifest:readonly GrammarRow[]=t15Slugs.map(slug=>({id:`ko:grammar:t15-${slug}`,unitId,lessonSlug:`t15-${slug}`,pattern:grammar[slug][0],gloss:{vi:grammar[slug][1]},forms:grammar[slug][2]}));
