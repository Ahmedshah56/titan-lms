# TITAN LMS — quick setup

1. Configure `server/.env` with a real MongoDB Atlas URI and JWT secret.
2. `cd server && npm install`
3. Run `npm run seed` for the 30-student / 30-teacher demo dataset.
4. Run `npm run dev`.
5. In another terminal: `cd client && npm install && npm run dev`.
6. Open the Vite URL and log in with an admin account from `.env` or one of the seeded teacher/student accounts.

The homepage and dashboards use live API data. If a dashboard says it cannot load live data, first open `http://localhost:5000/api/health`. The response should show `database: "connected"`.
