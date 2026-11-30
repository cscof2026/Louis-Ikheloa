# Secure Authentication with Prisma and MySQL

This example uses a Node.js, Express, TypeScript, Prisma, and MySQL backend. It includes registration, login, logout, password hashing, validation, protected sessions, and a small browser client.

## Technology Stack

- **Language:** TypeScript
- **Backend:** Node.js and Express
- **ORM:** Prisma
- **Database:** MySQL 8+
- **Authentication:** JWT stored in an `HttpOnly` cookie
- **Password hashing:** `bcryptjs`
- **Validation:** `zod`

## Required Packages

From `ScienceTriviaApp/backend`, run:

```bash
npm install @prisma/client bcryptjs cookie-parser cors dotenv express jsonwebtoken zod
npm install --save-dev @types/cookie-parser @types/jsonwebtoken prisma tsx
```

## Project Structure

```text
backend/
  .env
  prisma/schema.prisma
  src/config/prisma.ts
  src/middleware/auth.ts
  src/routes/auth.routes.ts
  src/index.ts
frontend/auth.html
```

## `backend/.env`

Do not commit this file. Use a long random value for `JWT_SECRET`.

```env
DATABASE_URL="mysql://app_user:change_this_password@localhost:3306/science_auth"
JWT_SECRET="replace-with-at-least-32-random-characters"
CLIENT_ORIGIN="http://localhost:5173"
PORT=4000
NODE_ENV="development"
```

## `backend/prisma/schema.prisma`

This Prisma model creates the MySQL `users` table, primary key, unique email constraint, timestamps, and indexes.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

model User {
  id           BigInt   @id @default(autoincrement())
  fullName     String   @map("full_name") @db.VarChar(100)
  email        String   @unique @db.VarChar(255)
  passwordHash String   @map("password_hash") @db.VarChar(255)
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")

  @@index([createdAt])
  @@map("users")
}
```

Prisma uses parameterized queries through its client API. Create the MySQL migration with:

```bash
npx prisma migrate dev --name create_users
npx prisma generate
```

Use `npx prisma migrate deploy` in production.

## `backend/src/config/prisma.ts`

```ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
```

## `backend/src/middleware/auth.ts`

```ts
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export type AuthenticatedRequest = Request & { userId?: bigint };

export function requireAuth(
  request: AuthenticatedRequest,
  response: Response,
  next: NextFunction,
): void {
  const token = request.cookies?.auth_token as string | undefined;
  const secret = process.env.JWT_SECRET;

  if (!token || !secret) {
    response.status(401).json({ message: 'Authentication required.' });
    return;
  }

  try {
    const payload = jwt.verify(token, secret) as { sub?: string };
    if (!payload.sub) throw new Error('Invalid subject');
    request.userId = BigInt(payload.sub);
    next();
  } catch {
    response.status(401).json({ message: 'Authentication required.' });
  }
}
```

## `backend/src/routes/auth.routes.ts`

```ts
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();
const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(1),
});
const registrationSchema = credentialsSchema.extend({
  fullName: z.string().trim().min(1).max(100),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match.', path: ['confirmPassword'],
}).refine((data) => data.password.length >= 12
  && /[A-Z]/.test(data.password)
  && /[a-z]/.test(data.password)
  && /[0-9]/.test(data.password), {
  message: 'Password must be 12+ characters with uppercase, lowercase, and a number.',
  path: ['password'],
});

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    maxAge: 60 * 60 * 1000,
  };
}

function createToken(userId: bigint): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET is too short.');
  return jwt.sign({}, secret, { subject: userId.toString(), expiresIn: '1h' });
}

router.post('/register', async (request, response) => {
  const result = registrationSchema.safeParse(request.body);
  if (!result.success) {
    response.status(400).json({ message: 'Please correct the submitted fields.' });
    return;
  }

  const { fullName, email, password } = result.data;
  try {
    const user = await prisma.user.create({
      data: { fullName, email, passwordHash: await bcrypt.hash(password, 12) },
      select: { id: true, fullName: true, email: true },
    });
    response.status(201).json({ user: { ...user, id: user.id.toString() } });
  } catch (error: unknown) {
    // P2002 is Prisma's unique-constraint error. Do not expose database details.
    if ((error as { code?: string }).code === 'P2002') {
      response.status(400).json({ message: 'Unable to create the account with those details.' });
      return;
    }
    console.error(error);
    response.status(500).json({ message: 'Unable to create the account right now.' });
  }
});

