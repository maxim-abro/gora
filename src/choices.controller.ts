import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { IsString, IsUUID, MaxLength } from 'class-validator';
import type { Request, Response } from 'express';
import { AccessLevel } from './access';
import { AuthService } from './auth.service';
import { choiceBrowser, credentials } from './browser';
import { ChoicesService } from './choices.service';
import { digest } from './security';

// Stable option IDs from the web game's questions.ts, independent of display order.
const questions = new Map<string, string[]>([
  ['limbs', ['arms', 'legs']],
  ['accidents', ['pee', 'poop']],
  ['jackpot', ['now', 'yearly']],
  ['ambush', ['goose', 'kangaroo']],
  ['lag', ['ping', 'fps']],
  ['discomfort', ['socks', 'crumbs']],
  ['transport', ['teleport', 'flight']],
  ['catchphrase', ['meow', 'greeting']],
  ['price', ['finger', 'years']],
  ['sound-effects', ['windows', 'alarm']],
  ['office', ['call', 'mail']],
  ['travel', ['flights', 'hotels']],
  ['undo', ['seconds', 'save']],
  ['confinement', ['solitary', 'reality']],
  ['climax', ['ads', 'horde']],
  ['wake-up', ['city', 'abroad']],
  ['disgust', ['drink', 'eat']],
  ['honesty', ['truth', 'trust']],
  ['pain', ['lego', 'toe']],
  ['perks', ['sleep', 'food']],
]);

class VoteDto {
  @IsString() @MaxLength(50) questionId!: string;
  @IsString() @MaxLength(50) optionId!: string;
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
    const options = questions.get(questionId);
    if (!options?.includes(optionId)) throw new BadRequestException('INVALID_CHOICE');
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
    return this.choices.vote(questionId, optionId, options, browser, userId);
  }
}
