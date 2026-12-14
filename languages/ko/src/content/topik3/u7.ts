import type { ChoiceSpec, LessonSpec, TypedSpec } from '../topik1/lesson-template.ts';
import { buildTopikUnit } from '../topik1/lesson-template.ts';
import { study } from '../topik2/capstone-kit.ts';
import { splitLecture } from '../topik2/lesson-kit.ts';
import { choice, gradeThreeVocabulary, lectureWithReview, prepareGradeThreeAssessments, writing } from './lesson-kit.ts';

const unitId = 'ko:unit:topik3-7';
const prefix = 's3u7';

// These specs own the practice. The schedule generates the quests, days and tests.
const lessons: readonly LessonSpec[] = [
  { ...study('hear-stance', 'Nghe để nhận ra quan điểm của mỗi người', 'Listen for each view', 'listening',
    'Gắn lựa chọn và lý do với đúng người nói.',
    'Mỗi khi đổi người, hãy ghi lại một lựa chọn. Sau đó nối lý do với người đã nêu. Người nói có thể công nhận điểm tốt của cách kia mà vẫn giữ lựa chọn riêng.',
    [['저녁 시간대에 대한 선호가 높습니다', 'Nhiều người thích khung giờ tối.'],
      ['두 사람의 견해가 다릅니다', 'Quan điểm của hai người khác nhau.'],
      ['저는 모르는 것을 바로 물을 수 있어서 같이 공부하는 게 좋아요', 'Tôi thích học cùng nhau vì có thể hỏi ngay điều chưa hiểu.'],
      ['저는 제 속도에 맞출 수 있어서 혼자 공부하는 것이 더 편해요', 'Tôi thấy học một mình thoải mái hơn vì có thể học theo tốc độ riêng.']],
    [['저는 함께 읽고 바로 이야기하는 게 좋아요.', 'Tôi thích đọc cùng nhau rồi trao đổi ngay.'], ['저는 먼저 혼자 읽은 다음에 이야기하고 싶어요.', 'Tôi muốn đọc một mình trước rồi mới trao đổi.']],
    ['Cả hai đều muốn đọc cùng nhau ngay từ đầu', 'Cả hai muốn trao đổi, nhưng cách chuẩn bị khác nhau', 'Câu đáp nêu rõ một bước đọc riêng trước khi trao đổi.'],
    [['Vì sao người nói ở câu thứ ba thích học cùng?', 'Có thể hỏi ngay điều chưa hiểu', 'Có thể tự đặt tốc độ học', 'Không cần trao đổi ý kiến', 'Cụm chỉ lý do đứng trước lựa chọn học cùng.'],
      ['Lý do thích học một mình ở câu cuối là gì?', 'Điều chỉnh theo tốc độ bản thân', 'Được hỏi bạn ngay lập tức', 'Đọc và trao đổi đồng thời', 'Cụm chỉ tốc độ của mình là lý do của người thứ hai.']]),
    lecture: lectureWithReview('Gắn lựa chọn và lý do với đúng người nói. Người nói có thể công nhận điểm tốt của cách kia mà vẫn giữ lựa chọn riêng. Câu đáp nêu rõ một bước đọc riêng trước khi trao đổi. Khi gặp một câu mới, hãy dừng một nhịp và tìm thông tin làm căn cứ.'),
  },

  { ...study('read-reasons', 'Đọc ý kiến rồi tìm đúng lý do', 'Read a claim and its reason', 'reading',
    'Tách lời đề xuất khỏi căn cứ hoặc lợi ích người viết dùng để giải thích.',
    'Tìm việc người viết muốn giữ hay thay đổi. Sau đó đọc câu giải thích. Một lợi ích như tiết kiệm thời gian có thể là lý do cho đề xuất, còn số liệu cụ thể mới là căn cứ được đưa ra để hỗ trợ lợi ích đó.',
    [['그 의견의 근거를 확인했습니다', 'Tôi đã kiểm tra căn cứ của ý kiến đó.'],
      ['이 방법은 시간 사용의 효율을 높입니다', 'Cách này giúp dùng thời gian hiệu quả hơn.'],
      ['저는 모이기 전에 각자 자료를 읽어야 한다고 생각합니다', 'Tôi nghĩ mỗi người nên đọc tài liệu trước khi họp.'],
      ['그 이유는 모임에서 토론할 시간이 늘어나기 때문입니다', 'Lý do là thời gian thảo luận trong buổi họp sẽ tăng lên.']],
    [['왜 자료를 미리 읽는 게 좋다고 봐요?', 'Vì sao bạn cho rằng nên đọc tài liệu trước?'], ['함께 만났을 때 바로 토론할 수 있기 때문이에요.', 'Vì khi gặp nhau có thể thảo luận ngay.']],
    ['Nên họp lâu hơn để đọc tài liệu cùng nhau', 'Nên đọc trước để dành thời gian họp cho trao đổi', 'Lý do giải thích việc chuẩn bị trước, không đề xuất kéo dài giờ họp.'],
    [['Người viết đề xuất đọc tài liệu lúc nào?', 'Trước buổi họp', 'Sau khi kết thúc thảo luận', 'Ngay giữa buổi họp', 'Câu thứ ba đặt mốc đọc trước khi tập hợp.'],
      ['Thời gian của hoạt động nào sẽ tăng?', 'Thảo luận khi họp', 'Đọc chung từ đầu', 'Chuẩn bị địa điểm họp', 'Câu cuối nêu đúng lợi ích về thời gian thảo luận.']]),
    lecture: lectureWithReview('Câu đáp nêu rõ một bước đọc riêng trước khi trao đổi. Gắn lựa chọn và lý do với đúng người nói. Khi gặp một câu mới, hãy dừng một nhịp và tìm thông tin làm căn cứ.'),
  },

  { ...study('hear-claim-example', 'Nghe ví dụ dùng để hỗ trợ một ý kiến', 'Listen for supporting examples', 'listening',
    'Phân biệt lý do chung, trường hợp cụ thể và giới hạn của trường hợp đó.',
    'Khi nghe dấu hiệu mở ví dụ, hãy tìm việc xảy ra ở nhóm nào và trong hoàn cảnh nào. Một trường hợp có thể làm cho lý do dễ hiểu hơn. Chưa thể từ một trường hợp kết luận kết quả đúng cho tất cả.',
    [['사례를 하나 소개합니다', 'Tôi xin giới thiệu một trường hợp.'],
      ['집중도가 높은 시간을 골랐어요', 'Chúng tôi chọn lúc có mức tập trung cao.'],
      ['예를 들어 우리 반은 쉬는 시간을 늘린 뒤 질문이 많아졌어요', 'Chẳng hạn, lớp tôi đặt câu hỏi nhiều hơn sau khi tăng thời gian nghỉ.'],
      ['다른 반에서도 같은 결과가 나올지는 아직 몰라요', 'Chưa biết các lớp khác có kết quả giống vậy không.']],
    [['그 사례는 어느 반 이야기예요?', 'Ví dụ đó nói về lớp nào?'], ['제가 다니는 반에서 있었던 일이에요.', 'Đó là việc xảy ra ở lớp tôi học.']],
    ['Mọi lớp đều đặt nhiều câu hỏi hơn', 'Một lớp đặt nhiều câu hỏi hơn sau khi thay đổi giờ nghỉ', 'Người nói chỉ đưa ví dụ của lớp mình và còn để ngỏ kết quả ở lớp khác.'],
    [['Ví dụ nói lớp người kể thay đổi gì?', 'Tăng thời gian nghỉ', 'Cắt phần giải đáp', 'Chuyển toàn bộ sang học tối', 'Câu thứ ba gắn kết quả với thay đổi thời gian nghỉ.'],
      ['Điều gì còn chưa rõ?', 'Kết quả của các lớp khác', 'Lớp người kể có đổi giờ nghỉ không', 'Lớp người kể có đặt nhiều câu hơn không', 'Câu cuối nói chính xác phạm vi chưa biết.']]),
    table: { caption: 'Từ lý do đến trường hợp cụ thể', columns: ['Tín hiệu mở ví dụ', 'Phạm vi', 'Kết quả'], rows: [['예를 들어', '우리 반', '질문이 많아졌어요']] },
    lecture: lectureWithReview('Một trường hợp có thể làm cho lý do dễ hiểu hơn. Gắn lựa chọn và lý do với đúng người nói. Khi gặp một câu mới, hãy dừng một nhịp và tìm thông tin làm căn cứ.'),
  },

  study('read-counterpoint', 'Đọc phản biện và nhận ra điểm dung hòa', 'Read a concession and a compromise', 'reading',
    'Xác định điều hai bên đồng ý, điểm còn khác và đề xuất đáp ứng cả hai bên.',
    'Một câu đồng ý một phần có thể chuyển hướng ở vế sau. Đọc luôn lý do của phía phản đối. Nếu đề xuất cuối có điều kiện, giữ điều kiện đó khi tóm tắt.',
    [['제안에 반론이 나왔습니다', 'Đã có ý kiến phản bác đề xuất.'],
      ['두 팀이 절충안을 찾았습니다', 'Hai đội đã tìm được phương án dung hòa.'],
      ['아침 모임이 편하기는 하지만 일찍 오기 어려운 사람도 있습니다', 'Họp buổi sáng thuận tiện thật, nhưng cũng có người khó tới sớm.'],
      ['그래서 첫 모임은 저녁에 열고 이후 일정은 함께 정하기로 했습니다', 'Vì vậy mọi người quyết định họp lần đầu vào buổi tối rồi cùng chốt lịch các lần sau.']],
    [['앞으로도 모임을 전부 저녁에 하나요?', 'Các buổi họp sau đều vào tối ạ?'], ['아니요, 첫 모임 시간만 정했어요.', 'Không, mới chốt giờ của lần gặp đầu.']],
    ['Đã thống nhất mọi lần đều họp tối', 'Chỉ buổi đầu vào tối và lịch sau sẽ bàn chung', 'Không lấy giờ của lần đầu làm lịch cho tất cả các buổi sau.'],
    [['Câu thứ ba thừa nhận điểm tốt nào?', 'Họp sáng thuận tiện', 'Mọi người đều tới sớm dễ dàng', 'Họp tối luôn tốn ít thời gian', 'Vế đầu thừa nhận buổi sáng thuận tiện.'],
      ['Phương án dung hòa ghi trong câu cuối là gì?', 'Họp tối lần đầu rồi cùng quyết định lịch tiếp theo', 'Tổ chức mọi buổi vào sáng sớm', 'Đổi sang họp tối cố định', 'Câu cuối phân biệt lần đầu với lịch về sau.']]),

  { ...study('write-position', 'Viết quan điểm và lý do trực tiếp', 'Write a position with a reason', 'writing',
    'Viết một câu nêu lựa chọn và một câu giải thích lựa chọn đó.',
    'Nêu hành động cụ thể trước, rồi cho người đọc biết lợi ích của hành động ấy. Đừng lấy lại nguyên câu quan điểm làm lý do. Dùng một giọng văn xuyên suốt cả đoạn.',
    [['저는 짧은 모임을 선호합니다', 'Tôi ưa những buổi họp ngắn.'],
      ['이 견해의 근거는 시간 절약입니다', 'Căn cứ của quan điểm này là tiết kiệm thời gian.'],
      ['나는 모임 전에 질문을 적어 두는 것이 좋다고 생각한다', 'Tôi nghĩ nên ghi sẵn câu hỏi trước buổi họp.'],
      ['그 이유는 토론 시간을 더 효율적으로 쓸 수 있기 때문이다', 'Lý do là có thể dùng thời gian thảo luận hiệu quả hơn.']],
    [['왜 의견을 미리 적어 두어야 할까요?', 'Vì sao nên ghi sẵn ý kiến?'], ['만나자마자 중요한 문제부터 이야기할 수 있기 때문이에요.', 'Vì lúc gặp nhau có thể nói ngay về vấn đề quan trọng trước.']],
    ['Nên chuẩn bị vì chuẩn bị rất quan trọng', 'Nên ghi câu hỏi trước vì lúc họp sẽ trao đổi đúng trọng tâm hơn', 'Lý do phải chỉ rõ việc chuẩn bị giúp thay đổi điều gì.'],
    [['Câu thứ ba đề xuất chuẩn bị gì?', 'Ghi sẵn câu hỏi', 'Chốt ngay đáp án cho cả nhóm', 'Kéo dài buổi họp', 'Đối tượng cần chuẩn bị là câu hỏi.'],
      ['Câu cuối giải thích lợi ích nào?', 'Dùng hiệu quả hơn thời gian thảo luận', 'Không còn phải thảo luận', 'Tăng thời gian chờ trước buổi họp', 'Lợi ích được nêu trực tiếp về cách dùng thời gian thảo luận.']]),
  types: [
    writing('Nghe và gõ câu nói tôi ưa những buổi họp ngắn.', '저는 짧은 모임을 선호합니다', 'Câu giữ chủ thể, lựa chọn và đuôi trang trọng.'),
    writing('Điền quan điểm “Tôi nghĩ nên chia việc trước”. Dùng 나는, 일을, 미리 và 나누다 với mẫu nêu nhận định, văn phong -다.',
      '나는 일을 미리 나누는 것이 좋다고 생각한다', 'Câu nêu lựa chọn trước khi câu sau giải thích lợi ích.',
      '조별 과제를 시작할 때는 여러 가지 방법이 있다. (㉠). 그러면 각자 무엇을 맡는지 일찍 알 수 있다.',
      ['나는 미리 일을 나누는 것이 좋다고 생각한다', '나는 일을 미리 나누는 편이 좋다고 생각한다']),
  ] },

  { ...study('write-specific-example', 'Viết ví dụ minh họa cho lý do', 'Write a concrete example', 'writing',
    'Thêm một ví dụ có người, tình huống và hành động cụ thể.',
    'Chọn một trải nghiệm có liên hệ trực tiếp với lý do ở câu trước. Một lần xảy ra là đủ để minh họa. Đừng đổi một trải nghiệm riêng thành kết quả chắc chắn cho mọi người.',
    [['사례를 하나 든다', 'Tôi đưa một ví dụ.'],
      ['집중도가 높은 때를 살펴봤다', 'Tôi xem lúc nào có mức tập trung cao.'],
      ['예를 들어 지난주 우리 팀은 질문 두 개를 미리 준비했다', 'Chẳng hạn, tuần trước nhóm tôi chuẩn bị sẵn hai câu hỏi.'],
      ['그래서 토론을 시작하자마자 중요한 문제를 다룰 수 있었다', 'Vì vậy chúng tôi có thể bàn ngay về vấn đề quan trọng khi bắt đầu thảo luận.']],
    [['준비한 질문이 어떤 도움이 됐어요?', 'Các câu hỏi chuẩn bị sẵn giúp thế nào?'], ['무엇부터 이야기할지 바로 정할 수 있었어요.', 'Chúng tôi có thể quyết định ngay sẽ bàn gì trước.']],
    ['Chuẩn bị rất tốt vì chuẩn bị có ích', 'Tuần trước nhóm tôi chuẩn bị hai câu hỏi và vào thảo luận ngay', 'Một ví dụ tốt cho biết ai đã làm gì trong hoàn cảnh cụ thể.'],
    [['Nhóm chuẩn bị gì ở câu thứ ba?', 'Hai câu hỏi', 'Hai tờ tổng kết', 'Hai lịch họp mới', 'Câu thứ ba nêu rõ số lượng và loại việc chuẩn bị.'],
      ['Kết quả ở câu cuối là gì?', 'Bàn ngay vấn đề quan trọng', 'Bỏ hẳn phần thảo luận', 'Dời câu hỏi sang tuần tới', 'Câu cuối nối việc chuẩn bị với kết quả đã xảy ra.']]),
  lecture: lectureWithReview('Một trường hợp có thể làm cho lý do dễ hiểu hơn. Khi gặp một câu mới, hãy dừng một nhịp và tìm thông tin làm căn cứ.'),
  types: [
    writing('Nghe và gõ câu nói sẽ đưa một ví dụ.', '사례를 하나 든다', '사례를 들다 là đưa một ví dụ.'),
    writing('Điền ví dụ “Tuần trước nhóm tôi ghi sẵn ba câu hỏi”. Dùng 지난주, 우리 팀, 질문 세 개, 적어 두다, văn phong -다.',
      '지난주 우리 팀은 질문 세 개를 적어 두었다', 'Ví dụ cụ thể về một lần chuẩn bị, viết ở quá khứ.',
      '질문을 미리 적으면 토론을 시작하기 쉽다. 예를 들어 (㉠). 그래서 만나자마자 첫 질문부터 이야기했다.',
      ['지난주에 우리 팀은 질문 세 개를 적어 두었다', '우리 팀은 지난주에 질문 세 개를 적어 두었다']),
  ] },

  study('read-evidence-limit', 'Đối chiếu hai ý kiến và giới hạn của ví dụ', 'Compare evidence and its limits', 'reading',
    'Xem mỗi người dựa vào điều gì và nhận định nào có phạm vi hẹp hơn.',
    'Ghép tên người với lý do hoặc ví dụ mà họ đưa ra. Sau đó tìm điểm chung. Hai người có thể đồng ý về mục tiêu nhưng chọn cách làm khác nhau.',
    [['첫 견해는 시간의 효율을 중시한다', 'Quan điểm thứ nhất coi trọng hiệu quả về thời gian.'],
      ['반론의 근거는 실제 참여 시간이다', 'Căn cứ phản bác là thời gian tham gia thực tế.'],
      ['한 팀의 사례를 모든 팀에 그대로 적용하기는 어렵다', 'Khó áp dụng nguyên xi ví dụ của một đội cho mọi đội.'],
      ['두 사람은 목적이 같으므로 절충안을 찾아보기로 했다', 'Vì cùng mục tiêu, hai người quyết định thử tìm phương án dung hòa.']],
    [['두 의견의 차이는 목표에 있습니까?', 'Hai ý kiến khác nhau về mục tiêu ư?'], ['아니요, 목표는 같지만 방법이 다릅니다.', 'Không, mục tiêu giống nhau nhưng cách làm khác nhau.']],
    ['Có một ví dụ thành công nên cách làm luôn đúng', 'Ví dụ giúp hiểu một trường hợp, còn hiệu quả ở nhóm khác cần kiểm tra', 'Đáp án cần giữ đúng phạm vi người viết nêu.'],
    [['Quan điểm đầu coi trọng điều gì?', 'Hiệu quả về thời gian', 'Chọn một ví dụ thật dài', 'Dùng một cách cho mọi đội', 'Câu đầu gắn quan điểm với thời gian.'],
      ['Hai bên dự định làm gì tiếp theo?', 'Thử tìm phương án dung hòa', 'Bỏ mục tiêu chung', 'Chuyển hết sang cách thứ nhất', 'Câu cuối nêu bước tiếp theo, dựa trên mục tiêu chung.']]),

  { ...study('write-opinion-brief', 'Viết đoạn quan điểm bằng ba câu', 'Write a three-sentence opinion', 'writing',
    'Nối quan điểm, lý do và ví dụ thành một đoạn ngắn.',
    'Nói lựa chọn trước để người đọc biết mình đang bảo vệ ý nào. Câu tiếp theo giải thích vì sao. Câu cuối đưa một ví dụ có liên quan, ghi rõ đó là trường hợp cụ thể.',
    [['나는 짧은 안내가 좋다고 본다', 'Tôi cho rằng nên hướng dẫn ngắn gọn.'],
      ['그 이유는 활동 시간이 늘어나기 때문이다', 'Lý do là thời gian hoạt động tăng lên.'],
      ['예를 들어 지난 시간에는 안내를 줄여 연습을 한 번 더 했다', 'Chẳng hạn, buổi trước chúng tôi rút ngắn phần hướng dẫn nên luyện thêm được một lượt.'],
      ['시간이 더 필요한 활동에는 이 절충안이 도움이 된다', 'Cách dung hòa này có ích cho hoạt động cần thêm thời gian.']],
    [['그 사례가 짧은 안내의 장점을 보여 주나요?', 'Ví dụ đó cho thấy lợi ích của hướng dẫn ngắn à?'], ['네, 활동을 한 번 더 할 수 있었어요.', 'Vâng, chúng tôi có thể thực hiện hoạt động thêm một lượt.']],
    ['Có ví dụ nhưng ví dụ kể một việc khác', 'Ví dụ cho thấy dùng thêm được một lượt để luyện', 'Ví dụ cần minh họa đúng lợi ích vừa nêu ở câu lý do.'],
    [['Người viết chọn cách nào?', 'Hướng dẫn ngắn gọn', 'Bỏ hết hướng dẫn', 'Dành cả giờ để hướng dẫn', 'Câu đầu nêu quan điểm, chỉ rút ngắn phần hướng dẫn.'],
      ['Ví dụ làm rõ lợi ích nào?', 'Có thời gian luyện thêm một lượt', 'Không còn phải tập', 'Tất cả người học đều hiểu như nhau', 'Ví dụ chỉ xác nhận việc thực hiện thêm một lượt luyện.']]),
  types: [
    writing('Nghe và gõ câu nói hướng dẫn ngắn gọn là một lựa chọn tốt.', '나는 짧은 안내가 좋다고 본다', '좋다고 본다 dùng để nêu quan điểm.'),
    writing('Điền “Vì có thể dành thêm thời gian luyện”. Dùng 연습 시간 và 더 확보하다, kết thúc bằng mẫu giải thích nguyên nhân với văn phong -다.',
      '연습 시간을 더 확보할 수 있기 때문이다', 'Câu trước nêu lựa chọn, chỗ trống giải thích tác dụng.',
      '나는 안내를 짧게 하는 편이 좋다고 본다. 그 이유는 (㉠). 지난번에는 안내를 줄여 연습을 한 번 더 했다.',
      ['연습할 시간을 더 확보할 수 있기 때문이다']),
  ] },
];

