import type { Messages } from '@solo/language-sdk';

// Module UI strings only. Content labels (stages, units, ...) live in the content pack.
const messages = {
  'skill.vocabulary': 'Từ vựng',
  'skill.grammar': 'Ngữ pháp',
  'skill.reading': 'Đọc',
  'skill.listening': 'Nghe',
  'skill.speaking': 'Nói',
  'skill.writing': 'Chữ viết',
  'skill.ko:hangul': 'Hangul',
  'skill.ko:pronunciation': 'Phát âm',
  'course.topik': 'Khóa TOPIK',
  'framework.topik': 'TOPIK',
  'feature.dashboard.greeting': '안녕하세요',
  'level.topik.1': 'TOPIK 1',
  'level.topik.2': 'TOPIK 2',
  'level.topik.3': 'TOPIK 3',
  'level.topik.4': 'TOPIK 4',
  'level.topik.5': 'TOPIK 5',
  'level.topik.6': 'TOPIK 6',
} as const satisfies Messages;

export default messages;
