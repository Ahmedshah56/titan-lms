# SyedLMS — fixed full-stack build

## Important
The packaged project intentionally does **not** include your real `server/.env` credentials. Copy your existing `.env` into `server/.env` before starting the server.

## Start
1. `cd server && npm install`
2. Copy `.env.example` to `.env` and set MongoDB/JWT/admin values.
3. `npm run create-admin`
4. `npm run dev`
5. In another terminal: `cd client && npm install && npm run dev`

## Main fixes
- Mounted `/api/users`, `/api/admin`, `/api/teacher`, `/api/assignments`, `/api/announcements`, `/api/password`, `/api/activity`, `/api/reports` routes.
- Removed fake admin dashboard fallback statistics.
- Admin can create/remove students and teachers, promote teachers to admins, create courses, assign teachers, and enroll students.
- Teacher dashboard now loads only their assigned courses and enrolled students from MongoDB.
- Student learning/assignment/quiz/announcement data is restricted to enrolled courses.
- Profile photo persistence works for admin, teachers and students.
- Admin announcements create real notifications.
- Reports and Activity Logs read real MongoDB data.
- Assignment uploads are served from `/uploads`.
- Admin navigation removes payments/certificates/reviews and includes announcements, reports, logs and settings.
