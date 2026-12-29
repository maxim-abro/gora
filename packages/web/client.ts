export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly retryAfterSeconds?: number,
  ) {
    super(code)
  }
}

export function errorText(e: unknown) {
  if (!(e instanceof ApiError))
    return 'Не удалось связаться с сервером. Проверь соединение и попробуй ещё раз.'
  if (e.status === 429) return 'Слишком много попыток. Попробуй через минуту.'
  if (e.status >= 500) return 'Сервер временно недоступен. Попробуй ещё раз чуть позже.'
  switch (e.code) {
    case 'TERMS_REQUIRED':
      return 'Для продолжения прими соглашение в разделе «Приватность и данные».'
    case 'VISIBILITY_CHANGED':
      return 'Настройки изменились в другой вкладке. Обнови страницу и проверь видимость.'
    case 'LEGAL_UPDATED':
      return 'Версия изменилась. Обнови страницу и проверь условия ещё раз.'
    case 'DOCUMENT_SIZE':
      return 'Проверь объём документа. Нужно от 60 символов до 11 000 байт.'
    case 'INVALID_PASSWORD':
      return 'Проверь текущий пароль.'
    case 'LAST_ADMIN':
      return 'Сначала назначь другого администратора с постоянным паролем.'
    case 'NICKNAME_COOLDOWN':
      return 'Менять никнейм можно раз в месяц.'
    case 'NICKNAME_TAKEN':
      return 'Этот никнейм уже занят. Выбери другой.'
    case 'INVALID_NICKNAME':
      return 'Проверь длину никнейма и допустимые символы.'
    case 'INVALID_PAIR':
      return 'Введи два разных варианта ответа.'
    case 'DUPLICATE_PAIR':
      return 'Такая пара уже есть. Измени хотя бы один вариант.'
    case 'QUESTION_CHANGED':
      return 'Вопрос уже изменён. Обнови список и попробуй снова.'
    case 'INVALID_CREDENTIALS':
      return 'Неверная почта или пароль.'
    case 'ACCOUNT_BLOCKED':
      return 'Доступ к аккаунту заблокирован.'
    case 'PASSWORD_REQUIREMENTS':
      return 'Проверь длину пароля, регистр букв, цифры и спецсимволы.'
    case 'PASSWORD_UNCHANGED':
      return 'Новый пароль должен отличаться от текущего.'
    case 'INVALID_OR_EXPIRED_LINK':
      return 'Ссылка устарела или уже использована. Запроси новую.'
    case 'PASSWORD_CHANGE_REQUIRED':
      return 'Для продолжения смени временный пароль.'
    case 'UNVERIFIED_USER':
      return 'Сначала пользователь должен подтвердить почту.'
    case 'CANNOT_CHANGE_SELF':
      return 'Нельзя изменить доступ к своему аккаунту.'
  }
  if (e.status === 403) return 'У тебя нет прав для этого действия.'
  if (e.status === 401) return 'Войди в аккаунт заново.'
  if (e.status === 400) return 'Проверь правильность введённых данных.'
  return 'Не удалось выполнить запрос. Попробуй снова.'
}

export function createApi(base: string, onExpired: () => void) {
  return async function request<T>(
    path: string,
    data?: object,
    method = data ? 'POST' : 'GET',
    signal?: AbortSignal,
  ): Promise<T> {
    const binary = typeof Blob !== 'undefined' && data instanceof Blob
    const response = await fetch(base + path, {
      method,
      credentials: 'include',
      cache: 'no-store',
      redirect: 'error',
      headers: {
        'X-Gora-Client': 'web',
        ...(data ? { 'Content-Type': binary ? 'application/octet-stream' : 'application/json' } : {}),
      },
      body: binary ? data : data ? JSON.stringify(data) : undefined,
      signal: signal ?? AbortSignal.timeout(15000),
    })
    const result = await response.json().catch(() => null)
    if (!response.ok || !result) {
      const code = typeof result?.message === 'string' ? result.message : ''
      if (response.status === 401 && code !== 'INVALID_CREDENTIALS') onExpired()
      const delay = response.status === 429 ? Number(response.headers.get('Retry-After')) : 0
      throw new ApiError(response.status, code, Number.isSafeInteger(delay) && delay > 0 ? delay : undefined)
    }
    return result
  }
}
