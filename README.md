# CinePrime — Talent & Project Hiring Platform

**CinePrime** is a modern, full-stack talent showcase and project recruitment portal for the entertainment industry (movies, web series, short films, commercials, VFX, theatre, music videos, etc.).

It connects film industry professionals (**actors, directors, cinematographers, VFX artists, screenwriters, editors, music directors, dancers**, etc.) with production houses and recruiters.

---

## 🚀 Live Tech Stack

* **Frontend**: Next.js 16 (App Router) + React 19 + Tailwind CSS + Lucide Icons + Cinematic Dark Glassmorphism Theme (Gold & Crimson Accents).
* **Backend**: Node.js + Express.js + TypeScript.
* **Database**: MongoDB + Mongoose (with dual-mode fallback seed store for zero-configuration local execution).
* **Authentication**: JWT authentication with bearer tokens, bcryptjs password hashing, and role-based middleware (`talent`, `project_admin`, `super_admin`).
* **Storage & Media**: Video reel lightbox player, IMDb profile integration, QR code profile sharing generator.
* **Smart AI Features**: AI role recommendation engine and AI audition match scoring.

---

## 📁 Repository Structure

```text
c:\Users\DELL-PC\OneDrive\Desktop\agriculture\
├── backend/
│   ├── src/
│   │   ├── middleware/
│   │   │   └── auth.ts                 # JWT authentication & role-based security
│   │   ├── models/
│   │   │   ├── User.ts                 # User MongoDB Schema
│   │   │   ├── Profile.ts              # Profile & Industry Roles Schema
│   │   │   ├── Portfolio.ts            # Video reels, headshots & resume Schema
│   │   │   ├── Project.ts              # Film project Schema
│   │   │   ├── Vacancy.ts              # Casting call vacancy Schema
│   │   │   ├── Application.ts          # Audition application Schema
│   │   │   ├── Message.ts              # Recruiter <-> Talent chat Schema
│   │   │   ├── Notification.ts         # Platform alert notification Schema
│   │   │   └── Report.ts               # Abuse/flag report Schema
│   │   ├── routes/
│   │   │   ├── authRoutes.ts           # Login, Register, Me, Password Reset
│   │   │   ├── profileRoutes.ts        # Profile & Portfolio CRUD, Talent Search
│   │   │   ├── projectRoutes.ts        # Projects & Vacancies API
│   │   │   ├── applicationRoutes.ts    # Application submission & Recruiter status updates
│   │   │   ├── messageRoutes.ts        # Chat messaging engine
│   │   │   ├── notificationRoutes.ts   # In-app notifications
│   │   │   ├── adminRoutes.ts          # Super admin oversight & user verification
│   │   │   └── aiRoutes.ts             # AI match score & role recommendation
│   │   ├── services/
│   │   │   └── store.ts                # Seed database store engine
│   │   └── server.ts                   # Express server entry point
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── app/
    │   ├── page.tsx                    # Cinematic Landing Page
    │   ├── globals.css                 # Dark gold/crimson glassmorphic theme
    │   ├── layout.tsx                  # Root layout with Navbar & Footer
    │   ├── auth/
    │   │   ├── login/page.tsx          # Authentication Sign In
    │   │   └── register/page.tsx       # Sign Up with Role selector
    │   ├── onboarding/page.tsx         # Profile setup wizard
    │   ├── dashboard/page.tsx          # Dynamic role-aware control center
    │   ├── projects/
    │   │   ├── page.tsx                # Browse Projects & Vacancies catalog
    │   │   └── [id]/page.tsx           # Project details & one-click application modal
    │   ├── talents/
    │   │   ├── page.tsx                # Talent Directory with filter controls
    │   │   └── [id]/page.tsx           # Public showcase profile with reel player & QR code
    │   ├── applications/page.tsx       # Talent application tracker
    │   ├── portfolio/page.tsx          # Portfolio studio (Reels, headshots, resume)
    │   ├── messages/page.tsx           # Recruiter & Talent chat room
    │   ├── notifications/page.tsx      # Notifications hub
    │   ├── admin/
    │   │   ├── projects/create/page.tsx # Create project & post casting vacancy
    │   │   └── applicants/page.tsx     # Recruiter candidate review pipeline
    │   └── super-admin/page.tsx        # Super admin platform console
    ├── components/
    │   ├── Navbar.tsx                  # Header with persona switcher & notifications
    │   └── Footer.tsx                  # Cinematic footer
    ├── lib/
    │   └── cinePrimeApi.ts             # Client API service wrapper
    └── package.json
```

---

## 🛠️ API Endpoints Summary

### Authentication
* `POST /api/auth/register` — Register new user (`talent` or `project_admin`)
* `POST /api/auth/login` — Sign in with JWT token response
* `GET /api/auth/me` — Fetch current authenticated user & profile
* `POST /api/auth/forgot-password` — Password reset request

### Profile & Portfolio
* `GET /api/profile/me` — Get current profile details & portfolios
* `PUT /api/profile/me` — Update profile bio, skills, location, languages, social links
* `GET /api/profile/:userId` — Public talent showcase profile
* `GET /api/talents/search/list` — Talent search filtered by role, location, experience, skill
* `POST /api/portfolio` — Add new video reel, headshot, or resume PDF
* `DELETE /api/portfolio/:id` — Delete portfolio item

### Projects & Vacancies
* `GET /api/projects` — List projects with filter by type, status, location
* `GET /api/projects/:id` — Project details with open casting call vacancies
* `POST /api/projects` — Create project (Recruiter/Admin)
* `GET /api/vacancies/vacancies/all` — List active role vacancies
* `POST /api/vacancies/vacancies` — Post casting vacancy for project

### Applications & Recruitment
* `POST /api/applications` — Submit one-click application with cover note & audition reel
* `GET /api/applications/my` — Talent application status tracking
* `GET /api/applications/project/:projectId` — Recruiter view of candidates for project
* `PATCH /api/applications/:id/status` — Recruiter status transition (`pending`, `shortlisted`, `selected`, `rejected`)

### Messaging & Notifications
* `GET /api/messages/conversations` — Active conversation history
* `GET /api/messages/:otherUserId` — Get chat messages with specific user
* `POST /api/messages` — Send direct message
* `GET /api/notifications` — Fetch user notifications
* `PATCH /api/notifications/read-all` — Mark notifications read

### AI Features & Admin Oversight
* `POST /api/ai/match-score` — Calculate audition match score percentage
* `POST /api/ai/role-recommendation` — AI role recommendation
* `GET /api/admin/analytics` — Platform metrics & charts
* `PATCH /api/admin/users/:id/verify` — Toggle user verification badge

---

## ⚡ Quick Start (Local Execution)

1. **Start Backend Server**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   *Express server starts on `http://localhost:5000`*

2. **Start Frontend Server**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   *Next.js application starts on `http://localhost:3000`*

---

## 🔑 Demo Accounts for Evaluation

You can use the built-in demo credentials on the Login page:

| Role | Email | Password |
|---|---|---|
| **Film Talent** | `aarav@talent.com` | `password123` |
| **Recruiter Admin** | `recruiter@dharmafilms.com` | `password123` |
| **Super Admin** | `admin@cineprime.com` | `admin123` |

---

## 📜 License

Released under the MIT License. Built for CinePrime Talent & Project Hiring Platform.

🌐 Live Production Deployment URLs
Frontend Web Application (Production):
👉 https://frontend-shaiks-projects-a7470d9a.vercel.app

Backend Express API (Production):
👉 https://backend-shaiks-projects-a7470d9a.vercel.app