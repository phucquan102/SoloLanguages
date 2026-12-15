import type { ChoiceSpec, LessonSpec, TypedSpec } from '../topik1/lesson-template.ts';
import { buildTopikUnit } from '../topik1/lesson-template.ts';
import { study } from '../topik2/capstone-kit.ts';
import { splitLecture } from '../topik2/lesson-kit.ts';
import { choice, gradeThreeVocabulary, lectureWithReview, prepareGradeThreeAssessments, writing } from './lesson-kit.ts';

const unitId = 'ko:unit:topik3-9';
const prefix = 's3u9';

// The lesson specs own the practice. The schedule generates the quests, days and tests.
const lessons: readonly LessonSpec[] = [
  { ...study('hear-event-route', 'Nghe chỉ dẫn khi tới một sự kiện', 'Listen for event instructions', 'listening',
    'Tìm nơi cần tới trước và bước tiếp theo của người mới.',
    'Nghe tên sự kiện để biết ngữ cảnh, rồi ghi vị trí đi cùng từng hành động. Nếu có chỉ dẫn riêng cho người đến lần đầu, xác định người nghe thuộc nhóm nào trước khi chọn.',
    [['도서관 주최로 행사가 열립니다', 'Sự kiện do thư viện tổ chức.'], ['입장 동선을 먼저 확인하세요', 'Hãy kiểm tra tuyến vào trước.'],
      ['먼저 입구에서 이름을 확인해 주세요', 'Trước tiên xin xác nhận tên tại lối vào.'], ['그다음 안쪽 교실로 가시면 됩니다', 'Sau đó có thể vào phòng học bên trong.']],
    [['처음 왔는데 어디로 가면 돼요?', 'Đây là lần đầu tôi tới. Tôi nên đi đâu ạ?'], ['입구로 가서 먼저 이름을 알려 주세요.', 'Xin tới lối vào và báo tên trước.']],
    ['Vào ngay phòng học', 'Xác nhận tên tại lối vào rồi mới tới phòng học', 'Chỉ dẫn đặt rõ thứ tự và nơi làm từng bước.'],
    [['Việc xác nhận tên diễn ra ở đâu?', 'Ở lối vào', 'Trong phòng học', 'Sau khi rời sự kiện', '입구에서 gắn với xác nhận tên.'],
      ['Sau đó người mới đi đâu?', 'Phòng học bên trong', 'Quay ra bãi xe', 'Đến lối vào để đăng ký lại', '그다음 mở bước thứ hai.']]),
    table: { caption: 'Hai bước cần nghe', columns: ['Thứ tự', 'Nơi', 'Việc cần làm'], rows: [['먼저', '입구', '이름 확인'], ['그다음', '안쪽 교실', '교실로 이동']] },
  },

  study('read-event-order', 'Sắp câu theo trình tự của hoạt động', 'Read events in order', 'reading',
    'Tìm câu giới thiệu, bước chuẩn bị và kết quả để nối thành đoạn.',
    'Chọn câu đưa đối tượng mới vào trước. Câu bắt đầu bằng từ chỉ hoạt động vừa nói thường cần một câu trước làm mốc. Sau phần chuẩn bị, tìm câu mô tả bước xảy ra tiếp theo.',
    [['책상 배치를 바꿨습니다', 'Đã thay cách bố trí bàn.'], ['주민 교류를 위해 장터를 열었습니다', 'Họ mở phiên chợ để cư dân giao lưu.'],
      ['먼저 주민들이 나눌 책을 가져왔습니다', 'Trước tiên cư dân mang sách muốn chia sẻ tới.'], ['그 뒤에 책을 종류별로 나눴습니다', 'Sau đó họ chia sách theo thể loại.']],
    [['책을 언제 나눴습니까?', 'Họ phân loại sách khi nào ạ?'], ['사람들이 책을 가져온 뒤에 나눴습니다.', 'Sau khi mọi người mang sách tới.']],
    ['Phân loại sách rồi mới mang tới', 'Mang sách tới rồi phân loại theo thể loại', '그 뒤에 yêu cầu bước trước đã được nêu.'],
    [['Mục đích mở phiên chợ là gì?', 'Để cư dân giao lưu', 'Để thay mọi bàn học', 'Để thu phí đọc sách', 'Câu thứ hai nêu mục đích qua 위해.'],
      ['Người dân làm gì trước khi phân loại?', 'Mang sách muốn chia sẻ tới', 'Từng người mua một loại sách', 'Mở cửa phòng học', 'Câu thứ ba đánh dấu hành động đầu bằng 먼저.']]),

  study('hear-event-impression', 'Nghe để tách sự kiện khỏi cảm nghĩ', 'Separate events from impressions', 'listening',
    'Gắn việc đã xảy ra với người kể và cảm nghĩ với người đánh giá.',
    'Những mốc như giờ, nơi và việc làm có thể đối chiếu với bản tin. Những từ cho thấy tiện, khó hoặc thú vị thường là cảm nhận. Ghi rõ đó là cảm nhận của ai.',
    [['참가자에게 소감을 물었습니다', 'Họ đã hỏi cảm nghĩ của người tham gia.'], ['영화 상영은 무료였습니다', 'Buổi chiếu phim miễn phí.'],
      ['오전 열 시에 공연이 시작됐습니다', 'Buổi diễn bắt đầu lúc 10 giờ sáng.'], ['저는 가까이에서 보니 더 재미있었어요', 'Tôi thấy thú vị hơn khi xem từ gần.']],
    [['모든 사람이 재미있다고 했나요?', 'Mọi người đều nói thú vị ạ?'], ['아니요, 방금 한 사람의 이야기를 들었어요.', 'Không. Vừa rồi mới nghe ý kiến một người.']],
    ['Mọi khán giả đều thấy thú vị', 'Người kể thấy thú vị khi xem gần', 'Không suy rộng nhận xét riêng khi chưa có lời của cả nhóm.'],
    [['Thông tin nào có mốc đối chiếu?', 'Buổi diễn bắt đầu lúc 10 giờ', 'Xem gần luôn thú vị hơn', 'Mỗi người muốn một chỗ khác nhau', 'Câu ba cho biết giờ bắt đầu.'],
      ['Câu cuối nêu điều gì?', 'Cảm nhận của người đang nói', 'Quy định chỗ ngồi', 'Kết quả khảo sát cả hội trường', '저는 giới hạn nhận xét ở người nói.']]),

  study('read-custom-context', 'Tìm từ chỉ đối tượng khi đọc về một phong tục', 'Resolve references in a custom description', 'reading',
    'Xác định đối tượng của từ chỉ định trong đoạn giới thiệu phong tục.',
    'Tìm tên hành động hoặc tập quán ở câu trước. Sau đó thử thay cụm chỉ đối tượng bằng tên ấy. Nếu nghĩa vẫn tự nhiên, đó thường là đối tượng tác giả đang nói tới.',
    [['명절 풍습을 소개합니다', 'Giới thiệu phong tục ngày lễ.'], ['어른들이 덕담을 해 주세요', 'Người lớn gửi lời chúc tốt lành.'],
      ['설날에는 어른께 절을 하며 새해 인사를 드립니다', 'Vào Seollal, người ta cúi lạy người lớn tuổi để chúc năm mới.'],
      ['이런 새해 인사를 세배라고 합니다', 'Cách chúc năm mới này gọi là sebae.']],
    [['세배를 하면 어떤 말을 들을 수 있어요?', 'Khi sebae có thể được nghe lời gì ạ?'], ['어른께 새해 덕담을 들을 수 있어요.', 'Có thể nghe lời chúc năm mới từ người lớn tuổi.']],
    ['이런 새해 인사 nói về lời người lớn chúc lại', 'Cụm này nói về việc cúi lạy để chúc năm mới', 'Câu ngay trước mô tả hành động của người đi chúc.'],
    [['Cách chúc năm mới ở câu cuối gọi là gì?', 'Sebae', 'Deokdam', 'Tên lễ hội trong khu phố', 'Câu cuối đưa tên sau 라고 합니다.'],
      ['Ai là người nhận lời chúc ở câu thứ ba?', 'Người lớn tuổi', 'Người hướng dẫn tại sự kiện', 'Khách tới lần đầu', '어른께 chỉ người nhận lời chúc.']]),

  { ...study('write-event-steps', 'Viết trình tự tham gia cho khách mới', 'Write steps for a new participant', 'writing',
    'Viết đủ nơi, việc cần làm và thứ tự thực hiện.',
    'Bắt đầu ở nơi người mới cần đến trước. Mỗi câu chỉ một bước, kèm nơi làm nếu có. Giữ một cách xưng hô và mức độ lịch sự đến hết phần hướng dẫn.',
    [['행사 동선을 확인합니다', 'Kiểm tra tuyến di chuyển trong sự kiện.'], ['안내판 배치를 살펴봅니다', 'Xem cách bố trí bảng chỉ dẫn.'],
      ['먼저 안내 데스크에서 활동표를 받습니다', 'Trước tiên nhận phiếu hoạt động tại bàn hướng dẫn.'], ['그다음 활동표에 적힌 장소로 갑니다', 'Sau đó đi tới địa điểm ghi trên phiếu.']],
    [['어디에서 활동표를 받나요?', 'Nhận phiếu hoạt động ở đâu ạ?'], ['안내 데스크에서 받으시면 됩니다.', 'Bạn có thể nhận tại bàn hướng dẫn.']],
    ['Tới ngay địa điểm chưa biết rồi nhận phiếu', 'Nhận phiếu trước để biết địa điểm', 'Bước nhận phiếu phải có trước vì phiếu cung cấp địa điểm.'],
    [['Việc nào được làm trước?', 'Nhận phiếu hoạt động', 'Tới địa điểm ghi trên phiếu', 'Trả lại phiếu', '먼저 báo bước nhận phiếu trước.'],
      ['Trên phiếu có thông tin nào được dùng ở bước sau?', 'Địa điểm', 'Cảm nghĩ của khách', 'Danh sách người tổ chức', 'Câu cuối nói rõ cần tới nơi ghi trên phiếu.']]),
  types: [
    writing('Nghe và gõ câu yêu cầu kiểm tra tuyến di chuyển ở sự kiện.', '행사 동선을 확인합니다', '동선 là lộ trình di chuyển giữa các điểm.'),
    writing('Điền “Trước tiên nhận phiếu hoạt động tại bàn hướng dẫn”. Dùng 먼저, 안내 데스크 và 활동표, văn phong trang trọng.',
      '먼저 안내 데스크에서 활동표를 받습니다', 'Câu sau mới dùng thông tin ghi trên phiếu.', '처음 오신 분은 입구로 들어오십시오. (㉠). 그다음 활동표에 적힌 장소로 가십시오.',
      ['먼저 안내 데스크에서 활동표를 받으십시오']),
  ] },

  { ...study('write-report-reaction', 'Viết sự kiện và dẫn lại một cảm nghĩ', 'Write facts and attribute a reaction', 'writing',
    'Viết hoạt động đã diễn ra, rồi dẫn lời người đưa ra nhận xét.',
    'Đặt mốc và nơi diễn ra trước. Khi chuyển sang cảm nghĩ, nêu tên hoặc vai trò của người nói. Đừng viết nhận xét của một người như đánh giá của mọi khách.',
    [['주민 교류 행사가 열렸다', 'Đã diễn ra sự kiện giao lưu cư dân.'], ['소감을 따로 들었다', 'Đã nghe riêng phần cảm nghĩ.'],
      ['토요일 오후에 영화 상영이 시작됐다', 'Buổi chiếu phim bắt đầu vào chiều thứ Bảy.'], ['한 참가자는 안내가 쉬웠다고 말했다', 'Một người tham gia nói phần hướng dẫn dễ hiểu.']],
    [['안내가 쉬웠다는 말은 누가 했습니까?', 'Ai nói phần hướng dẫn dễ hiểu ạ?'], ['행사에 참여한 한 주민이 말했습니다.', 'Một cư dân tham gia sự kiện đã nói.']],
    ['모두 안내가 쉬웠다고 말했다', '한 참가자는 안내가 쉬웠다고 말했다', 'Lời tóm tắt giữ nguyên phạm vi một người.'],
    [['Buổi chiếu phim bắt đầu khi nào?', 'Chiều thứ Bảy', 'Sáng thứ Bảy', 'Chiều Chủ nhật', 'Câu ba nêu mốc rõ ràng.'],
      ['Nhận xét ở câu cuối thuộc về ai?', 'Một người tham gia', 'Mọi người trong khu phố', 'Ban tổ chức', '한 참가자 chỉ một người tham gia.']]),
  types: [
    writing('Nghe và gõ câu nói sự kiện giao lưu cư dân đã diễn ra.', '주민 교류 행사가 열렸다', 'Câu nêu sự việc đã diễn ra.'),
    writing('Điền “Một người tham gia nói rằng hướng dẫn dễ hiểu”. Dùng 한 참가자, 안내 và 쉽다 trong câu tường thuật, văn phong -다.',
      '한 참가자는 안내가 쉬웠다고 말했다', 'Giữ chủ thể là một người và dùng lời tường thuật.', '오후에 영화 상영이 끝났다. (㉠). 다른 사람들의 의견은 모으지 않았다.',
      ['한 참가자가 안내가 쉬웠다고 말했다']),
  ] },

  study('read-sentence-placement', 'Chọn vị trí cho một câu trong đoạn', 'Place a sentence in a paragraph', 'reading',
    'Kiểm tra câu ở cả trước và sau vị trí định chèn.',
    'Tìm cụm quay về đối tượng đã nói và dấu hiệu chuyển sang phần mới. Sau đó đọc lại hai câu kề bên. Một vị trí đúng vừa có đối tượng trước, vừa giúp câu sau tiếp tục tự nhiên.',
    [['앞 문장을 다시 읽습니다', 'Đọc lại câu trước.'], ['두 문장의 연결을 봅니다', 'Xem hai câu nối với nhau thế nào.'],
      ['책 나눔 행사에서는 읽은 책을 가져옵니다', 'Ở sự kiện chia sẻ sách, người ta mang sách đã đọc tới.'], ['이렇게 모인 책을 종류별로 정리합니다', 'Họ sắp xếp những cuốn sách được gom như vậy theo thể loại.']],
    [['이렇게 모인 책은 어떤 책입니까?', 'Những cuốn được gom như vậy là sách nào ạ?'], ['참가자들이 행사에 가져온 책입니다.', 'Là sách người tham gia mang tới sự kiện.']],
    ['Đặt 이렇게 모인 책 trước lời giải thích sách từ đâu tới', 'Giới thiệu sách được mang tới rồi mới nhắc lại bằng 이렇게 모인 책', 'Cụm nhắc lại cần một đối tượng đã xuất hiện.'],
    [['Cụm 이렇게 모인 책 tham chiếu gì?', 'Sách người tham gia mang tới', 'Sách thư viện vừa mua', 'Các thể loại chưa được nhắc', 'Câu ngay trước cho biết sách được mang đến sự kiện.'],
      ['Việc gì diễn ra trước khi phân loại?', 'Người tham gia mang sách đã đọc tới', 'Mọi người chọn nhóm thể loại', 'Sự kiện đã đóng cửa', 'Câu thứ ba làm mốc cho 이렇게 모인 책.']]),

  { ...study('write-custom-guide', 'Giải thích một tập quán cho người mới', 'Explain a custom to a newcomer', 'writing',
    'Giới thiệu tên, dịp thực hiện, các bước và ý nghĩa của một phong tục.',
    'Dùng câu mở để người mới biết tập quán là gì và diễn ra vào dịp nào. Sau đó nêu hành động theo thứ tự. Ở cuối đoạn, giải thích ý nghĩa và chỉ rõ những chi tiết có thể khác theo gia đình.',
    [['설날 풍습을 소개한다', 'Giới thiệu phong tục ngày Seollal.'], ['세배는 새해 인사다', 'Sebae là lời chúc năm mới.'],
      ['어른께 절을 하며 새해 인사를 드린다', 'Cúi lạy người lớn tuổi để chúc năm mới.'], ['어른들은 건강을 비는 덕담을 해 준다', 'Người lớn tuổi gửi lời chúc sức khỏe.']],
    [['모든 집에서 똑같이 합니까?', 'Mọi nhà đều làm giống nhau ạ?'], ['가족에 따라 인사하는 방식이 다를 수 있습니다.', 'Cách chúc có thể khác tùy gia đình.']],
    ['Mọi gia đình bắt buộc thực hiện theo một cách', 'Đây là một tập quán, cách thực hiện có thể khác giữa các gia đình', 'Giới thiệu việc thường làm và giữ phạm vi của nhận định.'],
    [['Sebae diễn ra trong dịp nào theo đoạn?', 'Dịp Seollal', 'Ngày khai giảng', 'Buổi họp cư dân thường kỳ', 'Câu đầu đặt ngữ cảnh là Seollal.'],
      ['Việc cúi lạy đi cùng mục đích gì?', 'Chúc năm mới người lớn tuổi', 'Đăng ký tham gia triển lãm', 'Hỏi đường tới điểm hẹn', 'Câu thứ ba nói rõ hành động đi cùng 새해 인사.']]),
  types: [
    writing('Nghe và gõ câu giới thiệu Sebae là lời chúc năm mới.', '세배는 새해 인사다', 'Câu định nghĩa trước khi giải thích hành động.'),
    writing('Điền “Cách chúc có thể khác tùy gia đình”. Dùng 가족에 따라, 인사하는 방식 và 다르다 với mẫu chỉ khả năng.',
      '가족에 따라 인사하는 방식이 다를 수 있다', '다만 mở phần lưu ý. Câu cần giữ ý có khác biệt ở từng gia đình.',
      '설날에는 어른께 새해 인사를 드리는 풍습이 있다. 다만 (㉠).', ['인사하는 방식은 가족에 따라 다를 수 있다']),
  ] },
];

