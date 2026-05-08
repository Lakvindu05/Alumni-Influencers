# Alumni Influencer Platform

A full-stack web application built for 6COSC022W Advanced Server-Side Web Development at the University of Westminster.

**Student:** J A L Siriwardena — W1953896 | 20211125  
**Module Leader:** Mr. Indrajith Ekanayake

The project is split across two courseworks:

- **CW1 — RESTful API (backend):** Alumni registration, profile management, blind bidding, and a bearer-token authenticated API consumed by external clients.
- **CW2 — Analytics Dashboard (frontend):** A server-rendered web application that consumes the CW1 API to display alumni data, analytics charts, and bidding tools for university staff.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Setup — Backend](#setup--backend)
- [Setup — Frontend](#setup--frontend)
- [Environment Variables — Backend](#environment-variables--backend)
- [Environment Variables — Frontend](#environment-variables--frontend)
- [Database Setup](#database-setup)
- [Demo Data](#demo-data)
- [Running the Application](#running-the-application)
- [Backend API Endpoints](#backend-api-endpoints)
- [Analytics API Endpoints](#analytics-api-endpoints)
- [Frontend Pages](#frontend-pages)
- [Client Types and API Keys](#client-types-and-api-keys)
- [Authentication](#authentication)
- [Swagger Docs](#swagger-docs)
- [Security](#security)
- [Docs and Diagrams](#docs-and-diagrams)

---

## Overview

### Part 1 — Backend API

The Alumni Influencer API is the backend for an augmented reality alumni engagement platform. Alumni register accounts, verify their email, build professional profiles, and compete in a daily blind bidding system for a featured placement slot. External client applications access protected data through bearer tokens backed by the `api_keys` table.

### Part 2 — Analytics Dashboard

The analytics dashboard is a dedicated university-facing web client that consumes the CW1 API. University staff log in, view visualisations of alumni employment data, browse the alumni directory with filters, and manage their own bidding activity. The dashboard calls the analytics API using a scoped bearer token with `read:alumni` and `read:analytics` permissions.

---

## Tech Stack

### Backend

| Layer | Technology | Role |
|---|---|---|
| Runtime | Node.js | Server-side JavaScript execution |
| Framework | Express.js | Routing, middleware, and endpoint handling |
| ORM | Sequelize | Model definitions and MySQL query abstraction |
| Database | MySQL 8 | Relational persistent storage |
| User auth | express-session | Cookie-backed session for alumni users |
| Client auth | Bearer token | API key validation for external clients |
| Password security | bcryptjs | Hashing at 10 salt rounds |
| Token security | crypto | Cryptographically random token generation |
| Email | Nodemailer | SMTP delivery for verification and reset flows |
| Validation | express-validator | Request body and query parameter validation |
| Security headers | Helmet.js | HTTP security headers |
| Rate limiting | express-rate-limit | Per-route request throttling |
| Scheduler | node-cron | Automated midnight auction finalisation |
| API docs | Swagger UI | Interactive documentation at `/api-docs` |

### Frontend

| Layer | Technology | Role |
|---|---|---|
| Runtime | Node.js | Server-side JavaScript execution |
| Framework | Express.js | Routing and session management |
| Templating | EJS | Server-rendered HTML views |
| HTTP client | Axios | API requests to the backend from the server |
| Charting | Chart.js (CDN) | Data visualisations in the browser |
| Export | html2canvas (CDN) | Chart and table PNG download |
| Auth | express-session | Session-backed login for dashboard users |

---

## Project Structure

```
alumni-influencer-platform/
├── apps/
│   ├── backend/
│   │   ├── bin/
│   │   │   └── www                       # HTTP server entry point
│   │   ├── config/
│   │   │   ├── db.js                     # Sequelize MySQL connection
│   │   │   └── mailer.js                 # Nodemailer SMTP transport
│   │   ├── controllers/
│   │   │   ├── analytics.js              # Analytics query handlers
│   │   │   ├── auth.js                   # Register, verify, login, logout, reset
│   │   │   ├── bid.js                    # Blind bidding logic and finalisation
│   │   │   ├── apiKey.js                 # API key generation, listing, revocation
│   │   │   ├── client.js                 # Bearer-token protected AR client endpoints
│   │   │   ├── profile.js                # Profile CRUD with child records
│   │   │   └── public.js                 # Unauthenticated public endpoints
│   │   ├── cron/
│   │   │   └── auctionFinalizer.js       # Scheduled midnight auction winner selection
│   │   ├── middleware/
│   │   │   ├── auth.js                   # Session authentication guard
│   │   │   ├── apiKeyAuth.js             # Bearer token validation and usage logging
│   │   │   ├── upload.js                 # Multer file upload configuration
│   │   │   └── validate.js               # express-validator error handler
│   │   ├── models/
│   │   │   ├── index.js                  # Sequelize model and association loader
│   │   │   ├── user.js                   # Users table
│   │   │   ├── profile.js                # Alumni profiles and all child tables
│   │   │   ├── bid.js                    # Bids and featured history
│   │   │   ├── authToken.js              # Verification and reset token tables
│   │   │   └── apiKey.js                 # API keys and usage logs
│   │   ├── routes/
│   │   │   ├── index.js                  # Root route
│   │   │   ├── analytics.js              # /api/analytics/*
│   │   │   ├── auth.js                   # /api/auth/*
│   │   │   ├── bid.js                    # /api/bids/*
│   │   │   ├── client.js                 # /api/client/*
│   │   │   ├── profile.js                # /api/profile/*
│   │   │   ├── public.js                 # /api/public/*
│   │   │   └── apiKey.js                 # /api/keys/*
│   │   ├── scripts/                      # One-off utility scripts
│   │   ├── services/
│   │   │   ├── analytics.service.js      # Analytics query helpers
│   │   │   ├── auth.service.js           # Auth business logic
│   │   │   ├── bid.service.js            # Bidding business logic
│   │   │   ├── email.js                  # Email sending helpers
│   │   │   └── profile.service.js        # Profile business logic
│   │   ├── validators/
│   │   │   ├── analytics.js              # Query validation rules for analytics routes
│   │   │   ├── auth.js                   # Registration and login validation
│   │   │   ├── bid.js                    # Bid amount validation
│   │   │   └── profile.js                # Profile field validation
│   │   ├── scripts/
│   │   │   └── schema.sql                # Full MySQL schema
│   │   ├── public/
│   │   │   └── uploads/                  # Profile image uploads
│   │   ├── swagger.js                    # OpenAPI 3.0 spec
│   │   ├── app.js                        # Express app setup and route mounting
│   │   ├── .env.example                  # Environment variable template
│   │   └── package.json
│   │
│   └── frontend/
│       ├── bin/
│       │   └── www                       # HTTP server entry point
│       ├── routes/
│       │   ├── auth.js                   # Login, register, logout, password reset
│       │   ├── dashboard.js              # Main analytics dashboard page
│       │   ├── alumni.js                 # Alumni directory with filters and CSV export
│       │   ├── profile.js                # Profile view and edit
│       │   └── bid.js                    # Blind bidding interface
│       ├── views/
│       │   ├── partials/
│       │   │   ├── head.ejs              # HTML head, CSS links
│       │   │   └── nav.ejs               # Navigation bar
│       │   ├── dashboard.ejs             # Analytics dashboard with charts
│       │   ├── alumni.ejs                # Alumni directory table with filters
│       │   ├── bid.ejs                   # Bidding interface with history
│       │   ├── profile.ejs               # Profile view
│       │   ├── profile-edit.ejs          # Profile edit form
│       │   ├── login.ejs                 # Login page
│       │   ├── register.ejs              # Registration page
│       │   ├── verify-email.ejs          # Email verification status page
│       │   ├── forgot-password.ejs       # Forgot password form
│       │   ├── reset-password.ejs        # Password reset form
│       │   └── error.ejs                 # Error page
│       ├── public/
│       │   └── css/                      # Stylesheet
│       ├── app.js                        # Express app setup and route mounting
│       ├── .env.example                  # Environment variable template
│       └── package.json
│
└── docs/
    ├── README.md
    ├── arcticture-diagram.png
    ├── ERD.png
    ├── MVC-diagram.png
    ├── routing-diagram.png
    ├── registration-email-verification-sequence-diagram.png
    └── bid-submission-flow-diagram.png
```

---

## Prerequisites

- Node.js v18 or higher
- MySQL 8.0 or higher
- A Gmail account with App Password enabled for SMTP email

---

## Setup — Backend

Move into the backend folder and install dependencies.

```bash
cd apps/backend
npm install
```

Copy the environment file and fill in your values.

```bash
cp .env.example .env
```

Create the database and run the schema.

```bash
mysql -u root -p < scripts/schema.sql
```

Start the backend server.

```bash
npm start
```

The API runs at `http://localhost:3000`. Swagger docs are at `http://localhost:3000/api-docs`.

---

## Setup — Frontend

Open a second terminal, move into the frontend folder, and install dependencies.

```bash
cd apps/frontend
npm install
```

Copy the environment file and fill in your values. You will need a valid API key generated from a logged-in backend account with `read:alumni` and `read:analytics` roles.

```bash
cp .env.example .env
```

Start the frontend server.

```bash
npm start
```

The dashboard runs at `http://localhost:5500`. The backend must be running before the frontend will load any data.

---

## Environment Variables — Backend

All variables are listed in `apps/backend/.env.example`. Copy to `.env` and replace placeholder values.

```env
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=alumni_influencer

SESSION_SECRET=replace_with_a_long_random_secret

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
MAIL_FROM="Alumni Influencer <your_email@gmail.com>"

APP_BASE_URL=http://localhost:3000
FRONTEND_BASE_URL=http://localhost:5500
ALLOWED_ORIGINS=http://localhost:5500
```

To generate a Gmail App Password, go to Google Account → Security → 2-Step Verification → App Passwords. Do not commit `.env` — it is listed in `.gitignore`.

---

## Environment Variables — Frontend

All variables are listed in `apps/frontend/.env.example`. Copy to `.env` and replace placeholder values.

```env
PORT=5500

# URL of the running backend API
API_BASE_URL=http://localhost:3000

# Bearer token for the analytics dashboard API key.
# Generate this by logging into the backend and calling POST /api/keys
# with roles: ["read:alumni", "read:analytics"]
API_KEY=your_analytics_api_key_here

# Secret for the frontend session store
SESSION_SECRET=replace_with_a_long_random_secret
```

The `API_KEY` value must match a key in the backend database with at least the `read:alumni` and `read:analytics` roles. Without it the dashboard will display a 401 or 403 error on every page load.

---

## Database Setup

The full schema is in `apps/backend/scripts/schema.sql`. Running it creates all required tables.

```bash
mysql -u root -p < apps/backend/scripts/schema.sql
```

| Table | Purpose |
|---|---|
| users | Registered alumni accounts |
| alumni_profiles | Profile data linked one-to-one with users |
| degrees | Academic degree records per profile |
| certifications | Professional certifications per profile |
| licences | Licences per profile |
| courses | Short courses per profile |
| employment_history | Work history records per profile |
| email_verification_tokens | Single-use tokens for email verification |
| password_reset_tokens | Single-use tokens for password reset |
| bids | Blind auction bid records |
| featured_history | Daily auction winners |
| alumni_events | Events attended by alumni — grants bonus featured slots |
| api_keys | Client API keys with scoped roles and revocation status |
| api_logs | Per-request usage log for each API key |

---

## Demo Data

The seed script creates **200 realistic alumni** with profiles, degrees, certifications, courses, licences, and employment history. Registration dates are spread across January 2024 – April 2026 so the Monthly Registrations chart shows meaningful data across months. Graduation years are 2021 – 2025.

All seeded accounts use the password `Password123!` and are pre-verified so they can log in immediately.

### Full reset and seed (recommended for a clean demo)

This drops and recreates the database, then seeds it.

**Step 1 — Drop and recreate the schema:**

```bash
cd apps/backend
node -e "
require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
async function run() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true
  });
  await conn.query('DROP DATABASE IF EXISTS alumni_influencer');
  await conn.query(fs.readFileSync('./scripts/schema.sql', 'utf8'));
  console.log('Done.');
  await conn.end();
}
run();
"
```

**Step 2 — Run the seed script:**

```bash
node scripts/seed-alumni.js
```

Output will show a live counter as each alumni record is created. Expected final output:

```
Done — 200 created, 0 skipped (already exist).
```

### Running the seed without wiping existing data

If you only want to add seed data on top of an existing database (for example, you have your own account already registered), run the seed script on its own. It skips any email address that already exists.

```bash
node scripts/seed-alumni.js
```

### After seeding — create an API key

Because the seed does not create API keys, you need to generate one before the dashboard will load data.

1. Register or log in to any account at `http://localhost:5500/login`
2. Navigate to **API Keys** in the dashboard menu
3. Create a new key with at minimum the roles `read:alumni` and `read:analytics`
4. Copy the plain-text key shown (it is only displayed once)
5. Paste it into `apps/frontend/.env` as `API_KEY=<your-key>`
6. Restart the frontend server

The dashboard will now load all charts and the alumni directory with the seeded data.

### What the seed data covers

| Table | Approximate rows |
|---|---|
| users | 200 |
| alumni_profiles | 200 |
| degrees | 200 |
| certifications | ~350 |
| courses | ~390 |
| licences | ~110 |
| employment_history | ~315 |

Programmes seeded: Computer Science, Software Engineering, Data Science, Cybersecurity, Business IT, Artificial Intelligence, Network Engineering.

Sectors seeded: Technology, Finance, Healthcare, Consulting, Government, Media, Education, Retail & E-Commerce, Telecommunications.

---

## Running the Application

Both servers must run at the same time. Open two terminals.

**Terminal 1 — Backend:**

```bash
cd apps/backend
npm start
# Runs on http://localhost:3000
```

**Terminal 2 — Frontend:**

```bash
cd apps/frontend
npm start
# Runs on http://localhost:5500
```

For development with auto-restart:

```bash
npm run dev
```

---

## Backend API Endpoints

### Authentication — `/api/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | None | Register a new alumni account |
| GET | `/api/auth/verify-email/:token` | None | Verify email with token from link |
| POST | `/api/auth/resend-verification` | None | Resend verification email |
| POST | `/api/auth/login` | None | Log in and create session |
| POST | `/api/auth/logout` | Session | Destroy session and clear cookie |
| GET | `/api/auth/me` | Session | Return current session user |
| POST | `/api/auth/forgot-password` | None | Send password reset email |
| POST | `/api/auth/reset-password/:token` | None | Reset password using token |

### Profile — `/api/profile`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/profile` | Session | Create alumni profile |
| GET | `/api/profile/me` | Session | Get own profile with all child records |
| PUT | `/api/profile/me` | Session | Update profile and child records |
| DELETE | `/api/profile/me` | Session | Delete profile |

### Bidding — `/api/bids`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/bids` | Session | Place a bid for today's auction |
| GET | `/api/bids/me` | Session | Get current active bid and monthly allowance |
| GET | `/api/bids/me/history` | Session | Get full bid history |
| PUT | `/api/bids/:id` | Session | Increase bid amount |
| POST | `/api/bids/finalize` | Session | Manually trigger auction finalisation |

### Public — `/api/public`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/public/featured-alumnus/today` | None | Today's featured alumnus |

### API Keys — `/api/keys`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/keys` | Session | Generate a new API key with specified roles |
| GET | `/api/keys` | Session | List own API keys |
| GET | `/api/keys/usage` | Session | View per-key usage logs |
| DELETE | `/api/keys/:id` | Session | Revoke an API key |

### Client — `/api/client`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/client/featured-alumnus/today` | Bearer `read:alumni_of_day` | Today's featured alumnus for AR client apps |

### Docs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api-docs` | None | Swagger UI interactive documentation |

---

## Analytics API Endpoints

All analytics endpoints require a bearer token with the appropriate role. The dashboard uses a key with `read:alumni` and `read:analytics`.

### Overview & Stats — `read:analytics`

| Method | Endpoint | Filters | Description |
|---|---|---|---|
| GET | `/api/analytics/overview` | — | Total users, verified users, profiles, and bids |
| GET | `/api/analytics/employment-by-sector` | `programme`, `graduation_year` | Alumni count grouped by industry sector |
| GET | `/api/analytics/job-titles?limit=N` | `programme`, `graduation_year` | Top N job titles from employment history |
| GET | `/api/analytics/top-employers?limit=N` | `programme`, `graduation_year` | Top N employers from employment history |
| GET | `/api/analytics/graduation-trends` | `programme` | Graduate count grouped by year |
| GET | `/api/analytics/programme-distribution` | — | Alumni count grouped by programme |
| GET | `/api/analytics/skills-gap` | `programme`, `graduation_year` | Top certifications, courses, and licences |
| GET | `/api/analytics/bids` | — | Bid stats and recent featured winners |
| GET | `/api/analytics/registration-trends` | — | New user registrations grouped by month (Jan 2024 – present) |
| GET | `/api/analytics/sectors-by-programme` | — | Top 8 industry sectors broken down per programme — Chart.js stacked bar matrix |

### Alumni Directory — `read:alumni`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/analytics/alumni` | Paginated alumni list — filter by `programme`, `graduation_year`, `industry_sector` |
| GET | `/api/analytics/alumni/export` | Export filtered alumni list as CSV |
| GET | `/api/analytics/programmes` | Distinct list of all programmes |

---

## Frontend Pages

All pages except login, register, and password reset require an active session.

| Route | Page | Description |
|---|---|---|
| `GET /` | Redirect | Redirects to `/dashboard` if logged in, otherwise `/login` |
| `GET /login` | Login | Email and password login form |
| `GET /register` | Register | New account registration form |
| `GET /verify-email` | Verify Email | Email verification status page |
| `GET /forgot-password` | Forgot Password | Request a password reset email |
| `GET /reset-password` | Reset Password | Set a new password using the reset token |
| `GET /dashboard` | Analytics Dashboard | Overview stats, charts, and featured alumnus |
| `GET /alumni` | Alumni Directory | Filterable table of all alumni with CSV export |
| `GET /alumni/export` | CSV Download | Streams filtered alumni data as a CSV file |
| `GET /profile` | View Profile | Current user's profile |
| `GET /profile/edit` | Edit Profile | Edit profile form |
| `GET /bid` | Bidding | Place or increase a bid; view bid history and monthly allowance |
| `POST /bid` | Place/Increase Bid | Submits a new bid or bid increase to the backend |

---

## Client Types and API Keys

API keys are scoped to specific roles. Each client platform generates its own key with only the permissions it needs.

| Client Platform | Roles | Cannot Access |
|---|---|---|
| Analytics Dashboard | `read:alumni`, `read:analytics` | AR app endpoints |
| Mobile AR App | `read:alumni_of_day` | Analytics endpoints |

Keys are generated as 64-character random hex strings using `crypto.randomBytes`. Only the SHA-256 hash is stored in the database. The plain key is returned once at creation and cannot be retrieved again. Every request is logged to `api_logs` with the endpoint, HTTP method, status code, and timestamp. Keys can be revoked at any time via `DELETE /api/keys/:id`.

Available role values when creating a key:

| Role | Access |
|---|---|
| `read:alumni` | Alumni list, CSV export, programme list |
| `read:analytics` | Overview stats, charts, and aggregated analytics |
| `read:alumni_of_day` | Today's featured alumnus (AR app) |
| `read:donations` | Reserved for donation data endpoints |
| `read:bids` | Bid stats and recent winner history |

---

## Authentication

### Alumni users (session-based)

On successful login, the server creates a server-side session and sets a `connect.sid` httpOnly cookie with a one-hour expiry. The session is destroyed on logout and the cookie is cleared. This applies to both the backend `/api/auth` routes and the frontend dashboard login.

### External clients (bearer token)

External clients pass the API key as a bearer token in the `Authorization` header of every request.

```
Authorization: Bearer <your-api-key>
```

The `apiKeyAuth` middleware hashes the incoming token and compares it against stored key hashes. If the key is not found, is revoked, or does not have the required role, the request is rejected before the controller is reached.

---

## Swagger Docs

Interactive API documentation is at `http://localhost:3000/api-docs`. All endpoints, request body schemas, and example responses are documented there. The bearer token security scheme is configured so analytics and client endpoints can be tested directly from the browser.

---

## Security

| Measure | Detail |
|---|---|
| Password hashing | bcryptjs with 10 salt rounds, applied at registration and password reset |
| Token generation | `crypto.randomBytes(32)`, only the SHA-256 hash is stored |
| Single-use tokens | `used_on` field set on first use; expiry checked before token is accepted |
| Session cookies | `httpOnly` flag, 1-hour `maxAge`, server-side session storage |
| API key storage | Hash only stored in database; plain key returned once at generation |
| API key scoping | Role-based permission system; 403 returned if role is missing |
| Usage logging | Every API key request logged with endpoint, method, status, and timestamp |
| Input validation | `express-validator` rules on all routes; errors returned before controllers run |
| Input sanitisation | `trim` and `toLowerCase` normalisation applied before all database writes |
| SQL injection | Sequelize parameterised queries throughout; no raw string interpolation |
| Security headers | Helmet.js applied globally |
| CORS | Restricted to `ALLOWED_ORIGINS`; credentials enabled |
| Rate limiting | Auth routes: 20 req / 15 min. API and analytics routes: 100 req / min |
| User enumeration | Forgot-password returns identical response regardless of whether email exists |

---

## Docs and Diagrams

All architectural diagrams and submitted reports are in the `docs/` folder.

### Diagrams

| File | Contents |
|---|---|
| `System architecture diagram.png` | Overall system architecture — backend, frontend, database, and external clients |
| `Entity Relationship Diagram.png` | Full ERD showing all tables and foreign key relationships |
| `MVC data flow diagram.png` | MVC-style request flow through middleware, controllers, and models |
| `API routing structure.png` | Route module structure mounted from app.js |
| `Session authentication flow.png` | Step-by-step session login, guard middleware, and logout flow |
| `Bearer token authentication flow.png` | API key generation, hashing, role validation, and usage logging flow |
| `Blind bidding flow.png` | Bid placement, constraint checks, and midnight auction finalisation flow |
| `University intelligence dashboard flow.png` | End-to-end flow from dashboard page load through analytics API to chart render |
| `Proposed load balancing architecture.png` | Proposed production architecture with load balancing and horizontal scaling |

### Reports

| File | Contents |
|---|---|
| `w1953896_lakvindu_advanced_server_side_web_programming_cw1.pdf` | CW1 submission — RESTful API report |
| `w1953896_lakvindu_advanced_server_side_web_programming_cw2.pdf` | CW2 submission — Analytics Dashboard report |
