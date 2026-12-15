import type { ChoiceSpec, LessonSpec, TypedSpec } from '../topik1/lesson-template.ts';
import { buildTopikUnit } from '../topik1/lesson-template.ts';
import { study } from '../topik2/capstone-kit.ts';
import { splitLecture } from '../topik2/lesson-kit.ts';
import { choice, gradeThreeVocabulary, lectureWithReview, prepareGradeThreeAssessments, writing } from './lesson-kit.ts';

const unitId = 'ko:unit:topik3-8';
const prefix = 's3u8';

// The lesson specs own the practice, and the schedule generates the quests, days and tests.
const lessons: readonly LessonSpec[] = [
  study('hear-survey-scope', 'Nghe số liệu và xác định nhóm được khảo sát', 'Listen for the survey group', 'listening',
    'Nghe tên nhóm, số người và đơn vị trước khi so sánh.',
    'Ghi nhóm được hỏi trước rồi mới ghi số. Một số có thể chỉ người tham gia, lượt sử dụng hoặc phần trăm. Nếu hai số dùng đơn vị khác nhau, ghi chúng riêng.',
    [['응답자가 백 명이었어요', 'Có một trăm người trả lời.'], ['단위는 명입니다', 'Đơn vị là người.'],
      ['토요일 이용 횟수는 모두 백이십 회였어요', 'Có tổng cộng một trăm hai mươi lượt sử dụng vào thứ Bảy.'], ['같은 사람이 여러 번 이용할 수 있어요', 'Một người có thể sử dụng nhiều lần.']],
    [['백이십 명이 왔다는 뜻인가요?', 'Có nghĩa là một trăm hai mươi người đến ạ?'], ['아니요, 사람 수가 아니라 이용 횟수예요.', 'Không. Đó là số lượt sử dụng.']],
    ['Có 120 người vì báo cáo ghi 120 lượt', 'Có 120 lượt, một người có thể dùng nhiều lần', 'Xác định đơn vị rồi mới diễn đạt lại con số.'],
    [['Có bao nhiêu người trả lời?', '100 người', '120 người', '120 lượt trả lời', 'Câu đầu đi cùng đơn vị người.'],
      ['120 trong câu thứ ba nói về điều gì?', 'Lượt sử dụng vào thứ Bảy', 'Tổng số người trả lời', 'Phần trăm chọn sử dụng', '회 là đơn vị đếm lượt.']]),

  { ...study('read-compare-rates', 'Đọc bảng và tính chênh lệch đúng đơn vị', 'Compare figures in a table', 'reading',
    'Khớp hàng, cột và đơn vị rồi mới nêu chênh lệch.',
    'Đọc tên hàng và cột trước. Với hai tỷ lệ, hiệu tuyệt đối đo bằng điểm phần trăm. Chỉ nói tỷ lệ tăng tương đối khi đã chia độ tăng cho số ban đầu.',
    [['전자 자료의 비율이 높습니다', 'Tỷ lệ tài liệu điện tử cao.'], ['격차가 줄었습니다', 'Chênh lệch đã giảm.'],
      ['오십 퍼센트에서 육십 퍼센트로 올랐습니다', 'Tăng từ 50% lên 60%.'], ['두 비율의 차이는 십 퍼센트포인트입니다', 'Chênh lệch giữa hai tỷ lệ là 10 điểm phần trăm.']],
    [['비율이 십 퍼센트 오른 건가요?', 'Tỷ lệ tăng 10% à?'], ['두 비율의 차이는 십 퍼센트포인트입니다.', 'Hai tỷ lệ chênh nhau 10 điểm phần trăm.']],
    ['50% lên 60% nghĩa là tăng tương đối 10%', '50% lên 60% chênh 10 điểm phần trăm', 'Lấy 60 trừ 50 cho chênh lệch tuyệt đối. Mức tăng tương đối là 10 chia 50.'],
    [['Giá trị cuối trong ví dụ thứ ba là bao nhiêu?', '60%', '50%', '10%', '로 đi cùng giá trị đạt tới.'],
      ['Câu thứ tư dùng đơn vị nào?', 'Điểm phần trăm', 'Phần trăm tăng tương đối', 'Lượt sử dụng', 'Đơn vị cuối câu là 퍼센트포인트.']]),
    table: { caption: 'Bảng luyện đọc theo năm, đơn vị %', columns: ['Loại tài liệu', 'Năm đầu', 'Năm sau'], rows: [['전자 자료', '50%', '60%'], ['종이 자료', '50%', '40%']] },
  },

  study('hear-change', 'Nghe mốc đầu, mốc cuối và chiều thay đổi', 'Listen for direction of change', 'listening',
    'Ghi đúng kỳ so sánh và chiều tăng, giảm hoặc giữ nguyên.',
    'Khi nghe từ đầu đến cuối, đánh dấu số đầu và số cuối. Nghe xem số đó thuộc mục nào. Nếu mẫu chỉ ở một khu, không suy ra kết quả cho cả thành phố.',
    [['첫 번째 항목을 봤습니다', 'Tôi xem mục thứ nhất.'], ['표본은 한 지역의 성인입니다', 'Mẫu là người trưởng thành ở một khu vực.'],
      ['도서관 이용자는 육십 명에서 칠십 명으로 늘었습니다', 'Người dùng thư viện tăng từ 60 lên 70 người.'], ['공원 이용자는 사십 명으로 변함이 없었습니다', 'Người dùng công viên vẫn là 40 người.']],
    [['두 항목이 모두 늘었나요?', 'Cả hai mục đều tăng à?'], ['아니요, 공원 이용자 수는 그대로였어요.', 'Không. Số người dùng công viên giữ nguyên.']],
    ['Cả hai mục tăng vì tổng số lớn hơn', 'Chỉ mục thư viện tăng, công viên giữ nguyên', 'Theo dõi từng mục trước khi nói về thay đổi.'],
    [['Mục thư viện tăng lên bao nhiêu?', '70 người', '60 người', '40 người', 'Số sau 로 là 70.'],
      ['Số người dùng công viên thay đổi ra sao?', 'Giữ nguyên', 'Tăng 10 người', 'Giảm về 40 người', '변함이 없었습니다 là không đổi.']]),

  { ...study('read-rate-of-change', 'Phân biệt số tăng thêm và tỷ lệ tăng', 'Compare absolute and relative changes', 'reading',
    'Đọc đúng giá trị gốc trước khi nhận xét tỷ lệ tăng.',
    'Tìm số đầu kỳ. Số tăng thêm là lấy cuối kỳ trừ đầu kỳ. Tỷ lệ tăng là so độ tăng ấy với số đầu kỳ. Hai nhóm có thể tăng thêm bằng nhau nhưng tăng theo tỷ lệ khác nhau.',
    [['증가율을 비교합니다', 'Ta so sánh tỷ lệ tăng.'], ['두 수치를 확인했습니다', 'Tôi đã kiểm tra hai giá trị.'],
      ['가 모임은 스무 명에서 서른 명으로 늘었습니다', 'Nhóm A tăng từ 20 lên 30 người.'], ['나 모임은 마흔 명에서 쉰 명으로 늘었습니다', 'Nhóm B tăng từ 40 lên 50 người.']],
    [['두 모임의 증가율이 같습니까?', 'Hai nhóm có tỷ lệ tăng bằng nhau không ạ?'], ['아니요, 늘어난 수는 같지만 시작한 수가 다릅니다.', 'Không. Số tăng thêm bằng nhau nhưng số đầu kỳ khác nhau.']],
    ['Cả hai tăng thêm 10 nên tỷ lệ tăng bằng nhau', 'A tăng 50%, B tăng 25% vì số đầu kỳ khác', 'Chia phần tăng thêm cho số ban đầu của từng nhóm.'],
    [['Hai nhóm cùng tăng thêm bao nhiêu?', '10 người', '20 người', '30 người', 'Lấy số cuối trừ số đầu trong từng hàng.'],
      ['Tỷ lệ tăng của nhóm A là bao nhiêu?', '50%', '25%', '10%', '10 người tăng thêm bằng một nửa số đầu kỳ là 20.']]),
    table: { caption: 'Mẫu luyện đọc, đơn vị người', columns: ['Nhóm', 'Đầu kỳ', 'Cuối kỳ'], rows: [['가', '20명', '30명'], ['나', '40명', '50명']] },
  },

  { ...study('write-comparison', 'Viết câu so sánh có đủ nhóm và đơn vị', 'Write an accurate comparison', 'writing',
    'Nêu hai nhóm theo cùng một đại lượng, rồi mô tả chênh lệch.',
    'Viết câu để người đọc biết nhóm nào cao hơn và cao hơn theo đơn vị nào. Nếu chỉ cần so hai tỷ lệ, giữ chữ điểm phần trăm khi nêu hiệu. Nếu viết số người, tránh đổi sang phần trăm khi chưa biết tổng.',
    [['응답자는 백 명이다', 'Có 100 người trả lời.'], ['두 항목의 비율을 비교했다', 'Đã so sánh tỷ lệ của hai mục.'],
      ['자료 가의 비율은 자료 나보다 십 퍼센트포인트 높다', 'Tỷ lệ tài liệu A cao hơn tài liệu B 10 điểm phần trăm.'], ['이 차이는 응답자 두 집단 사이에서 나타났다', 'Chênh lệch này xuất hiện giữa hai nhóm người trả lời.']],
    [['비율이 더 높은 항목은 무엇입니까?', 'Mục nào có tỷ lệ cao hơn?'], ['자료 가입니다.', 'Là tài liệu A.']],
    ['Mục A cao hơn B 10%', 'Mục A cao hơn B 10 điểm phần trăm', 'Câu đang so hai tỷ lệ trực tiếp.'],
    [['Tài liệu nào có tỷ lệ cao hơn?', 'Tài liệu A', 'Tài liệu B', 'Cả hai bằng nhau', 'Câu thứ ba bắt đầu bằng tài liệu A và nêu B sau mốc so sánh.'],
      ['Đơn vị của độ chênh là gì?', 'Điểm phần trăm', 'Người', 'Phần trăm tăng tương đối', '퍼센트포인트 là điểm phần trăm.']]),
  types: [
    writing('Nghe và gõ câu đã so sánh tỷ lệ của hai mục.', '두 항목의 비율을 비교했다', 'Giữ đối tượng so sánh là tỷ lệ của hai mục.'),
    writing('Viết “Tỷ lệ của nhóm A cao hơn nhóm B 15 điểm phần trăm”. Dùng 가 집단, 나 집단, 비율 và 높다, văn phong -다.',
      '가 집단의 비율은 나 집단보다 십오 퍼센트포인트 높다', 'Đặt nhóm B ở mốc so sánh, giữ đúng đơn vị.', undefined,
      ['가 집단의 비율은 나 집단보다 15퍼센트포인트 높다']),
  ] },

  { ...study('write-trend', 'Viết xu hướng từ giá trị đầu đến giá trị cuối', 'Describe a change over time', 'writing',
    'Dùng câu nêu xu hướng và một câu đối chiếu nhóm còn lại.',
    'Nêu rõ năm hoặc giai đoạn nếu dữ liệu có hai mốc. Cho biết đi từ đâu tới đâu rồi mới chọn tăng hay giảm. Dùng từ nối để chuyển sang nhóm có xu hướng khác.',
    [['수치가 조금 올랐다', 'Con số hơi tăng.'], ['증가율은 작년보다 낮았다', 'Tỷ lệ tăng thấp hơn năm ngoái.'],
      ['전자 자료의 비율은 사십에서 육십 퍼센트로 높아졌다', 'Tỷ lệ tài liệu điện tử tăng từ 40% lên 60%.'], ['반면 종이 자료의 비율은 육십에서 사십 퍼센트로 낮아졌다', 'Ngược lại, tỷ lệ tài liệu giấy giảm từ 60% xuống 40%.']],
    [['두 자료의 비율이 같은 방향으로 바뀌었습니까?', 'Hai tỷ lệ thay đổi theo cùng chiều ạ?'], ['아니요, 한쪽은 오르고 다른 쪽은 내렸습니다.', 'Không. Một bên tăng và bên kia giảm.']],
    ['Hai nhóm đều tăng vì đều có giá trị 60%', 'Tài liệu điện tử tăng, tài liệu giấy giảm', 'So đầu kỳ với cuối kỳ trong từng hàng.'],
    [['Tài liệu nào tăng tỷ lệ?', 'Tài liệu điện tử', 'Tài liệu giấy', 'Cả hai', 'Câu thứ ba đặt 40 ở đầu và 60 ở cuối.'],
      ['Tài liệu giấy đổi ra sao?', 'Giảm từ 60% xuống 40%', 'Tăng từ 40% lên 60%', 'Giữ nguyên ở 60%', 'Câu cuối có mốc đầu 60 và mốc cuối 40.']]),
  types: [
    writing('Nghe và gõ câu nói tỷ lệ tăng thấp hơn năm ngoái.', '증가율은 작년보다 낮았다', '작년보다 đặt mốc so sánh là năm ngoái.'),
    writing('Viết “Tỷ lệ tài liệu giấy giảm từ 60% xuống 40%”. Dùng 종이 자료, 비율 và giảm theo văn phong -다.',
      '종이 자료의 비율은 육십 퍼센트에서 사십 퍼센트로 낮아졌다', 'Giữ 60% ở mốc đầu và 40% ở mốc cuối.', undefined,
      ['종이 자료의 비율은 60퍼센트에서 40퍼센트로 낮아졌다', '종이 자료의 비율은 육십 퍼센트에서 사십 퍼센트로 줄었다']),
  ] },

  study('read-data-limits', 'Đọc kết quả trong đúng phạm vi mẫu', 'Read the limits of a dataset', 'reading',
    'Phân biệt điều có thể kết luận với nguyên nhân hoặc đối tượng chưa được khảo sát.',
    'Xem mẫu khảo sát là ai, ở đâu và khi nào. Đọc từng trị số cùng đơn vị. Nếu bảng chỉ nêu lựa chọn, từ đó chưa biết vì sao người trả lời chọn.',
    [['표본은 주민 백 명이다', 'Mẫu là 100 cư dân.'], ['항목은 이용 장소를 묻는다', 'Mục này hỏi về nơi sử dụng.'],
      ['제시된 수치는 이 지역 응답자의 결과다', 'Giá trị được đưa ra là kết quả của người trả lời tại khu này.'], ['선택한 이유는 따로 조사하지 않았다', 'Lý do lựa chọn chưa được khảo sát riêng.']],
    [['다른 지역의 답도 포함됐습니까?', 'Có tính câu trả lời của các khu khác không ạ?'], ['아닙니다. 이 지역만 조사했습니다.', 'Không. Chỉ khảo sát khu này.']],
    ['Mọi cư dân thành phố chọn vì cùng một lý do', 'Bảng chỉ tính người trả lời ở một khu và chưa hỏi lý do', 'Bạn có thể mô tả kết quả trong phạm vi quan sát.'],
    [['Mẫu gồm những ai?', '100 cư dân', '100 địa điểm', 'Tất cả cư dân thành phố', 'Câu đầu nêu 100 cư dân.'],
      ['Điều nào chưa được khảo sát?', 'Lý do lựa chọn', 'Khu vực được hỏi', 'Địa điểm sử dụng', 'Câu cuối giới hạn kết luận về lý do.']]),

  { ...study('write-data-summary', 'Viết đoạn mô tả biểu đồ từ 200 đến 300 ký tự', 'Write a short survey report', 'writing',
    'Viết mở đoạn, mô tả hai xu hướng và kết bằng nhận xét có căn cứ.',
    'Câu mở xác định dữ liệu nói về ai và khi nào. Phần chính dùng cả hai mốc cho từng nhóm. Ở câu cuối, nêu điều nhìn thấy từ số liệu. Nếu bảng không khảo sát lý do, không tự thêm lý do.',
    [['두 해의 결과를 비교했다', 'Đã so sánh kết quả trong hai năm.'], ['전자 자료의 비중이 높아졌다', 'Tỷ trọng tài liệu điện tử tăng.'],
      ['종이 자료를 고른 비율은 두 해 사이 낮아졌다', 'Tỷ lệ chọn tài liệu giấy giảm giữa hai năm.'], ['이 자료만으로는 변화의 원인을 알 수 없다', 'Chỉ từ dữ liệu này thì chưa biết nguyên nhân thay đổi.']],
    [['그 이유도 조사했습니까?', 'Họ cũng khảo sát lý do ạ?'], ['아니요, 선택 결과만 비교했습니다.', 'Không, họ chỉ so sánh kết quả lựa chọn.']],
    ['Tài liệu điện tử tăng vì thiết bị rẻ hơn', 'Tỷ lệ chọn tài liệu điện tử tăng, bảng chưa nêu nguyên nhân', 'Dẫn số liệu đã cho. Chỉ thêm nguyên nhân nếu đề cung cấp.'],
    [['Câu đầu làm gì?', 'Giới thiệu hai kết quả để so sánh', 'Đưa ra nguyên nhân', 'Nêu lời kêu gọi dùng tài liệu điện tử', 'Câu đầu xác định đối tượng so sánh.'],
      ['Điều nào chưa thể kết luận?', 'Vì sao có thay đổi', 'Tài liệu điện tử tăng hay giảm', 'Tài liệu giấy tăng hay giảm', 'Câu cuối nói rõ giới hạn về nguyên nhân.']]),
  types: [
    writing('Nghe và gõ câu so sánh kết quả của hai năm.', '두 해의 결과를 비교했다', 'Mở bài xác định phạm vi so sánh là hai năm.'),
    writing('Điền nhận xét “Chỉ từ dữ liệu này chưa thể biết nguyên nhân thay đổi”. Dùng 이 자료만으로, 변화의 원인 và 알다 ở dạng không thể.',
      '이 자료만으로는 변화의 원인을 알 수 없다', 'Câu kết giữ đúng giới hạn dữ liệu.', '전자 자료를 고른 비율이 높아졌다. 하지만 (㉠).',
      ['이 자료만으로 변화의 원인을 알 수 없다']),
  ] },
];