type Item = ChoiceSpec | TypedSpec;
type Scene = readonly [transcript: string, gloss: string];
const listen = ([ko, vi]: Scene, decision: Parameters<typeof choice>[0]) => choice(decision, ko, vi);

const repairDesk: Scene = [
  '이번 토요일 공구 수리 모임은 주민 센터 주최로 열립니다. 물건을 가져오신 분은 먼저 일 층 입구에서 번호표를 받으십시오. 번호가 불리면 이 층 작업실로 올라오시면 됩니다. 물건 없이 구경하러 오시는 분은 바로 일 층 전시 공간을 이용하실 수 있습니다.',
  'Buổi sửa dụng cụ thứ Bảy do trung tâm cư dân tổ chức. Ai mang đồ cần nhận số ở lối vào tầng một trước. Khi số được gọi, lên phòng làm việc ở tầng hai. Ai chỉ tới xem có thể đi thẳng vào khu trưng bày tầng một.',
];
const coatExchange = '주민 모임은 옷을 서로 나누기 위해 교환 행사를 준비했다. 먼저 가져온 옷을 크기별로 나누었다. 그 뒤 옷을 올릴 상자를 배치하고, 각 상자에 옷의 크기를 표시했다. 참가자는 필요한 크기의 상자를 찾아 옷을 살펴보았다.';
const day33: readonly Item[] = [
  listen(repairDesk, ['Ai tổ chức buổi sửa đồ?', ['Trung tâm cư dân', 'Người mang đồ đến trước', 'Đội trưng bày tầng một', 'Người phụ trách phòng làm việc tầng hai'], '주민 센터 주최로 nêu đơn vị tổ chức.' ]),
  listen(repairDesk, ['물건을 가져온 사람은 먼저 무엇을 해야 합니까?', ['일 층에서 번호표를 받습니다', '이 층에 물건을 먼저 놓습니다', '전시물을 보고 번호를 고릅니다', '작업실에서 새 번호를 받습니다'], 'Bước đầu lấy số ở tầng một.' ]),
  listen(repairDesk, ['Người chỉ đến xem có thể đi thẳng tới đâu?', ['Khu trưng bày tầng một', 'Phòng làm việc tầng hai', 'Bàn phát số rồi lên tầng hai', 'Kho dụng cụ phía sau'], 'Câu cuối đưa hướng dẫn riêng cho người không mang đồ.' ]),
  writing('Viết “Khi số được gọi, xin lên phòng làm việc ở tầng hai”. Dùng 번호가 불리다, 이 층 và 작업실, văn phong trang trọng.', '번호가 불리면 이 층 작업실로 올라오십시오', 'Số được gọi là điều kiện để lên tầng hai.', undefined, ['번호가 불리면 2층 작업실로 올라오십시오']),
  choice(['Sau khi phân loại quần áo, họ làm gì?', ['Bố trí thùng rồi ghi kích cỡ lên thùng', 'Phát số ở cửa rồi cất quần áo', 'Để khách chọn đồ trước rồi mới phân loại', 'Đổi địa điểm tổ chức trước khi mở cửa'], '그 뒤 chuyển từ phân loại sang bố trí và ghi kích cỡ.'], coatExchange),
  choice(['행사를 준비한 목적을 고르십시오.', ['주민들이 옷을 서로 나누기 위해서', '옷을 크기와 관계없이 판매하기 위해서', '상자를 새로 만들기 위해서', '옷의 값을 정하기 위해서'], 'Câu đầu nêu mục đích là chia sẻ quần áo.'], coatExchange),
  writing('Điền “Đã ghi kích cỡ quần áo trên mỗi thùng”. Dùng 각 상자, 옷의 크기 và 표시하다, văn phong -다.', '각 상자에 옷의 크기를 표시했다', 'Câu giải thích vì sao khách tìm đúng thùng.', '옷을 크기별로 나누고 상자에 담았다. (㉠). 그래서 참가자는 맞는 상자를 쉽게 찾았다.'),
  choice(['Trong đoạn, mỗi thùng giúp khách tìm thông tin gì?', ['Kích cỡ quần áo', 'Giờ mở cửa', 'Tên người mang đồ', 'Vị trí xuất phát'], 'Nhãn trên thùng ghi kích cỡ.'], coatExchange),
  choice(['Đâu là thứ tự khớp với đoạn đọc?', ['Phân loại đồ → bố trí thùng → khách tìm đồ theo cỡ', 'Khách tìm đồ → ghi cỡ → phân loại', 'Ghi cỡ → khách tìm đồ → bố trí thùng', 'Bố trí thùng → khách chọn → phân loại đồ'], 'Các mốc 먼저 và 그 뒤 dẫn theo trình tự chuẩn bị rồi sử dụng.'], coatExchange),
  writing('Viết “Mọi người trước tiên phân loại quần áo theo kích cỡ”. Dùng 먼저, 옷 và 크기, kết thúc bằng -다.', '먼저 옷을 크기별로 나누었다', '크기별로 chỉ cách phân loại theo kích cỡ.', undefined, ['먼저 옷을 크기별로 나눴다']),
];

