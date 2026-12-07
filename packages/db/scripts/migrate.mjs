import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { createDb } from '../src/index.ts';

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
const { db, close } = createDb(process.env.DATABASE_URL);
try {
  await migrate(db, { migrationsFolder: fileURLToPath(new URL('../migrations', import.meta.url)) });
  console.log('Database migrations applied');
} finally {
  await close();
}
