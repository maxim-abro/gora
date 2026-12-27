import { transport } from './auth/mail';
transport()
  .verify()
  .then(() => console.log('SMTP authentication OK'))
  .catch((e) => {
    console.error('SMTP verification failed', e.code, e.responseCode);
    process.exitCode = 1;
  });
