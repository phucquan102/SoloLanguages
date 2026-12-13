import { describe, expect, it } from 'vitest';
import type { Messages } from '@solo/language-sdk';
import language from '../src/index.ts';
import pack from '../src/content/index.ts';

const messages: Messages = await language.i18n!['vi']!();
const keys = Object.keys(messages);

describe('Vietnamese module messages', () => {
  it('have the declared labels and dashboard greeting', () => {
    const declared = [
      ...language.skills.map((skill) => `skill.${skill.id}`),
      ...language.courses.map((course) => `course.${course.code}`),
      ...language.levelFrameworks.flatMap((framework) => [
        `framework.${framework.code}`, ...framework.levels.map((level) => `level.${framework.code}.${level.code}`),
      ]),
      'feature.dashboard.greeting',
    ];
    expect([...keys].sort()).toEqual([...declared].sort());
  });

  it('hold UI strings only, under the agreed key namespaces, trimmed and non-empty', () => {
    expect(keys.filter((key) => !/^(skill\.|course\.|framework\.|level\.|feature\.[a-z0-9-]+\.)/u.test(key))).toEqual([]);
    for (const key of keys) {
      expect(messages[key]!.trim(), key).toBe(messages[key]);
      expect(messages[key]!.length, key).toBeGreaterThan(0);
    }
  });

  it('do not repeat content labels, which live in the content pack', () => {
    expect(keys.filter((key) => /^(stage|unit|quest|placement|roadmap|language)\./u.test(key))).toEqual([]);
    for (const stage of pack.stages) expect(messages, stage.id).not.toHaveProperty([`stage.${stage.id}`]);
  });

  it('use these Vietnamese labels', () => {
    expect(messages).toEqual({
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
    });
  });
});
