import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const derive = (password: string, salt: string): Promise<Buffer> => new Promise((resolve, reject) => {
  scrypt(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (error, key) => error ? reject(error) : resolve(key));
});

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  return `scrypt-v1$${salt}$${(await derive(password, salt)).toString('hex')}`;
}

// An absent account still incurs the same password derivation work.
const dummy = `scrypt-v1$${'0'.repeat(32)}$${'0'.repeat(128)}`;
export async function verifyPassword(password: string, encoded: string = dummy): Promise<boolean> {
  const [scheme, salt, digest] = encoded.split('$');
  if (scheme !== 'scrypt-v1' || !/^[a-f0-9]{32}$/u.test(salt ?? '') || !/^[a-f0-9]{128}$/u.test(digest ?? '')) return false;
  const key = await derive(password, salt!);
  return timingSafeEqual(key, Buffer.from(digest!, 'hex'));
}