type Item = ChoiceSpec | TypedSpec;
type Scene = readonly [transcript: string, translation: string];
const listen = ([ko, vi]: Scene, decision: Parameters<typeof choice>[0]) => choice(decision, ko, vi);

const vocabularyGroup: Scene = [
  '소라 씨는 새 단어를 함께 공부하면 서로 예문을 만들어 줄 수 있어서 좋다고 했습니다. 준 씨는 처음 보는 단어는 혼자 읽어야 뜻을 자기 속도에 맞춰 찾을 수 있다고 했습니다. 두 사람은 마지막에 서로의 예문을 읽어 보는 것에는 동의했습니다.',
  'Sora thích học từ mới cùng nhau vì có thể đặt câu ví dụ cho nhau. Jun cho rằng nên tự đọc những từ gặp lần đầu để tra nghĩa theo tốc độ của mình. Cả hai đồng ý cuối buổi sẽ đọc câu ví dụ của nhau.',
];
const circlePlan = '민서는 독서 모임에서 어려운 부분부터 함께 읽자고 제안했다. 혼자서 이해하기 어려운 부분을 바로 물을 수 있다는 것이 그 근거다. 하린은 모든 부분을 같이 읽으면 시간이 부족할 수 있으므로 각자 읽고 질문만 가져오자고 했다. 두 사람 모두 모임에서 질문을 나눌 시간이 필요하다고 본다.';
const day25: readonly Item[] = [
  listen(vocabularyGroup, ['Vì sao Sora chọn học từ mới cùng người khác?', ['Có thể đặt câu ví dụ cho nhau', 'Có thể tra nghĩa theo tốc độ riêng', 'Có thể bỏ phần đọc ví dụ cuối buổi', 'Chỉ cần hỏi nghĩa từ đã biết'], 'Lý do đặt câu cho nhau nằm trong câu của Sora.']),
  listen(vocabularyGroup, ['준 씨의 생각과 같은 것을 고르십시오.', ['처음 보는 단어는 먼저 혼자 살펴보는 것이 좋습니다', '모르는 단어의 뜻을 처음부터 함께 찾는 것이 좋습니다', '혼자 공부하면 예문은 읽지 않아도 됩니다', '마지막에는 새 단어를 서로 설명하지 말아야 합니다'], 'Jun chọn tự xem từ mới trước để tra theo tốc độ riêng.']),
  listen(vocabularyGroup, ['Hai người cùng đồng ý làm gì?', ['Cuối buổi đọc câu ví dụ của nhau', 'Tra mọi từ theo cùng một tốc độ', 'Luôn học riêng cả buổi', 'Chỉ dùng câu có sẵn trong sách'], 'Câu cuối nêu phần cả hai đồng ý.']),
  writing('Viết “Tôi thích học từ mới cùng nhau”. Dùng 저는, 새 단어 và 같이, kết thúc bằng mẫu thích một cách làm.',
    '저는 새 단어를 같이 공부하는 것이 좋습니다', 'Câu nêu lựa chọn học từ mới cùng nhau.', undefined,
    ['저는 새 단어를 함께 공부하는 것이 좋습니다', '저는 새 단어를 같이 공부하는 편이 좋습니다']),
  choice(['Minseo đề xuất nên làm gì khi gặp đoạn khó?', ['Cùng đọc đoạn khó trước', 'Mỗi người bỏ qua đoạn khó', 'Chỉ mang câu hỏi đến, không cùng đọc', 'Chờ buổi sau mới hỏi'], 'Câu đầu nêu đề xuất của Minseo.'], circlePlan),
  choice(['하린이 혼자 읽고 오자고 한 이유는 무엇입니까?', ['모든 부분을 같이 읽으면 시간이 부족할 수 있어서', '모임에서 질문을 하면 안 되기 때문에', '민서도 어려운 부분을 혼자 읽고 싶어 해서', '책을 모임에서 빌릴 수 없어서'], 'Harin lo đọc toàn bộ tại buổi họp sẽ thiếu thời gian.'], circlePlan),
  writing('Điền ý “Vì có thể hỏi ngay phần không hiểu”. Dùng 이해하기 어려운 부분, 바로 và 묻다 trong mẫu giải thích nguyên nhân, văn phong -다.',
    '이해하기 어려운 부분을 바로 물을 수 있기 때문이다', 'Chỗ trống giải thích lợi ích của đọc cùng ở đoạn khó.', '민서는 어려운 부분을 함께 읽자고 했다. 그 이유는 (㉠).',
    ['이해하기 어려운 부분에 대해 바로 물을 수 있기 때문이다']),
  choice(['Điểm chung của hai ý kiến là gì?', ['Cả hai muốn có thời gian chia sẻ câu hỏi khi gặp', 'Cả hai đề xuất đọc tất cả tại buổi họp', 'Cả hai phản đối chuẩn bị trước', 'Cả hai muốn chuyển phần hỏi sang buổi sau'], 'Câu cuối nêu cùng coi trọng thời gian hỏi.'], circlePlan),
  choice(['Chọn câu ghép đúng người và cách chuẩn bị.', ['Harin muốn đọc riêng trước rồi mang theo câu hỏi', 'Minseo muốn mọi người tự đọc hết trước rồi chỉ chia sẻ câu hỏi', 'Harin muốn bắt đầu bằng việc cùng đọc đoạn khó', 'Minseo muốn bỏ phần trao đổi câu hỏi khi họp'], 'Câu thứ ba gắn Harin với đọc riêng và chuẩn bị câu hỏi.'], circlePlan),
  writing('Viết “Hai người đều nghĩ nên có thời gian chia sẻ câu hỏi”. Dùng 두 사람 모두, 질문, 시간 và 필요하다, văn phong -다.',
    '두 사람 모두 질문을 나눌 시간이 필요하다고 생각한다', 'Câu tổng hợp điểm chung của hai quan điểm.', undefined, ['두 사람은 모두 질문을 나눌 시간이 필요하다고 본다']),
];

