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
];

export const topik3VocabManifest: readonly Topik1VocabRow[] = groups.flatMap(([unit, slug, words]) =>
  words.map(([romanization, hangul, gloss, ko, vi, pronunciation]): Topik1VocabRow => ({
    id: `ko:vocab:${romanization}`, romanization, hangul, unitId: `ko:unit:topik3-${unit}`, lessonSlug: `s3u${unit}-${slug}`,
    gloss: { vi: gloss }, pos: 'noun', origin: 'sino', example: { ko, vi },
    ...(pronunciation ? { pronunciation } : {}),
  })),
);
