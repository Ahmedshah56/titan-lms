# Titan LMS

Modern React + Tailwind LMS frontend with role-based student, teacher and admin workspaces.

## Structure
- `src/components/common` shared UI
- `src/components/layout` public/dashboard layouts
- `src/components/dashboards` student/teacher/admin dashboard components
- `src/pages/public` Home, About, Blog, Contact
- `src/pages/auth` Login, Signup, Verify, Password flows
- `src/pages/student` reserved for student-specific page modules
- `src/pages/teacher` teacher page modules and create flows
- `src/pages/admin` reserved for admin-specific page modules

## Run
```bash
npm install
npm run dev
```
The API defaults to `http://localhost:5000/api` and can be overridden with `VITE_API_URL`.