type Item = ChoiceSpec | TypedSpec;
type Scene = readonly [transcript: string, meaning: string];
const listen = ([ko, vi]: Scene, decision: Parameters<typeof choice>[0]) => choice(decision, ko, vi);

const booking: Scene = [
  '청소년 센터에서 토요일 이용자 팔십 명에게 어떤 활동을 했는지 물었습니다. 응답자 중 사십팔 명은 운동을 했고 나머지는 미술 활동을 했습니다. 한편 같은 날 시설을 예약한 횟수는 모두 백이십 회였습니다. 예약의 단위는 회이고, 설문 응답의 단위는 명입니다.',
  'Trung tâm hỏi 80 người dùng vào thứ Bảy về hoạt động họ tham gia. Trong số người trả lời, 48 người tập thể thao và phần còn lại làm hoạt động mỹ thuật. Cũng ngày đó có tổng cộng 120 lượt đặt chỗ. Đơn vị đặt là lượt, còn khảo sát dùng đơn vị người.',
];
const twoBranches = '가 도서관과 나 도서관에서 이용자에게 주로 읽는 자료를 하나 고르게 했다. 가 도서관에서는 전자 자료를 고른 비율이 55%, 나 도서관에서는 45%였다. 두 곳의 비율에는 10퍼센트포인트의 격차가 있다. 각 도서관의 전체 응답자 수는 공개하지 않았다.';
const day29: readonly Item[] = [
  listen(booking, ['Có bao nhiêu người được hỏi?', ['80 người', '48 người', '120 người', '120 lượt'], 'Câu đầu gắn 80 với người dùng được hỏi.']),
  listen(booking, ['무엇이 백이십 회였습니까?', ['시설 예약 횟수', '운동을 한 사람 수', '설문에 답한 사람 수', '미술 활동의 종류'], 'Câu ba dùng 횟수 và 회 cho lượt đặt chỗ.']),
  listen(booking, ['Trong số người trả lời, nhóm làm mỹ thuật có bao nhiêu người?', ['32 người', '48 người', '72 người', '80 người'], 'Phần còn lại bằng 80 trừ 48 người tập thể thao.']),
  writing('Viết “Tổng số lượt đặt chỗ là 120”. Dùng 전체, 예약 횟수 và đuôi đã xảy ra.', '전체 예약 횟수는 백이십 회였다', 'Dùng 회 cho số lượt.', undefined, ['전체 예약 횟수는 120회였다']),
  choice(['Tỷ lệ chọn tài liệu điện tử ở thư viện B là bao nhiêu?', ['45%', '55%', '10%', '50%'], 'Câu hai gắn 45% với thư viện B.'], twoBranches),
  choice(['두 도서관의 비율에 대한 설명으로 맞는 것을 고르십시오.', ['가 도서관이 나 도서관보다 10퍼센트포인트 높다', '나 도서관이 가 도서관보다 10퍼센트포인트 높다', '두 도서관의 비율은 55%로 같다', '두 도서관이 공개한 응답자 수가 같다'], '55% trừ 45% bằng 10 điểm phần trăm.'], twoBranches),
  writing('Viết ý “Chênh lệch giữa hai nơi là 10 điểm phần trăm”. Dùng 두 곳, 격차 và văn phong -다.', '두 곳의 격차는 십 퍼센트포인트다', 'Hiệu giữa hai tỷ lệ đo bằng điểm phần trăm.', undefined, ['두 곳의 격차는 10퍼센트포인트다']),
  choice(['Dữ liệu nào vẫn chưa được công bố?', ['Tổng số người trả lời tại từng thư viện', 'Tỷ lệ ở thư viện A', 'Tỷ lệ ở thư viện B', 'Chênh lệch hai tỷ lệ'], 'Câu cuối nói chưa công bố quy mô của từng nhóm trả lời.'], twoBranches),
  choice(['Từ đoạn đọc có thể khẳng định điều gì?', ['Tỷ lệ ở A cao hơn B, còn số người chọn tuyệt đối chưa biết', 'Số người chọn ở A lớn hơn B đúng 10 người', 'Tổng số người khảo sát ở hai nơi đều là 100', 'Mọi người ở A đều chọn tài liệu điện tử'], 'Không có mẫu số để chuyển tỷ lệ thành số người.'], twoBranches),
  writing('Điền “Số người trả lời ở mỗi thư viện chưa được công bố”. Dùng 각 도서관, 응답자 수 và công bố ở dạng bị động, văn phong -다.', '각 도서관의 응답자 수는 공개되지 않았다', 'Phân biệt tỷ lệ đã biết với số người chưa công bố.', '전자 자료를 고른 비율은 발표되었다. 그러나 (㉠).', ['각 도서관의 응답자 수는 아직 공개되지 않았다']),
];

