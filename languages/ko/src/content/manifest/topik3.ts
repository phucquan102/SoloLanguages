import type { Topik1VocabRow } from './topik1.ts';

type Word = readonly [romanization: string, hangul: string, gloss: string, example: string, translation: string, pronunciation?: string];
const groups: readonly (readonly [unit: number, slug: string, words: readonly Word[]])[] = [
  [1, 'report-updates', [
    ['geunhwang', '근황', 'tình hình gần đây', '친구의 근황을 물었어요.', 'Tôi hỏi thăm tình hình gần đây của bạn.'],
    ['dongmun', '동문', 'người từng học cùng trường', '오랜만에 동문을 만났어요.', 'Lâu rồi tôi mới gặp một người từng học cùng trường.'],
    ['unyeongjin', '운영진', 'ban điều hành, nhóm phụ trách', '운영진이 시간을 정했어요.', 'Ban điều hành đã chốt giờ.', '우녕진'],
    ['chamseokja', '참석자', 'người tham dự', '참석자에게 장소를 알렸어요.', 'Tôi đã báo địa điểm cho người tham dự.', '참석짜'],
  ]],
  [1, 'report-details', [
    ['chamgabi', '참가비', 'phí tham gia', '참가비가 조금 비싸요.', 'Phí tham gia hơi cao.'],
    ['jeopsucheo', '접수처', 'nơi hoặc quầy tiếp nhận hồ sơ', '접수처에 신청서를 냈어요.', 'Tôi đã nộp đơn tại nơi tiếp nhận.', '접쑤처'],
    ['damdangja', '담당자', 'người phụ trách', '담당자에게 물었어요.', 'Tôi đã hỏi người phụ trách.'],
    ['hoesin', '회신', 'thư hoặc tin phản hồi', '회신을 기다리고 있어요.', 'Tôi đang chờ thư phản hồi.'],
  ]],
  [2, 'report-questions', [
    ['hubo', '후보', 'lựa chọn đang được cân nhắc', '후보가 두 곳입니다.', 'Có hai địa điểm đang được cân nhắc.'],
    ['joyul', '조율', 'việc điều phối để các bên thống nhất', '시간 조율이 필요합니다.', 'Cần điều phối thời gian.'],
    ['seolmun', '설문', 'phiếu hoặc cuộc khảo sát', '설문에 답해 주세요.', 'Vui lòng trả lời khảo sát.'],
  ]],
  [2, 'relay-suggestions', [
    ['byeongyeongan', '변경안', 'phương án thay đổi', '변경안을 검토하고 있습니다.', 'Chúng tôi đang xem xét phương án thay đổi.'],
    ['daegwan', '대관', 'việc thuê hoặc mượn địa điểm tổ chức', '강당 대관이 가능합니다.', 'Có thể đăng ký thuê hội trường.'],
    ['yeongi', '연기', 'việc hoãn sang thời điểm sau', '행사 연기를 요청했습니다.', 'Họ đã đề nghị hoãn sự kiện.'],
  ]],
  [3, 'exchange-conditions', [
    ['gaebong', '개봉', 'việc mở bao bì hoặc niêm phong', '개봉 여부를 확인하십시오.', 'Vui lòng kiểm tra xem hàng đã mở gói chưa.'],
    ['haja', '하자', 'lỗi, khiếm khuyết của sản phẩm', '제품에 하자가 있습니다.', 'Sản phẩm có lỗi.'],
  ]],
  [3, 'read-return-policy', [
    ['bullyangpum', '불량품', 'sản phẩm lỗi', '불량품은 새 제품으로 바꿔 드립니다.', 'Chúng tôi đổi hàng lỗi sang sản phẩm mới.'],
    ['byeonsim', '변심', 'việc đổi ý', '단순 변심으로 인한 반품입니다.', 'Đây là trường hợp trả hàng do đổi ý.'],
  ]],
  [3, 'hear-service-steps', [
    ['sugeo', '수거', 'việc đến lấy hoặc thu gom hàng', '수거 날짜는 문자로 알려 드립니다.', 'Chúng tôi báo ngày đến lấy hàng qua tin nhắn.'],
    ['jeolcha', '절차', 'thủ tục, trình tự xử lý', '환불 절차를 안내해 드리겠습니다.', 'Chúng tôi sẽ hướng dẫn thủ tục hoàn tiền.'],
    ['cheori', '처리', 'việc xử lý', '처리 상황을 확인했습니다.', 'Tôi đã kiểm tra tình trạng xử lý.'],
  ]],
  [3, 'request-exchange', [
    ['gumaecheo', '구매처', 'nơi mua hàng', '구매처에 교환이 가능한지 물었습니다.', 'Tôi hỏi nơi mua xem có đổi được hàng không.'],
    ['jeungbing', '증빙', 'việc chứng minh bằng giấy tờ, chứng từ', '증빙 서류를 보내 주십시오.', 'Vui lòng gửi giấy tờ chứng minh.'],
  ]],
  [3, 'report-defect', [
    ['cheombu', '첨부', 'việc đính kèm', '사진 첨부가 필요합니다.', 'Cần đính kèm ảnh.'],
  ]],
  [4, 'explain-cause', [
    ['sumyeon', '수면', 'giấc ngủ, việc ngủ', '수면 시간이 평소보다 짧았어요.', 'Tôi ngủ ít hơn thường lệ.'],
    ['subun', '수분', 'lượng nước, độ ẩm', '쉬는 동안 수분을 보충했어요.', 'Tôi bổ sung nước trong lúc nghỉ.'],
  ]],
  [4, 'read-advice', [
    ['jase', '자세', 'tư thế', '앉은 자세를 바꿔 보세요.', 'Hãy thử thay đổi tư thế ngồi.'],
    ['gwonjang', '권장', 'việc khuyến khích, khuyến nghị', '권장 사항을 읽어 보세요.', 'Hãy đọc những điều được khuyến nghị.'],
  ]],
  [4, 'hear-routine', [
    ['chwichim', '취침', 'việc đi ngủ', '취침 시간이 늦어졌어요.', 'Giờ đi ngủ đã muộn hơn.'],
    ['jipjungnyeok', '집중력', 'khả năng tập trung', '오후에는 집중력이 떨어졌어요.', 'Khả năng tập trung giảm vào buổi chiều.', '집쭝녁'],
  ]],
  [4, 'read-before-after', [
    ['hoebok', '회복', 'việc hồi phục', '쉬고 나서 회복이 빨라졌어요.', 'Sau khi nghỉ, tôi hồi phục nhanh hơn.'],
    ['gangyeok', '간격', 'khoảng cách hoặc khoảng thời gian giữa hai mốc', '쉬는 시간의 간격을 정했어요.', 'Tôi chốt khoảng thời gian giữa các lần nghỉ.'],
  ]],
  [5, 'hear-interruption', [
    ['chago', '착오', 'sự nhầm lẫn, sai sót do hiểu nhầm', '시간을 확인하는 과정에서 착오가 있었어요.', 'Đã có nhầm lẫn lúc kiểm tra giờ.'],
    ['honseon', '혼선', 'sự rối loạn do thông tin không thống nhất', '서로 다른 안내 때문에 혼선이 생겼어요.', 'Các hướng dẫn khác nhau gây rối.'],
  ]],
  [5, 'read-timeline', [
    ['bunsil', '분실', 'việc đánh mất đồ', '카드 분실 사실을 바로 알렸어요.', 'Tôi báo ngay việc mất thẻ.'],
    ['bokgu', '복구', 'việc khôi phục', '파일 복구가 끝나면 연락해 주세요.', 'Vui lòng liên hệ khi khôi phục xong tệp.'],
  ]],
  [5, 'hear-unexpected-cause', [
    ['nurak', '누락', 'việc thiếu sót, bỏ sót', '명단에서 이름 누락이 확인됐어요.', 'Đã xác nhận một cái tên bị bỏ sót trong danh sách.'],
    ['sujeongbon', '수정본', 'bản đã chỉnh sửa', '수정본을 다시 보내 드렸어요.', 'Tôi đã gửi lại bản đã chỉnh sửa.'],
  ]],
  [5, 'read-problem-response', [
    ['gyeongwi', '경위', 'diễn biến dẫn đến một sự việc', '문제가 생긴 경위를 설명했어요.', 'Tôi giải thích diễn biến dẫn đến vấn đề.'],
    ['jaebal', '재발', 'việc tái diễn', '같은 실수의 재발을 막기로 했어요.', 'Chúng tôi quyết định ngăn lỗi tương tự tái diễn.'],
  ]],
  [6, 'hear-notice', [
    ['tongje', '통제', 'việc kiểm soát hoặc hạn chế ra vào, lưu thông', '입구 통제가 저녁까지 계속됩니다.', 'Việc hạn chế ra vào ở lối vào kéo dài tới tối.'],
    ['jeongbi', '정비', 'việc bảo trì hoặc chỉnh trang', '산책로 정비가 끝났습니다.', 'Việc chỉnh trang đường đi bộ đã hoàn tất.'],
  ]],
  [6, 'read-public-notice', [
    ['jaegae', '재개', 'việc mở lại hoặc tiếp tục hoạt động', '수업 재개 날짜는 다음 주에 알립니다.', 'Tuần sau sẽ thông báo ngày mở lớp trở lại.'],
    ['sihaeng', '시행', 'việc triển khai, thi hành', '새 규칙의 시행 날짜를 확인했습니다.', 'Tôi đã kiểm tra ngày bắt đầu áp dụng quy định mới.'],
  ]],
  [6, 'hear-short-report', [
    ['bodo', '보도', 'tin hoặc việc đưa tin', '지역 방송의 보도를 들었습니다.', 'Tôi nghe bản tin của đài địa phương.'],
    ['jipgye', '집계', 'việc thống kê, tổng hợp số liệu', '이번 집계는 토요일 자료만 포함합니다.', 'Lượt thống kê này chỉ gồm dữ liệu thứ Bảy.'],
  ]],
  [6, 'read-headline', [
    ['jeongjeong', '정정', 'việc đính chính thông tin', '신문에서 날짜 정정 안내를 냈습니다.', 'Tờ báo đăng thông báo đính chính ngày.'],
    ['chusan', '추산', 'việc ước tính số lượng', '이 수치는 담당 기관의 추산입니다.', 'Con số này là ước tính của cơ quan phụ trách.'],
  ]],
  [7, 'hear-stance', [
    ['seonho', '선호', 'sự ưa thích, thiên về một lựa chọn', '설문에서 저녁 시간대에 대한 선호가 높았어요.', 'Khảo sát cho thấy nhiều người thích khung giờ tối.'],
    ['gyeonhae', '견해', 'quan điểm, cách nhìn về một vấn đề', '두 사람의 견해가 조금 달랐어요.', 'Quan điểm của hai người hơi khác nhau.'],
  ]],
  [7, 'read-reasons', [
    ['geungeo', '근거', 'căn cứ để đưa ra nhận định', '그 의견의 근거를 확인했어요.', 'Tôi đã kiểm tra căn cứ của ý kiến đó.'],
    ['hyoyul', '효율', 'hiệu suất, mức độ hiệu quả so với công sức hoặc thời gian', '일을 나누면 시간 사용의 효율이 높아져요.', 'Chia việc giúp sử dụng thời gian hiệu quả hơn.'],
  ]],
  [7, 'hear-claim-example', [
    ['sarye', '사례', 'trường hợp cụ thể dùng để minh họa', '비슷한 사례를 하나 더 소개했어요.', 'Tôi giới thiệu thêm một trường hợp tương tự.'],
    ['jipjungdo', '집중도', 'mức độ tập trung', '활동 시간에 따라 집중도가 달랐어요.', 'Mức độ tập trung khác nhau tùy thời lượng hoạt động.'],
  ]],
  [7, 'read-counterpoint', [
    ['ballon', '반론', 'ý kiến phản bác hoặc lập luận ngược lại', '제안에 대한 반론도 함께 들었어요.', 'Tôi cũng nghe ý kiến phản bác đề xuất.'],
    ['jeolchungan', '절충안', 'phương án dung hòa các ý kiến khác nhau', '두 팀이 받아들일 수 있는 절충안을 찾았어요.', 'Chúng tôi tìm được phương án dung hòa mà hai đội đều có thể chấp nhận.'],
  ]],
  [8, 'hear-survey-scope', [
    ['eungdapja', '응답자', 'người trả lời khảo sát', '응답자가 모두 백 명이었어요.', 'Có tổng cộng một trăm người trả lời.'],
    ['danwi', '단위', 'đơn vị dùng để đếm hoặc đo', '숫자 옆의 단위를 먼저 확인하세요.', 'Hãy kiểm tra đơn vị bên cạnh con số trước.'],
  ]],
  [8, 'read-compare-rates', [
    ['biyul', '비율', 'tỷ lệ của một phần so với toàn bộ', '전자 자료를 고른 비율이 높았어요.', 'Tỷ lệ chọn tài liệu điện tử cao.'],
    ['gyeokcha', '격차', 'chênh lệch giữa các nhóm hoặc giá trị', '두 집단의 격차가 줄었어요.', 'Chênh lệch giữa hai nhóm đã giảm.'],
  ]],
  [8, 'hear-change', [
    ['hangmok', '항목', 'mục trong bảng, khảo sát hoặc danh sách', '이 항목은 이용 시간을 묻습니다.', 'Mục này hỏi về thời gian sử dụng.'],
    ['pyobon', '표본', 'mẫu được chọn để khảo sát', '이번 조사는 성인 백 명을 표본으로 삼았습니다.', 'Khảo sát này chọn một trăm người trưởng thành làm mẫu.'],
  ]],
  [8, 'read-rate-of-change', [
    ['jeunggayul', '증가율', 'tỷ lệ tăng so với giá trị ban đầu', '작년보다 올해의 증가율이 낮았어요.', 'Tỷ lệ tăng năm nay thấp hơn năm ngoái.'],
    ['suchi', '수치', 'trị số, con số thể hiện một giá trị', '표에 나온 수치를 다시 확인했어요.', 'Tôi kiểm tra lại con số trong bảng.'],
  ]],
  [9, 'hear-event-route', [
    ['juchoe', '주최', 'việc đứng ra tổ chức sự kiện', '도서관 주최로 행사가 열립니다.', 'Sự kiện do thư viện đứng ra tổ chức.'],
    ['dongseon', '동선', 'tuyến di chuyển qua các điểm', '행사장 안의 동선을 확인했어요.', 'Tôi đã kiểm tra tuyến di chuyển trong khu sự kiện.'],
  ]],
  [9, 'read-event-order', [
    ['baechi', '배치', 'việc bố trí người hoặc vật ở vị trí nhất định', '입구에 안내판을 배치했어요.', 'Họ đã bố trí bảng chỉ dẫn ở lối vào.'],
    ['gyoryu', '교류', 'việc giao lưu, trao đổi', '이 행사는 주민 간의 교류를 돕습니다.', 'Sự kiện giúp cư dân giao lưu với nhau.'],
  ]],
  [9, 'hear-event-impression', [
    ['sogam', '소감', 'cảm nghĩ sau khi trải nghiệm', '참가자에게 소감을 물었어요.', 'Tôi hỏi người tham gia về cảm nghĩ.'],
    ['sangyeong', '상영', 'việc chiếu phim hoặc video', '영화 상영은 저녁 일곱 시에 시작해요.', 'Buổi chiếu phim bắt đầu lúc bảy giờ tối.'],
  ]],
  [9, 'read-custom-context', [
    ['pungseup', '풍습', 'phong tục, cách sinh hoạt được duy trì trong cộng đồng', '명절 풍습을 소개했습니다.', 'Họ đã giới thiệu phong tục ngày lễ.'],
    ['deokdam', '덕담', 'lời chúc tốt lành dành cho người khác', '어른들이 아이들에게 덕담을 해 주셨어요.', 'Người lớn đã gửi lời chúc tốt lành tới các em.'],
  ]],
  [10, 'hear-report-purpose', [
    ['minwon', '민원', 'đề nghị hoặc phản ánh gửi cơ quan, đơn vị phụ trách', '주차 문제로 민원이 들어왔어요.', 'Đã có phản ánh về vấn đề đỗ xe.'],
    ['daeeung', '대응', 'sự ứng phó, cách phản ứng trước tình huống', '빠른 대응이 필요합니다.', 'Cần ứng phó nhanh.'],
  ]],
  [10, 'read-action-sequence', [
    ['jochi', '조치', 'việc làm cụ thể để xử lý một tình huống', '담당자가 필요한 조치를 했습니다.', 'Người phụ trách đã thực hiện biện pháp cần thiết.'],
    ['daechaek', '대책', 'biện pháp hoặc kế hoạch để giải quyết một vấn đề', '다음 회의에서 대책을 논의합니다.', 'Cuộc họp tới sẽ bàn biện pháp giải quyết.'],
  ]],
  [10, 'hear-cause-clue', [
    ['husok', '후속', 'việc tiếp theo sau một hành động hoặc sự kiện', '후속 안내는 메일로 보내 드리겠습니다.', 'Chúng tôi sẽ gửi hướng dẫn tiếp theo qua email.'],
    ['jaegeomto', '재검토', 'việc xem xét lại', '결과를 보고 재검토가 필요한지 판단해요.', 'Xem kết quả rồi quyết định có cần xem xét lại hay không.'],
  ]],
  [10, 'read-evidence-boundary', [
    ['danmalgi', '단말기', 'thiết bị đầu cuối dùng để nhập, tra cứu hoặc xử lý thông tin', '창구 앞에 단말기를 설치했어요.', 'Họ đã lắp thiết bị đầu cuối trước quầy.'],
    ['useonsunwi', '우선순위', 'thứ tự ưu tiên', '할 일의 우선순위를 먼저 정합니다.', 'Trước tiên hãy xác định thứ tự ưu tiên của các việc cần làm.'],
  ]],
  [11, 'hear-the-issue', [
    ['jaengjeom', '쟁점', 'điểm chính đang được tranh luận', '두 사람은 핵심 쟁점을 먼저 정리했어요.', 'Hai người làm rõ điểm chính đang tranh luận trước.', '쟁쩜'],
    ['jeonje', '전제', 'tiền đề hoặc điều kiện được lấy làm cơ sở', '그 계획은 모두가 참여한다는 전제 아래 세웠어요.', 'Kế hoạch đó được lập với tiền đề mọi người đều tham gia.'],
  ]],
  [11, 'read-test-the-evidence', [
    ['tadangseong', '타당성', 'tính hợp lý, có căn cứ', '이 제안의 타당성을 검토하고 있어요.', 'Chúng tôi đang xem tính hợp lý của đề xuất này.', '타당썽'],
    ['ipjeung', '입증', 'việc chứng minh bằng căn cứ hoặc bằng chứng', '그 주장에는 객관적인 입증이 필요합니다.', 'Lập luận đó cần được chứng minh khách quan.', '입쯩'],
  ]],
  [11, 'hear-a-rebuttal', [
    ['seoldeungnyeok', '설득력', 'sức thuyết phục', '구체적인 예를 들면 설명에 설득력이 생겨요.', 'Giải thích có sức thuyết phục hơn khi đưa ví dụ cụ thể.', '설뜽녁'],
    ['banbak', '반박', 'lời hoặc việc phản bác một nhận định', '이 의견에 대한 반박도 들어 보겠습니다.', 'Chúng ta sẽ nghe cả lời phản bác ý kiến này.'],
  ]],
  [11, 'read-a-conditional-proposal', [
    ['silhyoseong', '실효성', 'hiệu quả trong thực tế', '새 규칙의 실효성을 이용 기록으로 확인했어요.', 'Chúng tôi kiểm tra hiệu quả của quy định mới bằng nhật ký sử dụng.'],
    ['yeoe', '예외', 'ngoại lệ, trường hợp được xử lý riêng', '이 경우에는 예외를 인정합니다.', 'Trường hợp này được chấp nhận như ngoại lệ.'],
  ]],
];

export const topik3VocabManifest: readonly Topik1VocabRow[] = groups.flatMap(([unit, slug, words]) =>
  words.map(([romanization, hangul, gloss, ko, vi, pronunciation]): Topik1VocabRow => ({
    id: `ko:vocab:${romanization}`, romanization, hangul, unitId: `ko:unit:topik3-${unit}`, lessonSlug: `s3u${unit}-${slug}`,
    gloss: { vi: gloss }, pos: 'noun', origin: 'sino', example: { ko, vi },
    ...(pronunciation ? { pronunciation } : {}),
  })),
);
