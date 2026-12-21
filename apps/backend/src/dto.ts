import {
  IsEmail,
  IsIn,
  IsString,
  Length,
  Matches,
  MaxLength,
  Min,
  Max,
  IsInt,
  IsOptional,
  IsBoolean,
  ValidateIf,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { Role } from './security';
export class EmailDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({ allow_utf8_local_part: false })
  @MaxLength(254)
  @Matches(/^[a-z0-9._%+-]+@[a-z0-9.-]+$/)
  email!: string;
}
export class CredentialsDto extends EmailDto {
  @IsString() @Length(1, 128) password!: string;
}
export class NicknameDto {
  @IsString() @MaxLength(64) nickname!: string;
}
export class RegisterDto extends EmailDto {
  @IsInt() @Min(1) termsVersion!: number;
  @ValidateIf((_, value) => value !== undefined) @IsBoolean() publicProfile?: boolean;
  @ValidateIf((_, value) => value !== undefined) @IsString() @MaxLength(64) nickname?: string;
  @IsString() @Length(8, 128) password!: string;
}
class TokenDto {
  @IsString() @Matches(/^[a-zA-Z0-9_-]{43}$/) token!: string;
}
export class VerifyDto extends TokenDto {
  @IsString() @Length(1, 128) password!: string;
}
export class ResetDto extends TokenDto {
  @IsString() @Length(8, 128) newPassword!: string;
}
export class ChangeDto {
  @IsString() @Length(1, 128) currentPassword!: string;
  @IsString() @Length(8, 128) newPassword!: string;
}
export class RoleDto {
  @IsIn(['user', 'admin']) role!: Role;
}
export class BlockDto {
  @IsBoolean() blocked!: boolean;
}
export class PageDto {
  @IsOptional() @IsString() @MaxLength(254) search?: string;
  @IsOptional() @IsIn(['admin', 'user']) role?: Role;
  @IsOptional() @IsIn(['active', 'pending', 'blocked']) status?: 'active' | 'pending' | 'blocked';

  @ValidateIf((_, v) => v !== undefined) @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 25;
  @ValidateIf((_, v) => v !== undefined) @Type(() => Number) @IsInt() @Min(0) @Max(1000000) offset =
    0;
}