const exerciseClasses: Scene = [
  '체육 센터의 봄 프로그램 결과를 발표합니다. 걷기 항목을 선택한 사람은 삼월에 쉰 명, 오월에 일흔 명이었습니다. 자전거 항목은 두 달 모두 마흔 명이었습니다. 이번 조사의 표본은 체육 센터 회원이며, 일반 주민은 포함하지 않았습니다.',
  'Trung tâm công bố kết quả chương trình mùa xuân. Số người chọn đi bộ vào tháng Ba là 50 và tháng Năm là 70. Mục xe đạp có 40 người ở cả hai tháng. Mẫu khảo sát là hội viên, không gồm cư dân nói chung.',
];
const writingGroups = '글쓰기 모임의 오전 반은 작년에 30명, 올해에 45명이었다. 저녁 반은 작년에 60명, 올해에 75명이었다. 두 반의 수치는 모두 15명씩 늘었다. 작년 인원을 기준으로 한 증가율은 오전 반이 50%, 저녁 반이 25%다. 이 자료에는 새 회원이 모임을 선택한 이유가 없다.';
const day30: readonly Item[] = [
  listen(exerciseClasses, ['Số chọn đi bộ thay đổi thế nào từ tháng Ba đến tháng Năm?', ['Tăng thêm 20 người', 'Giảm 20 người', 'Tăng thêm 40 người', 'Giữ nguyên ở 50 người'], 'Từ 50 lên 70 người là tăng 20.']),
  listen(exerciseClasses, ['자전거 항목은 두 달 사이에 어떻게 바뀌었습니까?', ['마흔 명으로 같았습니다', '쉰 명에서 일흔 명으로 늘었습니다', '마흔 명에서 쉰 명으로 늘었습니다', '일흔 명에서 마흔 명으로 줄었습니다'], 'Câu ba nói cả hai tháng cùng 40 người chọn xe đạp.']),
  listen(exerciseClasses, ['Mẫu khảo sát gồm nhóm nào?', ['Hội viên trung tâm thể thao', 'Tất cả cư dân trong khu', 'Người tập xe đạp ở mọi trung tâm', 'Riêng người chọn đi bộ tháng Năm'], 'Câu cuối giới hạn mẫu ở hội viên.']),
  writing('Viết “Số người chọn đi bộ tăng từ 50 lên 70”. Dùng 걷기, 선택한 사람 và mẫu nói từ mốc đầu tới mốc cuối, văn phong -다.', '걷기를 선택한 사람은 쉰 명에서 일흔 명으로 늘었다', 'Mốc đầu là 50, mốc cuối là 70.', undefined, ['걷기를 선택한 사람은 50명에서 70명으로 늘었다']),
  choice(['Cả hai lớp cùng tăng thêm bao nhiêu?', ['15 người', '25 người', '30 người', '50 người'], 'Câu ba nói cả hai cùng tăng 15 người.'], writingGroups),
  choice(['증가율을 같은 단위로 비교할 때 어느 반이 더 높습니까?', ['오전 반', '저녁 반', '두 반의 증가율이 같다', '두 반의 증가율을 알 수 없다'], 'Lớp sáng tăng 50%, lớp tối tăng 25%.'], writingGroups),
  writing('Điền “Tỷ lệ tăng của lớp buổi tối là 25%”. Dùng 저녁 반 và 증가율, văn phong -다.', '저녁 반의 증가율은 이십오 퍼센트다', 'Tỷ lệ lấy 15 chia 60, tức 25%.', '오전 반의 인원은 50퍼센트 늘었다. 반면 (㉠).', ['저녁 반의 증가율은 25퍼센트다']),
  choice(['Vì sao hai tỷ lệ tăng khác nhau?', ['Số đầu kỳ của hai lớp khác nhau', 'Lớp tối tăng thêm nhiều người hơn', 'Hai lớp dùng hai đơn vị khác nhau', 'Số đầu kỳ bằng nhau nhưng số cuối khác'], 'Tỷ lệ tăng so phần tăng 15 người với từng số đầu kỳ.'], writingGroups),
  choice(['Điều nào đoạn dữ liệu chưa cho biết?', ['Vì sao thành viên chọn lớp', 'Số học viên lớp sáng năm nay', 'Tỷ lệ tăng của lớp tối', 'Số học viên lớp tối năm ngoái'], 'Câu cuối nói dữ liệu không hỏi lý do.'], writingGroups),
  writing('Điền “Số người của cả hai lớp đều tăng”. Dùng 두 반, 모두 và 인원, văn phong -다.', '두 반 모두 인원이 늘었다', 'Cả hai lớp đều có số cuối cao hơn số đầu.', '작년과 올해의 결과를 비교했다. (㉠). 다만 증가율은 서로 달랐다.', ['두 반의 인원이 모두 늘었다']),
];

