import { Controller, Get, Header, Req } from '@nestjs/common';
import type { Request } from 'express';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { AccessLevel } from './access';

const asset = (name: string) => readFileSync(resolve(__dirname, '../../pages', name), 'utf8');
const html = asset('account.html'),
  css = asset('account.css'),
  js = asset('account.js');
// Link previews for legacy email links point to the matching Nuxt page.
// Only static strings enter the document, never a request URL or a token.
const pages = new Map(
  Object.entries({
    'verify-email': ['Подтвердить почту', 'Подтверждение электронной почты аккаунта GORA Labs.'],
    'reset-password': ['Новый пароль', 'Создание нового пароля для входа в GORA Labs.'],
    'change-password': ['Смена пароля', 'Изменение пароля аккаунта GORA Labs.'],
    'forgot-password': [
      'Восстановить доступ',
      'Получение ссылки для восстановления доступа к GORA Labs.',
    ],
  }).map(
    ([action, [title, description]]) =>
      [
        action,
        html
          .replaceAll('{{title}}', title)
          .replace('{{description}}', description)
          .replace('{{action}}', action),
      ] as const,
  ),
);

@AccessLevel('public')
@Controller('auth')
export class PagesController {
  @Get([...pages.keys()])
  @Header('Content-Type', 'text/html; charset=utf-8')
  page(@Req() req: Request) {
    return pages.get(req.path.split('/')[2].toLowerCase());
  }
  @Get('account.js')
  @Header('Content-Type', 'application/javascript; charset=utf-8')
  javascript() {
    return js;
  }
  @Get('account.css')
  @Header('Content-Type', 'text/css; charset=utf-8')
  stylesheet() {
    return css;
  }
}
