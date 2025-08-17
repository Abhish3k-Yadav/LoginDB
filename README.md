# Employee Management Admin Panel (MERN)

Backend: Express + MongoDB (Mongoose) + JWT + Multer + Helmet + Rate Limiting.  
Frontend: React (Vite) + React Router + Axios.

## Core Features

* Secure JWT login (username + password). Token & username stored in localStorage.
* Dashboard with welcome text and logged-in username.
* Employee CRUD (create, list, detail, update, delete) with:
	* Search (multi-field: name, email, mobile, designation)
	* Pagination (page & limit)
	* Sorting (any exposed sortable field; default f_Id asc)
	* Active / Inactive toggle
	* Filter by active status
* Image upload (jpg/png) with 2MB limit; served from `/uploads/<filename>`.
* Duplicate email protection (server + client) with real-time check endpoint supporting exclusion when editing.
* Field validations (client + server) for required values, email, mobile (7–15 digits), course selection.
* Consistent error responses & global error handler (maps file size & type errors to 400).
* Security hardening: Helmet headers, rate-limited `/api/login`, restricted CORS origins (configurable), JWT auth middleware.
* Comprehensive integration tests using Jest + Supertest + in-memory Mongo.

## Default Login (Development)

If you ran the seed or reset script the default credentials are:

* Username: `admin`
* Password: `Admin@123`

Scripts:

* `npm run seed` – creates the admin if it does not already exist.
* `npm run reset-admin` – deletes any existing `admin` user and recreates it (ensures password hashing).

Credentials are stored in collection `t_logins` with hashed password (`bcrypt`).

## Directory Overview

```text
backend/
	src/
		app.js                   Express app factory
		server.js                Startup script
		config/db.js             Mongo connection helper
		middleware/auth.js       JWT auth middleware
		models/Employee.js       Employee schema (auto-increment f_Id)
		models/Login.js          Login schema (password hashing)
		routes/authRoutes.js     login + rate limiter
		routes/employeeRoutes.js CRUD + search + duplicate email + active toggle
		uploads/                 Image storage
	tests/                     Jest + Supertest integration tests
frontend/
	src/pages                 React pages (Dashboard, EmployeeList, EmployeeForm, Login)
```

## API Endpoints (prefix `/api`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /login | No | Obtain JWT (rate limited) |
| GET | /employees | Yes | List employees (query: page, limit, search, sortField, sortOrder, active) |
| GET | /employees/:id | Yes | Get employee by numeric `f_Id` or Mongo `_id` |
| GET | /employees/check-email | Yes | Check if email exists (`email`, optional `excludeId`) |
| POST | /employees | Yes | Create (multipart form-data) |
| PUT | /employees/:id | Yes | Update (multipart form-data; omit image to keep) |
| PATCH | /employees/:id/active | Yes | Toggle or set active state |
| DELETE | /employees/:id | Yes | Delete |
| GET | /health | No | Health info (db state) |

### Create / Update Multipart Fields

| Field | Type | Notes |
|-------|------|-------|
| name | text | required |
| email | text | unique, required |
| mobile | text | 7–15 digits |
| designation | text | One of HR, Manager, Sales |
| gender | text | M or F |
| course | repeated text | One or more of MCA,BCA,BSC |
| image | file (optional) | jpg/png, ≤ 2MB |

## Environment Variables

Copy `.env.example` to `.env` and set:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/employee_admin
JWT_SECRET=change_me_securely
MONGOOSE_DEBUG=false
CORS_ORIGINS=http://localhost:3000
```

## Backend Setup

```bash
cd backend
npm install
cp .env.example .env   # adjust values
npm run seed            # optional: sets up user if missing
npm run dev             # start dev server
```

### Seed / Reset Admin User

Two options:

1. Use scripts: `npm run seed` (only if missing) or `npm run reset-admin` (force recreate & hash).
2. Manual (Mongo shell):

```js
use employee_admin;
db.t_logins.insertOne({ f_sno:1, f_userName:'admin', f_Pwd:'Admin@123' });
```

Direct inserts store plain text; the app hashes only on model `save()`. Prefer the scripts.

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
# visit http://localhost:3000
```

## Running Tests

```bash
cd backend
npm test
```

Coverage includes: auth success/fail, employee CRUD + toggle, duplicate email (excludeId), file size/type rejection.

## Security Notes

* Helmet security headers
* Rate limiting on login
* Strong JWT secret required in production
* Restricted CORS origin list
* File upload type & size validation

## Client-Side Behavior

* Duplicate email check on blur (edit passes `excludeId`)
* Existing image preview when editing
* Local validation for all required fields & constraints

## Future Improvements

* Central Axios interceptor for 401 + token refresh
* Password change & user management
* Role-based authorization
* Bulk import/export (CSV)
* Enhanced logging & audit trails
* More validation/error-path test coverage
* CI pipeline & lint enforcement

## License

Internal / educational project (add a license if distributing publicly).

