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
];

export const topik3VocabManifest: readonly Topik1VocabRow[] = groups.flatMap(([unit, slug, words]) =>
  words.map(([romanization, hangul, gloss, ko, vi, pronunciation]): Topik1VocabRow => ({
    id: `ko:vocab:${romanization}`, romanization, hangul, unitId: `ko:unit:topik3-${unit}`, lessonSlug: `s3u${unit}-${slug}`,
    gloss: { vi: gloss }, pos: 'noun', origin: 'sino', example: { ko, vi },
    ...(pronunciation ? { pronunciation } : {}),
  })),
);
