# TITAN LMS — Live Data Fix

## Why the old dashboard showed “Could not load live data”

The client previously defaulted to `http://localhost:5000/api`. That works only when the API is running locally. A deployed frontend therefore tried to call a user's own computer and failed.

The client now uses:

- `VITE_API_URL` when a separate API URL is configured.
- `/api` on the current origin when no API URL is configured.
- Vite's `/api` proxy during local development.

## Local development

### Server

Create `server/.env` from `server/.env.example` and put in the real MongoDB Atlas URI and JWT secret.

```bash
cd server
npm install
npm run seed
npm run dev
```

The API should answer:

`http://localhost:5000/api/health`

It should report `database: connected`.

### Client

```bash
cd client
npm install
npm run dev
```

The Vite client proxies `/api` and `/uploads` to port 5000.

## Separate production frontend/backend

Set this on the frontend before building:

```env
VITE_API_URL=https://YOUR-API-DOMAIN/api
```

Set this on the backend:

```env
CLIENT_URL=https://YOUR-FRONTEND-DOMAIN
```

Then rebuild the frontend.

## ID cards

The ID card now uses the supplied TITAN crest, standard card proportions, student photo, student ID, roll number, batch, enrollment date, phone, course count and a real QR verification code.

The PDF endpoint is:

`GET /api/id-card/generate/:studentId`

The QR opens the public student verification route.

## Homepage

The homepage now contains:

- live course and platform counters
- TITAN learning paths
- supplied Facebook video link/embed
- TITAN public success highlights
- career outcomes
- learning journey section
- animated premium UI

Social success highlights are presented as public-source highlights, not inserted as fake MongoDB student records.