const eveningFilm: Scene = [
  '지난 금요일에는 마을 회관에서 짧은 영화를 두 편 상영했습니다. 첫 번째 영화는 회관 앞에서 봤지만, 비가 조금 와서 두 번째 영화는 회관 안에서 봤습니다. 상영 뒤에 참가자들의 소감을 들었습니다. 지수 씨는 안에서 보니 대사가 잘 들렸다고 했지만, 민호 씨는 처음처럼 밖에서 보는 것이 더 좋았다고 했습니다.',
  'Thứ Sáu trước, hội quán khu phố chiếu hai phim ngắn. Phim đầu chiếu trước hội quán, phim thứ hai chuyển vào trong vì mưa nhẹ. Sau buổi chiếu có hỏi cảm nghĩ. Jisu nói trong nhà dễ nghe thoại, Minho lại thích xem ngoài trời như lúc đầu.',
];
const greetingSession = '문화관에서 설날 풍습을 소개하는 시간이 열렸다. 진행자는 어른께 절하며 새해 인사를 드리는 세배를 먼저 보여 주었다. 이어서 어른이 어린 사람에게 해 줄 수 있는 덕담을 소개했다. 참가자들은 두 역할을 바꾸어 연습했다. 진행자는 실제로는 가족에 따라 인사하는 방식이 다를 수 있다고 덧붙였다.';
const day34: readonly Item[] = [
  listen(eveningFilm, ['Vì sao phim thứ hai được chuyển vào trong?', ['Vì trời mưa nhẹ', 'Vì phim thứ nhất bị hủy', 'Vì ngoài trời không có khán giả', 'Vì Minho yêu cầu chuyển'], 'Câu hai nêu mưa là lý do.' ]),
  listen(eveningFilm, ['지수 씨의 소감으로 맞는 것을 고르십시오.', ['안에서 보니 대사가 잘 들렸습니다', '밖에서 보는 편이 더 좋았습니다', '두 영화가 모두 회관 안에서 열렸습니다', '두 번째 영화는 소리가 나지 않았습니다'], 'Jisu nhận xét dễ nghe lời thoại khi xem trong nhà.' ]),
  listen(eveningFilm, ['Chi tiết nào là sự kiện, có thể đối chiếu từ lịch chiếu?', ['Đã chiếu hai bộ phim ngắn', 'Xem trong nhà dễ nghe hơn', 'Xem ngoài trời thú vị hơn', 'Mọi người muốn học làm phim'], 'Số lượng phim là điều được báo cáo. Các đánh giá thuộc về người tham dự.' ]),
  writing('Viết “Một người tham gia nói rằng nghe rõ lời thoại”. Dùng 한 참가자, 대사, 들리다 và văn phong -다.', '한 참가자는 대사가 잘 들렸다고 말했다', 'Dẫn lại nhận xét của một người.', undefined, ['한 참가자가 대사가 잘 들렸다고 말했다']),
  choice(['Người hướng dẫn làm gì trước tiên?', ['Làm mẫu sebae', 'Đổi ngay vai cho người học', 'Cho khách tự nhận xét', 'Hướng dẫn người lớn chúc lại trước'], 'Câu hai nêu việc làm mẫu với 먼저.'], greetingSession),
  choice(['두 역할이 가리키는 내용을 고르십시오.', ['새해 인사를 하는 역할과 덕담을 하는 역할', '행사를 예약하는 역할과 표를 받는 역할', '기록을 읽는 역할과 영화 대사를 듣는 역할', '풍습을 읽는 역할과 교실을 청소하는 역할'], 'Hai vai đến từ hai câu trước: người chúc năm mới và người gửi lời chúc lại.'], greetingSession),
  writing('Điền “Người tham gia đã đổi vai để tập”. Dùng 참가자, 역할 và 바꾸어 연습하다.', '참가자들은 역할을 바꾸어 연습했다', 'Đoạn kể bước tập sau khi đã xem hướng dẫn.', '진행자는 새해 인사와 덕담을 차례로 보여 주었다. (㉠). 그 뒤에 궁금한 점을 물었다.', ['참가자들은 역할을 바꿔 연습했다']),
  choice(['Câu cuối bổ sung điều gì?', ['Cách chúc thực tế có thể khác theo gia đình', 'Ai cũng phải làm đúng một mẫu', 'Chỉ khách nước ngoài phải tập cả hai vai', 'Lời chúc đã được bỏ khỏi phong tục'], '가족에 따라 cho thấy có thể khác giữa các nhà.'], greetingSession),
  choice(['Câu nào giữ đúng phạm vi sự kiện trong đoạn?', ['Buổi giới thiệu ở trung tâm có phần tập đổi vai', 'Tất cả gia đình Hàn Quốc đều đổi vai khi lễ Tết', 'Tiết học thứ hai bắt buộc cho mọi người', 'Người tham gia tự chọn bỏ nghi thức sau buổi học'], 'Việc đổi vai xảy ra trong buổi tập ở trung tâm.'], greetingSession),
  writing('Viết “Người hướng dẫn làm mẫu trước”. Dùng 진행자, 먼저 và 시범을 보이다, văn phong -다.', '진행자는 먼저 시범을 보였다', 'Giữ đúng người làm mẫu và thứ tự.', undefined, ['진행자가 먼저 시범을 보였다']),
];

