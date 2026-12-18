import { Body, Controller, HttpCode, Post, Req, Res, UnauthorizedException } from '@nestjs/common';
import { IsInt, Min, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import type { Request, Response } from 'express';
import { AccessLevel } from './access';
import { AuthService } from './auth.service';
import { choiceBrowser, credentials } from './browser';
import { ChoicesService } from './choices.service';
import { digest } from './security';

class VoteDto {
  @IsString() @MaxLength(50) questionId!: string;
  @IsString() @MaxLength(50) optionId!: string;
  @IsOptional() @IsInt() @Min(1) version?: number;
  @IsUUID('4') browserId!: string;
}

@Controller('choices')
@AccessLevel('public')
export class ChoicesController {
  constructor(
    private readonly choices: ChoicesService,
    private readonly auth: AuthService,
  ) {}

  @Post('vote')
  @HttpCode(200)
  async vote(@Body() dto: VoteDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const { questionId, optionId } = dto;
    const header = credentials(req);
    let userId: string | null = null;
    if (header) {
      try {
        userId = (await this.auth.session(header)).user.id;
      } catch (e) {
        if (!(e instanceof UnauthorizedException)) throw e;
      }
    }
    const browser = digest(choiceBrowser(req, res, dto.browserId).toLowerCase());
    return this.choices.vote(questionId, optionId, browser, userId, dto.version);
  }
}
