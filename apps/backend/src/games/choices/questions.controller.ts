import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  Injectable,
  Param,
  Patch,
  Post,
  HttpCode,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { IsInt, IsUUID, IsString, Length, Min, Max, ValidateIf } from 'class-validator';
import { Transform } from 'class-transformer';
import type { AdminQuestions, ChoicePair, GenerateChoice } from '@gora/shared';
import { AccessLevel, Current } from '../../auth/access';
import { lockGeneration } from '../../ai/apply';
import { publishedPair } from '../../ai/generators';
import { AiService } from '../../ai/ai.service';
import { Session } from '../../auth/auth.service';
import { choiceTask, choiceTopics, parseChoice } from './choice-generation';
import { Db } from '../../database/db';
import { notifyQuestion, type QuestionEvent } from '../../notifications/notifications';

const clean = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.normalize('NFC').trim().replace(/\s+/gu, ' ') : value;

class GenerateChoiceDto implements GenerateChoice {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  topic?: string;
}
class PairDto implements ChoicePair {
  @Transform(clean) @IsString() @Length(1, 120) left!: string;
  @Transform(clean) @IsString() @Length(1, 120) right!: string;
}
class CreateDto extends PairDto {
  @ValidateIf((_, v) => v !== undefined) @IsUUID('4') generationId?: string;
}
class VersionDto {
  @IsInt() @Min(1) @Max(2147483647) version!: number;
}
class EditDto extends PairDto {
  @IsInt() @Min(1) @Max(2147483647) version!: number;
}