const exchangeVisit: Scene = [
  '책을 나누는 자리에서는 입구와 출구의 동선을 따로 두었습니다. 책을 가져온 분은 왼쪽에서 책을 맡기고 오른쪽에서 가져갈 책을 고릅니다. 처음 온 은지 씨는 들어가는 길과 나오는 길이 나뉘어 있어서 걷기 편했다는 소감을 전했습니다. 주최 측은 다음번에도 이 배치를 써 볼 계획입니다.',
  'Buổi chia sẻ sách bố trí đường vào và ra riêng. Ai mang sách thì gửi bên trái rồi chọn sách lấy bên phải. Eunji tới lần đầu, nói đi lại thuận tiện nhờ lối được tách. Ban tổ chức dự định thử dùng cách bố trí này lần tới.',
];
const welcomePath = '마을 센터는 새 주민과 오래전부터 살던 주민의 교류를 위해 골목 산책을 마련했다. (가) 출발 전에 참가자에게 두 갈래 길이 표시된 지도를 주었다. (나) 참가자들은 그 기준에 따라 인원이 많으면 짧은 길을, 적으면 긴 길을 택했다. (다) 걷기를 마친 사람들은 회관으로 돌아와 차를 마셨다. (라)';
const day35: readonly Item[] = [
  listen(exchangeVisit, ['Người mang sách để sách ở bên nào?', ['Bên trái', 'Bên phải', 'Cạnh cửa ra', 'Giữa phòng đọc'], '왼쪽 đi với 맡기다, tức gửi lại sách.' ]),
  listen(exchangeVisit, ['은지 씨가 전한 소감으로 맞는 것을 고르십시오.', ['들어가는 길과 나오는 길이 달라 걷기 편했습니다', '한쪽 입구가 막혀 책을 가져갈 수 없었습니다', '오른쪽에서만 책을 맡겨야 했습니다', '다음에는 배치를 바꾸지 않기로 했습니다'], 'Eunji nhận xét riêng về sự thuận tiện khi đi lại.' ]),
  choice(['Câu nào nêu riêng cảm nghĩ của một vị khách?', ['처음 온 참가자는 길을 찾기 쉬웠다고 말했다', '행사에는 입구가 두 곳 있었다', '참가자들은 입구에서 지도를 받았다', '주민 센터에서 행사를 열었다'], 'Câu có người đánh giá và lời được dẫn lại.' ]),
  writing('Viết “Chúng tôi dự định thử dùng cách bố trí này vào lần sau”. Dùng 이 배치, mốc lần tới, 쓰다 và 계획, văn phong -다.', '이 배치는 다음번에도 써 볼 계획이다', 'Giữ mốc lần sau và cách nói dự định.', undefined, ['이 배치는 다음번에도 사용할 계획이다']),
  choice(['Mục đích chính của buổi đi bộ là gì?', ['Để cư dân mới và cũ giao lưu', 'Để đo chính xác độ dài hai tuyến', 'Để mở quán trà mới trong xóm', 'Để phát tờ rơi quảng cáo nhà'], 'Câu đầu nêu mục đích 교류.'], welcomePath),
  choice(['문장 “지도를 펼치자 담당자가 인원수에 맞는 길을 고르는 기준을 알려 주었다.”가 들어갈 곳을 고르십시오.', ['(나)', '(가)', '(다)', '(라)'], 'Đặt sau bước phát bản đồ và ngay trước 그 기준, cụm nhắc lại tiêu chí vừa được hướng dẫn.'], welcomePath),
  writing('Điền “Người tham gia nhận một bản đồ trước khi xuất phát”. Dùng 참가자, 출발 전에 và 지도를 받다.', '참가자들은 출발 전에 지도를 받았다', 'Câu trước làm mốc cho hướng dẫn chọn đường ở câu sau.', '주민 센터에서 골목 산책 행사를 준비했다. (㉠). 지도에는 길이 두 개 표시되어 있었다.', ['참가자들은 출발 전에 지도를 한 장 받았다']),
  choice(['Nếu có nhiều người, họ chọn đường nào?', ['Đường ngắn', 'Đường dài', 'Đường chưa có trên bản đồ', 'Phải đi cả hai đường'], '인원이 많으면 gắn với 짧은 길.'], welcomePath),
  choice(['Việc gì diễn ra sau khi đi bộ?', ['Quay về hội quán uống trà', 'Đi tới chỗ gửi sách', 'Chọn lại tuyến trước khi xuất phát', 'Nhận bản đồ lần đầu'], 'Câu cuối nói cư dân quay về rồi uống trà.'], welcomePath),
  writing('Viết “Đi bộ xong thì về hội quán”. Dùng 걷기, 마치다, 회관 và mẫu hành động sau khi kết thúc.', '걷기를 마친 뒤 회관으로 돌아왔다', 'Kết thúc đi bộ trước rồi mới quay về.', undefined, ['걷기를 마친 뒤에 회관으로 돌아왔다']),
];