const morningClass: Scene = [
  '지민 씨는 이른 수업에 대한 선호가 뚜렷합니다. 오전에 집중도가 높아서 복잡한 과제를 하기 좋다는 것이 그 근거입니다. 예를 들어 지난주에는 아침에 문제 두 개를 다 풀었지만 오후에는 하나밖에 못 풀었다고 합니다. 다만 그날 오후에는 다른 일정도 있어 모든 날이 같다고 보지는 않습니다.',
  'Jimin thích bắt đầu tiết đầu sớm. Bạn ấy lý giải rằng buổi sáng tập trung hơn nên thuận lợi để làm bài khó. Ví dụ tuần trước, buổi sáng làm xong hai bài nhưng buổi chiều chỉ làm được một. Tuy vậy buổi chiều hôm ấy còn có lịch khác, nên Jimin không cho rằng hôm nào cũng như vậy.',
];
const kitchenPlan = '공유 부엌을 이용하는 두 사람의 견해가 달랐다. 민재는 사용 시간을 정하면 기다리는 시간이 줄어 효율이 높아진다고 주장했다. 아라는 퇴근 시간이 날마다 달라 미리 시간을 고정하기 어렵다는 반론을 냈다. 둘은 저녁 한 시간만 예약제로 운영하고 나머지 시간은 자유롭게 쓰는 절충안을 제안했다.';
const day26: readonly Item[] = [
  listen(morningClass, ['Người nói chọn khung giờ nào cho tiết đầu?', ['Bắt đầu sớm vào buổi sáng', 'Bắt đầu ở cuối buổi chiều', 'Đổi sang buổi tối', 'Luôn đổi theo lịch khác'], 'Câu đầu nói thích bắt đầu tiết học đầu sớm.']),
  listen(morningClass, ['지민 씨가 든 사례와 같은 것을 고르십시오.', ['지난주 어느 날 아침에 문제 두 개를 풀었습니다', '지난주 오후에 문제 두 개를 모두 풀었습니다', '다른 반 학생들의 집중도를 비교했습니다', '지난주 모든 날 오후에는 과제를 하지 않았습니다'], 'Ví dụ nêu một lần giải được hai bài vào buổi sáng.']),
  listen(morningClass, ['Vì sao Jimin không áp kết luận cho mọi ngày?', ['Chiều hôm được kể còn có lịch khác', 'Ví dụ nói về lớp khác chứ không phải Jimin', 'Buổi sáng hôm ấy Jimin cũng chỉ làm được một bài', 'Jimin đã khảo sát đủ tất cả các ngày'], 'Câu cuối chỉ rõ còn yếu tố lịch khác.']),
  writing('Điền lý do “Vì buổi sáng có thể tập trung hơn”. Dùng 오전, 더 잘 và 집중하다, giữ văn phong -다.',
    '오전에 더 잘 집중할 수 있기 때문이다', 'Lý do giải thích lựa chọn học buổi sáng.', '지민은 첫 수업을 이른 시간에 하는 편을 더 좋아한다. 그 이유는 (㉠).', ['오전에는 더 잘 집중할 수 있기 때문이다']),
  choice(['Lợi ích Minjae kỳ vọng khi đặt giờ dùng bếp là gì?', ['Giảm thời gian đợi', 'Ai cũng về nhà cùng một giờ', 'Có thể tăng thời gian nấu không giới hạn', 'Người về muộn không phải đăng ký'], 'Câu thứ hai gắn lợi ích với thời gian chờ.'], kitchenPlan),
  choice(['아라가 낸 반론을 고르십시오.', ['퇴근 시간이 달라 예약 시간을 미리 고정하기 어렵다', '저녁에 부엌을 쓰면 기다리는 시간이 줄어든다', '예약을 해야만 다른 일을 계획할 수 있다', '모든 시간을 예약제로 운영하면 좋겠다'], 'Ara nêu khó khăn do giờ tan làm không cố định.'], kitchenPlan),
  writing('Viết “Bếp chỉ áp dụng đặt trước trong một giờ buổi tối”. Dùng 저녁 한 시간만, 예약제 và 운영하다 với -다.',
    '저녁 한 시간만 예약제로 운영한다', 'Điều kiện chỉ áp dụng đặt trước trong một giờ buổi tối.', undefined, ['저녁에는 한 시간만 예약제로 운영한다']),
  choice(['절충안에 대한 설명으로 맞는 것을 고르십시오.', ['저녁 한 시간을 빼면 자유롭게 쓸 수 있다', '저녁을 포함해 모든 시간을 예약해야 한다', '아침만 예약제로 쓰고 나머지 시간에는 문을 닫는다', '먼저 온 사람만 저녁마다 한 시간 정해 쓴다'], 'Câu cuối nói thời gian còn lại vẫn được tự do sử dụng.'], kitchenPlan),
  choice(['Quan điểm hai người khác nhau ở đâu?', ['Cách cân bằng việc đợi và sự linh hoạt về giờ', 'Việc có được dùng bếp để nấu hay không', 'Chọn người trực bếp mỗi tối', 'Có cho dùng bếp ngoài giờ làm việc hay không'], 'Đề xuất của Minjae chú trọng đợi ít, phản biện của Ara chú trọng linh hoạt.'], kitchenPlan),
  writing('Viết “Do giờ tan làm thay đổi mỗi ngày nên khó chốt giờ trước”. Dùng 퇴근 시간, 날마다, 미리 và 정하다.',
    '퇴근 시간이 날마다 달라서 시간을 미리 정하기 어렵다', 'Giữ nguyên nguyên nhân và khó khăn khi lên lịch.', undefined,
    ['퇴근 시간이 날마다 다르기 때문에 시간을 미리 정하기 어렵다']),
];

