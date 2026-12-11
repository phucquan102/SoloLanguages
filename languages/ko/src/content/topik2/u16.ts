import type { UnitContent } from '../unit-content.ts';
import { study, prepareAssessments } from './capstone-kit.ts';
import { mixedChecks, mixedWriting } from './capstone-checks.ts';
import { finalAssessments, finalExam } from './final-exam.ts';
import { buildLevelTwoUnit } from './lesson-kit.ts';

// Unit 'ko:unit:topik2-16' owns these lessons and practice. The builder derives days, quests, tests and assessments.
const lessons = [
  study('listen-response','Nghe để đáp đúng tình huống','Choose a natural response','listening','Nhận ra người nói đang mời, hỏi hay nhờ.',
    'Hãy xác định việc người kia muốn bạn làm. Lời mời cần một lời đồng ý hoặc từ chối, câu hỏi địa điểm cần một vị trí. Phương án nhắc lại một từ quen chưa chắc đáp đúng ý.',
    [['이따가 같이 밥 먹을래요','Lát nữa ăn cùng nhé?'],['이 가방을 들어 줄 수 있어요','Bạn xách hộ túi này được không?'],['정류장이 어디에 있어요','Điểm dừng ở đâu?'],['네, 제가 들게요','Vâng, để tôi xách cho.']],
    [['같이 점심을 먹을까요?','Cùng ăn trưa nhé?'],['좋아요. 어디에서 만나요?','Được. Gặp ở đâu?']],
    ['Nói về món đã ăn','Nhận lời mời hoặc báo mình bận','Câu hỏi hướng tới cuộc hẹn, nên đáp về việc có tham gia được hay không.'],
    [['Câu nào phù hợp với một lời nhờ?', 'Vâng, để tôi xách cho.', 'Nó ở sau nhà.', 'Tôi đã ăn rồi.', 'Câu này nhận thực hiện hành động được nhờ.'], ['Câu hỏi về điểm dừng muốn biết điều gì?', 'Vị trí', 'Thời lượng', 'Giá vé', 'Từ hỏi ở đâu hướng tới địa điểm.']]),
  study('listen-filter','Nghe và loại thông tin bị sửa','Filter listening details','listening','Giữ chi tiết mới nhất về người, nơi và giờ.',
    'Nghe hết câu trả lời trước khi chốt lựa chọn. Ghi nhanh mốc ban đầu, rồi gạch đi điều người nói phủ định. Nếu chỉ có một mục được đổi, các mục còn lại vẫn có thể đúng.',
    [['지하철이 아니라 버스예요','Là xe buýt, không phải tàu điện.'],['역 앞에서 기다려 주세요','Hãy đợi trước ga.'],['일곱 시까지 갈게요','Tôi sẽ đến chậm nhất bảy giờ.'],['다른 곳에 가지 마세요','Xin đừng đi chỗ khác.']],
    [['지하철로 올 거예요?','Bạn định đến bằng tàu điện à?'],['아니요, 버스로 갈게요.','Không, tôi sẽ đi xe buýt.']],
    ['Chọn phương tiện xuất hiện trước','Chọn phương tiện được xác nhận cuối','Một phương tiện có thể được nhắc đến để phủ định.'],
    [['Đâu là nơi được yêu cầu chờ?', 'Trước ga', 'Trong xe buýt', 'Sau cửa hàng', 'Câu hai là hướng dẫn về nơi chờ.'], ['Người nói báo sẽ đến lúc nào?', 'Chậm nhất bảy giờ', 'Sau bảy giờ', 'Đúng tám giờ', 'Mốc này đặt giới hạn đến bảy giờ.']]),
  study('listen-two-people','Giữ đúng vai trong hội thoại','Track who does what','listening','Nối mỗi việc với người nói nhận làm việc đó.',
    'Phân biệt người hỏi với người nhận làm. Sau lời đề nghị, nghe câu trả lời để biết có đồng ý hay một người khác sẽ làm. Với hội thoại ngắn, có thể ghi hai cột việc của mỗi người.',
    [['제가 표를 살게요','Tôi sẽ mua vé.'],['친구가 시간을 확인해요','Bạn tôi kiểm tra giờ.'],['저는 물을 가져올게요','Tôi sẽ mang nước.'],['같이 아홉 시에 출발해요','Chúng ta khởi hành cùng nhau lúc chín giờ.']],
    [['표를 살 수 있어요?','Bạn mua vé được không?'],['네, 제가 표를 살게요.','Vâng, tôi sẽ mua vé.']],
    ['Người hỏi tự mua vé','Người đáp nhận mua vé','Nghe đại từ và đuôi câu nhận làm để xác định người thực hiện.'],
    [['Ai kiểm tra giờ theo ngữ liệu?', 'Bạn của người nói', 'Nhân viên bán vé', 'Hai người cùng kiểm', 'Câu thứ hai gắn việc kiểm giờ với người bạn.'], ['Việc nào cả hai làm cùng?', 'Khởi hành', 'Mua vé', 'Mang nước', 'Câu cuối dùng cùng nhau cho việc khởi hành.']]),
  study('listen-note','Ghi từ khóa và suy ra ý chính','Take useful listening notes','listening','Tóm tắt lý do và việc tiếp theo trong một lời nhắn.',
    'Ghi mục đích trước, rồi thêm một lý do hoặc hành động cần làm. Lời nhắn có thể mở đầu bằng giờ và nơi nhưng trọng tâm nằm ở yêu cầu ở cuối. Sau khi nghe, nói lại lời nhắn trong một câu.',
    [['빨간 우산이 없어요','Tôi không thấy chiếc ô đỏ.'],['가게에 전화할 거예요','Tôi định gọi cho cửa hàng.'],['오후에 찾으러 갈게요','Chiều tôi sẽ đến lấy.'],['우산은 문 옆에 있어요','Ô ở cạnh cửa.']],
    [['무엇을 잃어버렸어요?','Bạn làm mất gì?'],['빨간 우산을 두고 왔어요.','Tôi bỏ quên ô đỏ.']],
    ['Tóm tắt thành đã lấy ô','Giữ việc bỏ quên và kế hoạch đến lấy','Dự định đến lấy chưa cho biết đồ đã lấy lại.'],
    [['Đồ cần lấy là gì?', 'Ô đỏ', 'Túi đỏ', 'Điện thoại', 'Người nói nêu chiếc ô màu đỏ.'], ['Việc nào chưa xảy ra?', 'Đến lấy ô', 'Bỏ quên ô', 'Ô ở cạnh cửa', 'Câu về việc đến lấy dùng lời hứa sẽ làm.']]),
  study('read-fit','Điền ý dựa trên cả hai phía','Read both sides of the blank','reading','Chọn từ nối hoặc cụm từ theo quan hệ ý nghĩa.',
    'Đọc câu trước và sau chỗ trống rồi xác định quan hệ. Hai ý nối lý do và kết quả khác với hai ý tương phản. Một đáp án đúng về hình thức cũng có thể làm đoạn mất nghĩa.',
    [['배가 고파요','Tôi đói.'],['그래서 빵을 샀어요','Vì vậy tôi đã mua bánh.'],['비가 오지만 나갈 거예요','Trời mưa nhưng tôi sẽ ra ngoài.'],['집에 가거나 카페에 가요','Tôi về nhà hoặc đi quán cà phê.']],
    [['왜 빵을 샀어요?','Sao bạn mua bánh?'],['배가 고파서 샀어요.','Tôi mua vì đói.']],
    ['Đọc câu sau riêng lẻ','Đọc nguyên cặp lý do và kết quả','Chọn từ nối theo ý hai câu, sau đó đọc lại cả đoạn.'],
    [['Cặp câu đầu là quan hệ gì?', 'Lý do và kết quả', 'Hai phương án ngang nhau', 'So sánh nhất', 'Việc đói là lý do mua bánh.'], ['Câu về trời mưa có quan hệ gì?', 'Tương phản', 'Thứ tự thao tác', 'So sánh giá', 'Dù trời mưa, người nói vẫn dự định ra ngoài.']]),
  study('read-order-and-scope','Đọc trình tự và phạm vi kết luận','Read order and limits','reading','Ghép dấu hiệu thứ tự với điều thông báo thực sự xác nhận.',
    'Đặt hành động đã hoàn tất trước việc cần làm tiếp. Đừng mở rộng quy định ngoài thời gian hoặc đối tượng được nêu. Với một phương án ghép hai vế, kiểm cả hai trước khi chọn.',
    [['먼저 이름을 써요','Trước tiên viết tên.'],['그 후에 종이를 내요','Sau đó nộp giấy.'],['오늘은 이곳에서만 받아요','Hôm nay chỉ nhận tại chỗ này.'],['내일 장소는 아직 몰라요','Chưa biết địa điểm ngày mai.']],
    [['이름을 쓰고 바로 내요?','Viết tên xong nộp ngay à?'],['네, 오늘은 여기에서 내세요.','Vâng, hôm nay hãy nộp tại đây.']],
    ['Hôm nay nhận đây nên mai cũng vậy','Tách nơi hôm nay với dữ kiện chưa có của ngày mai','Từ chỉ thời điểm giới hạn điều thông báo xác nhận.'],
    [['Hành động đi trước nộp giấy là gì?', 'Viết tên', 'Hỏi địa điểm ngày mai', 'Đổi giấy', 'Nguồn nêu viết tên trước.'], ['Thông báo xác nhận nơi nộp mốc nào?', 'Hôm nay', 'Hôm nay và mai', 'Từ ngày mai', 'Câu cuối cho biết địa điểm ngày mai chưa rõ.']]),
  study('exam-timing','Làm quen đồng hồ và cách chuyển câu','Work with the practice timer','reading','Hiểu thứ tự phần thi, thời lượng và cách nộp bài.',
    'Đề cuối có hai phần. Kiểm tra âm thanh trước khi bắt đầu, chừa thời gian xem lại câu đã đánh dấu trong phần hiện tại. Khi chuyển sang phần sau, phần trước được khóa. Đồng hồ tiếp tục trong lúc tải lại tab.',
    [['먼저 듣기 문제를 풀어요','Trước tiên làm phần nghe.'],['다음에 읽기 문제를 풀어요','Sau đó làm phần đọc.'],['모르면 다음 문제를 봐요','Nếu chưa biết thì xem câu tiếp theo.'],['끝나기 전에 확인해요','Kiểm tra trước khi kết thúc.']],
    [['지금 답을 다시 볼 수 있어요?','Bây giờ có thể xem lại đáp án đã chọn không?'],['네, 같은 부분의 답을 볼 수 있어요.','Có, xem được trong cùng phần hiện tại.']],
    ['Chuyển phần rồi quay lại sửa nghe','Xem lại câu nghe trước khi chốt phần nghe','Phần đã chốt sẽ không mở lại trong lượt làm đó.'],
    [['Chế độ này mở phần nào trước?', 'Nghe', 'Đọc', 'Tự chọn đọc trước', 'Phần nghe mở trước phần đọc.'], ['Khi còn trong cùng phần, có thể làm gì?', 'Quay lại câu đã làm', 'Mở kết quả chi tiết ngay', 'Đưa đồng hồ về ban đầu', 'Có thể di chuyển giữa các câu trong phần đang mở.']]),
  study('exam-review','Đọc kết quả và lên kế hoạch ôn','Review exam results','reading','Dùng điểm nghe và đọc để chọn nội dung ôn tiếp.',
    'Xem riêng kết quả từng phần. Với câu sai, xác định mình nhầm từ, mốc, người nói hay yêu cầu của câu. Chọn một việc cụ thể để ôn. Điểm đề luyện dùng để tự theo dõi và chưa phản ánh chắc chắn điểm thi thật.',
    [['틀린 문제를 다시 봐요','Xem lại câu sai.'],['시간을 잘못 들었어요','Tôi nghe nhầm giờ.'],['문제의 뜻을 확인해요','Kiểm tra nghĩa của câu hỏi.'],['내일 다시 연습해요','Ngày mai luyện lại.']],
    [['왜 틀렸어요?','Tại sao bạn làm sai?'],['시간을 잘못 들었어요.','Tôi đã nghe nhầm thời gian.']],
    ['Chỉ ghi lại điểm tổng','Đọc cả điểm nghe và đọc, rồi xem kiểu câu đã sai','Hai kỹ năng có thể có kết quả và nhu cầu ôn khác nhau.'],
    [['Nếu sai nhiều câu chọn mốc nghe, nên ôn gì?', 'Nghe ngày, buổi và giờ trong đoạn mới', 'Chép lại toàn bộ bảng chữ cái', 'Chỉ đọc bản dịch', 'Luyện đúng loại thông tin thường nhầm.'], ['Điểm đề luyện dùng thế nào?', 'Chọn phần cần ôn', 'Thay điểm chứng chỉ', 'Chốt chắc điểm thi thật', 'Điểm hỗ trợ tự theo dõi.']]),
];

const base = buildLevelTwoUnit(16, 'Tổng ôn và đề cuối cấp 2', 'Review and final assessment', [
  'Hiểu lời đáp, lời nhờ, dữ kiện và lời đính chính trong ngữ liệu mới.',
  'Đọc thông báo và đoạn ngắn, ghép trình tự, tìm ý chính và suy luận có căn cứ.',
], lessons, prepareAssessments(61, mixedChecks, mixedWriting, false), { authoredAt: '2026-12-11T00:00:00.000Z' });

const finalTestId = 'ko:test:s2u16-day64';
const finalQuestId = 'ko:quest:s2u16-day64-test';
export default {
  ...base,
  assessments: [...base.assessments, ...finalAssessments],
  quests: base.quests.map(quest => quest.id === finalQuestId
    ? { ...quest, titles: finalExam.title ?? quest.titles, minutes: 100 }
    : quest),
  tests: base.tests.map(test => test.id === finalTestId
    ? {
      ...test, questionIds: finalAssessments.map(item => item.id), exam: finalExam, passRatio: 0.7,
      reviewVocabIds: [...new Set(finalAssessments.flatMap(item => item.vocabIds ?? []))],
    }
    : test),
} satisfies UnitContent;
