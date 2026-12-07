import type { Lesson, LessonBlock, LocalizedText, Question, Unit } from '@solo/content-schema';
import type { UnitContent } from '../unit-content.ts';
import { assertSchedule } from '../schedule.ts';
import type { ScheduleRow } from '../schedule.ts';
import { t4Rows, t4GrammarManifest } from '../manifest/topik1-t4.ts';
import { vocabIdsInText } from '../authoring-checks.ts';
import { dialogue, finishUnit, hangul, introducedBy, item, mistake, narration, objective, POLITE, TYPE_SENTENCE, questionKit, rule, say, sentence, tip, vi } from './kit.ts';

const FILE = 'languages/ko/src/content/topik1/u4.ts';
const UNIT = 'ko:unit:t4';
const STAGE = 'ko:stage:topik1';
const { meta, choice, typed } = questionKit(FILE, '2026-11-27T00:00:00.000Z');
type C = readonly [prompt: string, options: readonly [string, string, string], correct: number, explanation: string];
type T = readonly [prompt: string, answer: string, explanation: string];
interface Spec {
  slug: string; title: string; en: string; skill: string; goal: string; explanation: string; lecture: string;
  examples: readonly (readonly [string, string])[];
  chat?: readonly (readonly [string, string])[];
  mistakes: readonly (readonly [string, string, string])[];
  choices: readonly C[]; types: readonly T[]; review: readonly [T, T];
}
const translate = (meaning: string) => `Viết bằng chữ Hangul ${POLITE}: “${meaning}”`;
const specs: readonly Spec[] = [
  {
    slug:'native-small', title:'Đếm một đến bốn bằng số thuần Hàn', en:'Native numbers one to four', skill:'vocabulary',
    goal:'Đếm từ một đến bốn bằng 하나, 둘, 셋, 넷; phân biệt bộ số dùng để đếm với số Hán-Hàn đã học.',
    explanation:'Khi đếm, dùng 하나 (1), 둘 (2), 셋 (3), 넷 (4). Đây là số thuần Hàn. 일, 이, 삼, 사 là bộ Hán-Hàn đã học, dùng trong những tình huống khác như tiền hay số điện thoại. 수 nghĩa là số lượng. Bài này luyện dạng đứng một mình; dạng trước đơn vị đếm sẽ học sau. Không đổi mọi số đã biết sang bộ mới: số điện thoại vẫn đọc từng số bằng bộ Hán-Hàn.',
    lecture:'Bạn đã đọc tiền và số điện thoại bằng bộ số Hán Hàn. Hôm nay ta thêm một bộ số để đếm đồ vật và người. Trước hết nghe bốn số đầu, rồi đếm cùng giọng đọc. Số một kết thúc bằng nguyên âm, còn số hai, ba và bốn có phụ âm cuối. Hãy giữ âm cuối gọn, không thêm một nguyên âm phía sau. Khi đếm lại, đừng chỉ thuộc thứ tự: nhìn hai hoặc ba vật rồi nói ngay số tương ứng. Bộ số cũ vẫn cần dùng cho tiền và số điện thoại. Ta đang học thêm cách dùng theo ngữ cảnh, chứ không thay bộ số cũ.',
    examples:[['하나 둘 셋 넷','Một, hai, ba, bốn.'],['둘 셋','Hai, ba.'],['넷 하나','Bốn, một.'],['수는 하나예요','Số lượng là một.'],['셋 둘 하나','Ba, hai, một.']],
    mistakes:[['일 이 삼 사','하나 둘 셋 넷','Cả hai dãy đều là số đúng, nhưng yêu cầu đang luyện đếm bằng bộ thuần Hàn. Hãy chọn đúng bộ số thay vì coi một bộ luôn luôn sai.'],['세','셋','Đứng một mình khi đếm là 셋. 세 là dạng dùng trước đơn vị đếm, sẽ học trong bài về lượng từ. Đừng đổi dạng quá sớm.']],
    choices:[['Chọn số thuần Hàn của 2.',['하나','둘','셋'],1,'둘 là 2; 하나 là 1 và 셋 là 3.'],['Dãy nào đếm từ 1 đến 4 bằng bộ thuần Hàn?',['하나 둘 셋 넷','일 이 삼 사','둘 셋 넷 하나'],0,'하나 둘 셋 넷 là bộ thuần Hàn theo đúng thứ tự.'],['수 có nghĩa nào trong bài đếm?',['tên','người','số lượng'],2,'수 ở đây nghĩa là số lượng.'],['Đọc ngược từ 3 xuống 1, chọn dãy đúng.',['하나 둘 셋','셋 하나 둘','셋 둘 하나'],2,'Đếm ngược ba, hai, một là 셋 둘 하나.']],
    types:[['Nghe và gõ số thuần Hàn vừa nghe.','하나','하나 là một, gồm hai âm tiết.'],['Viết số thuần Hàn của 3 khi đứng một mình.','셋','Dạng đứng một mình là 셋, không phải 세.'],[translate('Số lượng là bốn.'),'수는 넷이에요','넷 là bốn và có patchim; 수 là số lượng.'],['Viết bằng bộ thuần Hàn dãy: 2 – 1 – 4.','둘 하나 넷','Đọc lần lượt từng số theo đúng thứ tự đã cho.']],
    review:[[translate('Tiền tiêu vặt là 10.000 won. Điểm là 50 phần trăm.'),'용돈은 만 원이에요 점수는 오십 퍼센트예요','Tiền dùng số Hán-Hàn; 퍼센트 theo sau số phần trăm.'],[`Ôn câu hỏi 생일은 며칠이에요?: ${translate('Sinh nhật là ngày 3 tháng 6. Ngày kỷ niệm là ngày 5 tháng 10.')}`,'생일은 유월 삼 일이에요 기념일 날짜는 시월 오 일이에요','Câu hỏi dùng 며칠; thứ tự trong câu trả lời là tháng rồi ngày.']],
  },
  {
    slug:'native-large', title:'Đếm đến mười và ghép số mười mấy', en:'Native numbers five to nineteen', skill:'vocabulary',
    goal:'Đọc và viết 다섯 đến 열, rồi ghép 열 với một số đơn vị để nói 11–19.',
    explanation:'다섯 5, 여섯 6, 일곱 7, 여덟 8, 아홉 9, 열 10. Từ 11 đến 19, ghép 열 + số đơn vị, viết liền: 열하나 11, 열둘 12, 열아홉 19. Đứng một mình vẫn dùng 하나, 둘, 셋, 넷. Trong 여덟, cụm phụ âm cuối đọc là [ㄹ]; chính tả vẫn giữ ㄼ. Đừng viết 여덜 chỉ vì nghe phụ âm cuối là ㄹ.',
    lecture:'Ta nối tiếp bốn số đầu để đếm đến mười. Nghe từng nhóm nhỏ, nói theo rồi thử tự đếm từ một đến mười. Hai số năm và sáu có chữ cuối giống nhau; hãy chú ý âm đầu để phân biệt. Số tám có hai phụ âm viết ở cuối nhưng khi đứng riêng chỉ nghe âm cuối lờ. Giữ nguyên chính tả đã học, không viết theo âm nghe được. Khi qua mười, đặt số mười ở trước số đơn vị và viết thành một từ. Mười hai khác với hai mươi, nên hãy xác định hàng chục trước. Thử đọc xuôi và ngược một vài số để không chỉ nhớ một bài vè.',
    examples:[['다섯 여섯','Năm, sáu.'],['일곱 여덟','Bảy, tám.'],['아홉 열','Chín, mười.'],['열하나 열둘','Mười một, mười hai.'],['열여덟 열아홉','Mười tám, mười chín.']],
    mistakes:[['여덜','여덟','Khi đứng riêng 여덟 đọc là [여덜], nhưng chính tả có ㄼ. Viết đúng chữ đã học, không bỏ phụ âm vì cách đọc khác chữ viết.'],['둘열','열둘','Số mười đứng trước số đơn vị: 열둘 là 12. 둘열 không phải cách ghép số thuần Hàn đúng.']],
    choices:[['Chọn số 8 bằng bộ thuần Hàn.',['일곱','아홉','여덟'],2,'여덟 là 8; 일곱 là 7, 아홉 là 9.'],['열둘 có giá trị bao nhiêu?',['mười hai','hai mươi','mười một'],0,'열 đứng trước 둘 nên đây là 10 + 2.'],['Chọn cách viết đúng số 9 thuần Hàn.',['아홉','아흡','여덟'],0,'Chữ đúng của 9 là 아홉; giữ nguyên nguyên âm ㅗ.'],['Số nào đứng ngay sau 여섯 khi đếm xuôi?',['다섯','일곱','아홉'],1,'Sau sáu là bảy: 일곱.']],
    types:[['Nghe và gõ số thuần Hàn vừa nghe.','다섯','다섯 là năm, phụ âm cuối không đọc bật ra thành âm tiết mới.'],['Viết bằng số thuần Hàn: 6.','여섯','여섯 là sáu, đừng nhầm với 다섯 là năm.'],['Viết bằng số thuần Hàn: 19.','열아홉','열 10 + 아홉 9, ghép thành 열아홉.'],['Viết bằng bộ thuần Hàn dãy: 7 – 10 – 11.','일곱 열 열하나','Mỗi số trong dãy giữ đúng thứ tự được yêu cầu.']],
    review:[[translate('Tiền tiêu vặt là 20.000 won. Điểm là 70 phần trăm.'),'용돈은 이만 원이에요 점수는 칠십 퍼센트예요','Ôn tiền và phần trăm bằng bộ Hán-Hàn.'],[`Trả lời 몇 년 몇 월이에요? ${translate('Là tháng 6 năm 2026. Không phải tháng 10.')}`,'이천이십육 년 유월이에요 시월이 아니에요','년 theo sau năm; 유월 và 시월 là hai tên tháng bất quy tắc.']],
  },
  {
    slug:'native-tens', title:'Các số chục thuần Hàn đến 99', en:'Native tens and compounds', skill:'vocabulary',
    goal:'Nhận biết tám số chục từ 스물 đến 아흔 và ghép số chục với số đơn vị.',
    explanation:'20 스물, 30 서른, 40 마흔, 50 쉰, 60 예순, 70 일흔, 80 여든, 90 아흔. Số ghép là số chục + số đơn vị, viết liền: 스물하나 21, 서른둘 32, 아흔아홉 99. Không ghép bằng cách thêm 열 vào sau số đơn vị như tiếng Việt. Bài này chỉ luyện dạng số đứng riêng; dạng trước đơn vị đếm ở bài tiếp theo.',
    lecture:'Các số chục thuần Hàn cần học từng từ riêng. Ta học theo từng cặp để phân biệt âm và ý nghĩa, thay vì đoán từ bộ số Hán Hàn. Khi đã nhớ một số chục, đặt số đơn vị sau nó để tạo số mới. Hãy nghĩ ba mươi cộng hai, rồi đọc hai phần liền nhau. Số hai mươi và số hai có cách dùng khác nhau, nên đừng đổi thứ tự. Trước tiên nghe lại các số chục, sau đó chọn một số chục và thêm các số từ một đến chín. Khi chưa nhớ, mở bảng để nhìn; luyện vài lần rồi che bảng và tự đọc lại.',
    examples:[['스물 서른','Hai mươi, ba mươi.'],['마흔 쉰','Bốn mươi, năm mươi.'],['예순 일흔','Sáu mươi, bảy mươi.'],['여든 아흔','Tám mươi, chín mươi.'],['스물셋 서른둘','Hai mươi ba, ba mươi hai.'],['아흔아홉','Chín mươi chín.']],
    mistakes:[['둘열','스물','Hai mươi có từ riêng là 스물, không ghép 둘 với 열. Bộ số thuần Hàn không dùng quy tắc nhân chục của bộ Hán-Hàn.'],['셋서른','서른셋','Số chục đứng trước số đơn vị: 서른셋 là 33. Đừng đảo thứ tự như cách nói không theo cấu trúc vừa học.']],
    choices:[['Chọn số thuần Hàn của 40.',['서른','마흔','쉰'],1,'마흔 là 40; 서른 là 30 và 쉰 là 50.'],['Chọn cách viết số thuần Hàn 23.',['마흔셋','스물셋','일흔셋'],1,'스물 20 + 셋 3 → 23; hai đáp án kia là 43 và 73.'],['Chọn dãy thuần Hàn 60 – 70 – 80.',['예순 여든 일흔','일흔 예순 여든','예순 일흔 여든'],2,'예순 60, 일흔 70, 여든 80; giữ đúng thứ tự.'],['Chọn dãy thuần Hàn 20 – 50 – 90.',['스물 쉰 아흔','쉰 스물 아흔','스물 아흔 쉰'],0,'Ba số chục là 스물 20, 쉰 50 và 아흔 90.']],
    types:[['Nghe và gõ số thuần Hàn vừa nghe.','여든','여든 là tám mươi, không phải 여덟 là tám.'],['Viết số thuần Hàn của 31, đứng một mình.','서른하나','서른 30 + 하나 1, viết liền.'],['Viết số thuần Hàn của 62, đứng một mình.','예순둘','예순 60 + 둘 2, viết liền.'],['Viết số thuần Hàn của 97, đứng một mình.','아흔일곱','아흔 90 + 일곱 7, viết liền.']],
    review:[[translate('Tên tôi là Minsu.'),'제 이름은 민수예요','Ôn T1: 제 이름은 đứng trước tên.'],[translate('Đây là 20.000 won.'),'이것은 이만 원이에요','Ôn T3: tiền vẫn dùng số Hán-Hàn: 이만.']],
  },
  {
    slug:'counter-gae', title:'Đếm đồ vật với 개', en:'Counting objects with gae', skill:'grammar',
    goal:'Dùng 한/두/세/네/스무 trước 개, đồng thời giữ đúng dạng số ghép như 스물한 개.',
    explanation:'Đếm đồ vật: danh từ + số thuần Hàn + 개. Trước đơn vị đếm: 하나 → 한, 둘 → 두, 셋 → 세, 넷 → 네, và đúng số 20: 스물 → 스무. Viết mẫu chuẩn: 사과 한 개, 계란 두 개, 귤 세 개, 바나나 네 개. Trong số ghép, chỉ đổi phần đơn vị: 스물하나 → 스물한, không viết 스무한. 개 ở đây là đơn vị đếm, khác từ 개 “con chó”. 과일 là trái cây. 빵 có thể đếm với 개 khi nói đến từng cái bánh.',
    lecture:'Khi nói có bao nhiêu đồ vật, tiếng Hàn thường cần một đơn vị đếm sau số. Ta bắt đầu với đơn vị dùng khá rộng cho từng món đồ hoặc quả. Hãy nhìn đồ vật, nói tên của nó, rồi nói số lượng và đơn vị đếm. Có năm dạng số cần nhớ khi đứng trước đơn vị. Bốn số đầu rút ngắn, và số hai mươi có dạng riêng khi đứng đúng một mình trước đơn vị. Trong hai mươi mốt, hãy giữ phần hai mươi và chỉ đổi số một ở cuối. Nghe các mẫu rồi tự đếm đồ quanh bạn. Khi viết, tách số lượng và đơn vị đếm bằng dấu cách.',
    examples:[['사과 한 개예요','Là một quả táo.'],['계란 두 개예요','Là hai quả trứng.'],['귤 세 개예요','Là ba quả quýt.'],['바나나 네 개예요','Là bốn quả chuối.'],['빵 스무 개예요','Là hai mươi cái bánh.'],['과일 스물한 개예요','Là hai mươi mốt quả trái cây.']],
    chat:[['이것은 뭐예요?','Đây là gì?'],['사과 한 개예요','Là một quả táo.']],
    mistakes:[['하나 개','한 개','Trước 개, dùng 한 thay cho 하나. Dạng đầy đủ dùng khi đếm đứng riêng; dạng rút gọn dùng ngay trước đơn vị đếm.'],['스무한 개','스물한 개','Trong số 21, giữ 스물 và đổi 하나 thành 한. 스무 chỉ thay cho đúng số 20 đứng trước đơn vị đếm.']],
    choices:[['Điền dạng số đúng: 사과 ___ 개 (một quả táo).',['하나','한','일'],1,'Trước 개, 하나 rút thành 한.'],['Đếm ba quả quýt: chọn cụm đúng. 귤, 계란 và 바나나 đều đếm từng quả bằng 개.',['귤 세 개','귤 셋 개','귤 개 세'],0,'Danh từ + số rút gọn + đơn vị: 귤 세 개.'],['Chọn cách viết mẫu của 20 cái bánh. Đếm từng cái 빵 và từng quả 과일 đều dùng 개.',['빵 스물 개','빵 스무 개','빵 개 이십'],1,'Đúng số 20 trước 개 dùng 스무.'],['Chọn số 21 quả chuối. 바나나 là một loại 과일; đếm từng quả bằng 개.',['바나나 스무한 개','바나나 스물하나 개','바나나 스물한 개'],2,'Chỉ rút gọn số đơn vị cuối: 스물한.']],
    types:[[translate('Là hai cái bánh.'),'빵 두 개예요','두 + 개; 개 kết thúc bằng nguyên âm nên dạng rút gọn là 예요.'],[translate('Là năm quả trứng.'),'계란 다섯 개예요','다섯 không rút gọn khi đứng trước 개.'],[translate('Là bốn quả táo.'),'사과 네 개예요','넷 đổi thành 네 trước đơn vị đếm.'],[translate('Là hai mươi quả quýt.'),'귤 스무 개예요','Đúng số 20 trước 개 dùng 스무.']],
    review:[[`Ôn câu hỏi 생일은 며칠이에요?: ${translate('Sinh nhật là ngày 7 tháng 10. Ngày kỷ niệm là ngày 9 tháng 6.')}`,'생일은 시월 칠 일이에요 기념일 날짜는 유월 구 일이에요','Nhớ tên tháng đặc biệt và thứ tự tháng rồi ngày.'],[`Trả lời 몇 년 몇 월이에요? ${translate('Là tháng 10 năm 2025. Không phải tháng 6.')}`,'이천이십오 년 시월이에요 유월이 아니에요','Giữ số Hán-Hàn khi đọc năm và tháng.']],
  },
  {
    slug:'people', title:'Đếm người với 명', en:'Counting people', skill:'grammar',
    goal:'Hỏi 몇 명이에요? và dùng số thuần Hàn + 명 để nói số người.',
    explanation:'Đếm người dùng 명: 학생 두 명, 손님 세 명. Đây là đơn vị khác 개 dùng cho đồ vật. Hỏi số người: 몇 명이에요? Trả lời: 두 명이에요. Đơn vị 명 có patchim ㅇ nên sau nó là 이에요. 손님 là khách, 직원 là nhân viên, 이웃 là hàng xóm, 동료 là đồng nghiệp, 어른 là người lớn. Dạng số trước 명 cũng rút gọn: 한 명, 두 명, 세 명, 네 명, 스무 명.',
    lecture:'Khi người nghe hỏi có mấy người, ta dùng đơn vị đếm dành cho người. Bộ số vẫn là bộ thuần Hàn, và các dạng rút gọn cũng giống bài đếm đồ vật. Điểm thay đổi là đơn vị phía sau. Hãy nhận diện tên người hoặc nhóm người trước, rồi thêm số lượng. Sau đơn vị này, dùng dạng dài của đuôi lịch sự vì có phụ âm cuối. Câu hỏi dùng từ hỏi số lượng ở trước đơn vị. Nghe hỏi, đáp lại đúng số người; không cần trả lời vâng khi câu hỏi muốn một con số. Thử nói số học sinh, số khách và số đồng nghiệp trong những tình huống khác nhau.',
    examples:[['손님 세 명이에요','Là ba vị khách.'],['직원 두 명이에요','Là hai nhân viên.'],['이웃 한 명이에요','Là một người hàng xóm.'],['동료 네 명이에요','Là bốn đồng nghiệp.'],['어른 다섯 명이에요','Là năm người lớn.']],
    chat:[['몇 명이에요?','Có mấy người?'],['두 명이에요','Có hai người.']],
    mistakes:[['손님 세 개','손님 세 명','Khách là người nên dùng 명, không dùng 개. Cùng một con số nhưng phải chọn đơn vị theo đối tượng đang đếm.'],['두 명예요','두 명이에요','명 kết thúc bằng phụ âm ㅇ nên gắn 이에요. Dạng 명예요 bỏ mất 이 sau một danh từ có patchim.']],
    choices:[['Với 동료, chọn câu hỏi số người.',['몇 개예요','몇 명이에요','몇 번이에요'],1,'Hỏi người dùng 몇 명이에요; 개 hỏi đồ vật.'],['Hai nhân viên: chọn cụm đúng.',['직원 두 명','직원 둘 명','직원 두 개'],0,'Trước 명, 둘 đổi thành 두.'],['Chọn câu nói bốn người hàng xóm.',['이웃 넷 개예요','이웃 네 명예요','이웃 네 명이에요'],2,'네 trước 명; sau 명 dùng 이에요.'],['Với 동료, 손님 hay 어른, dùng dạng số nào của ba trước 명?',['삼','셋','세'],2,'셋 rút thành 세 trước 명.']],
    types:[[translate('Có sáu vị khách.'),'손님 여섯 명이에요','여섯 giữ nguyên trước 명.'],[translate('Có ba nhân viên.'),'직원 세 명이에요','셋 rút thành 세 trước 명.'],[translate('Có hai người hàng xóm.'),'이웃 두 명이에요','둘 đổi thành 두; 명 đếm người.'],[translate('Có mười người lớn.'),'어른 열 명이에요','열 không rút gọn trước 명.']],
    review:[[translate('Tôi là người Việt Nam.'),'저는 베트남 사람이에요','Ôn cách giới thiệu quốc tịch.'],[translate('Đó là sách của giáo viên.'),'그것은 선생님의 책이에요','Ôn sở hữu: chủ sở hữu đứng trước 의 và vật thuộc sở hữu.']],
  },
  {
    slug:'age', title:'Nói tuổi với 살', en:'Age and native-number contractions', skill:'grammar',
    goal:'Nói tuổi bằng số thuần Hàn + 살, phân biệt 스무 살 với 스물한 살 và dùng 동갑.',
    explanation:'나이 là tuổi tác; đơn vị thường dùng để nói tuổi là 살. Nói “Tôi 20 tuổi”: 저는 스무 살이에요. Nói 21 tuổi: 저는 스물한 살이에요, không phải 스무한 살. Trong 22–24, dùng 스물두, 스물세, 스물네. Dạng 30 tuổi là 서른 살, không đổi thành dạng hai mươi. 동갑 nghĩa là cùng tuổi: 우리는 동갑이에요. Tuổi trong bài là con số người nói cung cấp; không tính từ năm sinh hay tự suy ra cách tính tuổi của người đó.',
    lecture:'Ta dùng số thuần Hàn để nói tuổi với đơn vị tuổi đã chọn trong bài. Tên của khái niệm tuổi và đơn vị đếm tuổi là hai từ khác nhau. Câu giới thiệu bắt đầu bằng tôi, sau đó là con số và đơn vị. Hãy đặc biệt so sánh hai mươi với hai mươi mốt. Khi số hai mươi đứng ngay trước đơn vị, nó đổi dạng; khi còn một số đơn vị ở sau, phần hai mươi giữ nguyên. Nếu hai người có tuổi bằng nhau, dùng từ cùng tuổi để nói ngắn gọn. Đừng đoán tuổi của người khác từ hình ảnh. Chỉ diễn đạt con số đã được nêu rõ trong tình huống.',
    examples:[['저는 스무 살이에요','Tôi 20 tuổi.'],['민수 씨는 스물한 살이에요','Anh Minsu 21 tuổi.'],['제 나이는 서른 살이에요','Tuổi của tôi là 30.'],['저는 스물두 살이에요','Tôi 22 tuổi.'],['우리는 동갑이에요','Chúng tôi cùng tuổi.']],
    chat:[['저는 스무 살이에요','Tôi 20 tuổi.'],['저는 스물한 살이에요','Tôi 21 tuổi.']],
    mistakes:[['저는 스무한 살이에요','저는 스물한 살이에요','Với 21, chỉ 하나 ở cuối đổi thành 한. Phần 스물 không đứng ngay trước 살 nên không đổi thành 스무.'],['스물 살','스무 살','Đúng số 20 trước đơn vị đếm là 스무. Viết tách số và đơn vị tuổi trong mẫu: 스무 살.']],
    choices:[['Để nói 나이 (tuổi tác), chọn dạng chuẩn của 20 tuổi.',['스무 살','스물 살','스무한 살'],0,'Đúng số 20 trước 살 đổi thành 스무.'],['Chọn dạng chuẩn của 21 tuổi.',['스무한 살','스물하나 살','스물한 살'],2,'Giữ 스물 và rút 하나 thành 한.'],['우리는 동갑이에요 có nghĩa gì?',['Chúng tôi cùng tuổi.','Chúng tôi có hai người.','Chúng tôi là sinh viên.'],0,'동갑 nói hai người cùng tuổi.'],['Chọn số dùng để nói 24 tuổi.',['스물넷','스물네','스무네'],1,'넷 ở cuối số ghép rút thành 네 trước 살.']],
    types:[[translate('Tôi 23 tuổi.'),'저는 스물세 살이에요','Trong 23, giữ 스물 và đổi 셋 thành 세.'],[translate('Tuổi của tôi là 25.'),'제 나이는 스물다섯 살이에요','다섯 không rút gọn; giữ nguyên 스물다섯.'],[translate('Anh Minsu 31 tuổi.'),'민수 씨는 서른한 살이에요','서른하나 đổi phần đơn vị cuối thành 서른한 trước 살.'],[translate('Chúng tôi cùng tuổi.'),'우리는 동갑이에요','동갑 có patchim nên gắn 이에요.']],
    review:[[translate('Có một học sinh.'),'학생 한 명이에요','Ôn 명 đếm người và 하나 → 한.'],[translate('Là ba quả chuối.'),'바나나 세 개예요','Ôn 개 đếm từng quả và 셋 → 세.']],
  },
  {
    slug:'bottles-cups', title:'Đếm chai và ly đồ uống', en:'Bottles and cups', skill:'grammar',
    goal:'Dùng 병 cho chai/lọ, 잔 cho ly đồ uống và chọn lượng từ theo cách đựng.',
    explanation:'병 đếm chai/lọ, 잔 đếm ly/cốc đồ uống: 물 한 병, 커피 두 잔. Cùng một đồ uống có thể dùng đơn vị khác tùy vật chứa: 주스 한 병 là một chai nước ép; 주스 한 잔 là một ly nước ép. 주스 là nước ép, 콜라 là cô la, 음료 là đồ uống, 생수 là nước uống đóng chai. Cốc như một đồ vật có thể đếm 컵 두 개; lượng đồ uống trong cốc dùng 두 잔. 병 và 잔 đều có patchim nên gắn 이에요.',
    lecture:'Một đồ uống có thể được đếm theo chai hoặc theo ly. Trước hết hãy nhìn cách nó được đựng trong tình huống, rồi chọn đơn vị phù hợp. Khi đề nói rõ chai, dùng đơn vị chai; khi nói rõ ly, dùng đơn vị ly. Không cần ghi nhớ một đồ uống chỉ đi với một đơn vị duy nhất. Chai nước ép và ly nước ép đều có nghĩa, nhưng lượng hoặc cách đựng khác nhau. Các số một, hai, ba và bốn vẫn rút gọn ở trước cả hai đơn vị. Khi đọc câu, nhớ nối đơn vị có phụ âm cuối với đuôi lịch sự phía sau. Tập chuyển một câu từ chai sang ly rồi tự giải thích nghĩa thay đổi ra sao.',
    examples:[['물 한 병이에요','Là một chai nước.'],['커피 두 잔이에요','Là hai ly cà phê.'],['주스 세 잔이에요','Là ba ly nước ép.'],['콜라 네 병이에요','Là bốn chai cô la.'],['생수 두 병이에요','Là hai chai nước uống.'],['이것은 음료예요','Đây là đồ uống.']],
    chat:[['이것은 뭐예요?','Đây là gì?'],['주스 한 병이에요','Là một chai nước ép.']],
    mistakes:[['커피 둘 잔','커피 두 잔','Trước 잔, 둘 đổi thành 두. Dùng dạng đầy đủ khi đếm đứng riêng, dạng rút gọn ngay trước đơn vị.'],['물 세 명','물 세 병','명 dùng cho người. Khi tình huống nói nước đựng trong ba chai, đơn vị phù hợp là 병, không phải 명.']],
    choices:[['Một ly cà phê: chọn cụm đúng.',['커피 한 명','커피 하나 잔','커피 한 잔'],2,'잔 dùng cho ly đồ uống; 하나 rút thành 한.'],['Với 주스, 콜라, 음료 hay 생수 đựng trong hai chai, dùng đơn vị nào?',['명','살','병'],2,'Đã nói rõ chai nên chọn 병.'],['주스 한 병 và 주스 한 잔 khác nhau ở đâu?',['Cách đựng: chai và ly.','Một câu nói nước, một câu nói người.','Không có khác biệt về nghĩa.'],0,'Một bên là chai nước ép, bên kia là ly nước ép.'],['Nói bốn ly đồ uống: chọn cụm đúng.',['음료 네 잔','음료 넷 잔','음료 네 명'],0,'넷 đổi thành 네 trước 잔.']],
    types:[[translate('Là năm chai cô la.'),'콜라 다섯 병이에요','다섯 giữ nguyên, 병 đếm chai.'],[translate('Là sáu ly nước ép.'),'주스 여섯 잔이에요','여섯 giữ nguyên trước 잔.'],[translate('Là bốn chai nước uống.'),'생수 네 병이에요','넷 đổi thành 네 trước 병.'],[translate('Là ba ly cà phê.'),'커피 세 잔이에요','셋 đổi thành 세 trước 잔.']],
    review:[[translate('Tôi 22 tuổi.'),'저는 스물두 살이에요','Ôn số ghép: chỉ 둘 ở cuối rút thành 두.'],[translate('Có bảy vị khách.'),'손님 일곱 명이에요','Ôn 명 dùng cho người; 일곱 không rút gọn.']],
  },
  {
    slug:'books', title:'Đếm sách với 권 và chọn đúng lượng từ', en:'Books and counter review', skill:'writing',
    goal:'Dùng 권 cho sách/vở và chọn đúng 개, 명, 살, 병, 잔, 권 trong tình huống cụ thể.',
    explanation:'권 dùng cho từng quyển sách, vở hoặc tài liệu đóng quyển: 책 한 권, 공책 두 권. 잡지 là tạp chí, 만화책 là truyện tranh, 소설 là tiểu thuyết, 교과서 là sách giáo khoa, 수첩 là sổ tay. Trước 권 vẫn dùng số thuần Hàn rút gọn. Hỏi 몇 권이에요?, trả lời 세 권이에요. Phân biệt đối tượng: 개 đếm đồ vật, 명 đếm người, 살 nói tuổi, 병 đếm chai, 잔 đếm ly đồ uống, 권 đếm quyển sách/vở. Khi đề không nói cách đựng thì không tự đoán chai hay ly.',
    lecture:'Ở bài cuối, ta học đơn vị đếm quyển sách rồi tổng hợp cả nhóm. Đừng chọn đơn vị chỉ vì một con số quen mắt. Hãy xác định thứ đang được đếm là người, đồ vật, tuổi, chai, ly đồ uống hay sách đóng quyển. Sau đó chọn số thuần Hàn và rút gọn nếu cần. Một quyển sách và một người đều dùng dạng số một rút gọn, nhưng đơn vị phía sau khác nhau. Tập hỏi số quyển và trả lời bằng một con số cụ thể. Trong phần kiểm tra, đọc kỹ tình huống rồi mới viết câu. Khi viết số bằng chữ, tách đơn vị đếm khỏi số nhưng gắn đuôi lịch sự vào đơn vị.',
    examples:[['책 한 권이에요','Là một quyển sách.'],['잡지 두 권이에요','Là hai quyển tạp chí.'],['만화책 세 권이에요','Là ba quyển truyện tranh.'],['소설 네 권이에요','Là bốn quyển tiểu thuyết.'],['교과서 다섯 권이에요','Là năm quyển sách giáo khoa.'],['수첩 두 권이에요','Là hai quyển sổ tay.']],
    chat:[['몇 권이에요?','Có mấy quyển?'],['세 권이에요','Có ba quyển.']],
    mistakes:[['책 둘 권','책 두 권','Dạng 둘 rút thành 두 trước đơn vị đếm 권. Viết tách 두 và 권 trong mẫu chuẩn.'],['학생 한 권','학생 한 명','권 dùng cho sách/vở đóng quyển. Học sinh là người, nên dùng 명. Chọn lượng từ theo đối tượng.']],
    choices:[['Với 잡지, 만화책, 소설, 교과서 hay 수첩 đóng quyển, hỏi số lượng bằng câu nào?',['몇 권이에요','몇 명이에요','몇 병이에요'],0,'Sách đóng quyển đếm bằng 권.'],['Hai quyển sổ tay: chọn cụm đúng.',['수첩 두 명','수첩 둘 권','수첩 두 권'],2,'둘 đổi thành 두 trước 권.'],['Điền đơn vị: 학생 세 ___.',['권','명','잔'],1,'학생 là người nên dùng 명.'],['Chọn đơn vị đếm đồ uống đã rót vào ly.',['병','잔','살'],1,'Tình huống đã nói rõ ly nên dùng 잔.']],
    types:[[translate('Là sáu quyển tạp chí.'),'잡지 여섯 권이에요','여섯 không rút gọn, 권 đếm quyển.'],[translate('Là bảy quyển truyện tranh.'),'만화책 일곱 권이에요','일곱 giữ nguyên trước 권.'],[translate('Là ba quyển sách giáo khoa.'),'교과서 세 권이에요','셋 rút thành 세 trước 권.'],[translate('Là hai mươi quyển tiểu thuyết.'),'소설 스무 권이에요','Đúng số 20 đứng trước 권 dùng 스무.']],
    review:[[translate('Là bảy chai nước uống.'),'생수 일곱 병이에요','Ôn 병 cho chai, không đổi 일곱.'],[translate('Tôi 24 tuổi.'),'저는 스물네 살이에요','Ôn số ghép 24: giữ 스물, đổi 넷 thành 네.']],
  },
];

