import 'reflect-metadata';
import { Db } from './database/db';
import { generatePassword, hashPassword } from './auth/security';
import { isEmail } from 'class-validator';

async function provision() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email || !isEmail(email)) throw new Error('Specify an email');
  const db = new Db();
  try {
    const password = generatePassword();
    const result = await db.pool.query(
      `INSERT INTO users(email,password_hash,role,verified_at,temporary_until)
  VALUES($1,$2,'admin',now(),now()+interval '24 hours') ON CONFLICT(email) DO NOTHING RETURNING id`,
      [email, await hashPassword(password)],
    );
    if (!result.rowCount) throw new Error('Existing account left unchanged');
    process.stdout.write(password + '\n');
  } finally {
    await db.onModuleDestroy();
  }
}
provision().catch((e) => {
  console.error(e.code || e.message);
  process.exitCode = 1;
});
