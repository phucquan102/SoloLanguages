import { buildTopikUnit } from '../topik1/lesson-template.ts';
import type { ChoiceSpec, LessonSpec, TypedSpec } from '../topik1/lesson-template.ts';
import { study } from '../topik2/capstone-kit.ts';
import { splitLecture } from '../topik2/lesson-kit.ts';
import { choice, gradeThreeVocabulary, prepareGradeThreeAssessments, writing } from './lesson-kit.ts';

// The unit owns these lessons, practice and assessments, together with their scheduled days, quests and tests.
const unitId = 'ko:unit:topik3-4';
const prefix = 's3u4';

const causeWriting = study('write-cause-result', 'Viết câu giải thích nguyên nhân', 'Write a cause and its result', 'writing',
  'Điền một câu giải thích tại sao kết quả trong đoạn đã xảy ra.',
  'Đọc kết quả và tìm nguyên nhân có căn cứ. Giữ đúng chiều nguyên nhân và kết quả. Xem văn bản nói về lần đã xảy ra, hay nói chung về một thói quen.',
  [['오래 앉아서 허리가 뻐근했습니다', 'Lưng tôi mỏi vì ngồi lâu.'],
    ['준비가 부족해서 시간이 걸렸습니다', 'Tôi mất thời gian vì chưa chuẩn bị đủ.'],
    ['늦게 일어났기 때문에 아침을 거르기도 했습니다', 'Vì dậy muộn nên đôi khi tôi bỏ bữa sáng.'],
    ['잠을 충분히 자고 나니 덜 피곤했습니다', 'Sau khi ngủ đủ, tôi thấy ít mệt hơn.']],
  [['아침부터 왜 그렇게 피곤했습니까?', 'Sao anh đã mệt như vậy từ sáng?'], ['전날 밤에 잠을 거의 자지 못했습니다.', 'Tôi hầu như không ngủ được vào đêm trước.']],
  ['Ngồi lâu là kết quả', 'Ngồi lâu là nguyên nhân khiến lưng mỏi', 'Lý do đứng trước và giải thích cảm giác mỏi lưng.'],
  [['Việc nào mất thời gian vì thiếu chuẩn bị?', 'Việc được nêu ở câu thứ hai', 'Việc ngủ đủ ở câu cuối', 'Việc dậy muộn ở câu thứ ba', 'Câu thứ hai nối thiếu chuẩn bị với mất thời gian.'],
    ['Câu cuối mô tả điều gì?', 'Cảm giác bớt mệt sau khi ngủ đủ', 'Một lời khuyên ngủ ít đi', 'Tình trạng mệt có từ trước khi ngủ', 'Đuôi quá khứ cho biết đây là kết quả đã cảm nhận.']]);

const adviceWriting = study('write-purpose-advice', 'Viết lời khuyên theo mục đích', 'Write advice that fits the goal', 'writing',
  'Giữ đúng mục đích và hành động khi điền câu khuyên nhủ.',
  'Tìm xem người đọc muốn thay đổi điều gì. Sau đó nêu một việc có thể thực hiện. Dùng cách nói gợi ý nếu đoạn đang đưa lời khuyên. Giữ cùng văn phong với câu kế bên.',
  [['시간이 없으면 짧게 걸어 보세요', 'Nếu ít thời gian, hãy thử đi bộ một quãng ngắn.'],
    ['일과표를 눈에 잘 띄는 곳에 붙여 두세요', 'Hãy dán lịch sinh hoạt ở nơi dễ nhìn.'],
    ['할 일을 잊지 않으려면 메모하는 것이 좋습니다', 'Để tránh quên việc cần làm, nên ghi chú.'],
    ['쉬는 시간을 미리 정해 두는 것도 도움이 됩니다', 'Đặt trước giờ nghỉ cũng là một cách hữu ích.']],
  [['계획을 자꾸 잊어버리면 어떻게 하지요?', 'Nếu cứ quên kế hoạch thì làm thế nào ạ?'], ['잠들기 전에 내일 할 일을 적어 보세요.', 'Thử ghi việc cần làm ngày mai trước khi ngủ.']],
  ['기록하면 안 됩니다', '기록하는 것이 좋습니다', 'Đoạn đang khuyến khích ghi chép. Dạng cấm làm đổi ý của câu.'],
  [['Mục đích của việc ghi chú ở câu thứ ba là gì?', 'Để khỏi quên việc cần làm', 'Để nghỉ lâu hơn', 'Để đổi chỗ dán bảng', 'Câu điều kiện đặt việc tránh quên lên trước lời khuyên.'],
    ['Việc nào được gợi ý nếu không có nhiều thời gian?', 'Thử đi một quãng ngắn', 'Lập một lịch dài hơn', 'Đợi sang ngày khác', 'Câu đầu gợi ý một hành động ngắn với điều kiện ít thời gian.']]);

const linkedWriting = study('write-two-gaps', 'Điền hai câu theo mạch đoạn', 'Complete a two-gap paragraph', 'writing',
  'Dùng câu trước và sau để tách chỗ nêu thực trạng với chỗ đề xuất hành động.',
  'Đọc toàn đoạn trước. Một chỗ có thể cần mô tả điều đã quan sát, chỗ kia cần nêu đề xuất. Viết một câu cho mỗi chỗ. Sau đó đọc nối lại để xem ý và văn phong có thống nhất không.',
  [['처음에는 시간을 자주 잊었습니다', 'Lúc đầu tôi thường quên giờ.'],
    ['기록을 보니 늦게 자는 날이 많았습니다', 'Nhìn bản ghi, tôi thấy nhiều hôm mình ngủ muộn.'],
    ['그래서 알림을 이용하기로 했습니다', 'Vì vậy tôi quyết định dùng nhắc giờ.'],
    ['앞으로도 변화를 기록할 생각입니다', 'Tôi dự định tiếp tục ghi lại thay đổi.']],
  [['어떤 점을 먼저 확인했습니까?', 'Anh đã kiểm tra điều gì trước tiên?'], ['예전 기록에서 늦게 잔 날을 확인했습니다.', 'Tôi kiểm tra những hôm ngủ muộn trong bản ghi cũ.']],
  ['Dự định là kết quả đã quan sát', 'Dự định và kết quả đã quan sát có chức năng khác nhau', 'Nếu câu đang nói về điều đã xảy ra, đừng thay bằng một kế hoạch.'],
  [['Bản ghi cho người viết biết điều gì?', 'Có nhiều hôm ngủ muộn', 'Chuông nhắc giờ hỏng', 'Họ đã ghi chép được cả năm', 'Câu thứ hai nêu điều tìm thấy trong bản ghi.'],
    ['Câu cuối mô tả trạng thái nào?', 'Dự định tiếp tục ghi chép', 'Đã bỏ ghi chép', 'Đã hoàn thành việc đánh giá', 'Dạng dự định hướng tới việc sẽ làm.']]);

