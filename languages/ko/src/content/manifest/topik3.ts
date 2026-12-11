import type { Topik1VocabRow } from './topik1.ts';

type Word = readonly [romanization: string, hangul: string, gloss: string, example: string, translation: string, pronunciation?: string];
const unitId = 'ko:unit:topik3-1';
const groups: readonly (readonly [slug: string, words: readonly Word[]])[] = [
  ['report-updates', [
    ['geunhwang', '근황', 'tình hình gần đây', '친구의 근황을 물었어요.', 'Tôi hỏi thăm tình hình gần đây của bạn.'],
    ['dongmun', '동문', 'người từng học cùng trường', '오랜만에 동문을 만났어요.', 'Lâu rồi tôi mới gặp một người từng học cùng trường.'],
    ['unyeongjin', '운영진', 'ban điều hành, nhóm phụ trách', '운영진이 시간을 정했어요.', 'Ban điều hành đã chốt giờ.', '우녕진'],
    ['chamseokja', '참석자', 'người tham dự', '참석자에게 장소를 알렸어요.', 'Tôi đã báo địa điểm cho người tham dự.', '참석짜'],
  ]],
  ['report-details', [
    ['chamgabi', '참가비', 'phí tham gia', '참가비가 조금 비싸요.', 'Phí tham gia hơi cao.'],
    ['jeopsucheo', '접수처', 'nơi hoặc quầy tiếp nhận hồ sơ', '접수처에 신청서를 냈어요.', 'Tôi đã nộp đơn tại nơi tiếp nhận.', '접쑤처'],
    ['damdangja', '담당자', 'người phụ trách', '담당자에게 물었어요.', 'Tôi đã hỏi người phụ trách.'],
    ['hoesin', '회신', 'thư hoặc tin phản hồi', '회신을 기다리고 있어요.', 'Tôi đang chờ thư phản hồi.'],
  ]],
];

export const topik3VocabManifest: readonly Topik1VocabRow[] = groups.flatMap(([slug, words]) =>
  words.map(([romanization, hangul, gloss, ko, vi, pronunciation]): Topik1VocabRow => ({
    id: `ko:vocab:${romanization}`, romanization, hangul, unitId, lessonSlug: `s3u1-${slug}`,
    gloss: { vi: gloss }, pos: 'noun', origin: 'sino', example: { ko, vi },
    ...(pronunciation ? { pronunciation } : {}),
  })),
);