router.post('/login', async (request, response) => {
  const result = credentialsSchema.safeParse(request.body);
  if (!result.success) {
    response.status(401).json({ message: 'The email or password is incorrect.' });
    return;
  }

  const { email, password } = result.data;
  const user = await prisma.user.findUnique({ where: { email } });
  const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;

  if (!user || !valid) {
    response.status(401).json({ message: 'The email or password is incorrect.' });
    return;
  }

  response.cookie('auth_token', createToken(user.id), cookieOptions());
  response.json({ user: { id: user.id.toString(), fullName: user.fullName, email: user.email } });
});

router.post('/logout', (_request, response) => {
  response.clearCookie('auth_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  });
  response.status(204).send();
});

router.get('/me', requireAuth, async (request: AuthenticatedRequest, response) => {
  const user = await prisma.user.findUnique({
    where: { id: request.userId },
    select: { id: true, fullName: true, email: true },
  });
  if (!user) {
    response.status(401).json({ message: 'Authentication required.' });
    return;
  }
  response.json({ ...user, id: user.id.toString() });
});

export default router;
```

## `backend/src/index.ts`

```ts
import 'dotenv/config';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import authRoutes from './routes/auth.routes.js';

if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
  throw new Error('DATABASE_URL and JWT_SECRET are required.');
}

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());
app.use('/api/auth', authRoutes);

app.listen(port, () => console.log(`Backend running on http://localhost:${port}`));
```

## `frontend/auth.html`

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Science Trivia Account</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 480px; margin: 3rem auto; padding: 1rem; }
    form { display: grid; gap: .7rem; margin-bottom: 2rem; }
    input, button { font: inherit; padding: .7rem; }
    button { cursor: pointer; }
    #message { min-height: 1.5rem; }
  </style>
</head>
<body>
  <h1>Science Trivia Account</h1>
  <p id="message" role="status"></p>
  <form id="register-form">
    <h2>Create account</h2>
    <input name="fullName" placeholder="Full name" required maxlength="100">
    <input name="email" type="email" placeholder="Email" required>
    <input name="password" type="password" placeholder="Password" required minlength="12">
    <input name="confirmPassword" type="password" placeholder="Confirm password" required minlength="12">
    <button>Create account</button>
  </form>
  <form id="login-form">
    <h2>Sign in</h2>
    <input name="email" type="email" placeholder="Email" required>
    <input name="password" type="password" placeholder="Password" required>
    <button>Sign in</button>
  </form>
  <button id="logout">Sign out</button>
  <script>
    const api = 'http://localhost:4000/api/auth';
    const message = document.querySelector('#message');
    async function post(path, body) {
      const response = await fetch(`${api}/${path}`, {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      const data = response.status === 204 ? {} : await response.json();
      message.textContent = data.message || (response.ok ? 'Success.' : 'Request failed.');
    }
    document.querySelector('#register-form').addEventListener('submit', (event) => {
      event.preventDefault(); post('register', Object.fromEntries(new FormData(event.target)));
    });
    document.querySelector('#login-form').addEventListener('submit', (event) => {
      event.preventDefault(); post('login', Object.fromEntries(new FormData(event.target)));
    });
    document.querySelector('#logout').addEventListener('click', () => post('logout', {}));
  </script>
</body>
</html>
```

## How to Run

1. Create a MySQL database and user, then set `DATABASE_URL` in `backend/.env`.
2. From `backend`, run `npm install`, `npx prisma migrate dev --name create_users`, and `npx prisma generate`.
3. Start the API with `npm run dev` or `npx tsx src/index.ts`.
4. Serve `frontend/auth.html` with a local web server and open it in a browser.

## Security Notes

- Passwords are stored only as `bcryptjs` hashes and verified with `bcrypt.compare()`.
- Zod performs server-side validation; browser validation is only a convenience.
- Prisma uses parameterized queries, preventing SQL injection through normal Prisma client calls.
- The JWT is stored in an `HttpOnly`, `SameSite=Lax` cookie and becomes `Secure` in production.
- Use HTTPS in production, keep `.env` out of version control, rotate secrets, and add rate limiting.
- Generic login and registration errors avoid revealing whether an email is registered.
- For higher-security deployments, use short-lived access tokens with refresh-token rotation and server-side revocation.
