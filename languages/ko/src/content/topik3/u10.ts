import type { ChoiceSpec, LessonSpec, TypedSpec } from '../topik1/lesson-template.ts';
import { buildTopikUnit } from '../topik1/lesson-template.ts';
import { study } from '../topik2/capstone-kit.ts';
import { splitLecture } from '../topik2/lesson-kit.ts';
import { choice, gradeThreeVocabulary, lectureWithReview, prepareGradeThreeAssessments, writing } from './lesson-kit.ts';

const unitId = 'ko:unit:topik3-10';
const prefix = 's3u10';

// Lesson specs supply practice. The unit schedule builds the quests, days and tests.
const lessons: readonly LessonSpec[] = [
  { ...study('hear-report-purpose', 'Nghe mục đích của lời phản ánh', 'Listen for the purpose of a complaint', 'listening',
    'Tách sự cố được kể khỏi việc người nói muốn bên kia làm.',
    'Khi nghe lời phản ánh, ghi hai ý riêng: sự cố gì đã xảy ra và người nói muốn việc gì tiếp theo. Cụm 확인해 주실 수 있나요 thường đánh dấu yêu cầu kiểm tra.',
    [['민원이 들어왔습니다', 'Đã nhận được phản ánh.'], ['대응이 필요합니다', 'Cần có biện pháp ứng phó.'],
      ['어제부터 복도 등이 켜지지 않습니다', 'Đèn hành lang không sáng từ hôm qua.'], ['점검 시간을 알려 주실 수 있나요', 'Có thể cho tôi biết giờ kiểm tra được không ạ?']],
    [['가로등이 또 꺼졌다고요?', 'Anh nói đèn đường lại tắt ạ?'], ['네, 언제 고칠 수 있는지 알고 싶어요.', 'Vâng, tôi muốn biết khi nào có thể sửa được.']],
    ['Người nói muốn biết nguyên nhân đèn hành lang tắt', 'Người nói muốn biết thời gian kiểm tra đèn', 'Câu cuối hỏi giờ kiểm tra. Phần sự cố chỉ giải thích lý do họ hỏi.'],
    [['Sự cố bắt đầu từ lúc nào?', 'Từ hôm qua', 'Sau giờ kiểm tra', 'Từ sáng hôm nay', '어제부터 cho biết thời điểm bắt đầu.'],
      ['Việc người nói muốn bên kia làm là gì?', 'Báo giờ kiểm tra', 'Đổi toàn bộ đèn ngay', 'Gửi báo cáo nguyên nhân', '알려 주실 수 있나요 là lời nhờ cung cấp thông tin.']]),
    table: { caption: 'Tách sự cố và yêu cầu', columns: ['Vai trò', 'Dấu hiệu', 'Ý cần ghi'], rows: [
      ['상황', '어제부터', '복도 등 고장'],
      ['요청', '알려 주실 수 있나요', '점검 시간 안내'],
    ] },
  },

  study('read-action-sequence', 'Đọc trình tự xử lý một sự cố', 'Read the sequence of a response', 'reading',
    'Tách việc đã làm, biện pháp tạm thời và kế hoạch đang xem xét.',
    'Nối mỗi hành động với mốc và dạng kết thúc của nó. Việc đã làm thường dùng dạng quá khứ; 검토 중이다 đặt hành động ở bước cân nhắc.',
    [['임시 조치를 했습니다', 'Đã áp dụng biện pháp tạm thời.'], ['대책은 아직 논의 중입니다', 'Giải pháp vẫn đang được thảo luận.'],
      ['먼저 고장 난 문을 잠갔습니다', 'Trước tiên họ đã khóa cửa bị hỏng.'], ['수리가 끝날 때까지 옆문을 이용할 수 있습니다', 'Có thể đi cửa bên đến khi sửa xong.']],
    [['새 출입문을 설치했습니까?', 'Đã lắp cửa ra vào mới chưa ạ?'], ['아직 설치할지 검토 중입니다.', 'Họ vẫn đang cân nhắc có lắp hay không.']],
    ['Đọc lời bàn về giải pháp như kết quả đã thực hiện', 'Xác định hành động đã hoàn tất qua động từ và mốc', '잠갔습니다 nêu việc đã làm. 논의 중입니다 nêu việc đang bàn.'],
    [['Hành động nào đã làm trước?', 'Khóa cửa bị hỏng', 'Lắp cửa mới', 'Mở lại cửa chính', 'Câu ba có 먼저 và động từ quá khứ.'],
      ['Khi nào phương án đi cửa bên hết hiệu lực?', 'Khi việc sửa chữa hoàn tất', 'Khi bắt đầu bàn giải pháp', 'Khi khóa cửa hỏng', '수리가 끝날 때까지 đặt mốc kết thúc.']]),

  study('hear-cause-clue', 'Nghe để tách nguyên nhân xác nhận và phỏng đoán', 'Listen for evidence of a cause', 'listening',
    'Phân biệt điều đã kiểm tra, khả năng còn nghi và việc cần xác minh thêm.',
    'Khi nghe người nói đổi phỏng đoán, ghi căn cứ đi kèm. 확인했습니다 xác nhận một dữ kiện. Dạng -(으)ㄹ 수 있다 và câu có 아직 có thể giới hạn mức chắc chắn.',
    [['후속 점검이 필요합니다', 'Cần kiểm tra tiếp.'], ['재검토가 필요합니다', 'Cần xem xét lại.'],
      ['기록을 보니 예약 시간이 겹쳤습니다', 'Xem nhật ký thì thấy giờ đặt chỗ bị trùng.'], ['왜 겹쳤는지는 아직 모릅니다', 'Vẫn chưa biết vì sao bị trùng.']],
    [['처음에는 장비가 고장 났다고 생각했죠?', 'Ban đầu anh nghĩ thiết bị hỏng, đúng không ạ?'], ['네, 그런데 검사에서 이상이 없었습니다.', 'Vâng, nhưng lần kiểm tra không thấy bất thường.']],
    ['Đã xác định vì sao lịch trùng', 'Đã xác nhận lịch trùng, vẫn phải tìm nguyên nhân', '기록을 보니 dẫn dữ kiện quan sát được, còn 왜 … 아직 모릅니다 để ngỏ nguyên nhân.'],
    [['Nhật ký xác nhận điều gì?', 'Các giờ đặt chỗ bị trùng', 'Thiết bị hỏng', 'Đã tìm ra người đổi giờ', 'Câu ba xác nhận giờ đặt chỗ trùng.'],
      ['Điều nào cần tìm tiếp?', 'Lý do giờ trùng nhau', 'Có nhật ký hay không', 'Bên nào gửi phản ánh', 'Câu cuối để ngỏ lý do.']]),

  study('read-evidence-boundary', 'Đọc kết quả thử nghiệm và giới hạn của nó', 'Read the limits of trial results', 'reading',
    'Tìm địa điểm và thời gian đã thử rồi chọn kết luận nằm trong phạm vi đó.',
    'Khoanh địa điểm, thời điểm và điều được đo. Dùng cả ba để kiểm tra đáp án. Cụm A에서만 chỉ giới hạn ở A, còn -부터 có thể đánh dấu một việc sẽ bắt đầu sau.',
    [['단말기를 바꿨습니다', 'Họ đã đổi thiết bị đầu cuối.'], ['우선순위를 정했습니다', 'Họ đã xác định thứ tự ưu tiên.'],
      ['일 층에서만 새 기기를 써 봤습니다', 'Họ chỉ dùng thử thiết bị mới ở tầng một.'], ['그곳에서는 입력 오류가 줄었습니다', 'Ở đó, lỗi nhập liệu đã giảm.']],
    [['다른 층에서도 효과가 있었나요?', 'Các tầng khác cũng có hiệu quả ạ?'], ['아직 일 층의 결과만 나왔습니다.', 'Hiện mới có kết quả của tầng một.']],
    ['Thiết bị mới giúp giảm lỗi ở mọi tầng', 'Trong thời gian thử, lỗi ở tầng một đã giảm', '일 층에서만 giới hạn nơi thử. 그곳에서는 vẫn trỏ về tầng một.'],
    [['Địa điểm nào đã thử thiết bị?', 'Riêng tầng một', 'Mọi tầng có người dùng', 'Tầng hai và tầng ba', '만 giới hạn thử nghiệm ở tầng một.'],
      ['Kết quả được ghi nhận là gì?', 'Lỗi nhập liệu giảm ở nơi đã thử', 'Mọi người nhập nhanh hơn ở tất cả các tầng', 'Chưa xác định được đã thử ở đâu', 'Kết quả nói về lỗi nhập liệu.']]),

  { ...study('write-message-gaps', 'Điền hai chỗ trống trong thông báo và email', 'Fill two gaps in a message', 'writing',
    'Nhận ra mỗi chỗ trống cần nêu lý do, yêu cầu hay bước tiếp theo.',
    'Đọc hết lời nhắn trước khi viết. Với mỗi chỗ trống, xem câu sau dùng thông tin nào từ câu định điền. Giữ cùng cách xưng hô và đuôi lịch sự.',
    [['민원을 확인했습니다', 'Chúng tôi đã xem xét phản ánh.'], ['후속 안내를 드리겠습니다', 'Chúng tôi sẽ gửi hướng dẫn tiếp theo.'],
      ['확인을 위해 예약 번호가 필요합니다', 'Cần có mã đặt chỗ để xác minh.'], ['이 메일에 예약 번호를 적어 주십시오', 'Xin ghi mã đặt chỗ khi trả lời email này.']],
    [['왜 예약 번호가 필요합니까?', 'Tại sao cần mã đặt chỗ ạ?'], ['그 번호로 신청 내역을 찾을 수 있습니다.', 'Có thể dùng mã đó để tìm hồ sơ đăng ký.']],
    ['Câu nhờ chỉ ghi 연락해 주십시오 dù cần mã cụ thể', 'Lời nhờ nêu rõ cần gửi mã đặt chỗ', 'Câu trước giải thích cần mã. Câu nhờ phải giữ thông tin đó.'],
    [['Thông tin nào dùng để tra hồ sơ?', 'Mã đặt chỗ', 'Ngày gửi bản hướng dẫn', 'Tên người trả lời email', 'Câu ba nói cần mã đặt chỗ để kiểm tra.'],
      ['Người nhận cần gửi mã bằng cách nào?', 'Ghi vào thư trả lời', 'Gọi tới một số chưa nêu', 'Ghi tại cửa phòng', 'Câu cuối chỉ email hiện tại.']]),
    types: [
      writing('Nghe và gõ câu thông báo đã kiểm tra lời phản ánh.', '민원을 확인했습니다', '확인했습니다 cho biết việc kiểm tra đã hoàn tất.'),
      writing('Điền lời nhờ ghi mã đặt chỗ vào email này. Dùng 이 메일, 예약 번호 và 적다, với đuôi -주십시오.',
        '이 메일에 예약 번호를 적어 주십시오', 'Câu nêu rõ thông tin cần gửi và nơi ghi.', '확인을 위해 예약 번호가 필요합니다. (㉠). 번호를 확인한 뒤 답장을 드리겠습니다.',
        ['예약 번호를 이 메일에 적어 주십시오']),
    ],
  },

  { ...study('write-explanation-gaps', 'Điền câu nguyên nhân và kết quả vào đoạn giải thích', 'Complete an explanatory paragraph', 'writing',
    'Nối nguyên nhân, hành động và kết quả bằng thông tin đã cho.',
    'Giữ chủ đề của đoạn và đuôi -다. Hãy đọc câu trước và sau chỗ trống, rồi kiểm tra xem dấu hiệu như 이 때문에 hoặc 그 결과 cần một nguyên nhân hay kết quả.',
    [['대책을 마련했다', 'Họ đã chuẩn bị biện pháp.'], ['단말기가 두 대뿐이었다', 'Chỉ có hai thiết bị đầu cuối.'],
      ['오후에는 한꺼번에 신청하는 사람이 많았다', 'Buổi chiều có nhiều người nộp đơn cùng lúc.'], ['이 때문에 오후에 대기 시간이 길어졌다', 'Vì vậy thời gian chờ buổi chiều kéo dài.']],
    [['오전에도 같은 문제가 있었다고 합니까?', 'Đoạn có nói buổi sáng cũng gặp vấn đề như vậy không ạ?'], ['아니요, 오후 상황만 설명합니다.', 'Không. Đoạn chỉ giải thích tình hình buổi chiều.']],
    ['Đầu câu có 이 때문에 nhưng lại đảo kết quả thành nguyên nhân', 'Nêu lượng người nộp cùng lúc trước khi mô tả thời gian chờ', 'Đọc thứ tự nguyên nhân rồi tới kết quả.'],
    [['Nguyên nhân nào được nêu trực tiếp trước kết quả?', 'Nhiều người nộp cùng lúc vào buổi chiều', 'Quầy đã đóng vào buổi sáng', 'Có nhiều thiết bị hơn trước', 'Câu ba giải thích điều xảy ra trước kết quả ở câu bốn.'],
      ['Kết quả được giới hạn trong thời điểm nào?', 'Buổi chiều', 'Cả ngày', 'Trước khi mở cửa', '오후에 giới hạn thời gian chờ kéo dài.']]),
    types: [
      writing('Nghe và gõ câu nói đã chuẩn bị biện pháp.', '대책을 마련했다', '대책을 마련하다 là chuẩn bị biện pháp giải quyết.'),
      writing('Điền kết quả “Vì vậy thời gian chờ buổi chiều kéo dài”. Dùng 이 때문에, 오후, 대기 시간 và 길어지다 bằng đuôi -다.',
        '이 때문에 오후에 대기 시간이 길어졌다', 'Vế nối nói tác động của việc nhiều người tới cùng lúc.',
        '단말기가 두 대뿐인데 오후에는 한꺼번에 신청하는 사람이 많았다. (㉠). 센터는 번호표를 나눠 주기로 했다.',
        ['이 때문에 오후 대기 시간이 길어졌다']),
    ],
  },

  { ...study('read-compare-solutions', 'Đọc hai phương án cho cùng một vấn đề', 'Compare two solutions in a reading passage', 'reading',
    'Đối chiếu lợi ích và giới hạn của từng phương án trước khi đề xuất.',
    'Ghi cho mỗi phương án một việc đã cải thiện và một điểm còn vướng. Câu hỏi về chọn phương án thường cho một mục tiêu cụ thể. Tìm vế đáp ứng mục tiêu đó rồi kiểm tra điều kiện.',
    [['두 방법을 비교했습니다', 'Họ đã so sánh hai cách.'], ['대응은 장소에 따라 달랐습니다', 'Cách ứng phó khác tùy nơi.'],
      ['방법 가는 찾기 쉽지만 설치비가 듭니다', 'Cách A dễ tìm nhưng tốn phí lắp đặt.'], ['방법 나는 비용이 적지만 안내가 더 필요합니다', 'Cách B ít tốn phí nhưng cần hướng dẫn thêm.']],
    [['비용이 적게 드는 방법은 무엇입니까?', 'Cách nào ít tốn phí ạ?'], ['두 번째 방법입니다. 다만 설명이 더 필요합니다.', 'Là cách thứ hai. Tuy vậy, cần giải thích thêm.']],
    ['Chọn A khi cần giảm chi phí chỉ vì A dễ tìm', 'Chọn B nếu ưu tiên chi phí và có thể bổ sung hướng dẫn', 'Cách B ít tốn phí và có một điều kiện kèm theo.'],
    [['Điểm thuận lợi của A là gì?', 'Dễ tìm', 'Ít tốn phí', 'Không cần lắp đặt', '찾기 쉽다 mô tả lợi ích của A.'],
      ['Điểm cần bổ sung ở B là gì?', 'Hướng dẫn', 'Chi phí lắp đặt cao hơn', 'Một địa điểm mới', 'Câu bốn có 안내가 더 필요합니다.']]),
    table: { caption: 'So sánh theo cùng hai tiêu chí', columns: ['Phương án', 'Điểm thuận lợi', 'Điểm cần cân nhắc'], rows: [
      ['가', '찾기 쉬움', '설치비 필요'],
      ['나', '비용 절약', '안내 필요'],
    ] },
  },

  { ...study('write-solution-report', 'Viết báo cáo kết quả trước và sau thay đổi', 'Write a before-and-after report', 'writing',
    'Mô tả hai nhóm, so mức thay đổi và so kết quả ở mốc cuối.',
    'Mở đoạn bằng đối tượng và mốc so sánh. Dùng điểm phần trăm khi trừ hai tỷ lệ. Khi kết bài, tách nơi cải thiện nhiều hơn khỏi nơi có tỷ lệ cuối kỳ cao hơn.',
    [['이전 결과와 비교했다', 'Đã so sánh với kết quả trước.'], ['우선순위는 따로 정했다', 'Thứ tự ưu tiên được xác định riêng.'],
      ['가 데스크의 완료 비율이 더 많이 올랐다', 'Tỷ lệ xử lý xong của quầy A tăng nhiều hơn.'], ['적용 후에는 나 데스크의 비율이 더 높았다', 'Sau khi áp dụng, tỷ lệ của quầy B cao hơn.']],
    [['더 많이 오른 곳이 마지막에도 높았나요?', 'Nơi tăng nhiều hơn cũng cao hơn ở mốc cuối ạ?'], ['아니요, 나 데스크가 조금 더 높았습니다.', 'Không. Quầy B cao hơn một chút.']],
    ['A tăng nhiều hơn nên ở mốc cuối A cao hơn', 'A tăng nhiều hơn, còn B cao hơn sau thay đổi', 'So hai thay đổi và so hai mức cuối là hai phép so sánh riêng.'],
    [['Quầy nào có mức tăng lớn hơn?', 'Quầy A', 'Quầy B', 'Hai quầy tăng bằng nhau', 'Câu ba dùng 더 많이 cho mức tăng của A.'],
      ['Sau khi áp dụng, tỷ lệ tại quầy nào cao hơn?', 'Quầy B', 'Quầy A', 'Hai quầy bằng nhau', '적용 후에는 xác định mốc so sánh cuối.']]),
    types: [
      writing('Nghe và gõ câu nói đã so sánh với kết quả trước.', '이전 결과와 비교했다', '이전 결과와 xác định kết quả được dùng để so sánh.'),
      writing('Viết “Sau khi áp dụng, tỷ lệ của quầy B cao hơn”. Dùng 적용 후, 나 데스크, 비율, đuôi -다.',
        '적용 후에는 나 데스크의 비율이 더 높았다', 'Nêu đúng mốc sau thay đổi, khi B ở 70% và A ở 68%.',
        undefined, ['적용 후 나 데스크의 비율이 더 높았다']),
    ],
  },
];