const transit: Scene = [
  '대학 축제에 온 사람의 교통수단을 조사했습니다. 두 해 모두 응답자는 백 명이었습니다. 작년에 버스를 고른 비율은 사십오 퍼센트였는데 올해는 오십오 퍼센트였습니다. 반면 자전거는 이십 퍼센트에서 십 퍼센트로 줄었습니다. 표본은 축제 방문객으로 한정했습니다.',
  'Khảo sát về phương tiện của khách tới lễ hội trường. Cả hai năm có 100 người trả lời. Năm ngoái 45% chọn xe buýt, năm nay 55%. Ngược lại xe đạp giảm từ 20% xuống 10%. Mẫu chỉ gồm khách lễ hội.',
];
const printers = '학교에서 안내문을 받는 방법을 하나 고르게 했다. 종이 안내문을 고른 비율은 4월에 65%였으나 6월에는 50%였다. 전자 안내문은 같은 기간 35%에서 50%로 높아졌다. 두 항목의 격차는 줄어 6월에 두 비율이 같아졌다. 다른 학교의 수치나 변화의 원인은 이 자료에 없다.';
const day31: readonly Item[] = [
  listen(transit, ['Tỷ lệ chọn xe buýt thay đổi theo chiều nào?', ['Tăng từ 45% lên 55%', 'Giảm từ 55% xuống 45%', 'Giữ nguyên 45%', 'Tăng từ 10% lên 20%'], 'Câu ba nêu năm trước 45%, năm nay 55%.']),
  listen(transit, ['두 해에 참여한 조사 대상에 대한 설명으로 맞는 것을 고르십시오.', ['축제에 온 사람을 대상으로 했다', '대학의 모든 학생을 대상으로 했다', '자전거를 타는 사람만 조사했다', '두 해에 같은 사람이 모두 응답했다'], 'Câu cuối giới hạn mẫu ở khách lễ hội, không nêu cùng người qua hai năm.']),
  choice(['두 비율 45%와 55%의 차이를 올바른 단위로 쓴 것을 고르십시오.', ['두 비율의 차이는 십 퍼센트포인트다', '두 비율의 차이는 십 명이다', '오십오 퍼센트에서 사십오 퍼센트로 늘었다', '새 비율은 처음의 두 배다'], 'Lấy 55 trừ 45, giữ đơn vị điểm phần trăm.']),
  writing('Viết “Tỷ lệ chọn xe đạp giảm từ 20% xuống 10%”. Dùng 자전거, 비율, mốc đầu và mốc cuối, văn phong -다.', '자전거를 고른 비율은 이십 퍼센트에서 십 퍼센트로 줄었다', 'Xe đạp đi từ 20 xuống 10, chiều giảm.', undefined, ['자전거를 고른 비율은 20퍼센트에서 10퍼센트로 줄었다']),
  choice(['Tỷ lệ chọn thông báo điện tử tăng bao nhiêu điểm phần trăm từ tháng Tư đến tháng Sáu?', ['15 điểm phần trăm', '35 điểm phần trăm', '50 điểm phần trăm', '65 điểm phần trăm'], '50 trừ 35 bằng 15 điểm phần trăm.'], printers),
  choice(['종이 안내문을 고른 비율은 어떻게 바뀌었습니까?', ['65%에서 50%로 낮아졌다', '35%에서 50%로 높아졌다', '50%에서 65%로 높아졌다', '65%로 그대로였다'], 'Câu hai nêu tỷ lệ bản giấy giảm từ 65% xuống 50%.'], printers),
  writing('Điền “Hai tỷ lệ bằng nhau vào tháng Sáu”. Dùng 두 비율, 유월 và 같아지다.', '두 비율은 유월에 같아졌다', 'Cuối kỳ hai nhóm đều 50%.', '한 항목의 비율은 낮아졌고 다른 항목은 높아졌다. 그 결과 (㉠).', ['두 비율은 6월에 같아졌다', '유월에 두 비율이 같아졌다']),
  choice(['Chênh lệch hai mục trong tháng Tư là bao nhiêu?', ['30 điểm phần trăm', '15 điểm phần trăm', '50 điểm phần trăm', '35 điểm phần trăm'], 'Lấy 65% trừ 35% trong cùng một tháng.'], printers),
  choice(['Câu nào phù hợp để kết đoạn?', ['Hai tỷ lệ tiến lại gần và bằng nhau vào tháng Sáu', 'Học sinh chọn bản điện tử vì giảm giá', 'Các trường đều có tỷ lệ 50% vào tháng Sáu', 'Bản giấy tiếp tục tăng đến cuối năm'], 'Chỉ nêu kết quả đã cho trong giai đoạn khảo sát.'], printers),
  writing('Viết “Khảo sát lần này không hỏi về nguyên nhân thay đổi”. Dùng 이번 조사, 변화의 원인 và 묻다 ở dạng phủ định, văn phong -다.', '이번 조사에서는 변화의 원인을 묻지 않았다', 'Câu nêu giới hạn về nội dung khảo sát.', undefined, ['이번 조사는 변화의 원인을 묻지 않았다']),
];

