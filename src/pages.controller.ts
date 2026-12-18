import { Controller, Get, Header } from '@nestjs/common';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { AccessLevel } from './access';

const asset = (name: string) => readFileSync(resolve(__dirname, '../pages', name), 'utf8');
const html = asset('account.html'),
  css = asset('account.css'),
  js = asset('account.js');
@AccessLevel('public')
@Controller('auth')
export class PagesController {
  @Get(['verify-email', 'reset-password', 'change-password', 'forgot-password'])
  @Header('Content-Type', 'text/html; charset=utf-8')
  page() {
    return html;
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
