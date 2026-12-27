import type { Profile, Role } from '@gora/shared';
import { randomBytes, createHash } from 'node:crypto';
import { argon2id, hash, verify } from 'argon2';
import { BadRequestException } from '@nestjs/common';
export function newToken() {
  return randomBytes(32).toString('base64url');
}
export function digest(token: string) {
  return createHash('sha256').update(token).digest();
}
export function generatePassword() {
  return newToken() + 'aA1!';
}
export function hashPassword(value: string) {
  if (
    [...value.trim()].length < 8 ||
    [...value].length > 128 ||
    !/\p{Ll}/u.test(value) ||
    !/\p{Lu}/u.test(value) ||
    !/\p{Nd}/u.test(value) ||
    !/[\p{P}\p{S}]/u.test(value)
  )
    throw new BadRequestException('PASSWORD_REQUIREMENTS');
  return hash(value, { type: argon2id, memoryCost: 32768, timeCost: 3, parallelism: 1 });
}
export const matches = verify;
export type { Role } from '@gora/shared';
export interface User {
  id: string;
  public_id: string;
  avatar_seed: string | null;
  email: string;
  nickname: string | null;
  nickname_change_available_at: Date | null;
  role: Role;
  verified_at: Date | null;
  temporary_until: Date | null;
  blocked_at: Date | null;
}
export interface Account extends User {
  password_hash: string;
}
export const profile = (u: User): Profile => ({
  id: u.id,
  publicId: u.public_id,
  ...(u.avatar_seed && { avatarSeed: u.avatar_seed }),
  email: u.email,
  nickname: u.nickname,
  nicknameChangeAvailableAt: u.nickname_change_available_at?.toISOString() ?? null,
  role: u.role,
  emailVerified: !!u.verified_at,
  mustChangePassword: !!u.temporary_until,
});