const classroom: Scene = [
  '교육관은 여름 수업에서 노트북과 태블릿의 사용 건수를 발표했습니다. 노트북은 유월 팔십 건에서 팔월 육십 건으로 줄었습니다. 태블릿은 사십 건에서 육십 건으로 늘었습니다. 두 항목을 합친 건수는 같았지만, 팔월에는 두 종류가 똑같이 이용되었습니다.',
  'Nhà giáo dục công bố số lần dùng máy tính xách tay và máy tính bảng. Máy tính xách tay giảm từ 80 lần tháng Sáu xuống 60 lần tháng Tám. Máy tính bảng tăng từ 40 lên 60 lần. Tổng số lần không đổi, nhưng tháng Tám hai loại được dùng bằng nhau.',
];
const marketSeats = '한 지역 시장에서 오전 방문자는 작년 50명, 올해 70명이었다. 오후 방문자는 작년 100명, 올해 120명이었다. 두 집단에서 늘어난 사람 수는 서로 같지만 증가율에는 격차가 있다. 이 수치는 장이 열린 첫날 방문자의 집계이며 한 달 전체의 결과가 아니다.';
const posterData = '지역 문화관에서 올해와 작년에 강좌 신청 방법을 조사했다. 작년에는 온라인 신청이 40%, 현장 신청이 60%였으나 올해는 온라인 65%, 현장 35%였다. 두 방식의 순위가 바뀌어 올해 가장 많이 사용된 방법은 (㉠). 이 조사는 신청 방법만 확인했으므로 (㉡).';
const borrowing: Scene = [
  '새 도구를 빌려 주는 공간에서 가을 이용 현황을 보고했습니다. 전체 대여 건수는 구월보다 시월에 삼십 건 늘었습니다. 그중 어린이용 도구의 대여 건수는 두 달 모두 이십 건이었습니다. 이 발표는 도구 대여만 다루고 공간 안에서만 쓴 도구는 세지 않았습니다.',
  'Không gian cho mượn dụng cụ báo cáo sử dụng mùa thu. Tổng lượt mượn tháng Mười tăng 30 lượt so với tháng Chín. Riêng dụng cụ trẻ em giữ ở 20 lượt cả hai tháng. Báo cáo chỉ thống kê mượn, chưa tính dụng cụ dùng tại chỗ.',
];
const digitalSurvey = '복지관에서 장보기 연락 방법을 조사한 결과, 전화는 2023년에 50%, 2025년에 35%였다. 문자 연락은 같은 기간 30%에서 50%로 늘었다. 직접 방문은 20%에서 15%로 줄었다. 조사 대상은 복지관 참여자로 한정했다. 각 방식을 선택한 이유는 조사 항목에 포함하지 않았다.';