const walkOrRest: Scene = [
  '유나는 점심을 먹고 잠깐 걸으면 오후에 집중도가 높아진다고 생각합니다. 실제로 유나는 지난 월요일에 산책하고 나서 책을 오랫동안 읽을 수 있었다는 사례를 들었습니다. 반면 현우는 날씨가 덥거나 시간이 짧으면 실내에서 잠깐 쉬는 편이 낫다고 봅니다.',
  'Yuna nghĩ đi bộ một lúc sau bữa trưa giúp tập trung hơn vào buổi chiều. Bạn ấy kể ví dụ thứ Hai trước, sau khi đi bộ, bạn ấy có thể đọc sách lâu. Còn Hyeonu cho rằng nếu trời nóng hoặc ít thời gian thì nghỉ trong nhà một lúc tốt hơn.',
];
const bulletinOpinions = '아파트 주민 게시판의 첫 글은 안내문을 짧게 쓰면 중요한 내용을 빨리 찾을 수 있다고 주장한다. 그 근거로 지난주 행사 안내가 한 장이었는데 장소와 시간을 찾기 쉬웠다는 사례를 든다. 둘째 글은 안내가 짧을 때 처음 참여하는 사람이 준비물을 놓칠 수 있다는 반론을 낸다. 두 글을 읽은 관리자는 핵심은 앞에, 자세한 준비물은 뒤에 두는 절충안을 제안했다.';
const day27: readonly Item[] = [
  listen(walkOrRest, ['Yuna dùng ví dụ nào để hỗ trợ ý kiến của mình?', ['Thứ Hai trước đọc được lâu sau khi đi bộ', 'Một nhóm đi bộ trong nhà lúc trời nóng', 'Hyeonu nghỉ trong nhà rồi hoàn tất việc đọc', 'Tuần trước thay thời gian ăn trưa của cả lớp'], 'Yuna kể trường hợp của chính mình vào thứ Hai trước.']),
  listen(walkOrRest, ['현우의 견해와 같은 것을 고르십시오.', ['더운 날에는 실내에서 쉬는 것이 더 나을 수 있습니다', '날씨와 관계없이 항상 밖을 걸어야 합니다', '시간이 짧을수록 산책 시간을 늘려야 합니다', '점심을 먹고 나면 책을 읽지 않는 것이 좋습니다'], 'Hyeonu chọn nghỉ trong nhà nếu nóng hoặc ít thời gian.']),
  choice(['Câu nào dùng một trải nghiệm cụ thể để minh họa, đúng phạm vi?', ['예를 들어 지난 월요일에는 산책 뒤에 책을 오래 읽었다', '산책을 하면 누구나 언제든지 책을 오래 읽는다', '날씨와 관계없이 모든 사람이 밖에 나가야 한다', '좋은 방법이므로 산책은 무조건 좋다'], 'Có một mốc cụ thể và kết quả đã xảy ra, không khái quát cho mọi người.']),
  writing('Điền ví dụ đã đọc sách lâu sau khi đi bộ vào thứ Hai trước. Dùng 지난 월요일, 산책 và 책, văn phong -다.',
    '지난 월요일에는 산책한 뒤에 책을 오래 읽었다', 'Ví dụ kể một lần cụ thể theo trình tự đã đi rồi mới đọc.', '점심 뒤에 잠깐 걸으면 집중이 더 잘되었다. 예를 들어 (㉠).',
    ['지난 월요일에는 산책하고 나서 책을 오래 읽었다']),
  choice(['Bài viết thứ nhất cho rằng thông báo ngắn có lợi gì?', ['Tìm nhanh nội dung quan trọng', 'Không cần ghi thời gian và nơi chốn', 'Có thể cắt hết phần đồ cần mang', 'Người mới sẽ ít tham gia hơn'], 'Câu đầu nêu lợi ích tìm thông tin chính nhanh.'], bulletinOpinions),
  choice(['둘째 글의 반론으로 맞는 것을 고르십시오.', ['처음 참여하는 사람은 준비물을 빠뜨릴 수 있다', '모든 안내문을 짧게 써야 내용을 찾기 쉽다', '행사 장소를 알려 줄 필요가 없다', '준비물을 생각할 시간은 더 줄여도 된다'], 'Câu ba nêu rủi ro với người tham gia lần đầu.'], bulletinOpinions),
  writing('Điền ý “Đặt thông tin chính lên đầu”. Dùng 핵심, 앞 và 두다 với văn phong -다.',
    '핵심을 앞에 둔다', 'Chỗ trống là cách trình bày phần chính, phần sau đã nói về đồ cần mang.', '관리자는 안내문을 다시 쓰기로 했다. 먼저 (㉠). 그 뒤에 자세한 준비물을 적는다.'),
  choice(['Chi tiết nào là ví dụ, thay vì lời đề xuất?', ['Thông báo một trang tuần trước giúp tìm nơi và giờ dễ hơn', 'Nên đặt nội dung chính ở đầu và đồ cần ở sau', 'Nên viết thông báo ngắn để tìm nội dung nhanh', 'Nên để ý rủi ro thiếu đồ của người mới'], 'Câu hai nhắc một thông báo thực tế vào tuần trước.'], bulletinOpinions),
  choice(['Câu nào tóm tắt đúng phương án dung hòa?', ['Đưa phần thiết yếu lên đầu, vẫn ghi đồ cần mang ở sau', 'Giữ cả văn bản trên một trang và bỏ danh sách đồ', 'Đưa đồ cần mang lên đầu, bỏ giờ và địa điểm', 'Viết mọi chi tiết thật dài trước nội dung chính'], 'Câu cuối kết hợp xem nhanh và giữ chi tiết.'], bulletinOpinions),
  writing('Viết “Trường hợp đó giúp hiểu quan điểm thứ nhất”. Dùng 그 사례, 첫 번째 견해 và 이해하는 데 도움이 되다, văn phong -다.',
    '그 사례는 첫 번째 견해를 이해하는 데 도움이 된다', 'Ví dụ làm rõ quan điểm, không tự biến thành bằng chứng cho mọi hoàn cảnh.', undefined, ['그 사례가 첫 번째 견해를 이해하는 데 도움이 된다']),
];

