import { Injectable, Logger } from '@nestjs/common';
import { createTransport } from 'nodemailer';
import { required, secret } from './config';
import { webOrigins } from './browser';

export type Purpose = 'verify' | 'reset';
export function transport() {
  const port = Number(process.env.SMTP_PORT || 465);
  return createTransport({
    host: required('SMTP_HOST'),
    port,
    secure: port === 465,
    requireTLS: true,
    auth: { user: required('SMTP_USER'), pass: secret('SMTP_PASSWORD') },
    tls: { minVersion: 'TLSv1.2' },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
}
@Injectable()
export class Mailer {
  private readonly smtp = transport();
  private readonly base = webOrigins()[0];
  private readonly logger = new Logger(Mailer.name);
  async send(to: string, purpose: Purpose, token: string) {
    const verify = purpose === 'verify';
    const subject = verify ? 'Подтверждение почты GORA' : 'Восстановление доступа к GORA';
    const url = this.base + (verify ? '/#/verify-email' : '/#/reset-password') + '?token=' + token;
    const intro = verify
      ? 'Чтобы подтвердить почту, откройте ссылку и введите пароль, указанный при регистрации. Ссылка действует 24 часа.'
      : 'Чтобы задать новый пароль, откройте ссылку в течение 30 минут.';
    const message = {
      from: { name: 'GORA', address: required('SMTP_USER') },
      to,
      subject,
      text: [
        intro,
        url,
        'Если вы не запрашивали это письмо, проигнорируйте его. Никому не пересылайте ссылку.',
      ].join('\n\n'),
    };
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        await this.smtp.sendMail(message);
        return;
      } catch (e) {
        const code = (e as { responseCode?: number }).responseCode;
        if (attempt === 3 || (code && code >= 500)) {
          this.logger.error(
            'SMTP delivery failed for ' + purpose + ' (' + (code || 'network') + ')',
          );
          return;
        }
        await new Promise((r) => setTimeout(r, 2000 * attempt));
      }
    }
  }
}
