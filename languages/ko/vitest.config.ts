import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'lang-ko',
    include: ['test/**/*.test.ts'],
    // Curriculum audits repeatedly validate the full pack on shared CI runners.
    testTimeout: 20_000,
  },
});