const readingBreak: Scene = [
  '은서 씨는 발표를 듣기 전에 삼 분 동안 혼자 생각할 시간이 필요하다고 봅니다. 먼저 궁금한 점을 적으면 다른 사람의 말을 들을 때에도 자신의 생각을 잊지 않기 때문입니다. 태영 씨는 주제가 낯설 때에는 다른 사람의 의견을 먼저 들으면 질문을 떠올리는 데 도움이 된다고 합니다. 두 사람은 결국 주제가 처음이면 짧은 설명부터 듣고 나서 각자 질문을 적기로 했습니다.',
  'Eunseo nghĩ cần ba phút tự suy nghĩ trước khi nghe trình bày, vì ghi thắc mắc trước giúp không quên ý của mình khi nghe người khác nói. Taeyeong cho rằng với chủ đề lạ thì nghe ý kiến trước sẽ dễ nghĩ ra câu hỏi. Cuối cùng hai người thống nhất, nếu chủ đề mới thì nghe giải thích ngắn trước, sau đó mỗi người ghi câu hỏi.',
];
const librarySeats = '도서관 모임에서 다연은 조용한 구역과 대화가 가능한 구역을 나누는 방안을 제안했다. 한 공간에서 모두에게 침묵을 요구하면 함께 과제를 하는 사람에게 불편할 수 있다는 것이 근거다. 민우는 기존 열람실을 나누면 조용한 좌석의 수가 줄 수 있다는 반론을 냈다. 두 사람은 조용한 열람실 좌석은 그대로 두고 빈 회의실만 대화 공간으로 써 보자는 절충안에 동의했다.';
const posterPair = '학교에서 분리배출 방법을 안내하는 글은 짧고 구체적일수록 읽기 쉽다. 지난달 한 반은 안내판에서 긴 설명을 빼고 사진과 한 줄 설명을 넣었다. 그 뒤 학생들이 종이와 플라스틱을 분리하는 데 걸리는 시간이 줄었다. 이 사례를 보면 사진과 짧은 설명이 (㉠). 다만 한 반에서 관찰한 결과이므로, 모든 반에서 그렇다고 판단하려면 (㉡).';
const flexibleClub: Scene = [
  '나래 씨는 동아리 모임을 매주 같은 요일에 하는 게 좋다고 생각합니다. 그래야 참가자들이 다른 약속을 피해서 잡기 쉽기 때문입니다. 정훈 씨는 근무 일정이 매주 바뀌는 사람도 있다며 모임 시간을 가끔 바꾸자고 제안합니다. 두 사람은 정기 모임은 그대로 두되, 빠진 사람을 위한 짧은 보충 모임을 한 달에 한 번 열어 보기로 했습니다.',
  'Narae cho rằng nên họp câu lạc bộ vào một ngày cố định mỗi tuần để người tham gia dễ xếp việc khác tránh ngày đó. Jeonghun nói có người đổi lịch làm mỗi tuần nên đôi khi nên đổi giờ gặp. Hai người quyết định giữ buổi định kỳ và thử mở một buổi bổ sung ngắn mỗi tháng cho người vắng.',
];
const recordingDebate = '강의 내용을 복습하는 방법을 두고 의견이 나뉘었다. 지수는 같은 설명을 여러 번 확인할 수 있다는 점에서 녹음 파일이 도움이 된다고 본다. 반면 성민은 한 시간짜리 파일을 처음부터 다시 들으면 효율이 떨어진다며 짧은 요약을 선호한다. 실제로 성민은 지난주 요약을 먼저 읽고 이해하기 어려운 부분만 들었다. 두 사람은 요약에 해당 부분이 시작되는 시각을 함께 표시하기로 했다.';

