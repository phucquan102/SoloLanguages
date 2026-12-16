/** Situation ids stay stable so bookmarks, filters and the audio inventory survive content edits. */
export const topics = {
  basics: 'Chào hỏi và giao tiếp cơ bản',
  people: 'Gia đình và làm quen',
  routine: 'Sinh hoạt hằng ngày',
  food: 'Ăn uống và gọi món',
  shopping: 'Mua sắm và đổi trả',
  transport: 'Chỉ đường và đi lại',
  travel: 'Du lịch và lưu trú',
  appointments: 'Ngày giờ và hẹn gặp',
  school: 'Học tập và lớp học',
  work: 'Công việc và cuộc họp',
  home: 'Nhà cửa và sinh hoạt chung',
  phone: 'Điện thoại và tin nhắn',
  health: 'Sức khỏe và đi khám',
  services: 'Ngân hàng và dịch vụ',
  leisure: 'Sở thích và rủ bạn bè',
  problems: 'Nhờ giúp và xử lý sự cố',
} as const;

export type Topic = keyof typeof topics;