type Item = ChoiceSpec | TypedSpec;
type Scene = readonly [transcript: string, gloss: string];
const listen = ([ko, vi]: Scene, decision: Parameters<typeof choice>[0]) => choice(decision, ko, vi);

const lockerReport: Scene = [
  '여보세요? 체육관 사물함에 관한 민원이 들어와서 연락드렸습니다. 회원 두 분이 같은 번호의 열쇠를 받았다고 합니다. 두 분의 물건은 직원이 따로 보관하고 있습니다. 가능하시면 오늘 쓰신 열쇠 번호를 문자로 보내 주세요. 번호를 확인한 뒤에 대응 방법을 알려 드리겠습니다.',
  'Nhân viên gọi vì có phản ánh về tủ đồ ở nhà thi đấu. Hai hội viên nhận chìa cùng số. Nhân viên đã cất riêng đồ của họ. Nhân viên nhờ người nghe nhắn số trên chìa đã dùng hôm nay, rồi sẽ thông báo cách xử lý sau khi kiểm tra.',
];
const busStop = '지난주 비로 버스 정류장의 지붕이 깨졌다. 시에서는 임시 조치로 정류장 옆에 천막을 세웠다. 정류장 위치와 버스 시간은 그대로다. 지붕을 어떻게 고칠지에 대한 대책은 다음 회의에서 정할 예정이다.';
const day37: readonly Item[] = [
  listen(lockerReport, ['여자가 전화를 한 목적으로 가장 알맞은 것을 고르십시오.', ['사용한 열쇠의 번호를 확인하려고', '사물함의 사용 시간을 바꾸려고', '회원증을 새로 발급하려고', '맡긴 물건의 값을 알아보려고'], 'Cuộc gọi nêu sự cố rồi nhờ người nghe gửi số trên chìa để kiểm tra.']),
  listen(lockerReport, ['Người nghe cần gửi thông tin bằng cách nào?', ['Nhắn tin cho nhân viên', 'Dán số lên cửa tủ', 'Viết lại khi xin thẻ mới', 'Gọi điện cho hội viên còn lại'], '문자로 보내 주세요 yêu cầu gửi tin nhắn.']),
  listen(lockerReport, ['Nhân viên đã làm gì để giữ đồ?', ['Cất riêng đồ của hai hội viên', 'Bỏ tất cả vào tủ cùng số', 'Yêu cầu hội viên đem đồ về', 'Giao đồ cho một hội viên giữ'], '따로 보관하고 있습니다 mô tả cách đồ đang được giữ.']),
  writing('Viết “Xin nhắn số trên chìa khóa”. Dùng 문자로, 열쇠 번호 và 보내다 với đuôi -주십시오.',
    '열쇠 번호를 문자로 보내 주십시오', 'Lời yêu cầu cần có cả số trên chìa và cách gửi.', undefined, ['문자로 열쇠 번호를 보내 주십시오']),
  choice(['Điều gì đã được thực hiện sau khi mái trạm hỏng?', ['Dựng lều tạm cạnh trạm', 'Đổi lịch xe để chờ sửa mái', 'Chuyển trạm sang nơi khác', 'Thay mái mới ngay'], '세웠다 nêu việc dựng lều đã hoàn tất.'], busStop),
  choice(['아직 정하지 않은 것을 고르십시오.', ['지붕을 고치는 방법', '천막을 세울 장소', '현재 버스가 오는 시간', '버스 정류장의 위치'], 'Câu cuối nói cuộc họp tới mới quyết định cách sửa mái.'], busStop),
  writing('Viết “Thành phố đã dựng lều cạnh trạm xe buýt”. Dùng 시, 정류장 옆, 천막 và 세우다, văn phong -다.',
    '시는 정류장 옆에 천막을 세웠다', 'Lời tóm tắt giữ đúng nơi và việc đã làm.', undefined, ['시에서는 정류장 옆에 천막을 세웠다']),
  choice(['Người đi xe buýt có thể làm gì theo đoạn?', ['Đợi ở khu vực trạm cũ theo lịch cũ', 'Đổi sang chuyến chạy sau giờ thường lệ', 'Tới một trạm mới trong lúc chờ', 'Dời lịch đi cho tới khi lều được dựng'], '정류장 위치와 버스 시간은 그대로다 giữ cả vị trí lẫn giờ.'], busStop),
  choice(['Đoạn về trạm xe chủ yếu thông báo điều gì?', ['Tình trạng mái hỏng và cách xử lý trong lúc chờ phương án sửa', 'Lý do thành phố hủy cuộc họp về lịch xe', 'Kết quả sửa mái xong và lịch xe thay thế', 'Quy định đặt lều tại tất cả các trạm'], 'Đoạn đi từ sự cố đến biện pháp tạm và kế hoạch.'], busStop),
  writing('Điền “Chúng tôi sẽ thông báo lại vào tuần sau”. Dùng 다음 주, 다시, 알리다 với đuôi -겠습니다.',
    '다음 주에 다시 알리겠습니다', 'Câu cuối thông báo mốc cập nhật, giữ văn phong thông báo.',
    '수리 날짜는 아직 정해지지 않았습니다. (㉠).', ['다음 주에 다시 알려 드리겠습니다']),
];

