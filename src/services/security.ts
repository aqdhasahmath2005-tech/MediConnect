import { pbkdf2 } from '@noble/hashes/pbkdf2';
import { sha256 } from '@noble/hashes/sha256';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils';
import * as Crypto from 'expo-crypto';
// PBKDF2 with per-account random salt. For production, use server-side identity, rate limiting and MFA.
const ROUNDS = 100_000;
export async function newSalt(): Promise<string> {
  return bytesToHex(await Crypto.getRandomBytesAsync(16));
}
export function hashPassword(password: string, salt: string): string {
  return bytesToHex(pbkdf2(sha256, utf8ToBytes(password), utf8ToBytes(salt), {c: ROUNDS, dkLen: 32}));
}
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0; for (let i=0;i<a.length;i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