const checkpoint: readonly Item[] = [
  listen(classroom, ['팔월의 결과와 같은 것을 고르십시오.', ['노트북과 태블릿은 각각 육십 건 이용되었습니다', '노트북은 팔십 건 사용되었습니다', '태블릿은 사십 건 이용되었습니다', '두 종류의 이용 건수에는 이십 건의 차이가 있었습니다'], 'Tháng Tám mỗi loại có 60 lần.']),
  listen(classroom, ['Máy tính bảng tăng thêm bao nhiêu lần?', ['20 lần', '40 lần', '60 lần', '80 lần'], 'Từ 40 lên 60 lần là tăng 20.']),
  writing('Điền “Số lần dùng máy tính xách tay giảm từ 80 xuống 60”. Dùng 노트북, 이용 건수 và mẫu chỉ giảm.', '노트북 이용 건수는 팔십 건에서 육십 건으로 줄었다', 'Giữ thứ tự 80 rồi 60 và đơn vị 건.', '유월과 팔월의 결과를 비교했다. (㉠). 같은 기간 태블릿은 더 많이 이용되었다.', ['노트북 이용 건수는 80건에서 60건으로 줄었다']),
  listen(classroom, ['Giữa hai kỳ, tổng lượt của cả hai loại thay đổi thế nào?', ['Vẫn là 120 ở mỗi kỳ', 'Tăng lên 140 ở kỳ cuối', 'Giảm còn 100 ở kỳ cuối', 'Kỳ đầu 80, kỳ cuối 60'], '80 + 40 và 60 + 60 cùng bằng 120.']),
  choice(['오전 방문자의 증가율을 고르십시오.', ['40%', '20%', '70%', '50%'], 'Tăng 20 so với đầu kỳ 50, tức 40%.'], marketSeats),
  choice(['Nhóm buổi chiều tăng thêm bao nhiêu người?', ['20 người', '40 người', '50 người', '120 người'], '120 trừ 100 bằng 20 người.'], marketSeats),
  writing('Viết “Tỷ lệ tăng của nhóm buổi chiều là 20%”. Dùng 오후, 증가율 và văn phong -다.', '오후 집단의 증가율은 이십 퍼센트다', '20 người tăng thêm so với gốc 100 là 20%.', undefined, ['오후 방문자의 증가율은 20퍼센트다', '오후 집단의 증가율은 20퍼센트다']),
  choice(['Các số liệu trong đoạn giới hạn ở thời điểm nào?', ['Ngày đầu mở chợ', 'Toàn bộ tháng đầu', 'Ngày cuối trong tháng', 'Mỗi ngày trong tháng'], 'Câu cuối nói 집계 chỉ tính ngày đầu.'], marketSeats),
  writing('Điền ㉠ bằng tên cách đăng ký dẫn đầu năm nay, kết thúc bằng văn phong -다. Dùng 온라인.', '온라인 신청이다', 'Năm nay đăng ký trực tuyến chiếm 65%, cao hơn tại chỗ.', posterData, ['온라인으로 신청하는 것이다']),
  choice(['현장 신청의 비율에 대한 설명으로 맞는 것을 고르십시오.', ['60%에서 35%로 낮아졌다', '40%에서 65%로 높아졌다', '두 해 모두 60%로 같았다', '작년보다 올해 25퍼센트포인트 높아졌다'], 'Đăng ký tại chỗ giảm từ 60 xuống 35%.'], posterData),
  choice(['Thay đổi nào đúng với số liệu đăng ký trực tuyến?', ['Tăng 25 điểm phần trăm', 'Tăng 25 người', 'Giảm 25 điểm phần trăm', 'Tăng từ 60% lên 65%'], '65% trừ 40% bằng 25 điểm phần trăm.'], posterData),
  writing('Điền ㉡. Nêu rằng chưa biết lý do chọn từng cách. Dùng 방식, 선택한 이유 và 알 수 없다.', '각 방식을 선택한 이유는 알 수 없다', 'Đề chỉ nêu cách đăng ký và tỷ lệ, chưa khảo sát lý do.', posterData, ['각 방식을 선택한 이유를 알 수 없다']),
  listen(borrowing, ['Tổng lượt mượn tháng Mười tăng so với tháng Chín bao nhiêu?', ['30 lượt', '20 lượt', '50 lượt', '10 lượt'], 'Câu hai cho phần tăng là 30 lượt.']),
  listen(borrowing, ['두 달에 건수가 같았던 항목은 무엇입니까?', ['어린이용 도구 대여', '모든 도구의 대여', '공간 안에서 도구 사용', '성인용 도구 대여'], 'Câu ba nói dụng cụ trẻ em cùng 20 lượt mỗi tháng.']),
  writing('Viết “Lượt mượn dụng cụ trẻ em giữ ở mức 20 lượt”. Dùng 어린이용 도구, 대여 건수 và 그대로이다, theo văn phong -다.', '어린이용 도구의 대여 건수는 이십 건으로 그대로였다', 'Đơn vị là lượt mượn và giá trị không đổi qua hai tháng.', undefined, ['어린이용 도구의 대여 건수는 20건으로 그대로였다']),
  choice(['Năm 2025, người trả lời chọn cách nào nhiều nhất?', ['Nhắn tin', 'Gọi điện', 'Tới trực tiếp', 'Cả ba như nhau'], '50% chọn nhắn tin, cao nhất trong ba nhóm.'], digitalSurvey),
  choice(['직접 방문에 대한 설명으로 맞는 것을 고르십시오.', ['20%에서 15%로 낮아졌다', '15%에서 20%로 높아졌다', '두 해 모두 20%로 같았다', '50%에서 35%로 낮아졌다'], 'Câu ba nêu đúng hai mốc của tới trực tiếp.'], digitalSurvey),
  choice(['Câu nào mô tả được từ nguồn khảo sát?', ['Tỷ lệ gọi điện giảm, tỷ lệ nhắn tin tăng', 'Gọi điện giảm vì không còn ai có điện thoại', 'Tỷ lệ nhắn tin của toàn thành phố là 50%', 'Người tham gia chủ yếu chuyển sang gặp trực tiếp'], 'Có thể mô tả chiều thay đổi trong nhóm tham gia, nguồn không cung cấp lý do.'], digitalSurvey),
  writing('Viết “Tỷ lệ liên hệ bằng tin nhắn tăng từ 30% lên 50%”. Dùng 문자 연락, 비율 và văn phong -다.', '문자 연락의 비율은 삼십 퍼센트에서 오십 퍼센트로 높아졌다', 'So cùng một mục theo hai năm.', undefined, ['문자 연락의 비율은 30퍼센트에서 50퍼센트로 높아졌다']),
  listen(borrowing, ['Hoạt động nào không được tính?', ['Dùng dụng cụ tại chỗ', 'Mượn dụng cụ trẻ em', 'Mượn dụng cụ tháng Chín', 'Mượn dụng cụ tháng Mười'], 'Câu cuối giới hạn báo cáo ở việc mượn dụng cụ.']),
];