const poolGate: Scene = [
  '수영장 입구 이용이 어렵다는 민원이 들어와 어제 현장에 갔어요. 처음에는 문이 고장 난 줄 알았는데 문은 잘 열렸어요. 다만 새 안내판이 사람들의 눈에 잘 띄지 않는다는 점을 확인했어요. 우선 안내판을 옮겼고, 후속 점검 때는 이동한 자리에서 잘 보이는지 확인할 거예요. 위치 재검토는 그 결과를 보고 하겠습니다.',
  'Sau một phản ánh về việc khó dùng lối vào bể bơi, nhân viên đến kiểm tra hôm qua. Ban đầu nghĩ cửa hỏng, nhưng cửa mở bình thường. Họ xác nhận bảng mới khó nhìn thấy và đã dời bảng. Lần kiểm tra tiếp theo sẽ xem bảng có dễ thấy ở chỗ mới không, rồi mới cân nhắc lại vị trí.',
];
const kioskTrial = '구청은 오전에 방문자가 많은 두 창구 중 한 곳에만 새 단말기를 설치했다. 두 주 동안 이 창구에서 번호를 잘못 입력한 횟수가 줄었다. 오후 기록은 아직 모으지 않았다. 구청은 다음 시험의 우선순위를 정한 뒤 오후에도 같은 방법을 써 볼 계획이다.';
const day38: readonly Item[] = [
  listen(poolGate, ['Điều nào đã được xác nhận tại bể bơi?', ['Biển hướng dẫn mới khó nhìn thấy', 'Cửa đã hỏng và cần thay', 'Vị trí mới của biển đã được đánh giá', 'Mọi người dùng sai giờ mở cửa'], '눈에 잘 띄지 않다 nói biển khó lọt vào tầm mắt.']),
  listen(poolGate, ['무엇을 한 뒤에 안내판 위치를 다시 검토합니까?', ['옮긴 자리에서 안내판이 잘 보이는지 확인한 뒤', '입구의 문을 새로 설치한 뒤', '수영장 운영 시간을 바꾼 뒤', '다른 안내판을 주문한 뒤'], 'Họ sẽ xem kết quả kiểm tra ở vị trí mới trước khi cân nhắc lại.']),
  listen(poolGate, ['Có thể biết gì về chiếc cửa từ phần nghe?', ['Cửa vẫn mở được lúc kiểm tra', 'Cửa hỏng vì biển đặt sai', 'Chưa ai thử mở cửa', 'Cửa đã được thay sau phản ánh'], '문은 잘 열렸어요 xác nhận cửa mở được.']),
  writing('Viết “Đã xác nhận rằng cửa mở bình thường”. Dùng 문, 잘 열리다 và 확인하다, văn phong -다.',
    '문이 잘 열린다는 것을 확인했다', 'Câu viết báo việc đã kiểm tra, giữ 열린다 ở lời xác nhận.', undefined, ['문이 잘 열리는 것을 확인했다']),
  choice(['새 기기를 사용한 곳은 어디입니까?', ['오전 방문자가 많은 두 창구 중 한 곳', '오후에만 운영하는 창구', '오전 방문자가 많은 두 창구 모두', '구청에 있는 모든 창구'], '두 창구 중 한 곳에만 giới hạn nơi lắp thiết bị.'], kioskTrial),
  choice(['Đoạn cho phép khẳng định điều gì?', ['Lượt nhập sai số giảm tại quầy đã thử trong hai tuần', 'Lượt nhập sai buổi chiều giảm ở cả hai quầy', 'Lỗi nhập lại giảm vì người tới ít hơn', 'Thiết bị mới đã cải thiện mọi quầy trong hai tuần'], 'Đoạn chỉ báo lượt nhập sai ở quầy thử, với dữ liệu buổi sáng.'], kioskTrial),
  writing('Điền “Dữ liệu buổi chiều vẫn chưa được thu thập”. Dùng 오후 자료, 아직 và 수집되다, đuôi -다.',
    '오후 자료는 아직 수집되지 않았다', 'Câu thêm giới hạn dữ liệu vào kết quả buổi sáng.',
    '오전에는 입력 실수가 줄었다. 그러나 (㉠).', ['아직 오후 자료는 수집되지 않았다']),
  choice(['Cơ quan dự định làm gì sau khi xếp thứ tự ưu tiên?', ['Thử cùng phương pháp vào buổi chiều', 'Gỡ thiết bị ở quầy thử ngay', 'Bỏ việc thu thập dữ liệu buổi chiều', 'Chuyển tất cả khách sang quầy còn lại'], '우선순위를 정한 뒤 đánh dấu việc xếp ưu tiên xảy ra trước lượt thử buổi chiều.'], kioskTrial),
  choice(['Để so sánh riêng hiệu quả vào buổi chiều, cần bổ sung gì?', ['Số lượt nhập sai buổi chiều trước và sau khi dùng thiết bị mới', 'Số quầy mở buổi sáng nhưng vẫn dùng thiết bị cũ', 'Mô tả vị trí quầy sau khi đã đóng cửa', 'Danh sách người làm ca sáng ở cả hai quầy'], 'Cần dữ liệu của đúng buổi chiều ở hai điều kiện.'], kioskTrial),
  writing('Điền “Tạm thời chúng tôi sẽ mở cửa bên”. Dùng 임시로, 옆문 và mở cửa với đuôi -겠습니다.',
    '임시로 옆문을 열겠습니다', 'Câu nêu biện pháp tạm trong lúc cửa chính được sửa.',
    '정문 수리는 내일 시작합니다. 수리하는 동안 (㉠).', ['옆문을 임시로 열겠습니다']),
];