function validatePair({ left, right }: PairDto) {
  if (
    left.toLowerCase() === right.toLowerCase() ||
    [left, right].some(
      (text) =>
        !/[\p{L}\p{N}\p{S}]/u.test(text) || /[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(text),
    )
  )
    throw new BadRequestException('INVALID_PAIR');
}

@Injectable()
export class QuestionsService {
  constructor(private readonly db: Db) {}

  async list() {
    const { rows } = await this.db.pool.query(
      `SELECT id,version,left_id,left_text,right_id,right_text FROM choice_questions
       WHERE status='published' ORDER BY created_at DESC,id`,
    );
    return {
      items: rows.map((q) => ({
        id: q.id,
        version: q.version,
        options: [
          { id: q.left_id, text: q.left_text },
          { id: q.right_id, text: q.right_text },
        ],
      })),
    };
  }

  async mine(userId: string) {
    const { rows } = await this.db.pool.query(
      `SELECT left_text AS "left",right_text AS "right",status,created_at AS "createdAt",id
         FROM choice_questions WHERE author_id=$1 AND (reviewed_at IS NOT NULL OR status='pending')
         ORDER BY created_at DESC LIMIT 30`,
      [userId],
    );
    return { items: rows };
  }

  async dashboard(): Promise<AdminQuestions> {
    const { rows } = await this.db.pool.query(
      `SELECT q.id,q.version,q.status,q.left_text AS "left",q.right_text AS "right",
         q.created_at AS "createdAt",u.email AS author,
         coalesce(sum(v.votes) FILTER (WHERE v.option_id=q.left_id),0)::int AS "leftVotes",
         coalesce(sum(v.votes) FILTER (WHERE v.option_id=q.right_id),0)::int AS "rightVotes"
       FROM choice_questions q
       LEFT JOIN users u ON u.id=q.author_id
       LEFT JOIN anonymous_choices v ON v.question_id=q.id
       WHERE q.status IN ('published','pending')
       GROUP BY q.id,u.email
       ORDER BY coalesce(q.reviewed_at,q.created_at) DESC,q.id`,
    );
    return { items: rows, topics: choiceTopics };
  }

  isPublished(pair: ChoicePair) {
    return publishedPair(this.db.pool, pair);
  }

  async create(
    pair: PairDto,
    userId: string,
    status: 'pending' | 'published',
    generationId?: string,
  ) {
    validatePair(pair);
    return this.write(
      `INSERT INTO choice_questions (left_text,right_text,author_id,status)
       VALUES ($1,$2,$3,$4) RETURNING id,version,status`,
      [pair.left, pair.right, userId, status],
      status === 'pending' ? 'suggested' : undefined,
      generationId ? { owner: userId, id: generationId } : undefined,
    );
  }

  async update(id: string, pair: EditDto, reviewer?: string) {
    validatePair(pair);
    return this.write(
      `UPDATE choice_questions SET left_text=$1,right_text=$2,version=version+1,
          status='published',reviewed_by=coalesce($5::uuid, reviewed_by),
          reviewed_at=CASE WHEN $5 IS NULL THEN reviewed_at ELSE now() END
       WHERE id=$3 AND version=$4 AND status=$6 RETURNING id,version,status`,
      [
        pair.left,
        pair.right,
        id,
        pair.version,
        reviewer ?? null,
        reviewer ? 'pending' : 'published',
      ],
      reviewer ? 'approved' : undefined,
    );
  }

  async hide(id: string, version: number, reviewer?: string) {
    return this.write(
      `UPDATE choice_questions SET status=$1,version=version+1,
          reviewed_by=coalesce($2::uuid,reviewed_by),
          reviewed_at=CASE WHEN $2 IS NULL THEN reviewed_at ELSE now() END
       WHERE id=$3 AND version=$4 AND status=$5 RETURNING id,version,status`,
      [
        reviewer ? 'rejected' : 'deleted',
        reviewer ?? null,
        id,
        version,
        reviewer ? 'pending' : 'published',
      ],
      reviewer ? 'rejected' : undefined,
    );
  }

  private async write(
    sql: string,
    params: unknown[],
    event?: QuestionEvent,
    generation?: { owner: string; id: string },
  ) {
    try {
      return await this.db.tx(async (client) => {
        const apply =
          generation && (await lockGeneration(client, generation.owner, generation.id, 'choice'));
        const result = await client.query(sql, params);
        if (!result.rowCount) throw new ConflictException('QUESTION_CHANGED');
        const question = result.rows[0];
        if (apply) await apply(question.id);
        if (event) await notifyQuestion(client, question.id, event);
        return question;
      });
    } catch (e) {
      if ((e as { code?: string }).code === '23505') throw new ConflictException('DUPLICATE_PAIR');
      throw e;
    }
  }
}

@Controller('choices')
export class QuestionsController {
  constructor(private readonly questions: QuestionsService) {}
  @Get('questions')
  @AccessLevel('public')
  list() {
    return this.questions.list();
  }

  @Get('suggestions')
  @AccessLevel('account')
  mine(@Current() session: Session) {
    return this.questions.mine(session.user.id);
  }

  @Post('suggestions')
  @AccessLevel('account')
  @Throttle({ default: { ttl: 60000, limit: 5 } })
  suggest(@Body() pair: PairDto, @Current() session: Session) {
    return this.questions.create(pair, session.user.id, 'pending');
  }
}

@Controller('admin/choices')
@AccessLevel('admin')
export class AdminQuestionsController {
  constructor(
    private readonly questions: QuestionsService,
    private readonly ai: AiService,
  ) {}

  @Post('generate')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 6 } })
  async generate(
    @Current() session: Session,
    @Body() body: GenerateChoiceDto,
  ): Promise<ChoicePair> {
    const pair = parseChoice(await this.ai.generateJson(session.user.id, choiceTask(body.topic)));
    if (await this.questions.isPublished(pair)) throw new ConflictException('AI_CHOICE_DUPLICATE');
    return pair;
  }

  @Get() list() {
    return this.questions.dashboard();
  }
  @Post() create(@Body() pair: CreateDto, @Current() session: Session) {
    return this.questions.create(pair, session.user.id, 'published', pair.generationId);
  }
  @Patch(':id') edit(@Param('id') id: string, @Body() pair: EditDto) {
    return this.questions.update(id, pair);
  }
  @Delete(':id') remove(@Param('id') id: string, @Body() dto: VersionDto) {
    return this.questions.hide(id, dto.version);
  }
  @Post(':id/approve')
  @HttpCode(200)
  approve(@Param('id') id: string, @Body() pair: EditDto, @Current() session: Session) {
    return this.questions.update(id, pair, session.user.id);
  }
  @Post(':id/reject')
  @HttpCode(200)
  reject(@Param('id') id: string, @Body() dto: VersionDto, @Current() session: Session) {
    return this.questions.hide(id, dto.version, session.user.id);
  }
}