const maker: Scene = [
  '이번 주말 마을 공방 주최로 우산 수리 행사가 열립니다. 물건을 고치려면 우산을 들고 공방 뒤뜰의 접수대로 오십시오. 수리 모습을 보기만 하는 분은 뒤뜰 오른쪽에 서시면 됩니다. 지난 행사에 참가한 한 주민은 다른 사람의 우산을 직접 고치는 모습을 보는 것이 인상 깊었다고 말했습니다.',
  'Cuối tuần này xưởng khu phố có buổi sửa ô. Ai cần sửa ô hãy mang ô tới bàn tiếp nhận ở sân sau. Ai chỉ xem có thể đứng bên phải sân sau. Một cư dân từng dự nói họ ấn tượng khi thấy người khác trực tiếp sửa ô.',
];
const readingRoom = '도서관은 어린이 동화 읽기 모임을 열었다. (가) 이 책자에는 이야기가 끝난 뒤 아이와 질문을 나누는 방법이 적혀 있었다. (나) 담당자는 동화를 다 읽은 뒤에 먼저 질문 한 개를 소개했다. (다) 이어서 보호자와 아이가 둘씩 앉아 서로 질문을 나누었다. (라) 이 활동은 십 분 뒤에 끝났다.';
const kiteNote = '마을 축제에서 연을 날리는 체험이 열렸다. 처음 온 참가자들은 색종이와 실을 받아 작은 연을 만들었다. 진행자는 연을 날리기 전에 안전 거리를 두라고 안내했다. 그 뒤 아이와 어른이 함께 넓은 마당으로 나갔다. 한 보호자는 아이가 어른과 같은 일을 할 수 있어서 좋았다고 말했다.';
const kiteOrder = '㉠ 작은 연을 만들었다. ㉡ 넓은 마당으로 나갔다. ㉢ 안전 거리를 두라는 안내를 받았다.';
const cultureFair: Scene = [
  '이번 달 다문화 모임에서는 여러 나라의 새해 풍습을 소개했습니다. 첫 순서에는 설날에 어른께 인사하는 세배를 담은 영상 상영이 있었습니다. 둘째 순서에는 참가자들이 이미 알고 있는 새해 덕담을 적어 서로 읽었습니다. 진행자는 가족이나 지역에 따라 풍습이 달라질 수 있으므로 자기 경험을 기준으로 설명해 달라고 했습니다.',
  'Buổi giao lưu tháng này giới thiệu phong tục năm mới ở nhiều nước. Phần đầu chiếu video về sebae, cách chào người lớn tuổi dịp Seollal. Phần hai người dự viết lời chúc năm mới mình biết rồi đọc cho nhau. Người hướng dẫn nói tập quán có thể khác tùy nhà hoặc vùng và đề nghị mọi người dựa vào trải nghiệm của mình.',
];
const teaGreeting = '센터의 설날 수업은 세배를 처음 보는 사람을 대상으로 했다. 안내자는 먼저 새해 인사를 드리는 모습을 보여 주었다. 그다음 덕담을 듣는 역할과 덕담을 해 주는 역할로 나누어 연습했다. 센터는 다음 달에 다른 명절 풍습도 소개할 예정이지만 날짜는 아직 정하지 않았다.';

