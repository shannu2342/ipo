# Server Database Setup (MySQL)

Run all commands from the `server/` folder.

## 1. Configure environment

1. Copy example:

```bash
cp .env.example .env
```

2. For production VPS/domain (`api.dkonnects.in`), copy:

```bash
cp .env.production.example .env.production
```

3. Ensure these are correct for production:
- `ALLOWED_ORIGINS=https://dkonnects.in,https://www.dkonnects.in`
- `MYSQL_DATABASE=u950517410_finance_hub`
- `MYSQL_USER=u950517410_dkconnects`
- `MYSQL_PASSWORD=<your-password>`

## 2. Initialize schema

```bash
npm run db:init
```

This command creates the configured DB (if missing), selects it, and creates all tables.

## 3. Optional seed/clean

```bash
npm run db:seed
npm run db:clean
```

## 4. Create admin

```bash
npm run admin:create -- --email admin@dkonnects.in --password "StrongPassword123!" --role super_admin
```

## 5. Verify API and DB

```bash
npm run health:check
```

Expected readiness endpoint: `GET /api/ready` -> `200` when DB is reachable.