const duplicateBooking: Scene = [
  '지난주 연습실 예약에 대한 민원이 들어왔습니다. 같은 시간에 두 팀이 예약됐다는 내용이었습니다. 기록을 찾아보니 담당자가 전화를 받고 적어 둔 시간이 인터넷 예약 화면에는 올라가지 않은 상태였습니다. 오늘부터는 전화 예약도 바로 같은 화면에 올리기로 했습니다. 후속 회의에서는 이 조치가 잘 지켜졌는지 확인합니다.',
  'Tuần trước có phản ánh vì hai nhóm được đặt cùng giờ phòng tập. Sổ cho thấy nhân viên đã ghi lượt đặt qua điện thoại nhưng chưa đưa giờ lên màn hình đặt trực tuyến. Từ hôm nay họ quyết định cập nhật lượt đặt qua điện thoại ngay lên cùng màn hình. Họp sau sẽ kiểm tra việc thực hiện.',
];
const safetyNote = '공방에서는 재료를 빌리고 돌려줄 때 각각 기록하게 했다. 처음에는 종이 장부 한 권을 썼으나 같은 시각에 여러 사람이 쓰기 어려웠다. 임시로 반납 기록만 별도의 단말기에 남겼다. 그래도 두 기록을 맞춰 볼 때 시간이 오래 걸렸다. 다음 주에는 두 기록을 한 화면에 표시할 수 있는지 알아볼 예정이다.';
const day39: readonly Item[] = [
  listen(duplicateBooking, ['Vì sao hai nhóm có thể đặt trùng trong tình huống này?', ['Giờ đặt qua điện thoại chưa được đưa lên màn hình đặt trực tuyến', 'Màn hình từ chối mọi lượt đặt trực tuyến', 'Cả hai cuộc gọi đều đến cùng lúc', 'Một nhóm đổi giờ sau buổi họp'], 'Nhật ký cho thấy giờ đã ghi khi nghe điện thoại nhưng chưa xuất hiện trên màn hình.']),
  listen(duplicateBooking, ['후속 회의에서 확인할 것은 무엇입니까?', ['전화 예약을 바로 화면에 올렸는지', '연습실을 더 많이 만들 수 있는지', '두 팀이 같은 곡을 연주했는지', '다른 장소의 예약도 취소했는지'], 'Buổi họp tiếp theo sẽ kiểm tra việc thực hiện biện pháp vừa nêu.']),
  writing('Điền (㉠) với ý “Vì vậy chúng tôi sẽ xem xét lại thứ tự đăng ký”. Dùng 그래서, 신청 순서 và 재검토하다, đuôi -겠습니다.',
    '그래서 신청 순서를 재검토하겠습니다', 'Câu nối sự cố trùng đăng ký với việc xem lại thứ tự.',
    '한 시간에 두 팀이 신청된 경우가 있었습니다. (㉠). 재검토가 끝나는 대로 결과를 알려 드리겠습니다.', ['그래서 신청 순서를 재검토해 보겠습니다']),
  choice(['Điểm bất tiện của sổ giấy lúc đầu là gì?', ['Nhiều người khó ghi cùng lúc', 'Sổ không đủ để ghi tên vật liệu', 'Chưa mua được sổ cho quầy mượn', 'Người mượn không đọc được tên thiết bị'], 'Câu hai xác định bất tiện là chỉ có một sổ khi nhiều người muốn ghi.'], safetyNote),
  choice(['임시 조치로 한 일을 고르십시오.', ['반납한 내용만 다른 기기에 기록했다', '빌린 물건과 돌려준 물건을 한 화면에 띄웠다', '빌리는 일을 잠시 중단했다', '빌린 내용과 반납한 내용을 모두 종이에 두 번 적었다'], '반납 기록만 là phần được đưa sang thiết bị khác.'], safetyNote),
  writing('Điền (㉠) với ý “Vì thế việc đối chiếu hai bản ghi mất nhiều thời gian”. Dùng 이 때문에, 두 기록, 비교하다 và 시간이 오래 걸리다, đuôi -다.',
    '이 때문에 두 기록을 비교하는 데 시간이 오래 걸렸다', 'Đặt kết quả sau thông tin hai bản ghi ở hai nơi.',
    '빌린 내용과 돌려준 내용이 서로 다른 곳에 적혔다. (㉠). 담당자는 두 기록을 한곳에서 보는 방법을 찾고 있다.',
    ['이 때문에 두 기록을 비교하는 데에 시간이 오래 걸렸다']),
  choice(['Điểm nào vẫn chưa giải quyết được sau thay đổi tạm thời?', ['Mất nhiều thời gian khi đối chiếu dữ liệu', 'Không thể ghi bất cứ lượt trả nào', 'Nhiều người phải dùng chung đúng một sổ để ghi cả hai việc', 'Không còn vật liệu để cho mượn'], '그래도 dẫn bất tiện còn lại: tốn thời gian ghép hai bản ghi.'], safetyNote),
  choice(['Điều nào đang là kế hoạch của tuần sau?', ['Kiểm tra khả năng đưa cả hai bản ghi lên một màn hình', 'Xóa lịch sử trả trên thiết bị riêng', 'Ngừng ghi khi người học mượn vật liệu', 'Quay lại chỉ dùng sổ giấy'], '알아볼 예정이다 nói việc sẽ tìm hiểu, chưa phải kết quả.'], safetyNote),
  writing('Điền (㉠) với ý “Trước tiên chúng tôi sẽ xử lý lỗi thanh toán”. Dùng 먼저, 결제 오류 và 처리하다, đuôi -겠습니다.',
    '먼저 결제 오류를 처리하겠습니다', '먼저 nêu ưu tiên trước phần đổi cách hiển thị.',
    '수정 작업의 우선순위를 정했습니다. (㉠). 그다음 안내 화면의 글자를 바꾸겠습니다.',
    ['결제 오류를 먼저 처리하겠습니다']),
  choice(['Câu nào nhờ người đọc gửi mã của lượt mượn, bằng văn phong trang trọng?', ['대여 번호를 보내 주십시오', '대여 번호를 확인했습니다', '대여 번호를 보내 드리겠습니다', '대여 번호를 보낼 예정입니다'], '보내 주십시오 là lời nhờ người đọc gửi. Các câu còn lại báo việc đã làm hoặc sẽ làm.']),
];