const checkpoint: readonly Item[] = [
  listen(readingBreak, ['은서 씨가 발표 전에 하자고 한 일을 고르십시오.', ['잠깐 혼자 생각하고 질문을 적기', '친구의 질문을 먼저 복사하기', '낯선 주제의 설명부터 길게 듣기', '질문 대신 발표문 전체를 외우기'], 'Eunseo muốn suy nghĩ riêng rồi ghi thắc mắc trước khi nghe trình bày.']),
  listen(readingBreak, ['Với chủ đề lạ, Taeyeong thấy việc nào hữu ích để nghĩ ra câu hỏi?', ['Nghe ý kiến người khác trước', 'Chỉ đọc lại câu hỏi của bản thân', 'Đổi chủ đề ngay khi chưa hiểu', 'Tự viết một bài trình bày hoàn chỉnh'], 'Taeyeong đặt việc nghe người khác trước lúc nảy ra câu hỏi.']),
  writing('Điền ý “Mỗi người ghi câu hỏi sau khi nghe giải thích ngắn”. Dùng 짧은 설명, 각자 và 질문, văn phong -다.',
    '짧은 설명을 듣고 나서 각자 질문을 적는다', 'Giữ thứ tự nghe giải thích trước rồi ghi riêng câu hỏi.', '처음 접하는 주제라면 바로 토론하지 않는다. 먼저 (㉠). 그 뒤 함께 질문을 살펴본다.',
    ['짧은 설명을 들은 뒤에 각자 질문을 적는다', '짧은 설명을 들은 뒤 각자 질문을 적는다']),
  listen(readingBreak, ['Hai người thống nhất cách xử lý nào đối với chủ đề mới?', ['Nghe giải thích ngắn rồi từng người ghi câu hỏi', 'Ghi câu hỏi trước khi nghe giải thích', 'Thảo luận luôn và không cần chuẩn bị câu hỏi', 'Chỉ ghi lại những gì người khác đã hỏi'], 'Câu cuối kết hợp thứ tự của một bên với bước ghi câu hỏi riêng của bên kia.']),
  choice(['다연이 공간을 나누자고 한 이유를 고르십시오.', ['함께 과제하는 사람은 조용히만 해야 하면 불편할 수 있어서', '조용한 열람실 좌석 수를 줄이고 싶어서', '빈 회의실을 폐쇄하기로 이미 결정해서', '모든 도서관 이용자가 대화 공간을 찾기 때문에'], 'Dayeon lo người cần làm việc chung bị bất tiện khi cả khu phải im lặng.'], librarySeats),
  choice(['Minu lo điều gì về việc chia phòng đọc hiện có?', ['Số ghế yên tĩnh có thể giảm', 'Phòng họp trống sẽ hoạt động quá muộn', 'Mọi người sẽ bị cấm học nhóm', 'Chỗ yên tĩnh sẽ chỉ còn dành cho người mới'], 'Minu phản biện về số ghế chứ không phản đối mọi việc trao đổi.'], librarySeats),
  writing('Viết ý “Giữ nguyên các chỗ ngồi trong phòng đọc yên tĩnh”. Dùng 조용한 열람실, 좌석 và 그대로 두다, văn phong -다.',
    '조용한 열람실 좌석은 그대로 둔다', 'Phương án giữ chỗ đọc yên tĩnh và chỉ dùng phòng khác để trao đổi.', undefined,
    ['조용한 열람실의 좌석은 그대로 둔다', '조용한 열람실 좌석을 그대로 둔다']),
  choice(['두 사람이 합의한 절충안으로 맞는 것을 고르십시오.', ['빈 회의실만 대화 공간으로 써 본다', '기존 열람실의 절반을 항상 대화 공간으로 쓴다', '조용한 좌석을 모두 회의실로 옮긴다', '대화 공간 없이 지금 상태를 그대로 두기로 한다'], 'Câu cuối chỉ chọn phòng họp trống cho trao đổi.'], librarySeats),
  writing('Điền ㉠ sau 사진과 짧은 설명이. Nêu rằng ảnh và lời ngắn có thể giúp học sinh phân loại rác. Dùng 학생들, 쓰레기 분리 và 도움이 되다, văn phong -다.',
    '학생들의 쓰레기 분리에 도움이 될 수 있다', 'Câu rút ra lợi ích có thể có từ trường hợp một lớp.', posterPair,
    ['학생들이 쓰레기를 분리하는 데 도움이 될 수 있다', '학생들이 쓰레기를 분리하는 데 도움이 될 수 있음을 알 수 있다']),
  choice(['Đoạn văn dùng ví dụ nào để minh họa?', ['Một lớp thay giải thích dài bằng ảnh và lời ngắn', 'Mọi lớp cùng thử biển báo in màu', 'Một nhóm chỉ tách nhựa, không tách giấy', 'Một lớp tăng độ dài hướng dẫn để tránh mất thời gian'], 'Ví dụ nói tới một lớp vào tháng trước và việc đổi biển.'], posterPair),
  choice(['글에서 확인할 수 있는 결과로 맞는 것을 고르십시오.', ['설명을 바꾼 반에서는 분리하는 데 걸린 시간이 줄었다', '모든 반에서 분리배출 시간이 줄었다', '사진을 넣은 뒤에 안내문을 읽지 않게 되었다', '학생들은 바꾸기 전과 같은 시간에 분리를 끝냈다'], 'Câu ba chỉ kết quả đã quan sát ở lớp thử bảng.'], posterPair),
  writing('Điền ㉡ sau 모든 반에서 그렇다고 판단하려면. Nêu rằng cần xem thêm kết quả của các lớp khác. Dùng 다른 반 và 결과, kết thúc bằng -아/어야 한다.',
    '다른 반의 결과도 더 살펴봐야 한다', 'Cần thêm quan sát trước khi khái quát cho mọi lớp.', posterPair,
    ['다른 반의 결과도 확인해야 한다', '다른 반의 결과를 더 살펴봐야 한다']),
  listen(flexibleClub, ['Vì sao Narae muốn họp vào một ngày cố định mỗi tuần?', ['Để dễ xếp các cuộc hẹn khác tránh ngày họp', 'Vì lịch làm của mọi người thay đổi mỗi tuần', 'Vì nhóm chỉ có thể gặp mỗi tháng một lần', 'Để không phải có buổi định kỳ'], 'Lý do của Narae là dễ sắp xếp các cuộc hẹn khác.']),
  listen(flexibleClub, ['정훈 씨가 고려한 사람을 고르십시오.', ['근무 일정이 매주 바뀌는 사람', '항상 같은 날에 일하는 사람', '동아리에 처음 가입한 사람', '보충 모임을 직접 진행하는 사람'], 'Jeonghun nêu những người có lịch làm đổi từng tuần.']),
  writing('Viết “Chúng tôi quyết định giữ nguyên buổi họp định kỳ”. Dùng 정기 모임, 그대로 và 두기로 했다.',
    '정기 모임은 그대로 두기로 했다', 'Thỏa thuận giữ buổi định kỳ, không thay toàn bộ lịch.', undefined, ['정기 모임을 그대로 두기로 했다']),
  choice(['Jisu thấy bản thu có lợi ích gì?', ['Có thể nghe lại phần giải thích nhiều lần', 'Lúc nào cũng ngắn hơn một bản tóm tắt', 'Không cần tìm phần chưa hiểu', 'Giúp khỏi phải ôn sau buổi học'], 'Câu thứ hai gắn Jisu với việc kiểm tra lại cùng một lời giải thích.'], recordingDebate),
  choice(['성민이 짧은 요약에 대한 선호를 보인 이유를 고르십시오.', ['긴 파일을 처음부터 들으면 시간이 비효율적으로 쓰여서', '짧은 요약에는 항상 모든 설명이 들어 있어서', '요약만 읽으면 이해가 어려운 부분이 하나도 없어서', '녹음 파일을 들을 수 없어서'], 'Seongmin lo nghe lại nguyên tệp dài kém hiệu quả.'], recordingDebate),
  choice(['Chi tiết nào là ví dụ Seongmin đưa ra?', ['Tuần trước đọc tóm tắt trước rồi chỉ nghe phần khó', 'Mỗi tuần đều xóa tệp thu dài một giờ', 'Tuần trước chọn nghe hết tệp trước rồi mới tóm tắt', 'Đánh dấu sẵn giờ bắt đầu cho tất cả người học'], 'Câu bốn kể lại việc đã làm vào tuần trước.'], recordingDebate),
  writing('Điền ý “Cùng đánh dấu thời điểm phần tương ứng bắt đầu”. Dùng 해당 부분, 시작 시각 và 표시하다, giữ văn phong -다.',
    '해당 부분의 시작 시각을 함께 표시한다', 'Đánh dấu mốc giúp chuyển từ bản tóm tắt sang đúng đoạn cần nghe lại.', '두 사람은 녹음과 요약을 함께 사용해 보기로 했다. 요약에는 (㉠).',
    ['해당 부분이 시작되는 시각을 함께 표시한다', '해당 부분이 시작되는 시각도 표시한다']),
  listen(flexibleClub, ['Phương án cuối cùng giữ và bổ sung những gì?', ['Giữ buổi định kỳ và thêm buổi bù ngắn mỗi tháng', 'Đổi ngày buổi định kỳ mỗi tuần', 'Chỉ họp thêm cho người chưa tham gia lần nào', 'Bỏ buổi định kỳ và chỉ giữ buổi bù'], 'Câu cuối phân biệt phần giữ lại với buổi ngắn bổ sung.']),
];

