import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { name: 'lang-ko', include: ['test/**/*.test.ts'] },
});