const checkpoint: readonly Item[] = [
  listen(maker, ['우산을 고치고 싶은 사람은 어디로 가야 합니까?', ['뒤뜰 접수대', '앞뜰 전시장', '뒤뜰 오른쪽 관람 자리', '마을 회관 이 층'], 'Người cần sửa ô đến bàn tiếp nhận ở sân sau.' ]),
  listen(maker, ['Người tới xem được hướng dẫn đứng ở đâu?', ['Bên phải sân sau', 'Bên ngoài xưởng', 'Bên trái bàn tiếp nhận', 'Trong phòng họp tầng hai'], 'Câu ba nêu vị trí bên phải sân sau cho người chỉ xem.' ]),
  writing('Điền “Xin hãy tới bàn tiếp nhận cùng chiếc ô”. Dùng 우산, 접수대 và động từ chỉ dẫn, văn phong trang trọng.', '우산을 들고 접수대로 오십시오', 'Câu chỉ dẫn giữ vật cần mang và đích đến.', '수리가 필요한 분께 알려 드립니다. (㉠). 구경만 하시는 분은 옆으로 가시면 됩니다.', ['우산을 들고 접수대로 와 주십시오']),
  listen(maker, ['Thông tin nào là ấn tượng cá nhân?', ['Thấy người khác trực tiếp sửa ô rất ấn tượng', 'Sự kiện sẽ mở cuối tuần', 'Quầy tiếp nhận ở sân sau', 'Người xem đứng bên phải'], 'Câu cuối dẫn lời của một cư dân.' ]),
  choice(['문장 “도서관은 입구에서 안내 책자를 나누어 주었다.”가 들어갈 곳을 고르십시오.', ['(가)', '(나)', '(다)', '(라)'], '이 책자 cần có đối tượng trước đó. Câu chèn giới thiệu 책자 rồi mới giải thích nội dung.'], readingRoom),
  choice(['이 책자에 적힌 내용은 무엇입니까?', ['아이와 질문을 나누는 방법', '모임에서 책을 빌리는 절차', '읽을 동화의 전체 줄거리', '보호자가 책을 사는 방법'], 'Ngay sau 이 책자 là nội dung cách trao đổi câu hỏi với trẻ.'], readingRoom),
  writing('Viết “Sau khi đọc xong truyện, người phụ trách đã giới thiệu một câu hỏi”. Dùng 동화, 다 읽다, 담당자 và 질문 하나.', '동화를 다 읽은 뒤에 담당자는 질문 하나를 소개했다', 'Đọc hết truyện trước rồi mới giới thiệu câu hỏi.', undefined, ['담당자는 동화를 다 읽은 뒤에 질문 하나를 소개했다']),
  choice(['Cụm 이 활동 ở câu cuối chỉ hoạt động nào?', ['Người lớn và trẻ ngồi theo cặp rồi trao đổi câu hỏi', 'Phát sách hướng dẫn ở lối vào', 'Đọc toàn bộ truyện trước giờ họp', 'Mua truyện cho trẻ'], 'Câu ngay trước mô tả hoạt động trao đổi giữa phụ huynh và trẻ.'], readingRoom),
  writing('Điền ý “Sau đó mọi người cùng ra sân rộng”. Dùng 그 뒤, 함께, 넓은 마당 và 나가다, văn phong -다.', '그 뒤 함께 넓은 마당으로 나갔다', 'Đoạn chuyển từ nghe lưu ý an toàn sang bước ra sân.', '진행자는 안전 거리를 안내했다. (㉠). 마당에서 처음으로 연을 날렸다.', ['그 뒤에 함께 넓은 마당으로 나갔다']),
  choice(['Đâu là thứ tự phù hợp với đoạn đọc?', ['㉠ → ㉢ → ㉡', '㉠ → ㉡ → ㉢', '㉡ → ㉠ → ㉢', '㉢ → ㉡ → ㉠'], 'Đoạn kể làm diều, nghe 안내 khoảng cách rồi mới bước ra sân.'], `${kiteNote}\n\n${kiteOrder}`),
  choice(['보호자의 소감으로 맞는 것을 고르십시오.', ['아이가 어른과 같은 활동을 할 수 있어서 좋았다', '다른 참가자가 너무 빨리 마당에 나갔다', '행사가 평소보다 늦게 끝났다', '아이들이 색종이를 가져오지 않았다'], 'Câu cuối dẫn ý riêng của một phụ huynh.'], kiteNote),
  writing('Viết “Người hướng dẫn nhắc phải giữ khoảng cách an toàn”. Dùng 진행자, 안전 거리, 두다 và 안내하다.', '진행자는 안전 거리를 두라고 안내했다', '두라고 truyền lại nội dung lời hướng dẫn.', undefined, ['진행자가 안전 거리를 두라고 안내했다']),
  listen(cultureFair, ['Phần đầu của buổi giao lưu có gì?', ['Chiếu video về sebae dịp Seollal', 'Viết phiếu đăng ký học lễ hội', 'Đọc tất cả lời chúc trước khi tập', 'Bàn chuyện lần sau đổi địa điểm'], '첫 순서 đi với chiếu video về sebae.' ]),
  listen(cultureFair, ['둘째 순서에 참가자들이 하기로 한 것은 무엇입니까?', ['알고 있는 새해 덕담을 써서 서로 읽기', '어른께 직접 세배를 세 번 하기', '가족마다 같은 인사말을 정하기', '다음 모임의 장소를 결정하기'], 'Ở phần hai người tham gia viết lời chúc mình biết rồi đọc cho nhau.' ]),
  writing('Viết “Tùy gia đình hoặc khu vực mà phong tục có thể khác nhau”. Dùng 가족이나 지역, 풍습 và mẫu chỉ khả năng.', '가족이나 지역에 따라 풍습이 다를 수 있다', 'Giữ đúng phạm vi gia đình hoặc khu vực.', undefined, ['풍습은 가족이나 지역에 따라 다를 수 있다']),
  choice(['이 수업의 대상을 고르십시오.', ['세배를 처음 보는 사람', '다른 명절 풍습을 이미 전부 설명한 사람', '센터에서 덕담을 가르친 사람', '새해 모임의 날짜를 정하는 사람'], 'Câu đầu ghi đối tượng là người mới biết sebae.'], teaGreeting),
  choice(['Sau khi xem mẫu chúc năm mới, người học làm gì?', ['Chia vai chúc và nhận lời chúc để tập', 'Đăng ký giờ học của tháng sau', 'Viết lại danh sách người dự', 'Tự đoán ngày diễn ra sự kiện tới'], 'Câu ba định rõ bước thực hành theo vai.'], teaGreeting),
  choice(['Điều nào về buổi tiếp theo vẫn chưa được quyết định?', ['Ngày giới thiệu phong tục khác', 'Đối tượng của lớp đã diễn ra', 'Việc dùng hai vai trong lớp trước', 'Phong tục đầu tiên đã giới thiệu'], 'Câu cuối nói ngày chưa chốt.'], teaGreeting),
  writing('Điền “Ngày cụ thể vẫn chưa được quyết định”. Dùng 구체적인 날짜 và 정하다 dạng bị động, văn phong -다.', '구체적인 날짜는 아직 정해지지 않았다', 'Câu nêu tình trạng chưa chốt ngày, không tự đặt mốc.', '센터는 다음 달에도 다른 풍습을 소개할 계획이다. 다만 (㉠).', ['아직 구체적인 날짜는 정해지지 않았다']),
  listen(cultureFair, ['Người hướng dẫn muốn người tham dự dựa vào đâu khi giải thích?', ['Trải nghiệm của chính mình', 'Một quy tắc giống nhau cho mọi gia đình', 'Một bảng tỷ lệ theo từng khu phố', 'Bài viết của người tham dự năm trước'], 'Câu cuối xin lấy trải nghiệm cá nhân làm căn cứ.' ]),
];

