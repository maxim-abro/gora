import { BadGatewayException, BadRequestException } from '@nestjs/common';
import type { ChoicePair, ChoiceTopic } from '@gora/shared';

const topics = [
  { id: 'games', label: 'Видеоигры', prompt: 'видеоигры и странные правила в реальной жизни' },
  {
    id: 'chats',
    label: 'Переписки',
    prompt: 'семейные чаты, случайные сообщения и неловкие встречи',
  },
  {
    id: 'powers',
    label: 'Суперспособности',
    prompt: 'суперспособности с нелепыми побочными эффектами',
  },
  { id: 'money', label: 'Деньги', prompt: 'деньги в обмен на бытовые неудобства' },
  { id: 'time', label: 'Игры со временем', prompt: 'путешествия во времени и личные воспоминания' },
  { id: 'neighbors', label: 'Соседи', prompt: 'вечная война с соседями и шумом' },
  { id: 'work', label: 'Работа', prompt: 'офис, дедлайны и созвоны' },
  { id: 'food', label: 'Еда', prompt: 'вкус любимой еды и странные привычки' },
  { id: 'animals', label: 'Животные', prompt: 'животные, которые ведут себя как люди' },
  { id: 'internet', label: 'Интернет и гаджеты', prompt: 'интернет, гаджеты и приватность' },
  { id: 'travel', label: 'Путешествия', prompt: 'путешествия и неожиданные попутчики' },
  { id: 'sleep', label: 'Сны', prompt: 'сон, сновидения и утренние ритуалы' },
];

export const choiceTopics: ChoiceTopic[] = topics.map(({ id, label }) => ({ id, label }));

export function choiceTask(topicId?: string) {
  const topic =
    topicId === undefined
      ? topics[Math.floor(Math.random() * topics.length)]
      : topics.find(({ id }) => id === topicId);
  if (!topic) throw new BadRequestException('INVALID_CHOICE_TOPIC');
  return {
    name: 'difficult_choice',
    input: { topic: topic.prompt },
    system: `Придумай одну новую пару для игры «Сложные выборы» на заданную тему.
Игрок видит только левый и правый варианты на двух половинах экрана и должен выбрать один.
Пусть оба будут одинаково заманчивыми или одинаково мучительными, без очевидного победителя.
Добавь неожиданную конкретную деталь, абсурд или чёрный юмор. Избегай сексуальных тем и банальностей.
Напиши по-русски две короткие самостоятельные фразы с одинаковой грамматической конструкцией, до 90 символов каждая.
Без вопроса, вступления, слова «или» между вариантами, меток, нумерации, разметки и пояснений.
Верни только JSON-объект {"left":"первый вариант","right":"второй вариант"}.`,
    schema: {
      type: 'object',
      properties: { left: { type: 'string' }, right: { type: 'string' } },
      required: ['left', 'right'],
      additionalProperties: false,
    },
  };
}

function option(value: unknown): string {
  if (typeof value !== 'string') throw new BadGatewayException('AI_CHOICE_INVALID');
  const text = value.normalize('NFC').trim().replace(/\s+/gu, ' ');
  if (
    text.length > 120 ||
    !/[а-яё]/iu.test(text) ||
    /[\p{Cc}\p{Cf}<>?]|https?:\/\/|www\.|^что (?:ты )?выберешь/iu.test(text)
  )
    throw new BadGatewayException('AI_CHOICE_INVALID');
  return text;
}

export function parseChoice(value: unknown): ChoicePair {
  if (!value || typeof value !== 'object' || !('left' in value) || !('right' in value))
    throw new BadGatewayException('AI_CHOICE_INVALID');
  const left = option(value.left);
  const right = option(value.right);
  const key = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  if (key(left) === key(right)) throw new BadGatewayException('AI_CHOICE_INVALID');
  return { left, right };
}
