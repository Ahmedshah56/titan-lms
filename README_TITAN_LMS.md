# TITAN LMS — Live Institute Management Platform

TITAN LMS is a full-stack LMS for **Taj Institute of Technology & Applied Networks**.

## Live architecture

React + Tailwind → Express API → MongoDB

Dashboard numbers, users, courses, enrollments, quizzes, assignments, attendance, fees, payments and notifications are loaded from the API. Demo records are created only by the seed script.

## New production-style modules

- TITAN institute logo + favicon
- Live public homepage/course catalog
- Student dashboard with enrolled-course progress, assignments, quizzes, attendance, fees and notifications
- Teacher dashboard with own courses/students, assignments, quizzes and attendance
- Admin live analytics and finance snapshot
- Student ID/roll number, enrollment date, batch and phone
- Digital ID card PDF with photo, QR verification, TITAN branding and signature area
- Fee invoice numbers and payment ledger
- Partial payments with payment method, transaction ID and payment date
- Fee receipt PDFs
- Payment history
- Bulk fee assignment by course
- Due-fee reminder action
- Live quiz creation with dynamic questions/options/correct answers
- Student quiz attempts and automatic scoring
- Profile photo uploads and reliable avatar fallback

## Setup

### Server

```bash
cd server
npm install
copy .env.example .env
npm run seed
npm run dev
```

Set these values in `server/.env` before starting:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://YOUR_REAL_USER:YOUR_REAL_PASSWORD@YOUR_REAL_CLUSTER/titan_lms?retryWrites=true&w=majority
JWT_SECRET=use-a-long-random-secret
ADMIN_EMAIL=admin@titanlms.local
ADMIN_PASSWORD=change-this-password
```

Do not use a placeholder such as `cluster0.xxxxx.mongodb.net`. The previous `querySrv ENOTFOUND` error means the hostname in the MongoDB URI could not be resolved.

### Client

```bash
cd client
npm install
npm run dev
```

If `server/package-lock.json` is absent, that is intentional because the PDF dependencies were added; run `npm install` to generate a fresh lockfile.

## Seed accounts

The seed creates 30 students and 30 teachers. Every seeded student uses `Student@123`; every seeded teacher uses `Teacher@123`.

Student emails follow the generated Gmail pattern from the seed, and each student receives an automatic `TITAN-STU-xxxxx` ID and `TITAN-YYYY-xxxx` roll number.

Admin credentials come from `.env`.

## Facebook / public institute content

The supplied TITAN Facebook post is embedded on the homepage. The share/video URL is also provided as the source link. Facebook does not reliably expose arbitrary post/video text through unauthenticated scraping, so the app does not fabricate scraped Facebook records.

The homepage also includes public TITAN learning areas reflected in the institute's public professional updates: Graphic Designing, Digital Marketing, Data Science & AI, AI & Web Development, Freelancing and YouTube Automation.

## PDF dependencies

The server uses `pdfkit` for PDF generation and `qrcode` for ID-card verification QR codes. A native `canvas` dependency was deliberately avoided because PDFKit + QRCode + the stored student photo are sufficient and much easier to install on Windows.