const lessons: readonly LessonSpec[] = [
  study('explain-cause', 'Nghe lý do và hệ quả', 'Listen for cause and effect', 'listening',
    'Tách nguyên nhân người nói nêu khỏi kết quả họ đã trải qua.',
    'Nghe xem người nói đặt lý do ở đâu. Một câu có thể nêu lý do sau khi người kia hỏi vì sao. Đừng đoán thêm nguyên nhân mà đoạn hội thoại chưa nói tới.',
    [['수면 시간이 짧았어요', 'Thời gian ngủ của tôi ngắn.'],
      ['수분이 부족하다고 느꼈어요', 'Tôi cảm thấy mình thiếu nước.'],
      ['어제 늦게 잤기 때문에 오늘 늦게 일어났어요', 'Vì hôm qua ngủ muộn nên hôm nay tôi dậy muộn.'],
      ['물을 자주 마시려고 병을 가지고 다녀요', 'Tôi mang theo bình để uống nước thường xuyên hơn.']],
    [['왜 아침에 일어나기 힘들었어요?', 'Sao sáng nay bạn thấy khó dậy?'], ['어제 수면 시간이 평소보다 짧았어요.', 'Hôm qua tôi ngủ ít hơn thường lệ.']],
    ['Dậy muộn là lý do khiến hôm trước ngủ muộn', 'Ngủ muộn hôm trước là lý do dậy muộn hôm sau', 'Lý do đến trước trong chuỗi sự việc.'],
    [['Câu về thiếu nước thể hiện điều gì?', 'Cảm nhận của người nói', 'Kết quả đo của bác sĩ', 'Lời dặn phải uống thêm', 'Dạng cảm nhận cho biết đây là điều người nói tự thấy.'],
      ['Người nói mang bình nước để làm gì?', 'Để uống nước thường xuyên hơn', 'Để ngủ sớm hơn', 'Để đo thời gian nghỉ', 'Cụm chỉ mục đích đi với hành động uống nước.']]),

  study('read-advice', 'Đọc lời khuyên và lý do', 'Read advice and its reasoning', 'reading',
    'Xác định điều được khuyên, lý do và việc áp dụng cho từng nhóm.',
    'Trong thông báo, tìm cụm báo lời khuyên và đọc cả câu giải thích. Nếu văn bản đưa một gợi ý, giữ đúng mức độ khi diễn đạt lại. Đối chiếu điều kiện về thời gian hoặc nơi chốn.',
    [['자세를 확인해 보세요', 'Hãy thử kiểm tra tư thế.'],
      ['권장 사항은 개인 방석 사용입니다', 'Điều được khuyến khích là dùng đệm ngồi cá nhân.'],
      ['같은 자세로 오래 있지 않도록 하세요', 'Nên tránh giữ nguyên tư thế quá lâu.'],
      ['몸이 뻐근하면 쉬는 시간에 잠깐 움직이는 것이 좋습니다', 'Nếu thấy mỏi người thì trong giờ nghỉ nên vận động nhẹ một lúc.']],
    [['정해진 시간에 꼭 움직여야 합니까?', 'Có bắt buộc vận động đúng giờ quy định không ạ?'], ['아니요, 쉬기 편한 시간에 하시면 됩니다.', 'Không, anh chị có thể làm lúc thuận tiện để nghỉ.']],
    ['Các gợi ý đều là nội quy bắt buộc', 'Thông báo khuyến khích cách làm phù hợp', 'Từ khuyến khích đưa ra đề xuất, không tự nó đặt nghĩa vụ.'],
    [['Thông báo khuyến khích dùng vật gì?', 'Đệm ngồi cá nhân', 'Bình nước của lớp', 'Đồng hồ đo thời gian', 'Câu thứ hai gọi tên vật được khuyến khích sử dụng.'],
      ['Câu cuối gợi ý làm gì trong giờ nghỉ?', 'Vận động nhẹ một lúc', 'Tiếp tục ngồi nguyên chỗ', 'Rời lớp đến hết buổi', 'Tìm hành động đi với mốc giờ nghỉ.']]),

  study('hear-routine', 'Nghe để nhận ra thói quen lặp lại', 'Listen for repeated habits', 'listening',
    'Phân biệt việc thường lặp lại với việc chỉ xảy ra một lần.',
    'Để ý dấu hiệu thường ngày, mỗi tối hoặc trước đây. Một thói quen trong quá khứ có thể đã chấm dứt. So sánh các mốc trước đây, gần đây và hôm qua trước khi trả lời.',
    [['취침 시간을 정했어요', 'Tôi đã đặt giờ đi ngủ.'],
      ['오후에 집중력이 떨어지곤 했어요', 'Buổi chiều tôi thường mất tập trung.'],
      ['예전에는 취침 전에 영상을 보곤 했어요', 'Trước đây tôi thường xem video trước giờ ngủ.'],
      ['어제는 일찍 누웠어요', 'Riêng hôm qua tôi đã lên giường sớm.']],
    [['요즘도 자기 전에 영상을 봐요?', 'Dạo này bạn vẫn xem video trước khi ngủ à?'], ['아니요, 요즘은 그 시간에 책을 읽어요.', 'Không, dạo này tôi đọc sách vào lúc đó.']],
    ['어제 한 번 늦게 자곤 했어요', '어제 한 번 늦게 잤어요', 'Một lần đã xác định cần cách kể sự việc. Mẫu thói quen biểu thị lặp lại.'],
    [['Thói quen nào được kể ở ví dụ thứ ba?', 'Xem video trước giờ ngủ', 'Đọc sách vào buổi sáng', 'Lên giường sớm riêng hôm qua', 'Mốc trước đây đi với việc xem video thường xuyên.'],
      ['Theo câu thứ hai, điều gì thường xảy ra vào buổi chiều?', 'Khả năng tập trung giảm', 'Giờ ngủ thay đổi', 'Lúc nào cũng ngủ trưa', 'Câu thứ hai dùng mẫu lặp lại với khả năng tập trung.']]),

  study('read-before-after', 'Đọc bản ghi trước và sau thay đổi', 'Read a before-and-after log', 'reading',
    'Tìm hành động đã thay đổi và kết quả được ghi nhận.',
    'Đánh dấu mốc bắt đầu thay đổi rồi ghép mỗi trạng thái với đúng thời điểm. Kết quả của một người trong bản ghi có phạm vi hẹp. Đọc kỹ xem tác giả mới dự định hay đã thực hiện.',
    [['회복이 더뎠습니다', 'Tôi hồi phục chậm.'],
      ['쉬는 시간의 간격을 줄였습니다', 'Tôi rút ngắn khoảng cách giữa các lần nghỉ.'],
      ['자주 쉬고 나니 피로가 덜했습니다', 'Sau khi nghỉ thường xuyên hơn, tôi thấy đỡ mệt.'],
      ['취침 기록은 아직 충분하지 않습니다', 'Bản ghi giờ ngủ vẫn chưa đủ.']],
    [['이미 기록을 다 검토했습니까?', 'Anh đã xem hết bản ghi chưa ạ?'], ['아니요, 이번 주 기록만 확인했습니다.', 'Chưa, tôi mới kiểm tra bản ghi tuần này.']],
    ['피로가 덜할 예정입니다', '피로가 덜했습니다', 'Dùng dạng đã xảy ra cho điều người viết đã quan sát.'],
    [['Người viết đã đổi gì về các lần nghỉ?', 'Rút ngắn khoảng cách giữa các lần nghỉ', 'Dừng hẳn việc nghỉ', 'Chỉ nghỉ vào ngày cuối tuần', 'Câu thứ hai gắn thay đổi với khoảng cách giữa các lần nghỉ.'],
      ['Dữ liệu nào vẫn thiếu?', 'Bản ghi giờ đi ngủ', 'Mốc đã rút ngắn giờ nghỉ', 'Cảm nhận về mệt mỏi', 'Câu cuối nêu dữ liệu giờ ngủ chưa đủ.']]),

  { ...causeWriting, types: [
    writing('Nghe và gõ lại câu nói lưng bị mỏi vì ngồi lâu.', '오래 앉아서 허리가 뻐근했습니다',
      'Cụm đầu nêu nguyên nhân. Phần sau là cảm giác đã xảy ra.'),
    writing('Điền câu nêu nguyên nhân người viết đến muộn. Dùng 늦게 일어나다, -기 때문에 và văn phong trang trọng.',
      '늦게 일어났기 때문에 모임에 늦었습니다', 'Người viết dậy muộn, rồi đến muộn. Câu kế tiếp xác nhận họ đã đi thẳng tới nơi gặp.',
      '어제 아침에는 알람을 듣지 못했습니다. (㉠) 그래도 집에서 바로 모임 장소로 갔습니다.',
      ['늦게 일어났기 때문에 모임에 늦게 도착했습니다']),
  ] },

  { ...adviceWriting, types: [
    writing('Nghe và gõ lại lời nhắc thử đi bộ một quãng ngắn nếu ít thời gian.', '시간이 없으면 짧게 걸어 보세요',
      'Cụm điều kiện ở đầu câu. Lời cuối gợi ý thử một hành động.'),
    writing('Điền câu khuyên nên đặt báo thức để khỏi quên giờ nghỉ. Dùng 쉬는 시간, 알람 và văn phong trang trọng.',
      '쉬는 시간을 잊지 않으려면 알람을 맞추는 것이 좋습니다', 'Đoạn tiếp theo nói cách dùng tín hiệu báo giờ. Câu cần giữ cả mục đích và việc cần làm.',
      '일을 하다 보면 정해 둔 때에 쉬지 못할 때가 있습니다. (㉠) 알람이 울리면 하던 일을 잠시 멈추면 됩니다.',
      ['쉬는 시간을 잊지 않으려면 알람을 설정하는 것이 좋습니다', '쉬는 시간을 잊지 않으려면 알람을 맞춰 두는 것이 좋습니다']),
  ] },

  study('read-compare-evidence', 'So sánh hai bản ghi sinh hoạt', 'Compare two routine logs', 'reading',
    'Chọn kết luận có căn cứ khi hai người thay đổi theo cách khác nhau.',
    'Đọc từng bản ghi theo thứ tự người, việc thay đổi và kết quả. Một điểm giống nhau không có nghĩa mọi kết quả đều giống. Nếu người viết cần xem thêm, ghi lại kết luận là tạm thời.',
    [['가 씨는 수분 섭취를 기록했습니다', 'Người A ghi lại lượng nước uống.'],
      ['나 씨는 취침 시간을 기록했습니다', 'Người B ghi lại giờ đi ngủ.'],
      ['두 사람 모두 기록 간격을 줄였습니다', 'Cả hai đều rút ngắn khoảng cách giữa các lần ghi.'],
      ['집중력에 어떤 변화가 있는지는 아직 모릅니다', 'Chưa biết khả năng tập trung thay đổi ra sao.']],
    [['두 사람이 같은 것을 기록했습니까?', 'Hai người có ghi cùng một thứ không ạ?'], ['아니요, 기록한 내용은 서로 달랐습니다.', 'Không, nội dung ghi lại của hai người khác nhau.']],
    ['Cả hai đã cải thiện tập trung', 'Cả hai ghi thường xuyên hơn, kết quả về tập trung chưa rõ', 'Kết luận phải giữ đúng thông tin chưa biết trong câu cuối.'],
    [['Thông tin nào giống nhau ở cả hai người?', 'Rút ngắn khoảng cách giữa các lần ghi', 'Đều ghi giờ đi ngủ', 'Đều đo lượng nước uống', 'Câu thứ ba nêu điểm chung với cả hai.'],
      ['Người B theo dõi dữ liệu nào?', 'Giờ đi ngủ', 'Lượng nước uống', 'Thời lượng vận động', 'Câu thứ hai nêu trực tiếp dữ liệu của người B.']]),

  { ...linkedWriting, types: [
    writing('Nghe và gõ lại câu nói lúc đầu thường quên giờ.', '처음에는 시간을 자주 잊었습니다',
      'Từ chỉ lúc đầu và từ chỉ tần suất giúp tách thói quen cũ khỏi một lần quên.'),
    writing('Điền một câu nêu đã quyết định ghi giờ nghỉ để thấy sự thay đổi. Dùng 변화, 쉬는 시간 và -기로 했습니다.',
      '변화를 확인하기 위해 쉬는 시간을 기록하기로 했습니다', 'Câu đầu nêu câu hỏi về thay đổi. Câu sau nói bảng mới sẽ được dùng từ ngày mai.',
      '쉬는 습관이 어떻게 달라지는지 궁금했습니다. (㉠) 내일부터 새 표에 적을 예정입니다.',
      ['변화를 알아보기 위해 쉬는 시간을 기록하기로 했습니다']),
  ] },
];