const patterns = [
  'N명 / N회 / N건. Xác định loại đơn vị cùng đối tượng trước khi ghi số.',
  'N보다 … 퍼센트포인트 높다 / 낮다 để nêu chênh lệch trực tiếp.',
  'N에서 N으로 늘다 / 줄다. 그대로이다 để mô tả giá trị giữ nguyên.',
  '증가율 = 늘어난 수 ÷ 처음 수 × 100. Chia độ tăng cho số đầu kỳ.',
  'A의 비율은 B보다 … 퍼센트포인트 높다. Giữ hai nhóm cùng đơn vị.',
  'N에서 N으로 …, 반면 다른 항목은 …. Dùng để đối chiếu hai xu hướng.',
  'N에 한정하다 / N만으로는 알 수 없다 để giữ giới hạn của thông tin.',
  '조사 결과 → 변화 비교 → 결론. Viết đoạn mô tả bằng văn phong -다.',
];
const assessments = prepareGradeThreeAssessments(29, [day29, day30, day31, checkpoint]);
const findEvidence = 'Khi gặp một câu mới, hãy dừng một nhịp và tìm thông tin làm căn cứ.';
const keepScope = 'Câu tóm tắt phải giữ đúng mốc và nguồn.';
const readTime = 'So từng mốc trước khi suy ra tình trạng hiện tại.';
const compareBoth = 'Tìm cả hai vế rồi mới chọn đáp án.';
const explanations = [
  [keepScope, findEvidence], [compareBoth, keepScope], [readTime, keepScope], [readTime, compareBoth],
  [compareBoth, keepScope], [readTime, keepScope, compareBoth], [keepScope, findEvidence], [readTime, keepScope, findEvidence],
];

