import { ApiError, errorText } from '@gora/web/client'

export function generationError(e: unknown) {
  if (e instanceof ApiError) {
    switch (e.code) {
      case 'UNKNOWN_GAME':
        return 'Игра скрыта из поиска. Выбери другую или верни её в каталог.'
      case 'AI_QUEUE_FULL':
        return 'В очереди не хватает места. Выбери меньше вопросов или дождись завершения текущих запросов.'
      case 'AI_INTERRUPTED':
        return 'Сервис перезапустился во время генерации. Результат не получен.'
      case 'AI_STATUS_CHANGED':
        return 'Статус запроса уже изменился. Обнови список.'
      case 'AI_ALREADY_APPLIED':
        return 'Этот результат уже использован. Открой сохранённую запись в ИИ-запросах.'
      case 'AI_WRONG_TARGET':
        return 'Результат не подходит к выбранной игре или раунду.'
      case 'STALE_ROUND':
        return 'Раунд изменился. Открой его заново.'
      case 'AI_NOT_CONFIGURED':
        return 'Для генерации настрой ключ и модель Cloud.ru на сервере.'
      case 'AI_ACCESS':
        return 'Нет доступа к модели. Проверь ключ и разрешённые модели в Cloud.ru.'
      case 'AI_BUSY':
        return 'Дождись завершения предыдущей генерации.'
      case 'AI_BILLING':
        return 'Cloud.ru вернул код 402. Проверь условия доступа к модели и настройки оплаты.'
      case 'AI_QUOTA':
        return 'Cloud.ru ограничил число запросов или токенов (429). Попробуй позже.'
      case 'AI_TRUNCATED':
        return 'Модель исчерпала лимит длины ответа. Запроси новые варианты.'
      case 'AI_FILTERED':
        return 'Модель отказалась отвечать или сработал фильтр Cloud.ru.'
      case 'AI_INCOMPLETE':
        return 'Генерация прервалась. Попробуй ещё раз.'
      case 'AI_EMPTY':
        return 'Cloud.ru вернул пустой ответ. Попробуй позже.'
      case 'AI_PROVIDER_FORMAT':
        return 'Cloud.ru ответил в неожиданном формате. Попробуй позже.'
      case 'AI_BAD_JSON':
        return 'GigaChat вернул некорректный JSON. Запроси новые варианты.'
      case 'INVALID_CHOICE_TOPIC':
        return 'Эта тема больше недоступна. Выбери другую.'
      case 'AI_CHOICE_INVALID':
        return 'GigaChat не предложил два разных варианта на русском. Попробуй ещё раз.'
      case 'AI_CHOICE_DUPLICATE':
        return 'Такая пара уже есть в игре. Запроси другой вариант.'
      case 'AI_HINT_FORMAT':
        return 'В ответе GigaChat не нашлись подсказки по уровням сложности.'
      case 'AI_HINT_INVALID':
        return 'Нужны подсказки на русском до 220 символов без ссылок и разметки. Запроси новые варианты.'
      case 'AI_HINT_SPOILER':
        return 'GigaChat упомянул название игры. Запроси новые варианты.'
      case 'AI_HINT_DUPLICATE':
        return 'Подсказки повторяются. Запроси новые варианты.'
      case 'AI_LIMIT':
        return 'Cloud.ru ограничил запросы. Проверь лимиты или попробуй позже.'
      case 'AI_INVALID_RESPONSE':
        return 'Не получилось собрать три разных подсказки без названия игры. Попробуй ещё раз.'
      case 'AI_UNAVAILABLE':
        return 'GigaChat временно недоступен. Попробуй позже.'
      case 'AI_TIMEOUT':
        return 'GigaChat не успел ответить. Попробуй ещё раз.'
    }
    if (e.status === 404) return 'Генерация пока недоступна на сервере.'
  }
  return errorText(e)
}