type Item = ChoiceSpec | TypedSpec;
type ListeningScene = readonly [transcript: string, translation: string];
const listen = ([transcript, translation]: ListeningScene, decision: Parameters<typeof choice>[0]) =>
  choice(decision, transcript, translation);

const studyHall: ListeningScene = [
  '도서관에서 한 자세로 오래 앉아 있었더니 등이 뻐근했어요. 같이 공부하던 친구는 책을 스무 쪽쯤 읽을 때마다 잠깐 일어나 보라고 했어요. 저는 시간을 정하는 것보다 그 방법이 더 기억하기 쉬웠어요.',
  'Tôi ngồi lâu ở thư viện một tư thế nên mỏi lưng. Bạn học cùng khuyên cứ đọc khoảng hai mươi trang thì thử đứng dậy một lúc. Tôi thấy cách đó dễ nhớ hơn đặt giờ.',
];
const restPoster = '열람실에서 오래 공부할 분을 위한 안내입니다. 같은 자세가 불편하게 느껴지면 조용히 복도로 나가 잠시 몸을 움직이십시오. 쉴 때에는 물을 마셔 수분을 보충할 수 있습니다. 휴식 시간은 이용자가 정하며, 다른 사람의 공부를 방해하지 않도록 주의하십시오.';
const dailyThirteen: readonly Item[] = [
  listen(studyHall, ['Nguyên nhân người nói nêu cho cảm giác mỏi lưng là gì?', ['Ngồi lâu ở một tư thế', 'Mang nhiều sách nặng', 'Đứng quá lâu ở cửa', 'Vừa đổi ghế trong thư viện'], 'Câu đầu nối việc ngồi lâu với cảm giác mỏi.']),
  listen(studyHall, ['Bạn học cùng gắn việc đứng dậy với mốc nào?', ['Mỗi khi đọc khoảng hai mươi trang', 'Sau khi đọc hết sách', 'Khi thư viện đóng cửa', 'Đúng hai mươi phút một lần'], '쪽 là trang. Mốc được nêu là số trang đọc, không phải số phút.']),
  choice(['Chọn câu nói “Hôm nay tôi khó tập trung vì hôm qua ngủ ít”.', ['어제 잠을 적게 잤기 때문에 오늘 집중하기 힘들었습니다', '오늘 집중하기 힘들었기 때문에 어제 잠을 적게 잤습니다', '어제 잠을 적게 잤지만 오늘은 집중하기 쉬웠습니다', '오늘 잠을 적게 자면 내일 집중하기 힘들 것입니다'], 'Lý do thuộc hôm qua. Kết quả khó tập trung thuộc hôm nay.']),
  writing('Viết “Vì hôm qua ngủ ít nên hôm nay tôi thấy buồn ngủ”. Dùng 어제, 잠을 적게 자다, 오늘 và -기 때문에. Viết trang trọng.',
    '어제 잠을 적게 잤기 때문에 오늘 졸립니다', 'Nguyên nhân ở quá khứ. Cảm giác buồn ngủ là hiện tại.',
    undefined, ['어제 잠을 적게 잤기 때문에 오늘은 졸립니다']),
  choice(['안내의 내용과 같은 것을 고르십시오.', ['이용자가 휴식 시간을 정합니다', '열람실 안에서 정해진 시간에 운동합니다', '쉬려면 먼저 도서관 직원에게 신고합니다', '모든 이용자가 같은 시간에 복도로 나갑니다'], 'Câu cuối nói người sử dụng tự quyết định giờ nghỉ.'], restPoster),
  choice(['Nếu cần vận động nhẹ theo thông báo, người đọc được hướng dẫn làm gì?', ['Ra hành lang một cách yên lặng', 'Nghỉ tại chỗ khi hết giờ đọc', 'Đứng vận động giữa phòng đọc', 'Báo với người bên cạnh rồi về nhà'], 'Thông báo chỉ nơi và cách rời phòng mà không ảnh hưởng người khác.'], restPoster),
  writing('Điền câu khuyên thử thay đổi tư thế. Dùng 자세 và 바꾸다 với đuôi -아/어 보세요.',
    '자세를 바꿔 보세요', 'Đoạn đang gợi ý một việc để người đọc thử ngay.',
    '오랫동안 같은 모양으로 앉아 있으면 몸이 뻐근할 수 있습니다. 그럴 때는 (㉠). 그런 뒤에도 불편하면 잠깐 쉬어 가세요.',
    ['자세를 바꾸어 보세요']),
  listen(['아침에 목이 말라서 물병을 가져왔어요. 오후에는 물이 부족하지 않도록 쉬는 시간에 병을 다시 채워 둘 거예요.',
    'Sáng tôi khát nên mang bình nước. Buổi chiều, để khỏi thiếu nước, tôi định châm đầy lại bình trong giờ nghỉ.'],
    ['Việc châm đầy bình là sự việc đã xảy ra hay dự định?', ['Dự định cho giờ nghỉ buổi chiều', 'Việc đã làm trước khi ra khỏi nhà', 'Mệnh lệnh cho người nghe', 'Thói quen cũ đã bỏ'], '거예요 kết hợp mốc buổi chiều, trong khi việc mang bình đã thực hiện.']),
  choice(['Mục đích chính của thông báo trong phòng đọc là gì?', ['Hướng dẫn nghỉ tại thư viện mà vẫn giữ yên lặng', 'Thông báo giờ đóng cửa mới của phòng đọc', 'Giới thiệu chương trình thi đọc nhanh', 'Bắt buộc mọi người nghỉ đúng một khung giờ'], 'Văn bản nói cách nghỉ, vị trí và việc giữ yên lặng.'], restPoster),
  writing('Viết “Nên tránh làm ảnh hưởng việc học của người khác”. Dùng 다른 사람의 공부, 방해하다 và -지 않도록 하세요.',
    '다른 사람의 공부를 방해하지 않도록 하세요', 'Dùng dạng phủ định trước cụm khuyên nhủ.'),
];