export default buildTopikUnit({
  file: 'languages/ko/src/content/topik3/u8.ts', authoredAt: '2026-12-15T00:00:00.000Z',
  stageId: 'ko:stage:topik3', id: unitId, prefix, order: 8, startDay: 29,
  title: 'Khảo sát và số liệu', en: 'Surveys and data',
  goals: [
    'Nghe số và tìm đúng đơn vị, nhóm được khảo sát cùng giai đoạn.',
    'Đọc bảng và biểu đồ để so sánh. Phân biệt mức tăng, tỷ lệ tăng và chênh lệch điểm phần trăm.',
    'Viết một đoạn mô tả số liệu 200–300 ký tự, dùng văn phong -다 và giữ giới hạn của nguồn.',
  ],
  specs: lessons.map((lesson, index) => ({ ...lesson, lectureIntro: 'Nghe mẫu rồi đọc theo.', lecture: lectureWithReview(explanations[index]!.join(' ')) })),
  assessment: assessments, vocabulary: gradeThreeVocabulary(8),
  narrationChunks: text => text.split('\n\n').flatMap(splitLecture),
  grammar: lessons.map((lesson, i) => ({
    id: `ko:grammar:${prefix}-${lesson.slug}`, unitId, lessonSlug: `${prefix}-${lesson.slug}`,
    pattern: patterns[i]!, forms: [], gloss: { vi: lesson.goal },
  })),
});