// Single-syllable counters and native numerals are words here, rather than sound drills.
const refs = (text: string): string[] => {
  const tokens: string[] = text.match(/[가-힣]+/gu) ?? [];
  const native = /^(?:스물|서른|마흔|쉰|예순|일흔|여든|아흔|열)?(?:하나|둘|셋|넷|다섯|여섯|일곱|여덟|아홉)?$/u;
  const own = t4Rows.filter((row) => tokens.some((token) => token === row.hangul
    || ['이에요','예요','은','는','이','가','의'].some((ending) => token === row.hangul + ending)
    || (row.pos === 'numeral' && native.test(token) && token.includes(row.hangul)))).map((row) => row.id);
  return [...new Set([...vocabIdsInText(text).filter((id) => id !== 'ko:vocab:gae'), ...own, ...(tokens.includes('년') ? ['ko:vocab:nyeon'] : []), ...(tokens.includes('월') ? ['ko:vocab:wol'] : [])])];
};
const C = (key: string, spec: C): Question => choice({ key, prompt: spec[0], options: spec[1].map((option) => /[가-힣]/u.test(option) ? option : vi(option)), correctIndex: spec[2], explanation: spec[3], vocabIds: refs(spec[1].join(' ') + ' ' + spec[0]) });
const T = (key: string, spec: T, listen = false): Question => typed({ key, prompt: listen ? TYPE_SENTENCE : spec[0], answers: [spec[1]], mode: 'hangul', explanation: spec[2], vocabIds: refs(spec[0]+' '+spec[1]),
  ...(listen ? { listen: { speak: spec[1], fallback: spec[0].startsWith('Nghe') ? `Gõ bằng bộ số thuần Hàn: ${key.includes('native-small') ? '1' : key.includes('native-large') ? '5' : '80'}.` : spec[0].replace(/\(câu lịch sự kết thúc bằng -요\)/u, '(câu lịch sự)') } } : {}) });