const narrowHabit: ListeningScene = [
  '예전에는 취침 전에 휴대 전화를 한참 보곤 했어요. 요즘에는 열 시가 되면 휴대 전화를 책상 위에 두어요. 어제는 가족 전화를 기다려서 평소보다 늦게 내려놓았어요.',
  'Trước đây tôi thường dùng điện thoại khá lâu trước giờ ngủ. Dạo này đến mười giờ tôi đặt máy lên bàn. Hôm qua vì chờ cuộc gọi của gia đình nên tôi đặt xuống muộn hơn thường lệ.',
];
const clockLog = '이번 주에는 취침 시간을 적고 아침의 느낌도 함께 기록했다. 월요일에는 수면 시간이 짧아서 오전에 집중력이 떨어졌다. 화요일에는 생활 안내의 권장 사항을 참고해 낮에 수분 섭취를 챙기고 저녁에는 일찍 누웠다. 수요일 아침에는 피로가 조금 덜했지만, 무엇이 가장 큰 영향을 주었는지는 더 지켜볼 생각이다.';
const dailyFourteen: readonly Item[] = [
  listen(narrowHabit, ['말하는 사람의 최근 습관으로 맞는 것을 고르십시오.', ['열 시가 되면 휴대 전화를 책상 위에 둡니다', '잠들기 전까지 휴대 전화를 오래 봅니다', '매일 밤 가족의 전화를 기다립니다', '아침에만 휴대 전화를 책상 위에 둡니다'], '요즘에는 giới thiệu thói quen gần đây.']),
  listen(narrowHabit, ['Hôm qua khác thường vì sao?', ['Người nói chờ cuộc gọi của gia đình', 'Người nói phải đổi bàn mới', 'Điện thoại hết pin đúng mười giờ', 'Người nói ngủ sớm hơn dự định'], 'Câu cuối giải thích một ngoại lệ của hôm qua.']),
  choice(['Câu nào diễn tả thói quen cũ đã thay đổi?', ['예전에는 밤에 커피를 마시곤 했지만 요즘은 마시지 않습니다', '어젯밤에만 커피를 한 잔 마셨습니다', '내일 밤에 커피를 마시기로 했습니다', '밤에는 커피를 마시지 않도록 하세요'], '예전에는 và -곤 했지만 báo thói quen cũ, còn 요즘은 đưa trạng thái hiện nay.']),
  writing('Viết “Trước đây tôi thường ngủ trưa vào ngày nghỉ”. Dùng 예전에는, 쉬는 날 và -곤 했습니다.',
    '예전에는 쉬는 날에 낮잠을 자곤 했습니다', 'Mẫu cần biểu thị việc lặp lại trong quá khứ.',
    undefined, ['예전에는 쉬는 날이면 낮잠을 자곤 했습니다']),
  choice(['월요일 아침에 대한 설명으로 알맞은 것을 고르십시오.', ['집중력이 낮아졌습니다', '평소보다 피로가 덜했습니다', '휴식 시간을 처음으로 바꾸었습니다', '물을 마신 시각을 모두 적었습니다'], 'Ở câu hai, kết quả buổi sáng gắn với thứ Hai.'], clockLog),
  choice(['글을 읽고 알 수 있는 것으로 맞는 것을 고르십시오.', ['수요일 아침에는 피로가 조금 줄었습니다', '월요일 밤부터 취침 시간을 기록하지 않았습니다', '물을 마시는 것이 가장 큰 원인이라고 결론을 내렸습니다', '화요일 오전에 집중력을 검사했습니다'], 'Nhật ký ghi cảm giác bớt mệt sáng thứ Tư. Nguyên nhân chính còn phải theo dõi.'], clockLog),
  writing('Điền một câu nói sau khi rút ngắn khoảng cách giữa các lần nghỉ, người viết thấy bớt mệt. Dùng 쉬는 시간의 간격, 줄이다, 덜 피곤하다 và quá khứ.',
    '쉬는 시간의 간격을 줄이고 나니 덜 피곤했습니다', 'Diễn đạt theo thứ tự thay đổi rồi đến kết quả quan sát.',
    '원래는 오후에 한 번만 쉬었습니다. 최근에는 쉬는 시간을 두 번으로 나누었습니다. (㉠) 이 변화가 계속되는지도 기록할 생각입니다.',
    ['쉬는 시간의 간격을 줄인 뒤에는 덜 피곤했습니다', '쉬는 시간의 간격을 줄인 뒤 덜 피곤했습니다']),
  listen(['전에는 점심을 먹으면서 휴대 전화를 보곤 했어요. 이번 주에는 점심시간에 휴대 전화를 서랍에 넣어 두었어요. 오늘은 그 덕분에 친구와 천천히 이야기했어요.',
    'Trước đây tôi thường xem điện thoại trong lúc ăn trưa. Tuần này, vào giờ trưa, tôi cất điện thoại vào ngăn kéo. Hôm nay nhờ vậy tôi thong thả nói chuyện với bạn.'],
    ['Chi tiết nào là kết quả đã xảy ra hôm nay?', ['Thảnh thơi trò chuyện với bạn', 'Giữ điện thoại trên bàn ăn', 'Đã bỏ ăn trưa liên tục', 'Dự định mua một điện thoại mới'], 'Câu cuối đặt kết quả đã xảy ra sau từ chỉ nhờ vậy.']),
  choice(['Vì sao người viết muốn theo dõi thêm?', ['Chưa biết việc nào có tác động lớn nhất', 'Chưa ghi giờ ngủ của cả tuần nào', 'Chưa thấy sự thay đổi về mức mệt', 'Vẫn chưa bắt đầu ngủ sớm'], 'Câu cuối phân biệt tín hiệu quan sát được và cách giải thích nguyên nhân.'], clockLog),
  writing('Viết “Gần đây tôi thường đi bộ sau bữa tối”. Dùng 요즘, 저녁을 먹은 뒤 và -곤 합니다.',
    '요즘은 저녁을 먹은 뒤에 걷곤 합니다', 'Giữ mốc sau bữa tối và diễn đạt việc lặp lại gần đây.',
    undefined, ['요즘은 저녁을 먹은 뒤 걷곤 합니다', '요즘 저녁을 먹은 뒤에 걷곤 합니다']),
];

