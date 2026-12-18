import { randomBytes, createHash } from 'node:crypto';
import { argon2id, hash, verify } from 'argon2';
import { BadRequestException } from '@nestjs/common';
export function newToken() {
  return randomBytes(32).toString('base64url');
}
export function digest(token: string) {
  return createHash('sha256').update(token).digest();
}
export function hashPassword(value: string) {
  if (value.trim().length < 12 || value.length > 128)
    throw new BadRequestException('PASSWORD_LENGTH');
  return hash(value, { type: argon2id, memoryCost: 32768, timeCost: 3, parallelism: 1 });
}
export const matches = verify;
export type Role = 'user' | 'admin';
export interface User {
  id: string;
  email: string;
  role: Role;
  verified_at: Date | null;
  temporary_until: Date | null;
  blocked_at: Date | null;
}
export interface Account extends User {
  password_hash: string;
}
export const profile = (u: User) => ({
  id: u.id,
  email: u.email,
  role: u.role,
  emailVerified: !!u.verified_at,
  mustChangePassword: !!u.temporary_until,
});
