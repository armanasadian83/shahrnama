import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const dummyHash = '00000000000000000000000000000000:' + '0'.repeat(128);

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const hash = (await derive(password, salt, 64)) as Buffer;
  return salt + ':' + hash.toString('hex');
}

export async function verifyPassword(password: string, storedHash: string | undefined) {
  const [salt, hash] = (storedHash ?? dummyHash).split(':');
  const actual = (await derive(password, salt, 64)) as Buffer;
  const expected = Buffer.from(hash, 'hex');
  return expected.length === actual.length && timingSafeEqual(actual, expected) && storedHash !== undefined;
}