const restClass: ListeningScene = [
  '집에서 일할 때는 식탁 의자를 썼어요. 같은 자세로 앉아 있는 시간이 길어서 오후마다 등이 뻐근했지요. 동료는 의자를 바꾸라고 하기보다는 화면에서 눈을 떼고 잠시 일어나는 시간을 정해 보라고 했어요.',
  'Khi làm việc ở nhà tôi dùng ghế bàn ăn. Vì ngồi một tư thế lâu nên chiều nào tôi cũng mỏi lưng. Đồng nghiệp gợi ý đặt giờ rời mắt khỏi màn hình và đứng dậy một lúc, thay cho việc nhất thiết phải đổi ghế.',
];
const peerLog = '학습 모임에서 두 사람은 수분 섭취와 휴식을 다르게 기록했다. 지우는 물을 마신 시각을 적었고, 하늘은 휴식 간격을 적었다. 지우는 기록하니 무엇을 했는지 떠올리기 쉬웠다고 했다. 하늘은 휴식 시간을 바꾼 뒤에 회복이 빨라졌다고 느꼈지만, 집중력은 아직 비교하지 않았다.';
const dailyFifteen: readonly Item[] = [
  listen(restClass, ['가장 잘 맞는 조언을 고르십시오.', ['화면에서 눈을 떼고 잠시 일어날 시간을 정합니다', '지금 쓰는 식탁 의자를 꼭 다른 것으로 바꿉니다', '일을 할 때 오후에는 계속 같은 자세로 앉습니다', '의자를 바꾼 뒤에도 기록을 처음부터 다시 씁니다'], 'Câu cuối phân biệt lời khuyên đã nghe và phương án không được yêu cầu.']),
  listen(restClass, ['Cảm giác mỏi lưng được mô tả thế nào?', ['Lặp lại vào các buổi chiều', 'Chỉ có vào sáng nay', 'Xuất hiện sau khi đổi ghế mới', 'Là điều người nói mới dự đoán'], '오후마다 biểu thị một việc lặp lại vào mỗi buổi chiều.']),
  choice(['Trong đoạn “앉아 있는 시간이 길었다. 그러므로 중간에 쉬는 시간도 필요하다”, câu sau làm gì?', ['Nêu điều nên làm từ nhận xét trước', 'Cho ví dụ phủ định lại câu trước', 'Xác nhận đã nghỉ rồi', 'Giới thiệu giờ bắt đầu làm việc'], '그러므로 kết nối nhận xét ban đầu với kết luận thực hành.']),
  writing('Điền câu nêu vì ngồi lâu nên mỏi vai. Dùng 오래 앉아 있다, 어깨가 뻐근하다 và văn phong trang trọng.',
    '오래 앉아 있었기 때문에 어깨가 뻐근했습니다', 'Câu trước nêu bối cảnh buổi học. Câu sau là lựa chọn sau khi cảm thấy mỏi.',
    '어제 세 시간 동안 자료를 정리했습니다. (㉠) 그래서 잠시 자리에서 일어났습니다.',
    ['오래 앉아 있어서 어깨가 뻐근했습니다']),
  choice(['Hai người theo dõi thông tin nào khác nhau?', ['Một người ghi giờ uống nước, một người ghi khoảng cách giữa các lần nghỉ', 'Một người ghi giờ ngủ, một người ghi thời gian đi bộ', 'Cả hai ghi chính xác cùng một loại dữ liệu', 'Cả hai chỉ ghi khả năng tập trung'], 'Câu hai gắn việc uống nước với Jiu và khoảng cách giữa các lần nghỉ với Haneul.'], peerLog),
  choice(['하늘의 기록을 바르게 이해한 것을 고르십시오.', ['쉴 때의 간격을 바꾼 뒤 회복이 빠르다고 느꼈습니다', '물 마신 시각을 기록한 뒤 집중력이 좋아졌다고 했습니다', '두 사람의 집중력을 비교한 결과를 발표했습니다', '쉴 때의 간격을 그대로 두기로 결정했습니다'], 'Câu cuối nêu cảm nhận về hồi phục và phần tập trung vẫn chưa được đối chiếu.'], peerLog),
  writing('Điền câu khuyên hãy ghi giờ uống nước nếu muốn biết mình thường uống lúc nào. Dùng 물을 마시는 시각 và -아/어 보세요.',
    '물을 마시는 시각을 적어 보세요', 'Lời khuyên cần nêu một cách ghi chép để trả lời câu hỏi về thời điểm.',
    '언제 물을 마시는지 알고 싶은 사람이 있습니다. 먼저 (㉠). 며칠 동안 적으면 자주 마시는 때를 확인할 수 있습니다.',
    ['물을 마시는 시각을 기록해 보세요', '물을 마시는 시각을 써 보세요']),
  choice(['Nhận định nào còn chưa được kiểm tra trong bản ghi?', ['Khả năng tập trung có thay đổi không', 'Hai người ghi lại điều gì', 'Haneul có điều chỉnh giờ nghỉ không', 'Jiu thấy dễ nhớ hơn hay không'], '아직 비교하지 않았다 báo phần chưa có kết quả.'], peerLog),
  choice(['Chọn câu thể hiện lời khuyên viết theo văn phong trung tính của một đoạn giải thích.', ['일정을 잊지 않으려면 메모하는 것이 좋다', '일정을 잊지 마, 알았지?', '어제는 메모를 하지 않았다', '메모했는지 지금 알려 줘'], 'Dạng viết trung tính diễn đạt lời khuyên theo mục đích, đúng với đoạn giải thích.']),
  writing('Viết “Sau khi ghi lại, tôi dễ nhớ thời gian nghỉ hơn”. Dùng 기록하고 나니, 쉬는 시간 và quá khứ.',
    '기록하고 나니 쉬는 시간을 떠올리기 쉬웠습니다', 'Đặt việc ghi trước, rồi mới nêu kết quả dễ nhớ.',
    undefined, ['기록하고 나니 쉬는 시간을 기억하기 쉬웠습니다']),
];

