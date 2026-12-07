import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/schema.ts',
  out: './migrations',
  casing: 'snake_case',
  // Only `db:migrate` connects; `db:generate` works without a database.
  dbCredentials: { url: process.env.DATABASE_URL ?? '' },
});