const patterns = [
  '저는 … 것이 좋다고 생각합니다 để nêu lựa chọn. Gắn lý do với đúng người nói.',
  '그 이유는 V-기 때문이다 để nối quan điểm với lý do.',
  '예를 들어 / 실제로 để chuyển sang một trường hợp cụ thể.',
  'A/V-기는 하지만 hoặc 반면에 để thừa nhận một điểm rồi nêu sự khác biệt.',
  '나는 …하는 것이 좋다고 생각한다. 그 이유는 …기 때문이다.',
  '예를 들어 + chủ thể, thời điểm và sự việc đã xảy ra.',
  'N만 / 아직 / V-기는 어렵다 để giữ giới hạn của bằng chứng.',
  '관점 → 이유 → 예시. Mỗi câu làm một việc và dùng cùng văn phong -다.',
];

const assessments = prepareGradeThreeAssessments(25, [day25, day26, day27, checkpoint]);

export default buildTopikUnit({
  file: 'languages/ko/src/content/topik3/u7.ts',
  authoredAt: '2026-12-14T00:00:00.000Z',
  stageId: 'ko:stage:topik3', id: unitId, prefix, order: 7, startDay: 25,
  title: 'Ý kiến về việc học và sinh hoạt', en: 'Opinions on studying and daily life',
  goals: [
    'Nghe để gắn quan điểm, lý do và ví dụ với đúng người nói.',
    'Đọc để tìm điểm chung, phản biện và giới hạn của căn cứ.',
    'Viết một đoạn có quan điểm, lý do và ví dụ. Điền hai chỗ trống theo mạch lập luận.',
  ],
  specs: lessons.map(lesson => ({ ...lesson, lectureIntro: 'Nghe mẫu rồi đọc theo.' })),
  assessment: assessments,
  vocabulary: gradeThreeVocabulary(7),
  narrationChunks: text => text.split('\n\n').flatMap(splitLecture),
  grammar: lessons.map((lesson, i) => ({
    id: `ko:grammar:${prefix}-${lesson.slug}`, unitId, lessonSlug: `${prefix}-${lesson.slug}`,
    pattern: patterns[i]!, forms: [], gloss: { vi: lesson.goal },
  })),
});
