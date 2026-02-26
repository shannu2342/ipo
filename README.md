# Finance Hub Monorepo

Project is now split into two independent deployable apps:

- `frontend/` -> static build for WordPress/file manager upload
- `server/` -> Node/Express API for VPS (`api.dkonnects.in`)

## Folder Structure

- `frontend/` React + Vite app with its own `package.json`
- `server/` Express + MySQL API with its own `package.json`

## Frontend (WordPress/static)

```bash
cd frontend
npm install
npm run build
```

Upload `frontend/dist/` (or zip it as `build.zip`) to your WordPress file manager target path.

## Server (VPS/API)

```bash
cd server
npm install
npm run db:init
npm run start:prod
```

Production API URL configured for deployment: `https://api.dkonnects.in`

## Important

- Do not use one shared package for both domains.
- Manage frontend and server environments separately.
