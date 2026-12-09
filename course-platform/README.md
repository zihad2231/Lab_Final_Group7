# Online Course Platform (SE331 Lab Final - Team 7)

Instructors publish courses with lessons; students enroll and track their progress.
Stack: Node.js + Express + PostgreSQL (NeonDB) on the server, React (Vite) on the client.

## Run

### 1. Server
```powershell
cd server
Copy-Item .env.example .env      # then put your real DATABASE_URL and JWT_SECRET in .env
npm install
npm run seed                     # creates tables + sample users, courses, lessons
npm run dev                      # http://localhost:5000
```
`DATABASE_URL` can be a NeonDB URL (`...?sslmode=require`) or a local PostgreSQL URL (`postgresql://user:pass@localhost:5432/dbname`).
All seed accounts use the password `Password1`:
`admin@example.com`, `instructor1@example.com`, `instructor2@example.com`, `student1@example.com` ... `student4@example.com`.

### 2. Client
```powershell
cd client
npm install
npm run dev                      # http://localhost:5173 (proxies /api to port 5000)
```

## Student features (Member 3)

**F5 - Enroll in a course** (`POST /api/enrollments`, body `{ "courseId": 1 }`)
- Only students can enroll (instructors get `403`).
- Only published courses can be enrolled in (draft course -> `409`).
- A student can enroll in a course once (duplicate -> `409`).
- A student can have at most 3 incomplete courses at the same time (4th -> `409`).

**F6 - Lessons in order**
- `GET /api/lessons/:id` opens a lesson. A student who is not enrolled gets `403`.
- A lesson opens only if every earlier lesson in that course is complete (otherwise `403`).
- `POST /api/lessons/:id/complete` marks a lesson complete. When the last lesson is complete, the enrollment's `completed_at` is set.
- Helper endpoints for the UI: `GET /api/enrollments/mine`, `GET /api/courses/:courseId/progress`.

Code: `server/src/services/enrollment.service.js`, `server/src/services/progress.service.js`, `client/src/pages/CourseDetailPage.jsx`.
