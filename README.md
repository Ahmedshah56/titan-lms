# SyedLMS — Complete Full-Stack Project

## Included
- React + Vite frontend
- Express + MongoDB backend
- Student, Teacher and Admin dashboards
- Teacher Teaching Workspace
- Student/Teacher profile photo upload (PNG/JPG/WebP, max 1 MB)
- SyedLMS logo and favicon
- Login and Signup branding
- Assignment, quiz, course content and announcement workspaces
- MongoDB Atlas DNS configuration
- Admin password stored as bcrypt hash only

## Setup

### 1. Backend
cd server
npm install

Copy `.env.example` to `.env` and set:
- MONGODB_URI
- JWT_SECRET
- CLIENT_URL
- SMTP settings if email verification is required
- ADMIN_PASSWORD_HASH

The included ADMIN_PASSWORD_HASH is a bcrypt hash for the demo admin password `Admin@123`. Change it for production.

Create/update the admin:
npm run create-admin

Start:
npm run dev

### 2. Frontend
cd client
npm install
npm run dev

Open http://localhost:5173

## Roles
- Admin: platform-wide management
- Teacher: courses, students, assignments, quizzes, content, announcements, grades, analytics
- Student: learning, assignments, quizzes, achievements, certificates, notifications and profile

## Profile Images
Students and teachers can upload PNG, JPG/JPEG or WebP images up to 1 MB from Profile & Settings. Images are stored in the user's profileImage field as a data URL.

## Important
The final archive intentionally does not include installed `node_modules`. Run `npm install` in both `client` and `server` so npm installs the correct native dependencies for your operating system.
