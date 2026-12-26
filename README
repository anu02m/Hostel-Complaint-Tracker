# Hostel Complaint Tracker

A MERN app where hostel students raise maintenance complaints and track their status, and wardens manage them in one place.

## Features
- Signup and login with JWT authentication and bcrypt password hashing
- Two roles: student and warden
- Students raise complaints and see only their own
- Wardens see all complaints and move them Open → In Progress → Resolved
- Status counts, status filter and search by room or description
- Server-side validation, loading, empty and error states, responsive layout
- Session kept across refresh, with logout on expired token

## Tech stack
MongoDB (local), Express 5, React (Vite), Node.js, Mongoose, Jest, Supertest

## Architecture
React client → REST API (Express) → MongoDB (Mongoose)

```
client/src/
  api.js         fetch wrapper, token and 401 handling
  components/    header, summary cards, form, complaint card
  pages/         auth page, dashboard
server/
  models/        User and Complaint schemas
  middleware/    token check and warden check
  routes/        auth and complaint APIs
  __tests__/     API tests
```

| Method | Route | Access |
|---|---|---|
| POST | /api/auth/signup | Public |
| POST | /api/auth/login | Public |
| GET | /api/complaints | Logged in |
| POST | /api/complaints | Logged in |
| PATCH | /api/complaints/:id/status | Warden |

## Setup
Requires Node.js and a running MongoDB server.

Create `server/.env`:
```
MONGO_URI=mongodb://127.0.0.1:27017/hostel
JWT_SECRET=your-long-random-secret
PORT=5000
```

Run the server:
```
cd server
npm install
node server.js
```

Run the client in a second terminal:
```
cd client
npm install
npm run dev
```

To create a warden, sign up, change that user's `role` to `warden` in the database and log in again.

## Testing
```
cd server
npm test
```
Tests for signup, login and role-based access are written to use a separate `hostel_test` database.

**Result:** not verified. All 13 currently fail because the database connection times out under Jest.

## Screenshots
![Login](screenshots/login.png)
![Student view](screenshots/student.png)
![Warden view](screenshots/warden.png)

## AI development experience

I also used Claude (planning, starter code, guidance and this README) and Antigravity (client setup, refactor and UI).

### Code0 task 1: Understanding the authentication flow
- **Helped by:** tracing login, JWT creation, the auth middleware and role checks.
- **Verification:** compared with the server code.
- **Outcome:** a clear picture of how protected routes and token expiry work.

### Code0 task 2: Security review
- **Helped by:** flagging open CORS and missing rate limiting.
- **Verification:** code review showed some claims were wrong. A bad token cannot reach the complaint query, because the middleware returns 401 first.
- **Outcome:** real gaps are listed under limitations.

### Code0 task 3: Input validation
- **Helped by:** pointing out that signup accepted badly formatted emails.
- **Verification:** its claim that empty room or description is accepted was wrong, as Mongoose `required` rejects empty strings.
- **Outcome:** added email format validation to signup.

### Code0 task 4: API tests
- **Helped by:** generating Jest and Supertest tests and making `server.js` export the app.
- **Verification:** I ran the tests locally and the database connection timed out.
- **Outcome:** tests are included but not yet working. The free model limit was reached during this task.

## Known limitations
- CORS allows all origins and there is no rate limiting
- The token is stored in localStorage, which is exposed if there is an XSS flaw
- Warden accounts are created directly in the database
- Some validation errors return raw Mongoose messages
- No tests for empty complaint fields, and no frontend tests
- The automated tests do not run successfully yet