const laundry: Scene = [
  '공동 세탁실의 기계가 멈춘다는 민원이 많아서 지난주에 점검했습니다. 확인해 보니 기계는 정상인데 사용 시간이 끝나면 전원이 꺼지게 되어 있었습니다. 이용자들이 그 사실을 잘 몰라서, 우선 남은 시간을 보여 주는 안내 화면을 달았습니다. 다음 주에는 이용자들이 화면을 쉽게 찾는지 살펴볼 계획입니다.',
  'Sau nhiều phản ánh máy giặt chung bị dừng, nhóm kiểm tra tuần trước. Máy hoạt động bình thường và tắt nguồn khi hết thời gian dùng. Do người dùng ít biết điều này, họ đã gắn màn hình báo thời gian còn lại. Tuần sau sẽ xem người dùng có dễ tìm màn hình không.',
];
const parcel: Scene = [
  '택배 보관함에서 물건을 잘못 가져가는 일이 생겼습니다. 기존 보관함에는 이름만 붙어 있어 이름이 같은 사람의 물건을 구별하기 어려웠습니다. 이번 주에는 가 구역에서만 칸 번호가 적힌 문자를 보내 보았습니다. 그곳에서는 물건을 잘못 가져간 건수가 줄었지만, 나 구역은 아직 시험하지 않았습니다.',
  'Ở khu tủ nhận hàng đã xảy ra tình trạng lấy nhầm đồ. Tủ cũ chỉ ghi tên nên khó phân biệt kiện của người trùng tên. Tuần này họ chỉ thử gửi tin có số ngăn tại khu A. Lượt lấy nhầm ở đó giảm, còn khu B chưa thử.',
];
const roomPlans = '주민 센터에서는 빈 강의실을 찾기 어렵다는 문의를 받고 두 대책을 비교했다. 가 방법은 입구에 빈 방을 보여 주는 단말기를 두는 것이다. 같은 건물 안에서는 방을 바로 확인할 수 있지만 설치 비용이 든다. 나 방법은 누리집에 빈 방 목록을 올리는 것이다. 센터에 오기 전에 확인할 수 있으나 담당자가 목록을 늦게 고치면 실제 상황과 다를 수 있다. 센터는 두 방법의 재검토를 위해 이용자 의견을 모으기로 했다.';
const repairTrial = '수리 센터는 접수 기록을 찾기 어렵다는 민원을 받고 두 지점의 대응 결과를 모았다. 가 지점은 접수 번호를 바꾸는 조치를 한 뒤 잘못 전달된 물건 수가 한 달에 열두 개에서 다섯 개로 줄었다. 나 지점은 보관 장소에 색 표시를 붙였고, 같은 기간 열 개에서 네 개로 줄었다. 각 지점의 전체 접수 건수는 자료에 없다.';
const messageGap = '이번 주 금요일에 이용하실 연습실의 출입문이 고장 났습니다. 문이 열리지 않으므로 (㉠). 다른 방을 준비하려면 사용할 인원을 알아야 합니다. 따라서 (㉡). 인원을 확인한 뒤 이용 가능한 방을 알려 드리겠습니다.';
const explanationGap = '센터는 이용자가 번호를 쉽게 찾도록 대기실 안쪽에 안내 화면을 설치했다. 그러나 입구에서는 화면을 잘 볼 수 없었다. 이 문제를 해결하기 위해 (㉠). 위치를 바꾼 뒤에는 입구에서도 화면을 바로 볼 수 있게 됐다. 다만 낮에만 시험했기 때문에 (㉡).';

