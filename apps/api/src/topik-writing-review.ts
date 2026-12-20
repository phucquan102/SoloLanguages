import type { WritingFeedback, WritingFeedbackInput } from '@solo/api-contract';

export const writingQuestionNotes = {
  51: 'Thông báo thư viện: ㉠ chấp nhận mọi câu thông báo đổi lịch phù hợp (변경합니다, 변경하고자 합니다, 변경하겠습니다); ㉡ chấp nhận đề nghị báo/liên hệ trước thứ Sáu. -아/어 주세요 là lời đề nghị lịch sự, không phải 반말. Không bắt buộc nhắc lại thời gian đã có trong đề. 전화하세요 vẫn là lời đề nghị lịch sự phù hợp nếu nối đúng ngữ cảnh; có thể gợi ý công thức thông báo chuẩn hơn, không trừ điểm vì cho rằng câu bất lịch sự. Phân biệt muốn đổi lịch (싶어요) với thông báo chắc chắn lịch đã đổi.',
  52: 'Đoạn giải thích hiện tượng chung: ㉠ cần nêu lý do không chú ý đến thông tin mới (주의를 기울이지 않기 때문이다, 관심을 두지 않기 때문이다); ㉡ diễn đạt nhìn hoặc nhận thức lại môi trường (바라볼 수 있다, 인식할 수 있다). Phân biệt kết hợp từ chưa tự nhiên với lỗi ngữ pháp và thì.',
  53: 'Số liệu của đề này là dữ liệu giả định trong câu hỏi: 12 → 30만 건, không phải 명; 20–39세 45%, 40–59세 35%, nhóm còn lại 20%. Chấp nhận cách nhóm hoặc diễn đạt tương đương nếu vẫn truyền đúng dữ kiện. Không yêu cầu lặp nội dung đã có khi cách diễn đạt tóm tắt rõ.',
  54: 'Chấm đủ ba yêu cầu (lợi ích, vấn đề, giải pháp) và mức triển khai lập luận. Ví dụ giải pháp có thể là hỗ trợ người ít kỹ năng số, kênh tư vấn người thật hoặc cơ chế xác minh thông tin; không bắt buộc giống bài mẫu. Nếu người học dùng -습니다/-ㅂ니다 hoặc -다 nhất quán thì văn phong đạt yêu cầu; không trừ điểm hay nêu lỗi vì chỉ riêng lựa chọn một trong hai. Gợi ý đổi sang -다, nếu cần, phải ghi rõ là lựa chọn biên tập, không phải sửa lỗi.',
} as const;

const honorific = /습니다|ㅂ니다|[가-힣]니다/u;
const formalEnd = /[가-힣]+(?:습니다|ㅂ니다|[가-힣]니다|[가-힣]다)[.!?。]?$/u;
const politeConversation = /(?:아요|어요|해요|예요|이에요|네요|세요)[.!?。]?$/u;
const wronglyInformal = /반말|(?:văn nói|(?:văn phong|đuôi câu|dạng|lối nói) (?:lịch sự )?(?:hội thoại|giao tiếp)|suồng sã|bất lịch sự|thiếu trang trọng|chưa (?:đủ|đạt độ|phù hợp với văn phong) trang trọng)/iu;
const waivedClaim = /(?:không phải|không nên gọi|không bị coi|không phải lỗi|không trừ điểm|vẫn (?:đúng|trang trọng|chấp nhận được))[^.!?]{0,70}$/iu;

function wronglyCallsFormalInformal(comment: string, contextIsFormal: boolean): boolean {
  return comment.split(/(?<=[.!?])\s+/u).some(sentence => {
    const claim = wronglyInformal.exec(sentence);
    if (!claim || waivedClaim.test(sentence.slice(0, claim.index))) return false;
    const explicit = honorific.test(sentence);
    return (explicit || contextIsFormal) && !/-[아어]요|아요\/어요|해요체/u.test(sentence);
  });
}

/** Apply only to the false register claim and never silently change the awarded points. */
export function hasUnsupportedRegisterClaim(feedback: WritingFeedback, input: WritingFeedbackInput): boolean {
  const sentences = input.answer.split(/(?<=[.!?。])\s+|\n+/u).map(sentence => sentence.trim()).filter(Boolean);
  const formalOnly = sentences.length > 0 && sentences.every(sentence => formalEnd.test(sentence) && !politeConversation.test(sentence));
  return feedback.corrections.some(({ quote, issue }) =>
    wronglyCallsFormalInformal(issue, formalOnly || (honorific.test(quote) && !politeConversation.test(quote)))) ||
    feedback.criteria.some(({ reason }) => wronglyCallsFormalInformal(reason, formalOnly)) ||
    wronglyCallsFormalInformal(feedback.nextStep, false);
}

export function writingReviewConflict(feedback: WritingFeedback, input: WritingFeedbackInput): string | undefined {
  if (hasUnsupportedRegisterClaim(feedback, input)) {
    return 'Đuôi -습니다/-ㅂ니다 là dạng trang trọng. Không trừ điểm vì dùng đúng đuôi này nhất quán.';
  }
  if (input.questionNumber === 51) {
    // In this prompt the deadline and condition are already stated immediately before ㉡.
    const politeContact = /(?:^|\n)\s*(?:㉡\s*)?(?:담당자에게\s+)?(?:전화|연락)하세요[.!]?\s*$/u;
    const endingClaim = /trang trọng|lịch sự|mệnh lệnh|văn nói|đuôi(?: câu)?|반말|하세요/iu;
    const deductedForEnding = (feedback.criteria[1]?.points ?? 5) < 5 && endingClaim.test(feedback.criteria[1]?.reason ?? '');
    const flagsPoliteContact = feedback.corrections.some(({ quote, issue }) => /(?:전화|연락)하세요/u.test(quote) && endingClaim.test(issue));
    if (politeContact.test(input.answer) && (deductedForEnding || flagsPoliteContact)) {
      return 'Câu 51 ㉡: trong thông báo này, 전화하세요 hoặc 연락하세요 đã là yêu cầu liên hệ lịch sự và đủ nội dung do đề cho sẵn hạn. Chấm đủ điểm cho cách điền này. Có thể nêu cách viết trang trọng hơn như một lựa chọn, không ghi là lỗi.';
    }
  }
  if (input.questionNumber === 53) {
    const languageReason = feedback.criteria[2]?.reason ?? '';
    const dataError = /(?:sai|nhầm(?: lẫn)?|sai sót|không (?:đúng|chính xác))[^.!?]{0,36}(?:số liệu|tỷ lệ|tỉ lệ|đơn vị)|(?:số liệu|tỷ lệ|tỉ lệ|đơn vị)[^.!?]{0,36}(?:bị nhầm|sai so với|không khớp|không đúng|chưa chính xác|không chính xác)/iu;
    if (dataError.test(languageReason)) {
      return 'Câu 53: đưa toàn bộ lỗi dữ kiện vào criteria[0]. Với criteria[2], hãy giả sử các số liệu và đơn vị đã được sửa đúng rồi chấm ngữ pháp, từ vựng và văn phong độc lập. Trong criteria[2].reason không nhắc tới số liệu, tỷ lệ, đơn vị, %, 명 hay 건.';
    }
  }
  return undefined;
}
