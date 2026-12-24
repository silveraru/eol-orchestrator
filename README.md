# eol-orchestrator

Public API for the EOL platform, built with Node.js and TypeScript. It handles login, tokens, users and
roles.

| Part | What it does | Local port |
|---|---|---|
| This repo | Public API; the only part clients call | 4020 |
| [`eol-db/`](eol-db) | Postgres schema and the first two accounts | 5440 |
| [eol-core](https://github.com/silveraru/eol-core) | Password changes and role assignment | 8020 |

## Run it

You need Node.js 20 or newer and Docker.

**1. Create the settings files** and fill in the blanks:

```sh
cp .env.example .env
cp eol-db/.env.example eol-db/.env
```

- `DB_PASS` must be the same here, in `eol-db/.env` and in eol-core.
- `INTERNAL_API_KEY` must be the same here and in eol-core.
- `JWT_SECRET` and `INTERNAL_API_KEY` need at least 32 characters. `openssl rand -hex 32` makes a good one.

**2. Start the database:**

```sh
cd eol-db && docker compose up -d --wait && cd ..
```

**3. Start eol-core** by following [its README](https://github.com/silveraru/eol-core#readme). Changing
passwords and managing roles need it; login and user management work without it.

**4. Start the API:**

```sh
npm install
npm run dev
```

It runs on http://localhost:4020. Check it with `curl http://localhost:4020/health`.

### First accounts

The first admin and user come from `eol-db/.env`. They are created only when the database is empty, so
changing those passwords in the file later does not change the accounts.

## Use the API

Log in to get a token:

```sh
curl -X POST http://localhost:4020/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email": "admin@platform.local", "password": "<ADMIN_PASSWORD>"}'
```

The token is in `data.token`. Send it with later requests as `Authorization: Bearer <token>`.

All paths start with `/api/v1`.

| Endpoint | Who | Body |
|---|---|---|
| `POST /auth/login` | anyone | `email`, `password` |
| `GET /auth/me` | signed in | |
| `POST /auth/change-password` | signed in, own password | `old_password`, `new_password` |
| `GET /users`, `GET /users/:id` | admin | |
| `POST /users` | admin | `full_name`, `email`, `password`, `role_ids`, optional `employee_code`, `mobile_number` |
| `PUT /users/:id` | admin | any of `full_name`, `email`, `employee_code`, `mobile_number`, `is_active` |
| `DELETE /users/:id` | admin | deactivates the account; nothing is erased |
| `GET /roles` | admin | |
| `GET /user-roles/by-user/:userId` | admin | |
| `POST /user-roles` | admin | `user_id`, `role_id` |
| `DELETE /user-roles/:userId/:roleId` | admin | |

Passwords must be at least 8 characters. Tokens last `JWT_EXPIRES_IN` seconds, 1 hour by default. Role
changes and deactivation take effect at the next login; an existing token works until it expires.

## Tests

```sh
npm test
```
