# JobPortal

Full-stack job portal built with **React + Vite + Tailwind CSS** (`frontend/`) and **Node.js + Express + MongoDB** (`backend/`).

## Prerequisites

- Node.js 18+
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a valid Atlas URI in `backend/.env`)

## Setup & Run Instructions

### 1. Start the Backend (`http://localhost:8000`)

```bash
cd backend
npm install
npm run seed   # Optional: populate sample users, companies, 12 jobs, and applications
npm start
```

`backend/.env` defaults:
```env
MONGO_URL=mongodb://127.0.0.1:27017/jobportal
PORT=8000
SECRET_KEY=dstyjckdlcmdsnuvjks
FRONTEND_URL=http://localhost:5173
```

### Demo Accounts (from `npm run seed`)

- **Admin**: `admin@jobportal.com` / `Admin@123` (Role: `admin`)
- **Recruiters**: `recruiter1@jobportal.com` or `recruiter2@jobportal.com` / `Recruiter@123` (Role: `recruiter`)
- **Job Seekers**: `student1@jobportal.com`, `student2@jobportal.com`, or `student3@jobportal.com` / `Student@123` (Role: `student`)

### 2. Start the Frontend (`http://localhost:5173`)

```bash
cd frontend
npm install
npm run dev
```

`frontend/.env` defaults:
```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

### 3. Lint & Production Build

```bash
cd frontend
npm run lint
npm run build
```

## Implemented Pages & Features

- **Public / Auth**
  - `/` — Home page with keyword job search and recent listings
  - `/jobs` — Job listings with URL-synced search/filters (`keyword`, `location`, `jobType`, `salary`, `page`), desktop sidebar + mobile collapsible filters, and pagination
  - `/jobs/:id` — Job detail view with company details, requirements, and apply button (`student`)
  - `/login` — Sign in (`student` / `recruiter` / `admin`)
  - `/register` — Account registration (`student` / `recruiter`)
- **Job Seeker (`student` role)**
  - `/profile` — Update contact info, bio, skills, and upload resume (served from `/uploads`)
  - `/applications` — View submitted applications with status badges and withdraw pending applications
- **Recruiter (`recruiter` role)**
  - `/recruiter/companies` — List and register companies
  - `/recruiter/companies/:id` — Edit company details
  - `/recruiter/jobs` — Recruiter dashboard of posted jobs, applicant counts, edit, and delete actions
  - `/recruiter/jobs/new` & `/recruiter/jobs/:id/edit` — Post or edit a job opening
  - `/recruiter/jobs/:id/applicants` — Review applicants, open resumes, and accept/reject applications
- **Admin (`admin` role)**
  - `/admin` — Platform overview metrics (users, job seekers, recruiters, companies, jobs, applications)
  - `/admin/users` — Search/filter all users and delete accounts (cascades related records)
  - `/admin/jobs` — Moderate and delete any job posting
  - `/admin/companies` — Moderate and delete any registered company
