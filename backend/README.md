# PHP and MySQL backend

The REST API is plain PHP with PDO. It has no framework or Composer dependencies. For a new database, run `database/schema.sql`. For an existing database, apply migrations to the configured database (for example, `Get-Content -Raw database/migrations/001_add_otp_codes.sql | mysql -u root -p project_supervision`). Copy `.env.example` to `.env` and set the MySQL credentials.

## Run locally

Requirements: PHP 8.1 or newer with `pdo_mysql`, and MySQL 8 or compatible.

```powershell
cd backend
Copy-Item .env.example .env
# Edit .env with the local MySQL credentials.
Get-Content -Raw database/schema.sql | mysql -u root -p
php -S 127.0.0.1:4000 router.php
```

The API is available at `http://127.0.0.1:4000`. Point the frontend `VITE_API_BASE_URL` at that URL. On Apache, set the document root to `backend/public` and enable `mod_rewrite`; the included `.htaccess` routes requests to the PHP entry point.

The API reads database settings from environment variables or `.env` in the backend directory. Email verification and password reset use PHP's configured `mail()` transport, so configure sendmail or the host's mail relay to deliver those messages. The former Express/TypeScript backend is archived in `old_backend/` and is not part of the runtime.

## Live calls and chat

The browser app uses a small native WebSocket relay written in PHP for live chat, meeting alerts, and WebRTC signaling. Start it in a second terminal:

```powershell
cd backend
php signaling/server.php
```

The relay listens on port 4001 by default. Set `SIGNALING_HOST`, `SIGNALING_PORT`, and the frontend `VITE_SOCKET_URL` for your deployment. The PHP REST API remains on port 4000 by default. Both backend processes use PHP; the relay needs the PHP `sockets` extension.

## API routes

- `POST /api/auth/register`, `/login`, `/verify`, `/resend`, `/forgot-password`, `/reset-password`
- Users: `GET|POST /api/users`, `GET|PUT|DELETE /api/users/:id`
- Students: `GET /api/students`, `GET /api/students/:id`, `PUT /api/students/:id/assign-supervisor`, and project workflow routes
- Meetings: `GET|POST /api/meetings`, `PUT|DELETE /api/meetings/:id`
- Documents: `GET|POST /api/documents`, `GET /api/documents/:id`, `PUT /api/documents/:id/review`
- Messages: `GET|POST /api/messages`, `GET /api/messages/chat`, `PUT /api/messages/read`