const checkpoint: readonly Item[] = [
  listen(laundry, ['이 이야기의 목적으로 가장 알맞은 것을 고르십시오.', ['기계가 멈춘 이유와 안내 조치를 설명하려고', '세탁기를 수리하는 방법을 가르치려고', '세탁실의 운영을 끝낸 이유를 알리려고', '새 세탁실의 위치를 안내하려고'], 'Người nói làm rõ lý do máy dừng và màn hình đã lắp để báo thời gian.']),
  listen(laundry, ['Máy giặt tự tắt khi nào?', ['Khi hết thời gian sử dụng', 'Khi nhân viên kiểm tra định kỳ', 'Khi màn hình bị che', 'Khi có thêm người tới phòng giặt'], '사용 시간이 끝나면 là điều kiện ngắt nguồn.']),
  writing('Điền (㉠) với ý “Quý khách không thể dùng phòng đó”. Dùng 해당 연습실, 이용하다 và đuôi -습니다.',
    '해당 연습실을 이용하실 수 없습니다', 'Phòng này không dùng được vì cửa không mở. Câu vẫn giữ giọng thông báo lịch sự.',
    messageGap, ['해당 연습실을 이용하실 수는 없습니다', '해당 연습실을 이용할 수 없습니다']),
  writing('Điền (㉡) với lời nhờ trả lời số người sẽ sử dụng. Dùng 이용 인원 và 회신하다, đuôi -주십시오.',
    '이용 인원을 회신해 주십시오', 'Sau 따라서 cần nêu cách cung cấp đúng thông tin mà trung tâm thiếu.',
    messageGap, ['이용 인원을 회신하여 주십시오']),
  listen(laundry, ['Lần kiểm tra tới tập trung vào điều gì?', ['Người dùng có dễ thấy màn hình vừa lắp hay không', 'Máy nào có thể kéo dài giờ giặt', 'Nguyên nhân đường dây bị hỏng', 'Ngày phát hành thẻ mới'], 'Câu cuối nêu sẽ kiểm tra người dùng có dễ tìm màn hình.']),
  choice(['Cách nào phù hợp nếu cần xem phòng trống trước khi đến?', ['Đăng danh sách phòng trống trên trang web', 'Chỉ đặt thiết bị tra cứu ở lối vào', 'Dán chi phí lắp đặt trước cửa phòng', 'Cho xem danh sách sau khi vào tòa nhà'], 'Phương án B cho phép xem trước khi đến.'], roomPlans),
  choice(['나 방법에 대한 설명으로 맞는 것을 고르십시오.', ['목록을 늦게 고치면 실제와 다를 수 있다', '입구에 기기를 놓을 비용이 꼭 필요하다', '센터 안에서만 빈 방을 확인할 수 있다', '목록은 방이 빌 때마다 자동으로 바뀐다'], 'Câu cuối nêu giới hạn nếu cập nhật chậm.'], roomPlans),
  choice(['Điểm cần tính đến khi dùng cách A là gì?', ['Phải chi tiền lắp thiết bị', 'Phải chờ người sửa danh sách trực tuyến', 'Người ở trong tòa nhà không xem được', 'Chỉ hoạt động khi tải ứng dụng'], 'Câu ba nêu 설치 비용 là chi phí của A.'], roomPlans),
  writing('Điền (㉠) với ý “Họ đã chuyển màn hình ra cạnh lối vào”. Dùng 화면, 입구 옆 và 옮기다, đuôi -다.',
    '화면을 입구 옆으로 옮겼다', 'Giải pháp phải thay đổi vị trí để từ lối vào có thể nhìn thấy.',
    explanationGap, ['안내 화면을 입구 옆으로 옮겼다', '입구 옆으로 화면을 옮겼다']),
  writing('Điền (㉡) với ý “Hiện chưa thể biết có dễ nhìn vào ban đêm không”. Dùng 밤에도, 잘 보이다, 아직 và văn phong -다.',
    '밤에도 잘 보이는지는 아직 알 수 없다', 'Thử ban ngày chỉ cho phép kết luận về khả năng quan sát ban ngày.',
    explanationGap, ['밤에도 잘 보이는지 아직 알 수 없다', '밤에도 잘 보이는지는 아직 모른다']),
  listen(parcel, ['Đâu là trở ngại của cách ghi tên cũ?', ['Khó phân biệt đồ của những người trùng tên', 'Một ngăn không chứa vừa kiện hàng', 'Người nhận không biết tên của nhân viên', 'Hệ thống nhắn số ngăn bị gián đoạn'], 'Câu hai nêu rõ vấn đề khi chỉ có tên trên nhãn.']),
  listen(parcel, ['가 구역에서 시험한 방법을 고르십시오.', ['칸 번호가 적힌 문자를 보냈다', '이름이 같은 사람에게 같은 칸을 주었다', '물건마다 이름만 적은 종이를 붙였다', '보관함 대신 한곳에서 물건을 나눠 주었다'], 'Biện pháp mới là nhắn tin có số ngăn.']),
  listen(parcel, ['Kết luận nào có căn cứ nhất?', ['Lượt lấy nhầm giảm tại khu A trong đợt thử', 'Lượt lấy nhầm tại B đã giảm tương đương A', 'Cách đánh số có hiệu quả lâu dài ở cả hai khu', 'Mọi người ở A đều thôi lấy nhầm'], 'Đoạn kết giới hạn kết quả ở khu A và chưa có số liệu thử ở B.']),
  choice(['Đoạn đọc nêu điểm chung nào của hai chi nhánh?', ['Số đồ giao nhầm giảm', 'Mỗi nơi đổi mã tiếp nhận theo cùng một cách', 'Hai nơi có số đồ giao nhầm bằng nhau sau thay đổi', 'Cả hai chuyển cùng một nơi lưu đồ'], 'Số liệu giảm ở cả hai nơi, với hai biện pháp khác nhau.'], repairTrial),
  writing('Viết “Ở chi nhánh B, số đồ giao nhầm giảm từ 10 xuống 4”. Dùng 나 지점, 잘못 전달된 물건 수 và -에서 -로 줄었다.',
    '나 지점에서는 잘못 전달된 물건 수가 열 개에서 네 개로 줄었다', 'Giữ chiều giảm từ 10 xuống 4 và đơn vị 개.',
    undefined, ['나 지점에서는 잘못 전달된 물건 수가 10개에서 4개로 줄었다', '나 지점에서 잘못 전달된 물건 수가 열 개에서 네 개로 줄었다']),
  choice(['어느 지점에서 잘못 전달된 물건 수가 더 많이 줄었습니까?', ['가 지점에서 일곱 개 줄었다', '나 지점에서 여섯 개 줄었다', '가 지점에서 다섯 개 줄었다', '두 지점에서 같은 수만큼 줄었다'], 'A giảm 12 - 5 = 7 món. B giảm 10 - 4 = 6 món.'], repairTrial),
  choice(['Sau thay đổi, chi nhánh nào ghi nhận ít đồ giao nhầm hơn?', ['B, còn 4 món', 'A, còn 5 món', 'A, còn 7 món', 'Hai nơi cùng còn 4 món'], 'So số cuối: B có 4, A có 5.'], repairTrial),
  choice(['Cần thêm dữ liệu nào để tính tỷ lệ giao nhầm ở hai chi nhánh sau thay đổi?', ['Tổng lượt tiếp nhận ở từng nơi sau thay đổi', 'Tên người phát hiện từng món giao nhầm', 'Chi phí mua nhãn màu', 'Số chi nhánh của trung tâm trên toàn quốc'], 'Tỷ lệ cần tổng lượt làm mẫu số của từng nơi.'], repairTrial),
  writing('Điền “Họ quyết định kiểm tra kết quả vào cuối tháng”. Dùng 월말, 결과 và mẫu -기로 했다.',
    '월말에 결과를 확인하기로 했다', '월말에 nêu mốc kiểm tra và -기로 했다 báo quyết định, chưa phải kết quả.',
    '센터는 이번 주부터 새 안내를 시작했다. (㉠).', ['결과는 월말에 확인하기로 했다']),
  choice(['Vì sao ứng dụng cách B vẫn cần người phụ trách?', ['Để giữ danh sách phòng trống khớp tình hình thực tế', 'Để sửa thiết bị lắp ở cửa tòa nhà', 'Để quyết định cho khách thôi xem danh sách', 'Để chỉ những khách đã tới mới đọc được trang web'], 'Nếu cập nhật chậm, danh sách có thể lệch tình hình thực tế.'], roomPlans),
];

