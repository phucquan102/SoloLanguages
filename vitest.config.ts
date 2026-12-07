import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: ['packages/*', 'languages/*', 'tools/*', 'apps/*'],
    passWithNoTests: true,
    // Whole-pack audits are CPU/memory heavy; avoid competing workers timing out valid content.
    maxWorkers: 3,
  },
});