const patterns = [
  '먼저 / 그다음 và N에서 để nối hành động với đúng nơi thực hiện.',
  '먼저 / 그 뒤에 để nhận ra thứ tự chuẩn bị và kết quả.',
  'N은 A/V-다고 했다 để dẫn cảm nghĩ của người phát biểu.',
  '이런 N / 그 N để chỉ lại đối tượng đã nhắc đến.',
  '먼저 N에서 V-습니다. 그다음 N으로 갑니다. Viết từng bước rõ nơi và việc.',
  '한 참가자는 …다고 말했다 để giữ đúng phạm vi của nhận xét.',
  '이 N → 대상 확인. Đọc xem đối tượng đã xuất hiện và câu sau còn nối được không.',
  '풍습 소개 → 순서 → 의미. Giới thiệu tập quán, trình tự và ý nghĩa cho người mới.',
];
const assessments = prepareGradeThreeAssessments(33, [day33, day34, day35, checkpoint]);
const findEvidence = 'Khi gặp một câu mới, hãy dừng một nhịp và tìm thông tin làm căn cứ.';
const keepScope = 'Câu tóm tắt phải giữ đúng mốc và nguồn.';
const readTime = 'So từng mốc trước khi suy ra tình trạng hiện tại.';
const compareBoth = 'Tìm cả hai vế rồi mới chọn đáp án.';
const explanations = [
  [readTime, keepScope], [readTime, compareBoth], [keepScope, findEvidence], [compareBoth, keepScope],
  [readTime, keepScope, compareBoth], [keepScope, findEvidence], [readTime, compareBoth], [readTime, keepScope, findEvidence],
];