const patterns = [
  'N 때문에 연락드렸습니다 → V-아/어 주실 수 있나요? Tách lý do liên hệ và lời nhờ.',
  'V-았/었습니다 / V-(으)ㄹ 예정이다. Kiểm tra việc đã làm và kế hoạch.',
  'V-는 것을 확인했다 / 아직 모르다. Phân biệt xác nhận và điều chưa rõ.',
  'N에서만 / N 동안. Giữ địa điểm và thời gian khi diễn giải kết quả.',
  'V-아/어 주십시오 / V-겠습니다. Tách lời nhờ và việc người gửi sẽ làm.',
  '이 때문에 / 그 결과. Nối nguyên nhân và kết quả trong đoạn viết.',
  'A/V-지만. Tìm cả lợi ích và giới hạn của từng phương án.',
  'N에서 N(으)로 높아졌다. Dùng điểm phần trăm để so mức thay đổi giữa các tỷ lệ.',
];

const assessments = prepareGradeThreeAssessments(37, [day37, day38, day39, checkpoint]);
const findEvidence = 'Khi gặp một câu mới, hãy dừng một nhịp và tìm thông tin làm căn cứ.';
const keepScope = 'Câu tóm tắt phải giữ đúng mốc và nguồn.';
const readTime = 'So từng mốc trước khi suy ra tình trạng hiện tại.';
const compareBoth = 'Tìm cả hai vế rồi mới chọn đáp án.';
const explanations = [
  [compareBoth, keepScope], [readTime, compareBoth], [keepScope, findEvidence], [readTime, keepScope],
  [readTime, keepScope, compareBoth], [keepScope, findEvidence], [readTime, compareBoth], [readTime, keepScope, findEvidence],
];

