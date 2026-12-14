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
];

export const topik3VocabManifest: readonly Topik1VocabRow[] = groups.flatMap(([unit, slug, words]) =>
  words.map(([romanization, hangul, gloss, ko, vi, pronunciation]): Topik1VocabRow => ({
    id: `ko:vocab:${romanization}`, romanization, hangul, unitId: `ko:unit:topik3-${unit}`, lessonSlug: `s3u${unit}-${slug}`,
    gloss: { vi: gloss }, pos: 'noun', origin: 'sino', example: { ko, vi },
    ...(pronunciation ? { pronunciation } : {}),
  })),
);