export default buildTopikUnit({
  file: 'languages/ko/src/content/topik3/u9.ts', authoredAt: '2026-12-15T00:00:00.000Z',
  stageId: 'ko:stage:topik3', id: unitId, prefix, order: 9, startDay: 33,
  title: 'Sự kiện và sinh hoạt cộng đồng', en: 'Events and community life',
  goals: [
    'Nghe chỉ dẫn và tách điều đã diễn ra khỏi cảm nghĩ của một người tham gia.',
    'Sắp xếp câu, chọn vị trí chèn và theo dõi đối tượng được nhắc lại trong đoạn.',
    'Viết hướng dẫn theo trình tự và giải thích một tập quán cho người mới.',
  ],
  specs: lessons.map((lesson, index) => ({ ...lesson, lectureIntro: 'Nghe mẫu rồi đọc theo.', lecture: lectureWithReview(explanations[index]!.join(' ')) })),
  assessment: assessments, vocabulary: gradeThreeVocabulary(9),
  narrationChunks: text => text.split('\n\n').flatMap(splitLecture),
  grammar: lessons.map((lesson, i) => ({
    id: `ko:grammar:${prefix}-${lesson.slug}`, unitId, lessonSlug: `${prefix}-${lesson.slug}`,
    pattern: patterns[i]!, forms: [], gloss: { vi: lesson.goal },
  })),
});
