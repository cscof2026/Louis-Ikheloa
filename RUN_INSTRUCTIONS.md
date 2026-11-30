# Science Trivia App: Run Instructions

This bundle includes the React/Vite frontend and the PHP/MySQL backend. The active backend uses PHP only; the old Express code is not included.

## Requirements

- Node.js 20 or newer and npm
- PHP 8.1 or newer with `pdo_mysql` and `sockets` enabled
- MySQL 8 or compatible (XAMPP is supported)

## 1. Configure MySQL

Start MySQL in XAMPP. Create the database and tables by importing `backend/database/schema.sql` in phpMyAdmin, or from PowerShell:

```powershell
Get-Content -Raw backend/database/schema.sql | mysql -u root -p
```

For an existing `project_supervision` database, apply the included OTP migration if that table is missing:

```powershell
Get-Content -Raw backend/database/migrations/001_add_otp_codes.sql | mysql -u root -p project_supervision
```

Copy `backend/.env.example` to `backend/.env` and update the MySQL host, port, username, and password to match XAMPP:

```powershell
Copy-Item backend/.env.example backend/.env
```

## 2. Start the PHP API

In a terminal:

```powershell
Set-Location backend
php -S 127.0.0.1:4000 router.php
```

## 3. Start PHP live signaling

In a second terminal from the project root:

```powershell
Set-Location backend
php signaling/server.php
```

The API listens on port 4000 and live call/chat signaling listens on port 4001 by default.

## 4. Start the frontend

In a third terminal from the project root:

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. The default frontend endpoints are `http://localhost:4000` for the API and `ws://localhost:4001` for signaling. If your ports or hosts differ, set `VITE_API_BASE_URL` and `VITE_SOCKET_URL` in a root `.env.local` file.

## Production notes

Build the frontend with `npm run build` and serve the generated `dist/` directory. Configure Apache with `backend/public` as the PHP document root and enable URL rewriting. Run `php backend/signaling/server.php` as a persistent process. Configure PHP's `mail()` transport if registration and password-reset emails should be delivered.