const officeCall: ListeningScene = [
  '전에는 바쁜 날이면 점심을 책상에서 먹곤 했습니다. 요즘에는 점심이 끝나면 밖에서 잠깐 걷습니다. 덕분에 오후에 일을 다시 시작하기가 한결 편해졌습니다. 하지만 바쁜 날에 산책을 얼마나 자주 할 수 있는지는 더 해 봐야 알 것 같습니다.',
  'Trước đây ngày bận tôi thường ăn trưa ngay tại bàn. Dạo này ăn xong tôi ra ngoài đi bộ một lúc. Nhờ vậy buổi chiều bắt đầu làm việc lại thoải mái hơn hẳn. Còn tần suất thực hiện được vào ngày bận thì tôi phải thử thêm mới biết.',
];
const readingRoom = '가 열람실은 쉬는 시간을 따로 알리지 않는다. 대신 이용자가 자기에게 맞는 휴식 간격을 정할 수 있도록 기록표를 제공한다. 이 표에 수분 섭취와 집중력 변화도 적을 수 있다. 나 열람실은 정해진 시간에 복도의 안내등을 켠다. 두 곳의 공통 권장 사항은 조용한 곳에서 잠시 몸을 움직이는 것이다. 두 곳 모두 이를 위한 공간이 있다.';
const diaryPair = '아침 생활을 바꾸려고 지난주 수면 기록을 살펴보았다. 늦게까지 영상을 본 날에는 취침 시간이 평소보다 늦었고 아침에 일어나기 어려웠다. 즉, (㉠). 그러므로 아침에 제때 일어나려면 (㉡). 이렇게 한 뒤에는 실제로 일어난 시각도 기록해 볼 생각이다.';
const learningProfile = '동아리에서 세 사람이 한 주 동안 자세와 휴식에 관해 기록했다. 미나는 방석을 바꾼 날을 적었고, 준호는 일어나 쉰 횟수를 적었다. 수진은 평소와 다르게 오래 앉았던 날만 표시했다. 쉬고 난 뒤의 회복 상태는 아직 비교하지 않았다. 기록 방식이 다르므로 다음 주에는 모두 같은 양식을 쓰기로 했다.';
const clubNotice: ListeningScene = [
  '걷기 모임은 이번 주부터 수요일과 토요일에 열립니다. 처음 오시는 분은 정해진 거리를 다 걸으실 필요는 없습니다. 몸이 불편하면 중간에 쉬셔도 됩니다. 다만 출발 전에는 담당자에게 이름을 알려 주세요.',
  'Nhóm đi bộ từ tuần này gặp thứ Tư và thứ Bảy. Người mới không cần đi hết quãng đã định. Nếu thấy không thoải mái thì có thể nghỉ giữa chừng. Trước khi xuất phát, vui lòng báo tên cho người phụ trách.',
];

