# SecureConnect — Secure Connect and Communication Platform

> **Web Dev III — Lab 4 Practical Assignment**  
> A production-grade secure server-side application with robust authentication, role-based access control (RBAC), protected notes CRUD with ownership enforcement, real-time Socket.IO chat, and decoupled event-driven architecture using Node.js EventEmitter.

---

## Table of Contents
1. [Overview & Learning Objectives](#overview--learning-objectives)
2. [Technology Stack](#technology-stack)
3. [Architecture & Security Implementation](#architecture--security-implementation)
4. [Environment Setup & Installation](#environment-setup--installation)
5. [API Endpoint Documentation](#api-endpoint-documentation)
6. [Socket.IO Real-Time Chat Specification](#socketio-real-time-chat-specification)
7. [Node.js EventEmitter Implementation](#nodejs-eventemitter-implementation)
8. [Testing & Verification Suite](#testing--verification-suite)
9. [Git Commit Workflow History](#git-commit-workflow-history)

---

## Overview & Learning Objectives

The **SecureConnect** platform fulfills all requirements specified in Lab 4:
- **Authentication & Password Hashing**: Zero plaintext passwords using `bcrypt` salted rounds.
- **Stateless Session Management**: Secure `jsonwebtoken` (JWT) generation and verification.
- **Authorization & RBAC**: Granular role-based protection distinguishing standard users and admins.
- **Resource Ownership Enforcement**: Strict authorization ensuring users can only read, update, or delete their own notes.
- **Real-Time Communication**: Bidirectional Socket.IO rooms (`general`) with authenticated sockets.
- **Decoupled Event Architecture**: Native `EventEmitter` tracking critical system events (signups, logins, note lifecycle, security alerts).
- **Environment Management**: Secure parameter handling using `dotenv`.

---

## Technology Stack

- **Runtime**: Node.js (v22.x LTS)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JSON Web Tokens (`jsonwebtoken`) & `bcrypt`
- **Real-Time Engine**: `Socket.IO` (v4.x)
- **Event Bus**: Native Node.js `events.EventEmitter`
- **Testing**: `supertest` & `socket.io-client`

---

## Architecture & Security Implementation

```
├── .env.example              # Template environment variables
├── .gitignore                # Excludes credentials, node_modules, logs
├── package.json              # Project manifest and scripts
├── server.js                 # HTTP & Socket.IO server entrypoint
├── src/
│   ├── app.js                # Express app configuration & middleware
│   ├── config/
│   │   └── db.js             # Mongoose connection & lifecycle handlers
│   ├── controllers/
│   │   ├── authController.js # Signup & login logic
│   │   └── noteController.js # Notes CRUD logic
│   ├── events/
│   │   └── appEvents.js      # Decoupled EventEmitter bus & listeners
│   ├── middleware/
│   │   ├── auth.js           # JWT verification (Bearer token & cookie)
│   │   ├── authorize.js      # Role-Based Access Control (RBAC)
│   │   ├── checkNoteOwnership.js # Resource-level ownership enforcement
│   │   ├── errorHandler.js   # Centralized error handler & 404 catcher
│   │   └── validator.js      # Input validation middleware
│   ├── models/
│   │   ├── Note.js           # Note schema with owner reference
│   │   └── User.js           # User schema with bcrypt hooks
│   ├── routes/
│   │   ├── authRoutes.js     # /api/auth routes
│   │   ├── noteRoutes.js     # /api/notes routes
│   │   └── userRoutes.js     # /api/user & /api/admin routes
│   ├── sockets/
│   │   └── chatSocket.js     # Socket.IO connection, room, & message handlers
│   └── utils/
│       └── token.js          # JWT sign & verify utility
└── tests/
    └── run-tests.js          # 38-assertion automated test suite
```

### Security Measures
1. **Password Safety**: Enforced pre-save `bcrypt.hash()` with auto-generated salt rounds. Passwords are never sent back in API responses (`select('-password')`).
2. **Token Security**: Tokens are signed using HMAC SHA-256 (`HS256`) with configurable expiration (`JWT_EXPIRES_IN`). Handled via Bearer Authorization header or Cookie.
3. **Defense-in-Depth Authorization**: Route-level JWT verification is combined with object-level ownership checks (`checkNoteOwnership`).
4. **Input Sanitization & Validation**: Email regex pattern enforcement, password length constraints, and trimming.
5. **Audit Logging**: Application events record security alerts on invalid password attempts and suspicious activities.

---

## Environment Setup & Installation

### 1. Prerequisites
- Node.js >= 18.x
- MongoDB (Running locally on `mongodb://127.0.0.1:27017` or via MongoDB Atlas)

### 2. Installation
```bash
git clone https://github.com/anveshna25/WebDevIII_Capstone.git
cd WebDevIII_Capstone
npm install
```

### 3. Environment Configuration
Copy the `.env.example` file to `.env`:
```bash
cp .env.example .env
```
Ensure the `.env` settings match your local environment:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/secureconnect
JWT_SECRET=supersecretjwtkey_change_in_production
JWT_EXPIRES_IN=24h
NODE_ENV=development
```

### 4. Running the Server
```bash
npm start
```
Console output:
```
[database] MongoDB connected: 127.0.0.1/secureconnect
[server] listening on http://localhost:5000
```

---

## API Endpoint Documentation

### Authentication (`/api/auth`)

#### 1. User Signup
- **URL**: `POST /api/auth/signup`
- **Request Body**:
  ```json
  {
    "username": "victor",
    "email": "victor@example.com",
    "password": "password123",
    "role": "user"
  }
  ```
- **Response** (`201 Created`):
  ```json
  {
    "message": "User registered",
    "id": "6afdd68eabca97afb749ab13",
    "username": "victor",
    "email": "victor@example.com"
  }
  ```

#### 2. User Login
- **URL**: `POST /api/auth/login`
- **Request Body**:
  ```json
  {
    "email": "victor@example.com",
    "password": "password123"
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "message": "Login successful",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```

---

### Protected Notes API (`/api/notes`)
*Requires header: `Authorization: Bearer <token>` or Cookie: `token=<token>`*

#### 3. Create Note
- **URL**: `POST /api/notes`
- **Request Body**:
  ```json
  {
    "title": "My First Note",
    "content": "This is my first note of web dev -III"
  }
  ```
- **Response** (`201 Created`):
  ```json
  {
    "_id": "6afdd68fabca97afb749ab16",
    "id": "6afdd68fabca97afb749ab16",
    "title": "My First Note",
    "content": "This is my first note of web dev -III",
    "owner": "6afdd68eabca97afb749ab13",
    "createdAt": "2026-11-18T16:47:11.079Z",
    "updatedAt": "2026-11-18T16:47:11.079Z"
  }
  ```

#### 4. Get All Notes (User-isolated)
- **URL**: `GET /api/notes`
- **Response** (`200 OK`):
  ```json
  [
    {
      "_id": "6afdd68fabca97afb749ab16",
      "title": "My First Note",
      "content": "This is my first note of web dev -III",
      "owner": "6afdd68eabca97afb749ab13",
      "createdAt": "2026-11-18T16:47:11.079Z"
    }
  ]
  ```

#### 5. Get Note by ID
- **URL**: `GET /api/notes/:id`
- **Response** (`200 OK` or `403 Forbidden` if not owner)

#### 6. Update Note
- **URL**: `PUT /api/notes/:id`
- **Request Body**: `{"title": "Updated Title", "content": "Updated Content"}`
- **Response** (`200 OK` or `403 Forbidden`)

#### 7. Delete Note
- **URL**: `DELETE /api/notes/:id`
- **Response** (`200 OK` or `403 Forbidden`)

---

### User & Admin Routes

#### 8. User Profile
- **URL**: `GET /api/user/profile`
- **Access**: Protected (User or Admin)

#### 9. Admin Dashboard
- **URL**: `GET /api/admin/dashboard`
- **Access**: Protected (`role: 'admin'` only)

---

## Socket.IO Real-Time Chat Specification

- **Connection**: `ws://localhost:5000`
- **Auth Handshake**: Accepts token in `auth: { token: "<jwt>" }`
- **Events**:
  - `join_room` `(roomName)`: Client joins a specific communication room (e.g., `general`).
  - `send_message` `({ room, sender, message })`: Sends chat message.
  - `receive_message`: Emitted to room members with payload `{ room, sender, message, timestamp }`.
  - Server logs format: `[room] sender: message`

---

## Node.js EventEmitter Implementation

The platform uses `src/events/appEvents.js` to decouple core side-effects:
- `user:signup`: Triggers welcome procedures and audit logging.
- `user:login`: Logs authentication sessions with timestamps.
- `note:created`: Emits notifications upon note creation.
- `note:deleted`: Records resource deletions.
- `security:alert`: Logs failed logins and brute-force attempts.

---

## Testing & Verification Suite

Execute the comprehensive automated test suite verifying all 38 criteria:
```bash
npm test
```
The test verifies:
1. User registration, duplicate checks, and input validations.
2. Bcrypt hashing with salt rounds.
3. Login and JWT issuance.
4. Protected route blocking without token (403).
5. RBAC enforcement between standard users and admins.
6. Note CRUD and ownership isolation.
7. Socket.IO client connections, room joining, and bidirectional messaging.
