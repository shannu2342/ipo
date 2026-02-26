# Server Production Checklist

Run all commands from the `server/` folder.

## 1. Environment

1. Create `.env.production` from `.env.production.example`.
2. Set secure values:
- `JWT_SECRET` (32+ chars)
- `MYSQL_PASSWORD` (non-empty)
- `ALLOWED_ORIGINS` with real frontend domains only

## 2. Database

```bash
npm run db:init
```

## 3. Start API (VPS)

```bash
npm run start:prod
```

API base URL target: `https://api.dkonnects.in`

## 4. Health checks

- `GET /api/live` -> `200`
- `GET /api/ready` -> `200` when DB is ready

## 5. Smoke test

```bash
npm run smoke:admin-user -- --email admin@dkonnects.in --password "StrongPassword123!" --origin https://api.dkonnects.in
```