const checkpoint: readonly Item[] = [
  listen(officeCall, ['Hành động nào là thói quen trước đây vào những ngày bận?', ['Ăn trưa tại bàn làm việc', 'Ra ngoài đi bộ sau giờ trưa', 'Ghi lại mức tập trung sau khi làm', 'Đi nghỉ muộn vào buổi tối'], 'Câu đầu gắn ăn tại bàn với thói quen trong quá khứ.']),
  listen(officeCall, ['들은 내용과 같은 것을 고르십시오.', ['요즘에는 점심을 먹은 뒤에 걸으러 나갑니다', '요즘에는 점심을 거르고 바로 일을 합니다', '산책을 시작한 뒤 오후에 일하기가 더 어려워졌습니다', '바쁜 날에도 한 번도 빠지지 않고 산책했습니다'], 'Câu thứ hai mô tả thói quen hiện tại.']),
  writing('Viết “Nhờ nghỉ ngắn nên tôi có thể bắt đầu lại công việc”. Dùng 잠깐 쉰 덕분에 và 일을 다시 시작하다 với đuôi trang trọng.',
    '잠깐 쉰 덕분에 일을 다시 시작할 수 있었습니다', '덕분에 gắn nguyên nhân có lợi với khả năng làm lại việc.'),
  listen(officeCall, ['Người nói muốn theo dõi thêm điều gì?', ['Vào ngày bận có thể đi bộ thường xuyên đến đâu', 'Trước đây người nói ăn trưa ở đâu', 'Thói quen mới có phải đi bộ hay không', 'Người nói có thấy dễ bắt đầu làm lại không'], 'Câu cuối tách kết quả đã thấy và điều người nói muốn thử thêm.']),
  choice(['Theo bài đọc, phòng đọc A hỗ trợ người dùng bằng cách nào?', ['Cung cấp bảng để họ tự chọn khoảng nghỉ phù hợp', 'Tự động bật đèn đúng giờ mỗi lần nghỉ', 'Ấn định mọi người phải nghỉ cùng giờ', 'Chỉ cấp chỗ vận động cho thành viên đã đăng ký'], 'Hai câu đầu nói về cách hỗ trợ ở A.'], readingRoom),
  choice(['두 열람실의 공통점으로 맞는 것을 고르십시오.', ['몸을 조용히 움직일 수 있는 공간이 있습니다', '쉬는 시간이 되면 안내등을 켭니다', '같은 기록표로 반드시 휴식 시간을 정합니다', '조용히 공부하려면 휴식을 하지 않아야 합니다'], 'Câu cuối nêu điều có ở cả hai phòng đọc.'], readingRoom),
  writing('Viết “Phòng đọc B bật đèn báo vào giờ đã định”. Dùng 나 열람실, 정해진 시간 và 안내등을 켜다, văn phong trang trọng.',
    '나 열람실은 정해진 시간에 안내등을 켭니다', 'Thông tin thuộc B, còn A dùng bảng theo dõi.',
    undefined, ['나 열람실에서는 정해진 시간에 안내등을 켭니다']),
  choice(['Ai muốn tự chọn mốc nghỉ và ghi ra giấy nên chọn phòng nào theo thông báo?', ['가 열람실', '나 열람실', '두 곳 다 기록표를 제공합니다', '두 곳 다 쉬는 시간을 스스로 정할 수 없습니다'], 'A cung cấp bảng và cho người dùng tự chọn khoảng nghỉ.'], readingRoom),
  writing('Điền ㉠ bằng một câu tóm tắt kết quả đã quan sát, theo văn phong -다. Nêu rằng hôm nào xem video muộn thì sáng sau khó dậy. Dùng 영상을 늦게 보다 và 일어나기 어렵다.',
    '영상을 늦게 본 날에는 다음 날 아침에 일어나기 어려웠다', '즉 giới thiệu câu diễn đạt lại điều đã thấy trong bản ghi. Chỗ này cần kết quả trong quá khứ.',
    diaryPair, ['영상을 늦게 본 날은 다음 날 아침에 일어나기 어려웠다', '영상을 늦게 본 다음 날에는 아침에 일어나기 어려웠다']),
  choice(['Trong đoạn về giờ ngủ, câu cuối nói người viết sẽ làm gì để theo dõi thêm?', ['Ghi lại thời điểm thực sự dậy sau khi thử cách mới', 'Giữ nguyên giờ ngủ cho mọi người', 'So sánh tháng này với cả năm trước', 'Xóa những ngày ngủ muộn khỏi bản ghi'], 'Câu cuối nêu thời điểm thức dậy là thông tin sẽ ghi tiếp.'], diaryPair),
  choice(['Vì sao câu lạc bộ hẹn dùng cùng một mẫu vào tuần sau?', ['Ba người đang ghi theo các cách khác nhau', 'Mọi người đã ghi chung một mẫu trong tuần này', 'Không còn ai muốn theo dõi sinh hoạt', 'Các ghi chép hiện tại bị mất hết'], 'Câu cuối nêu lý do là cách ghi chưa thống nhất.'], learningProfile),
  writing('Điền ㉡ bằng một câu đưa lời khuyên nên tắt màn hình sớm theo văn phong -다. Chỉ điền phần sau điều kiện. Dùng 화면 và 끄다.',
    '화면을 일찍 끄는 것이 좋다', 'Câu trước tóm tắt vấn đề. 그러므로 nối tới hành động giúp tránh tiếp tục xem muộn.',
    diaryPair, ['화면을 미리 끄는 것이 좋다', '화면을 일찍 꺼 두는 것이 좋다']),
  listen(clubNotice, ['처음 오는 사람에게 해당하는 안내를 고르십시오.', ['정해진 거리를 끝까지 걸을 필요는 없습니다', '토요일 모임에는 참여할 수 없습니다', '중간에 쉬려면 먼저 집에 가야 합니다', '출발하기 전에 거리를 다시 정해야 합니다'], 'Câu hai nói người mới có thể đi ít hơn quãng đã định.']),
  listen(clubNotice, ['Việc gì cần thực hiện trước lúc xuất phát?', ['Báo tên cho người phụ trách', 'Đi thử hết quãng đường một mình', 'Chọn lại ngày đi bộ', 'Ghi ra thời gian mỗi lần nghỉ'], 'Câu cuối nêu việc trước lúc xuất phát, tách biệt với quyền nghỉ giữa chừng.']),
  writing('Viết “Nếu cảm thấy không thoải mái, có thể nghỉ giữa chừng”. Dùng 몸이 불편하다 và 중간에 쉬다, viết trang trọng.',
    '몸이 불편하면 중간에 쉬어도 됩니다', 'Cụm -아/어도 되다 cho phép nghỉ khi có điều kiện đã nêu.',
    undefined, ['몸이 불편하시면 중간에 쉬어도 됩니다']),
  choice(['누가 평소보다 오래 앉은 날만 표시했습니까?', ['수진', '미나', '준호', '세 사람 모두'], 'Câu ba gắn việc đánh dấu những hôm ngồi lâu với Sujin.'], learningProfile),
  choice(['Chọn cách tóm tắt đúng trường hợp của Junho.', ['Anh ấy ghi số lần đứng dậy nghỉ', 'Anh ấy ghi ngày thay đệm ngồi', 'Anh ấy chỉ đánh dấu hôm ngồi lâu', 'Anh ấy đã dùng mẫu chung trước cả nhóm'], 'Câu hai nêu Junho ghi số lần nghỉ.'], learningProfile),
  choice(['Trong đoạn về câu lạc bộ, việc dùng mẫu chung thuộc trạng thái nào?', ['Đã thống nhất cho tuần sau', 'Đã thực hiện xong trong tuần vừa qua', 'Là thói quen cũ của cả ba trước khi ghi', 'Bị loại khỏi kế hoạch'], '기로 했다 báo đã quyết định, còn 다음 주에 đặt việc thực hiện ở tương lai.'], learningProfile),
  writing('Điền câu kết luận “nên dùng cùng một mẫu để có thể so sánh”. Dùng 비교하다, 같은 양식 và văn phong -다.',
    '비교하려면 같은 양식을 쓰는 것이 좋다', 'Cùng một mẫu tạo điều kiện so sánh. Câu cần giữ đúng mục đích và lời đề xuất.',
    '기록하는 내용이 사람마다 다르면 결과를 나란히 보기 어렵다. 그러므로 (㉠). 항목을 정한 뒤에 다시 기록해 보자.',
    ['비교하려면 같은 양식을 사용하는 것이 좋다']),
  listen(clubNotice, ['모임은 이번 주부터 어떤 날에 열립니까?', ['수요일과 토요일', '화요일과 목요일', '금요일과 토요일', '수요일과 일요일'], 'Câu đầu nêu lịch mới gồm thứ Tư và thứ Bảy.']),
];

