import { Body, Controller, HttpCode, Post, Req, Res } from '@nestjs/common';
import { IsInt, Min, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import type { Request, Response } from 'express';
import { AccessLevel } from './access';
import { AuthService } from './auth.service';
import { gamePlayer } from './game-player';
import { ChoicesService } from './choices.service';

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
    const { browser, userId, transfer } = await gamePlayer(this.auth, req, res, dto.browserId);
    return this.choices.vote(questionId, optionId, browser, userId, dto.version, transfer);
  }
}
