import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';

// Render Free has no pre-deploy command. This entry point is only for the single-instance free deployment.
const migrate=spawn(process.execPath,[fileURLToPath(new URL('../../packages/db/scripts/migrate.mjs',import.meta.url))],{stdio:'inherit',env:process.env});
const forward=signal=>migrate.kill(signal);
process.once('SIGTERM',forward);process.once('SIGINT',forward);
try{
  const [code,signal]=await once(migrate,'exit');
  if(code!==0||signal)throw new Error('Database migration did not complete; web server was not started');
}finally{process.removeListener('SIGTERM',forward);process.removeListener('SIGINT',forward);}
await import('../../apps/api/src/server.ts');
