# Finance Hub API Server

Express + MySQL API for Finance Hub.

## Domain target

Production API domain: `https://api.dkonnects.in`

## Setup

```bash
npm install
cp .env.example .env
npm run db:init
npm run dev
```

## Production

```bash
npm install --omit=dev
cp .env.production.example .env.production
npm run start:prod
```

## Scripts

- `npm run dev` - start API in development
- `npm run start` - start API
- `npm run start:prod` - production start with hardened flags
- `npm run db:init` - initialize schema
- `npm run db:seed` - seed sample data
- `npm run db:clean` - clean seeded data
- `npm run admin:create` - create/update admin user
- `npm run health:check` - check readiness endpoint
- `npm run smoke:admin-user` - verify admin write -> public read flow

## Files

- `index.js` - API server
- `config.js` - env validation + runtime config
- `mysql-schema.sql` - main schema file
- `database/` - seed/clean/migrations/diagnostics SQL
