'use strict';
const get = (id) => document.getElementById(id);
const form = document.querySelector('form');
const button = form.querySelector('button');
const action = location.pathname.split('/').filter(Boolean).pop().toLowerCase();
const token = location.hash.slice(1);
history.replaceState(null, '', location.pathname);
const screens = {
  'verify-email': [
    'Подтвердить почту',
    'Введи пароль, который указал при регистрации.',
    'Подтвердить',
    ['current'],
  ],
  'reset-password': [
    'Новый пароль',
    'Придумай новый пароль для своего аккаунта.',
    'Сохранить пароль',
    ['next', 'repeat'],
  ],
  'change-password': [
    'Смена пароля',
    'Введи текущий пароль из своего аккаунта или временный пароль.',
    'Сменить пароль',
    ['email', 'current', 'next', 'repeat'],
  ],
  'forgot-password': [
    'Восстановить доступ',
    'Укажи почту, с которой зарегистрирован аккаунт GORA.',
    'Отправить ссылку',
    ['email'],
  ],
};
const [title, hint, caption, fields] = screens[action];
document.title = title + ' · GORA';
document.querySelector('h1').textContent = title;
get('hint').textContent = hint;
get('forgot').hidden = action !== 'change-password';
if (action === 'verify-email') get('oldLabel').textContent = 'Пароль при регистрации';
function status(message, error = false) {
  get('feedback').classList.toggle('error', error);
  get('feedback').textContent = message;
}
if (
  (action === 'reset-password' || action === 'verify-email') &&
  !/^[a-zA-Z0-9_-]{43}$/.test(token)
) {
  get('hint').textContent = 'Открой полную ссылку из письма или запроси новую.';
  get('forgot').hidden = action !== 'reset-password';
} else {
  for (const field of fields) {
    get(field).disabled = false;
    get(field).parentElement.hidden = false;
  }
  button.textContent = caption;
  form.hidden = false;
}

function checkPassword() {
  const input = get('next');
  const value = input.value;
  const missing = [];
  if ([...value.trim()].length < 8) missing.push('минимум 8 символов');
  if (!/\p{Ll}/u.test(value)) missing.push('строчную букву');
  if (!/\p{Lu}/u.test(value)) missing.push('заглавную букву');
  if (!/\p{Nd}/u.test(value)) missing.push('цифру');
  if (!/[\p{P}\p{S}]/u.test(value)) missing.push('спецсимвол (!, #, %)');
  const message = missing.length ? 'Добавь ' + missing.join(', ') + '.' : '';
  const hint = get('requirements');
  hint.textContent = !value
    ? 'От 8 до 128 символов, строчная и заглавная буквы, цифра и спецсимвол.'
    : message || 'Пароль подходит.';
  hint.classList.toggle('error', !!value && !!message);
  input.setCustomValidity(message);
}
get('next').addEventListener('input', checkPassword);
checkPassword();

async function post(route, data, bearer) {
  const headers = { 'Content-Type': 'application/json' };
  if (bearer) headers.Authorization = 'Bearer ' + bearer;
  const res = await fetch('/auth/' + route, {
    method: 'POST',
    headers,
    body: JSON.stringify(data),
    credentials: 'omit',
    redirect: 'error',
  });
  const result = await res.json().catch(() => ({}));
  if (res.ok) return result;
  if (res.status === 429) throw Error('Слишком много попыток. Подожди минуту и попробуй снова.');
  if (res.status === 401)
    throw Error(
      'Проверь почту и текущий пароль. Если временный пароль истёк, запроси восстановление доступа.',
    );
  if (result.message === 'PASSWORD_UNCHANGED')
    throw Error('Новый пароль должен отличаться от старого.');
  if (result.message === 'EMAIL_NOT_VERIFIED') throw Error('Сначала подтверди почту.');
  if (result.message === 'INVALID_OR_EXPIRED_LINK')
    throw Error('Ссылка недействительна или пароль введён неверно.');
  throw Error('Не удалось выполнить запрос. Проверь введённые данные и попробуй снова.');
}
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (button.disabled) return;
  const email = get('email').value.trim(),
    password = get('current').value,
    newPassword = get('next').value;
  if (fields.includes('next')) {
    checkPassword();
    if (!get('next').reportValidity()) return;
    if (newPassword !== get('repeat').value) return status('Пароли не совпадают.', true);
    if (password === newPassword) return status('Новый пароль должен отличаться от старого.', true);
  }
  button.disabled = true;
  status('Подожди немного…');
  let temporarySession;
  try {
    if (action === 'change-password') {
      temporarySession = (await post('login', { email, password })).accessToken;
      await post(action, { currentPassword: password, newPassword }, temporarySession);
      temporarySession = null;
    } else if (action === 'forgot-password') await post(action, { email });
    else if (action === 'verify-email') await post(action, { token, password });
    else await post(action, { token, newPassword });
    form.reset();
    form.hidden = true;
    get('hint').hidden = true;
    get('forgot').hidden = true;
    status(
      action === 'forgot-password'
        ? 'Если аккаунт подтверждён, ссылка придёт на указанную почту. Проверь папку «Спам».'
        : action === 'verify-email'
          ? 'Почта подтверждена. Теперь можно войти в аккаунт.'
          : 'Пароль изменён. Все сеансы завершены. Для входа используй новый пароль.',
    );
  } catch (e) {
    status(e instanceof TypeError ? 'Проверь соединение и попробуй снова.' : e.message, true);
    if (temporarySession) await post('logout', {}, temporarySession).catch(() => {});
  } finally {
    button.disabled = false;
  }
});
