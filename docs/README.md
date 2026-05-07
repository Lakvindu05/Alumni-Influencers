# Alumni Influencer Platform — CW1 API

A RESTful Web API built with Node.js, Express, Sequelize, and MySQL for the Alumni Influencer platform. Submitted as Coursework 1 for 6COSC022W Advanced Server-Side Web Development at the University of Westminster.

**Student:** J A L Siriwardena — W1953896 | 20211125
**Module Leader:** Mr. Indrajith Ekanayake

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Setup and Installation](#setup-and-installation)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Running the Server](#running-the-server)
- [API Endpoints](#api-endpoints)
- [Client Types and API Keys](#client-types-and-api-keys)
- [Authentication](#authentication)
- [Swagger Docs](#swagger-docs)
- [Security](#security)
- [Docs and Diagrams](#docs-and-diagrams)

---

## Overview

The Alumni Influencer API is the backend for an augmented reality alumni engagement platform. Alumni register accounts, verify their email, build professional profiles, and compete in a daily blind bidding system for a featured placement slot. External client applications access protected data through bearer tokens backed by the api_keys table.

This codebase
 is Part 1 of a two-part submission. The Coursework 2 analytics dashboard will consume this API.

---

## Tech Stack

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
| API docs | Swagger UI | Interactive documentation at /api-docs |

---

## Project Structure

```
alumni-influencer-platform/
├── backend/
│   ├── bin/
│   │   └── www                  # HTTP server entry point
│   ├── config/
│   │   ├── db.js                # Sequelize MySQL connection
│   │   ├── mailer.js            # Nodemailer SMTP transport
│   │   └── swagger.js           # OpenAPI 3.0 spec
│   ├── controllers/
│   │   ├── auth.js              # Register, verify, login, logout, reset
│   │   ├── profile.js           # Profile CRUD with child records
│   │   ├── bid.js               # Blind bidding logic and finalization
│   │   ├── apiKey.js            # API key generation, listing, revocation
│   │   ├── client.js            # Bearer-token protected endpoints
│   │   └── public.js            # Unauthenticated public endpoints
│   ├── middleware/
│   │   ├── auth.js              # Session authentication guard
│   │   └── apiKeyAuth.js        # Bearer token validation and usage logging
│   ├── models/
│   │   ├── index.js             # Sequelize model and association loader
│   │   ├── user.js              # Users table
│   │   ├── profile.js           # Alumni profiles and all child tables
│   │   ├── bid.js               # Bids and featured history
│   │   ├── authToken.js         # Verification and reset token tables
│   │   └── apiKey.js            # API keys and usage logs
│   ├── routes/
│   │   ├── index.js             # Root route
│   │   ├── auth.js              # /api/auth/*
│   │   ├── profile.js           # /api/profile/*
│   │   ├── bid.js               # /api/bids/*
│   │   ├── public.js            # /api/public/*
│   │   ├── apiKey.js            # /api/keys/*
│   │   └── client.js            # /api/client/*
│   ├── services/
│   │   └── email.js             # Email sending helpers
│   ├── database/
│   │   └── schema.sql           # Full MySQL schema
│   ├── app.js                   # Express app setup and route mounting
│   ├── .env.example             # Environment variable template
│   └── package.json
├── frontend/                    # CW2 analytics dashboard (Part 2)
└── docs/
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

## Setup and Installation

Clone the repository and move into the backend folder.

```bash
git clone <your-repo-url>
cd alumni-influencer-platform/backend
```

Install dependencies.

```bash
npm install
```

Copy the environment file and fill in your values.

```bash
cp .env.example .env
```

Create the database and run the schema.

```bash
mysql -u root -p < database/schema.sql
```

Start the server.

```bash
npm start
```

The API runs at `http://localhost:3000`. Swagger docs are at `http://localhost:3000/api-docs`.

---

## Environment Variables

All required variables are listed in `.env.example`. Copy that file to `.env` and replace the placeholder values.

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
```

To generate a Gmail App Password, go to Google Account, then Security, then 2-Step Verification, then App Passwords. Do not commit the `.env` file. It is listed in `.gitignore`.

---

## Database Setup

The full schema is in `database/schema.sql`. Running it creates all required tables.

```bash
mysql -u root -p < database/schema.sql
```

| Table | Purpose |
|---|---|
| users | Registered alumni accounts |
| alumni_profiles | Profile data linked one-to-one with users (bio, role, company, industry_sector, programme, graduation_date) |
| degrees | Academic degree records per profile |
| certifications | Professional certifications per profile |
| licences | Licences per profile |
| courses | Short courses per profile |
| employment_history | Work history records per profile |
| email_verification_tokens | Single-use tokens for email verification |
| password_reset_tokens | Single-use tokens for password reset |
| bids | Blind auction bid records |
| featured_history | Daily auction winners |
| api_keys | Client API keys with type and revocation status |
| api_logs | Per-request usage log for API keys |

---

## Running the Server

```bash
# Standard start
npm start

# With debug output
DEBUG=backend:* npm start
```

---

## API Endpoints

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
| POST | `/api/profile` | Session | Create alumni profile (accepts: bio, linkedin_url, current_role, current_company, industry_sector, programme, graduation_date, degrees, certifications, licences, courses, employment_history) |
| GET | `/api/profile/me` | Session | Get own profile with all child records |
| PUT | `/api/profile/me` | Session | Update profile and child records |
| DELETE | `/api/profile/me` | Session | Delete profile |

### Bidding — `/api/bids`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/bids` | Session | Place a bid for today's auction |
| GET | `/api/bids/me` | Session | Get current active bid |
| GET | `/api/bids/me/history` | Session | Get full bid history |
| PUT | `/api/bids/:id` | Session | Increase bid amount |
| POST | `/api/bids/finalize` | Session | Finalize auction and select winner |

### Public — `/api/public`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/public/featured-alumnus/today` | None | Today's featured alumnus |

### API Keys — `/api/keys`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/keys` | Session | Generate a new API key |
| GET | `/api/keys` | Session | List own API keys |
| GET | `/api/keys/usage` | Session | View usage logs for own keys |
| DELETE | `/api/keys/:id` | Session | Revoke an API key |

### Client — `/api/client`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/client/featured-alumnus/today` | Bearer token | Today's featured alumnus for client apps |

### Docs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api-docs` | None | Swagger UI interactive documentation |

---

## Client Types and API Keys

When generating an API key, a `client_type` value is passed in the request body. This identifies the intended consumer of the key.

| client_type | Intended consumer |
|---|---|
| `ar-client` | Mobile AR application |
| `analytics-client` | CW2 analytics dashboard |

API keys are generated as 64-character random hex strings using `crypto.randomBytes`. Only the SHA-256 hash is stored in the database. The plain key is returned once at creation and cannot be retrieved again. Every request made with a bearer token is logged to `api_logs` with the endpoint, HTTP method, status code, and timestamp. Keys can be revoked at any time via `DELETE /api/keys/:id`.

---

## Authentication

Alumni users authenticate through session cookies. On successful login, the server creates a server-side session and sets a `connect.sid` httpOnly cookie with a one-hour expiry. The session is destroyed on logout and the cookie is cleared.

External clients authenticate by passing the API key as a bearer token in the Authorization header of every request.

```
Authorization: Bearer <your-api-key>
```

The `apiKeyAuth` middleware hashes the incoming token and compares it against stored key hashes. If the key is not found or is marked as revoked, the request is rejected with 401 before the controller is reached. Usage is logged regardless of whether the request succeeds.

---

## Swagger Docs

Interactive API documentation is available at `http://localhost:3000/api-docs` after starting the server. All endpoints, request body schemas, and example responses are documented there. The bearer token security scheme is configured in the Swagger spec so client endpoints can be tested directly from the browser.

---

## Security

| Measure | Detail |
|---|---|
| Password hashing | bcryptjs with 10 salt rounds, applied at registration and password reset |
| Token generation | crypto.randomBytes(32), only the SHA-256 hash is stored |
| Single-use tokens | used_on field set on first use, expiry checked before token is accepted |
| Session cookies | httpOnly flag, 1-hour maxAge, server-side session storage |
| API key storage | Hash only stored in database, plain key returned once at generation |
| Input sanitization | trim and toLowerCase normalization applied before all database writes |
| SQL injection | Sequelize parameterised queries throughout, no raw string interpolation |
| User enumeration | forgot-password returns identical response regardless of whether email exists |

---

## Docs and Diagrams

All architectural diagrams are in the `docs/` folder and are referenced in the technical report.

| File | Contents |
|---|---|
| `arcticture-diagram.png` | Overall system architecture |
| `ERD.png` | Entity Relationship Diagram |
| `MVC-diagram.png` | MVC-style request flow through middleware and controllers |
| `routing-diagram.png` | Route module structure from app.js |
| `registration-email-verification-sequence-diagram.png` | Registration and email verification sequence |
| `bid-submission-flow-diagram.png` | Blind bidding decision and validation flow |