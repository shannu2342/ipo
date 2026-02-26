# Finance Hub Frontend

React + Vite frontend intended for WordPress/static hosting.

## API target

Set production API URL to:
- `https://api.dkonnects.in/api`

`frontend/.env.production`:

```env
VITE_API_BASE_URL=https://api.dkonnects.in/api
VITE_BACKEND_ORIGIN=https://api.dkonnects.in
```

## Setup

```bash
npm install
npm run dev
```

## Build for WordPress upload

```bash
npm run build
```

Upload contents of `dist/` to your WordPress file manager hosting path.
If needed, create `build.zip` from `dist/` and upload that zip.

## Scripts

- `npm run dev` - local frontend dev server
- `npm run build` - production build
- `npm run preview` - preview built frontend
- `npm run lint` - lint
- `npm run test` - tests