export const unit: Unit = { id: UNIT, stageId: STAGE, order: 4, titles: { vi: 'Số thuần Hàn và sáu đơn vị đếm', en: 'Native Korean numbers and six counters' },
  canDo: [vi('Đếm bằng số thuần Hàn đến 99, rút gọn đúng số trước đơn vị đếm.'),vi('Nói số đồ vật, số người, tuổi, số chai/ly và số quyển sách.'),vi('Phân biệt 스무 살 (20) và 스물한 살 (21).'),vi('Chọn đúng bộ số theo ngữ cảnh, giữ số Hán-Hàn cho tiền và số điện thoại.')], ...meta({ declaration:'unit', item:'t4' }) };

const readingReviews: Readonly<Record<number, { passage:string; task:string; answer:string }>> = {
  2:{passage:'수: 하나 둘 셋 넷 다섯 여섯 일곱 여덟 아홉 열', task:'Ôn bảng số: gõ ba số đầu của hàng số lượng theo thứ tự ngược lại.',answer:'셋 둘 하나'},
  4:{passage:'수: 하나 둘 셋 넷 다섯 여섯 일곱 여덟 아홉 열\n수: 스물 서른 마흔 쉰 예순 일흔 여든 아흔\n빵 두 개 / 계란 세 개 / 귤 네 개 / 바나나 한 개 / 과일 스무 개',task:`Ôn bảng: viết câu về số lượng trái cây ${POLITE}, dùng trái cây làm chủ đề.`,answer:'과일은 스무 개예요'},
  7:{passage:'수: 스물 서른 마흔 쉰 예순 일흔 여든 아흔\n빵 세 개 / 계란 네 개 / 귤 두 개 / 바나나 한 개 / 과일 열 개\n이웃 한 명 / 동료 두 명 / 어른 세 명\n민수 씨의 나이는 스무 살이에요 지은 씨는 스무 살이에요 우리는 동갑이에요',task:`Ôn bảng: viết câu về số đồng nghiệp ${POLITE}, dùng đồng nghiệp làm chủ đề.`,answer:'동료는 두 명이에요'},
};
function reviewQuestions(spec:Spec,index:number):Question[] {
  return spec.review.map((q,i)=>{
    const reading=i===0 ? readingReviews[index] : undefined;
    if(!reading) return T(`t4-${spec.slug}-review-${i+1}`,q);
    const question=T(`t4-${spec.slug}-review-${i+1}`,[reading.task,reading.answer,'Đọc đúng hàng được hỏi trong bảng; các hàng khác là dữ kiện để đối chiếu.']);
    return {...question,passage:reading.passage,vocabIds:refs(reading.passage+' '+reading.answer)};
  });
}