const patterns = [
  'A/V-기 때문에, N 때문에 để nối nguyên nhân với kết quả.',
  'V-도록 하세요, V-는 것이 좋습니다 để khuyên hoặc hướng dẫn.',
  'V-곤 하다 để nói việc lặp lại, đối chiếu với quá khứ của một lần.',
  'V-고 나니 / V-(으)ㄴ 뒤에 để đọc hành động và thay đổi theo thứ tự.',
  'V-았/었기 때문에 / V-아서/어서 để điền một câu giải thích.',
  'V-(으)려면 V-는 것이 좋습니다 để nối mục đích với lời khuyên.',
  'N만, N도, N보다 và mốc thời gian để phân biệt dữ kiện của từng người.',
  '즉 giải thích lại. 그러므로 nối lý do hoặc nhận xét sang kết luận.',
];

export default buildTopikUnit({
  file: 'languages/ko/src/content/topik3/u4.ts',
  authoredAt: '2026-12-13T00:00:00.000Z',
  stageId: 'ko:stage:topik3', id: unitId, prefix, order: 4, startDay: 13,
  title: 'Sức khỏe và thói quen', en: 'Health and daily habits',
  goals: [
    'Nối lời khuyên với tình huống và lý do thực sự được nêu.',
    'Phân biệt thói quen lặp lại, ngoại lệ một lần và kết quả đã ghi nhận.',
    'Điền hai câu theo quan hệ nguyên nhân, kết quả và lời khuyên theo kiểu câu 52.',
  ],
  specs: lessons,
  assessment: prepareGradeThreeAssessments(13, [dailyThirteen, dailyFourteen, dailyFifteen, checkpoint]),
  vocabulary: gradeThreeVocabulary(4),
  narrationChunks: splitLecture,
  grammar: lessons.map((lesson, i) => ({
    id: `ko:grammar:${prefix}-${lesson.slug}`, unitId, lessonSlug: `${prefix}-${lesson.slug}`,
    pattern: patterns[i]!, forms: [], gloss: { vi: lesson.goal },
  })),
});
