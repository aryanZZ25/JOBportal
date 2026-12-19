# JOBPortal

A full-stack Job Portal web application built with **React**, **Vite**, **Tailwind CSS**, **Node.js**, **Express**, and **PostgreSQL (Supabase)**. It supports role-based workflows for **Students (Job Seekers)**, **Recruiters**, and **Admins**.

## Features

### Public & Job Seekers (`student`)
- Browse, search, and filter job listings (`/jobs`, `/jobs/:id`)
- Register, log in, and manage authentication via HTTP-only JWT cookies
- Update profile details, skills, and upload resumes (`/profile`)
- Apply to jobs, track application status, and withdraw applications (`/applications`)

### Recruiters (`recruiter`)
- Register and update company profiles (`/recruiter/companies`, `/recruiter/companies/:id`)
- Create, edit, and delete job postings (`/recruiter/jobs`, `/recruiter/jobs/new`, `/recruiter/jobs/:id/edit`)
- Review job applicants and update application statuses (`/recruiter/jobs/:id/applicants`)

### Platform Admin (`admin`)
- View platform statistics on the admin dashboard (`/admin`)
- Manage users, jobs, and companies across the platform (`/admin/users`, `/admin/jobs`, `/admin/companies`)
- Automatic default admin creation on server startup

## Tech Stack

- **Frontend:** React 19, Vite 8, React Router 7, Tailwind CSS 4, Axios, Lucide React, Sonner
- **Backend:** Node.js (ESM), Express 5, PostgreSQL / Supabase (`pg`), JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `cors`, `multer`

## Project Structure

```text
JOBPortal/
├── backend/
│   ├── controllers/        # Route handlers (admin, application, company, job, user)
│   ├── middlewares/        # Auth, role checks, and multer file uploads
│   ├── models/             # PostgreSQL query repositories (User, Company, Job, Application)
│   ├── routes/             # Express API v1 routers
│   ├── schema.sql          # PostgreSQL relational schema (tables & foreign keys)
│   ├── uploads/            # Local uploaded files served at /uploads
│   ├── utils/              # DB connection, admin seeding, and sample data seeding
│   ├── index.js            # Express server entry point
│   └── package.json
└── frontend/
    ├── public/             # Static assets
    ├── src/
    │   ├── components/     # Common UI, job cards/filters, and layout components
    │   ├── context/        # AuthContext
    │   ├── hooks/          # Custom hooks (useDebounce)
    │   ├── pages/          # Public, student, recruiter, and admin pages
    │   ├── services/       # Axios API client and resource services
    │   ├── utils/          # Formatters and validators
    │   ├── App.jsx         # Application router
    │   └── main.jsx
    ├── .env.example
    └── package.json
```

## Prerequisites

- **Node.js** (v18+ recommended)
- **PostgreSQL** (Supabase project or local PostgreSQL instance)

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/aryanZZ25/JOBportal.git
cd JOBportal
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `backend/.env` file:

```env
PORT=8000
# Supabase Session Pooler URI (recommended for Render / IPv4 hosts):
DATABASE_URL=postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres
SECRET_KEY=your_jwt_secret_key
FRONTEND_URL=http://localhost:5173
ADMIN_EMAIL=admin@jobportal.com
ADMIN_PASSWORD=your_admin_password
```

*(Optional)* Seed sample recruiters, students, companies, jobs, and applications:

```bash
npm run seed
```

Start the backend server:

```bash
npm start
```

The backend runs on `http://localhost:8000` by default.

### 3. Frontend Setup

Open a new terminal in the project root:

```bash
cd frontend
npm install
```

Create a `frontend/.env` file (see `frontend/.env.example`):

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Start the development server:

```bash
npm run dev
```

The frontend runs on `http://localhost:5173` by default.

## Available Scripts

### Backend (`backend/package.json`)
- `npm start` — Start the Express server (`node index.js`)
- `npm run seed` — Seed sample data (`node utils/seedSampleData.js`)

### Frontend (`frontend/package.json`)
- `npm run dev` — Start Vite dev server
- `npm run build` — Build for production
- `npm run preview` — Preview production build locally
- `npm run lint` — Run ESLint

## API Overview

Base prefix: `/api/v1`

- `/api/v1/user` — Registration, login, logout, current user (`/me`), profile update
- `/api/v1/company` — Recruiter company registration, listing, details, and updates
- `/api/v1/job` — Public job browsing/details and recruiter job CRUD
- `/api/v1/application` — Student job applications/withdrawals and recruiter applicant status updates
- `/api/v1/admin` — Admin stats and user/job/company management