export const rawLessons: readonly Lesson[] = specs.map((spec, index) => {
  const slug = `t4-${spec.slug}`;
  const own = introducedBy(UNIT, slug);
  const exampleBlocks = spec.examples.map(([text, translation]) => sentence({ text, translation, vocabIds: refs(text).filter((id) => own.includes(id)) }));
  const chunks = spec.lecture.match(/.{1,400}(?:\s|$)/gu) ?? [spec.lecture];
  const lecture = [say(`${spec.title.replace(/[가-힣]+/gu, 'đơn vị đếm').replace(/\s+/gu, ' ')}. Hãy nghe các mẫu trước rồi đọc theo.`), hangul(`${spec.examples[0]![0]}, ${spec.examples[0]![0]}`), ...chunks.flatMap((text, i) => [say(text.trim()), hangul(spec.examples[(i + 1) % spec.examples.length]![0])]), say('Bây giờ bạn xem các ví dụ bên dưới, làm lần lượt phần chọn rồi phần tự gõ. Nếu sai, đọc lời giải và thử lại trước khi đi tiếp.'), hangul(spec.examples[2]![0])];
  const examples: LessonBlock[] = spec.chat ? [...exampleBlocks.slice(0,5), dialogue({ lines: spec.chat.map(([ko,text], i) => ({ who: i % 2 === 0 ? 'A' : 'B', ko, vi: text })) })] : exampleBlocks;
  // The last vocabulary example is retained when a dialogue replaces the sixth display slot.
  if (spec.chat && exampleBlocks.length === 6) examples[4] = sentence({ text: `${spec.examples[4]![0]} / ${spec.examples[5]![0]}`, translation: `${spec.examples[4]![1]} / ${spec.examples[5]![1]}`, vocabIds: refs(`${spec.examples[4]![0]} ${spec.examples[5]![0]}`).filter((id) => own.includes(id)), speak: `${spec.examples[4]![0]} | ${spec.examples[5]![0]}` });
  return { id:`ko:lesson:${slug}`, stageId:STAGE, unitId:UNIT, order:index+1, skill:spec.skill, titles:{vi:spec.title,en:spec.en}, vocabIds:own,
    blocks:[narration({ segments:lecture }), objective({text:spec.goal}), rule({text:spec.explanation,pattern:t4GrammarManifest[index]!.pattern}), ...examples,
      ...spec.mistakes.map(([wrong,right,text]) => mistake({wrong,right,text})), tip({variant:'pattern',text:spec.explanation}),
      tip({variant:'strategy',text:'Hôm nay làm hai việc:\n• Che mẫu, đọc to và viết lại ba ví dụ của bài; mở mẫu để tự đối chiếu.\n• Làm lại các câu sai sau 10 phút, giải thích vì sao chọn bộ số hoặc đơn vị đó.'})],
    questions:[...spec.choices.map((q,i)=>C(`${slug}-pick-${i+1}`,q)),...spec.types.map((q,i)=>T(`${slug}-type-${i+1}`,q,i===0)),...reviewQuestions(spec,index)],
    ...meta({declaration:'lessons',item:slug}) };
});

