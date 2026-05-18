# DocBook — Doctor Appointment Booking System

A full-stack Doctor Appointment Booking System built with React, Node.js, PostgreSQL, and Drizzle ORM.

## Tech Stack

**Frontend:** React 19 · TypeScript · Tailwind CSS v4 · React Router v7 · TanStack Query · React Hook Form + Zod · Socket.io Client  
**Backend:** Node.js · Express 4 · TypeScript · Drizzle ORM · PostgreSQL · JWT · Socket.io · Zod

---

## Setup Instructions

### Prerequisites

- Node.js 18+
- PostgreSQL 14+

### 1. Clone and Install

```bash
# Install server deps
cd server && npm install

# Install client deps
cd ../client && npm install
```

### 2. Configure Environment

```bash
cd server
cp .env.example .env
# Edit .env with your PostgreSQL credentials
```

**`server/.env`**
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/doctor_booking
JWT_SECRET=your_super_secret_jwt_key
PORT=4000
CLIENT_URL=http://localhost:5173
```

### 3. Set Up Database

```bash
cd server

# Push schema to database
npm run db:push

# Seed with demo data (8 doctors + admin + patient accounts)
npm run seed
```

### 4. Run Development Servers

```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm run dev
```

- Frontend: http://localhost:5173
- Backend:  http://localhost:4000

---

## Demo Credentials

| Role    | Email                   | Password    |
|---------|-------------------------|-------------|
| Admin   | admin@docbook.com       | Admin123!   |
| Patient | patient@docbook.com     | Patient123! |

---

## Features

### Patient Side
- Register / Login with JWT authentication
- Browse doctors with filters (specialization, search)
- View detailed doctor profiles with working hours
- Book appointments using real-time available time slots
- View and cancel appointment history

### Admin Side
- Dashboard with key metrics (doctors, patients, appointments, revenue)
- Add, edit, delete doctor profiles
- Manage doctor schedules (working hours + slot duration per day)
- View all appointments and update status (pending → confirmed → completed)

### Real-Time
- Slot availability updates instantly via Socket.io when any slot is booked or cancelled
- Concurrent double-booking prevented using PostgreSQL advisory locks (`pg_advisory_xact_lock`)

---

## API Reference

### Auth
| Method | Endpoint            | Description        | Auth     |
|--------|---------------------|--------------------|----------|
| POST   | /api/auth/register  | Register patient   | Public   |
| POST   | /api/auth/login     | Login              | Public   |
| GET    | /api/auth/me        | Get current user   | Bearer   |

### Doctors (Public)
| Method | Endpoint                        | Description                        |
|--------|---------------------------------|------------------------------------|
| GET    | /api/doctors                    | List doctors (filter + pagination) |
| GET    | /api/doctors/specializations    | Get all specializations            |
| GET    | /api/doctors/:id                | Get doctor profile + schedules     |
| GET    | /api/doctors/:id/slots?date=    | Get available time slots for date  |

### Appointments (Patient)
| Method | Endpoint                        | Description               | Auth   |
|--------|---------------------------------|---------------------------|--------|
| POST   | /api/appointments               | Book an appointment       | Bearer |
| GET    | /api/appointments               | Get my appointments       | Bearer |
| PATCH  | /api/appointments/:id/cancel    | Cancel an appointment     | Bearer |

### Admin
| Method | Endpoint                              | Description                  |
|--------|---------------------------------------|------------------------------|
| GET    | /api/admin/stats                      | Dashboard metrics            |
| GET    | /api/admin/doctors                    | List all doctors             |
| POST   | /api/admin/doctors                    | Create doctor                |
| PUT    | /api/admin/doctors/:id                | Update doctor                |
| DELETE | /api/admin/doctors/:id                | Delete doctor                |
| GET    | /api/admin/doctors/:id/schedules      | Get doctor's schedules       |
| POST   | /api/admin/doctors/:id/schedules      | Add schedule                 |
| PUT    | /api/admin/schedules/:id              | Update schedule              |
| DELETE | /api/admin/schedules/:id             | Delete schedule              |
| GET    | /api/admin/appointments               | List all appointments        |
| PATCH  | /api/admin/appointments/:id/status    | Update appointment status    |

---

## Project Structure

```
doctor-booking/
├── client/                 # React frontend
│   └── src/
│       ├── api/            # Axios API layer
│       ├── components/     # Reusable UI components
│       │   ├── ui/         # Button, Input, Badge, Modal, Spinner
│       │   └── layout/     # Navbar, AdminSidebar
│       ├── context/        # AuthContext (JWT state)
│       ├── hooks/          # useSocket (Socket.io)
│       ├── pages/
│       │   ├── auth/       # Login, Register
│       │   ├── patient/    # Doctors, DoctorDetail, Appointments
│       │   └── admin/      # Dashboard, Doctors, Schedules, Appointments
│       └── types/          # Shared TypeScript types
│
└── server/                 # Node.js backend
    └── src/
        ├── db/             # Drizzle schema + connection
        ├── middleware/      # auth (JWT), validate (Zod)
        ├── routes/          # auth, doctors, appointments, admin
        ├── controllers/     # Route handlers
        ├── services/        # Business logic
        └── socket/          # Socket.io real-time events
```

---

## Slot Booking Concurrency

Double booking is prevented using **PostgreSQL advisory locks**:

1. Before inserting an appointment, acquire a transaction-level advisory lock keyed on `(doctorId, date, startTime)`
2. Check if a non-cancelled appointment already exists for that slot
3. If clear, insert the appointment and commit — lock is released automatically
4. If another request acquired the lock simultaneously, it waits, then sees the existing booking and returns a 409 error

This guarantees at most one booking per slot even under concurrent load.