export default buildTopikUnit({
  file: 'languages/ko/src/content/topik3/u10.ts', authoredAt: '2026-12-15T00:00:00.000Z',
  stageId: 'ko:stage:topik3', id: unitId, prefix, order: 10, startDay: 37,
  title: 'Vấn đề và cách giải quyết', en: 'Problems and solutions',
  goals: [
    'Nghe mục đích, hành động đã làm và dữ kiện còn chờ xác minh.',
    'Trả lời cặp câu nghe đọc từ cùng một ngữ liệu và kiểm tra giới hạn của kết luận.',
    'Điền hai chỗ trống theo ngữ cảnh và viết báo cáo 200–300 ký tự từ biểu đồ.',
  ],
  specs: lessons.map((lesson, index) => ({ ...lesson, lectureIntro: 'Nghe mẫu rồi đọc theo.', lecture: lectureWithReview(explanations[index]!.join(' ')) })),
  assessment: assessments, vocabulary: gradeThreeVocabulary(10),
  narrationChunks: text => text.split('\n\n').flatMap(splitLecture),
  grammar: lessons.map((lesson, i) => ({
    id: `ko:grammar:${prefix}-${lesson.slug}`, unitId, lessonSlug: `${prefix}-${lesson.slug}`,
    pattern: patterns[i]!, forms: [], gloss: { vi: lesson.goal },
  })),
});