export const schedule: readonly ScheduleRow[] = [13,14,15,16].map((day,i)=>({day, mainLessons:specs.slice(i*2,i*2+2).map((spec)=>`t4-${spec.slug}`), sideQuests:[], test:{slug:`t4-day${day}`,kind:day===16?'unit':'daily',warmUp:false,reviewVocabIds:[]}}));
assertSchedule(schedule,13);

// Assessment prompts and answers are distinct from the unit's practice; every answer stays inside taught knowledge.
const assessment: readonly (readonly [number, 'lesson-a'|'lesson-b'|'review', T])[] = [
  [13,'lesson-a',['Đếm theo bộ thuần Hàn và gõ dãy 4 – 2 – 3.','넷 둘 셋','Viết lần lượt bốn, hai, ba bằng số thuần Hàn.']],
  [13,'lesson-a',['Gõ dãy đếm thuần Hàn: 1 – 3 – 2.','하나 셋 둘','Giữ đúng thứ tự một, ba, hai.']],
  [13,'lesson-a',['Hoàn thành dãy đếm thuần Hàn từ 2 đến 4, gõ đủ ba số.','둘 셋 넷','Ba số liên tiếp là hai, ba, bốn.']],
  [13,'lesson-a',['Đếm ngược bằng bộ thuần Hàn từ 4 đến 2, gõ đủ dãy.','넷 셋 둘','Đếm bốn, ba, hai, không dùng bộ Hán-Hàn.']],
  [13,'lesson-b',['Viết ba số thuần Hàn: 5 – 7 – 9.','다섯 일곱 아홉','Ba số lẻ được cho là năm, bảy, chín.']],
  [13,'lesson-b',['Đếm bằng số thuần Hàn từ 8 đến 10, gõ đủ dãy.','여덟 아홉 열','Số tám viết 여덟 dù âm cuối đứng riêng đọc là ㄹ.']],
  [13,'lesson-b',['Viết số thuần Hàn của 17, đứng một mình.','열일곱','Mười cộng bảy: ghép 열 và 일곱.']],
  [13,'review',[`Ôn T3: ${translate('Giá là 800 won.')}`,'가격은 팔백 원이에요','Tiền dùng số Hán-Hàn: 팔백.']],
  [13,'review',[`Ôn T2: ${translate('Đây không phải là chìa khóa.')}`,'이것은 열쇠가 아니에요','열쇠 không có patchim nên dùng 가 trước 아니에요.']],
  [13,'review',[`Ôn T1: ${translate('Tôi là người Thái Lan.')}`,'저는 태국 사람이에요','Quốc tịch đứng trước 사람.']],
  [14,'lesson-a',['Viết số thuần Hàn của 46, đứng một mình.','마흔여섯','Ghép 마흔 và 여섯.']],
  [14,'lesson-a',['Viết số thuần Hàn của 58, đứng một mình.','쉰여덟','Ghép 쉰 và 여덟.']],
  [14,'lesson-a',['Viết số thuần Hàn của 73, đứng một mình.','일흔셋','Ghép 일흔 và 셋, chưa đứng trước lượng từ.']],
  [14,'lesson-a',['Viết số thuần Hàn của 89, đứng một mình.','여든아홉','Ghép 여든 và 아홉.']],
  [14,'lesson-b',[translate('Là sáu quả chuối.'),'바나나 여섯 개예요','여섯 không rút gọn trước 개.']],
  [14,'lesson-b',[translate('Là ba quả trứng.'),'계란 세 개예요','셋 đổi thành 세 trước 개.']],
  [14,'lesson-b',[translate('Là hai mươi mốt cái bánh.'),'빵 스물한 개예요','Giữ 스물, chỉ rút gọn 하나 thành 한.']],
  [14,'review',['Ôn ngày 13: viết số thuần Hàn của 14, đứng một mình.','열넷','Mười cộng bốn: 열넷.']],
  [14,'review',[`Ôn T2: ${translate('Đó là sách của bạn tôi.')}`,'그것은 제 친구의 책이에요','Chủ sở hữu đứng trước 의, vật ở sau.']],
  [14,'review',[`Ôn T3: ${translate('Giá là 4.000 won.')}`,'가격은 사천 원이에요','4.000 là 사천.']],
  [15,'lesson-a',[translate('Có chín nhân viên.'),'직원 아홉 명이에요','Dùng 명 cho người, 아홉 không rút gọn.']],
  [15,'lesson-a',[translate('Có hai mươi vị khách.'),'손님 스무 명이에요','Đúng số 20 trước 명 dùng 스무.']],
  [15,'lesson-a',[translate('Có ba người hàng xóm.'),'이웃 세 명이에요','셋 đổi thành 세 trước 명.']],
  [15,'lesson-a',[translate('Có sáu đồng nghiệp.'),'동료 여섯 명이에요','여섯 giữ nguyên trước 명.']],
  [15,'lesson-b',[translate('Tôi 32 tuổi.'),'저는 서른두 살이에요','서른둘 đổi phần cuối thành 두.']],
  [15,'lesson-b',[translate('Anh Minsu 26 tuổi.'),'민수 씨는 스물여섯 살이에요','여섯 không rút gọn; 스물 không đứng sát 살.']],
  [15,'lesson-b',[translate('Tuổi của tôi là 40.'),'제 나이는 마흔 살이에요','40 có từ riêng 마흔.']],
  [15,'review',[`Ôn ngày 14: ${translate('Là bảy quả táo.')}`,'사과 일곱 개예요','일곱 không rút gọn trước 개.']],
  [15,'review',['Ôn ngày 14: viết số thuần Hàn của 95, đứng một mình.','아흔다섯','아흔 cộng 다섯.']],
  [15,'review',[`Ôn T3: ${translate('Giá là 30.000 won.')}`,'가격은 삼만 원이에요','Tiền dùng 삼만, không dùng 서른.']],
  [16,'lesson-a',[translate('Là tám ly nước ép.'),'주스 여덟 잔이에요','여덟 viết đủ ㄼ, đơn vị 잔.']],
  [16,'lesson-a',[translate('Là hai mươi chai nước uống.'),'생수 스무 병이에요','Đúng 20 trước 병 dùng 스무.']],
  [16,'lesson-a',[translate('Là một ly cô la.'),'콜라 한 잔이에요','하나 đổi thành 한 trước 잔.']],
  [16,'lesson-a',[translate('Là năm ly cà phê.'),'커피 다섯 잔이에요','다섯 giữ nguyên trước 잔.']],
  [16,'lesson-b',[translate('Là hai mươi mốt quyển sách giáo khoa.'),'교과서 스물한 권이에요','Giữ 스물 và rút gọn 하나 thành 한.']],
  [16,'lesson-b',[translate('Là chín quyển tiểu thuyết.'),'소설 아홉 권이에요','아홉 không rút gọn trước 권.']],
  [16,'lesson-b',[translate('Là bốn quyển truyện tranh.'),'만화책 네 권이에요','넷 đổi thành 네 trước 권.']],
  [16,'lesson-b',[translate('Là sáu quyển sổ tay.'),'수첩 여섯 권이에요','Sổ tay đóng quyển dùng 권.']],
  [16,'review',['Ôn ngày 13: viết dãy số thuần Hàn 6 – 8 – 10.','여섯 여덟 열','Giữ đúng thứ tự sáu, tám, mười.']],
  [16,'review',['Ôn ngày 13: viết số thuần Hàn của 16, đứng một mình.','열여섯','Mười cộng sáu: 열여섯.']],
  [16,'review',['Ôn ngày 13: viết dãy số thuần Hàn 9 – 7 – 5.','아홉 일곱 다섯','Đây là ba số lẻ theo thứ tự giảm.']],
  [16,'review',['Ôn ngày 14: viết số thuần Hàn của 84, đứng một mình.','여든넷','Chưa có đơn vị nên giữ 넷.']],
  [16,'review',[`Ôn ngày 14: ${translate('Là tám quả quýt.')}`,'귤 여덟 개예요','여덟 giữ nguyên trước 개.']],
  [16,'review',[`Ôn ngày 14: ${translate('Là mười một quả trứng.')}`,'계란 열한 개예요','Trong 11, 하나 rút thành 한 trước 개.']],
  [16,'review',[`Ôn ngày 15: ${translate('Có bốn nhân viên.')}`,'직원 네 명이에요','넷 đổi thành 네 trước 명.']],
  [16,'review',[`Ôn ngày 15: ${translate('Tôi 41 tuổi.')}`,'저는 마흔한 살이에요','마흔하나 rút gọn phần đơn vị cuối thành 한.']],
  [16,'review',[`Ôn ngày 15: ${translate('Có tám vị khách.')}`,'손님 여덟 명이에요','여덟 không đổi trước 명.']],
  [16,'review',[`Ôn T3: ${translate('Giá là 90.000 won.')}`,'가격은 구만 원이에요','Giá tiền dùng bộ Hán-Hàn.']],
  [16,'review',[`Ôn T2: ${translate('Đây là máy ảnh của tôi.')}`,'이것은 제 카메라예요','제 đứng trước vật của tôi.']],
  [16,'review',[`Ôn T1: ${translate('Tôi là nhân viên công ty.')}`,'저는 회사원이에요','회사원 có patchim nên dùng 이에요.']],
];
const items = assessment.map(([day,category,spec], i) => item({day,category,question:T(`t4-day${day}-assessment-${i+1}`,spec)}));
const lessonMeta = Object.fromEntries(specs.map((spec) => [`t4-${spec.slug}`, {icon:'수',reason:vi(spec.goal)}])) as Readonly<Record<string,{icon:string;reason:LocalizedText}>>;
export const {lessons,assessments,tests,quests,days} = finishUnit({unitId:UNIT,stageId:STAGE,meta,rawLessons,particleLessons:[],schedule,items,lessonMeta,checkpointTitles:{vi:'Checkpoint T4: Số thuần Hàn và đơn vị đếm',en:'T4 checkpoint: Native numbers and counters'}});
export default {unit,lessons,quests,assessments,days,tests} satisfies UnitContent;
