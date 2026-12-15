# FindIt: Smart Campus Lost & Found Management System

A beginner-friendly MERN stack web application for reporting, searching, matching, and verifying lost and found items on a college campus.

## Features
- **Authentication & Roles**: Registration (name, college email, password), login, logout, bcrypt password hashing, JWT authentication with expired-session handling, and role separation (`user`, `admin`). Registration never sets `admin`.
- **Lost & Found Reporting**: Report items with category, location, date, optional image upload (JPG/PNG/WEBP up to 5MB stored in `/uploads`), and private identifying details hidden from public endpoints.
- **Backend Search & Filtering**: Search by item name and filter by category, campus location, and lost/found type sorted newest first.
- **Rule-Based Matching**: Compares lost vs. found items in plain JavaScript by category, name/description keyword overlap, location closeness, and date proximity (labeled "Possible Match").
- **Claim Verification Workflow**: Users submit a claim with reason + private identifying details (blocked on their own reports). Reporters or admins manually approve or reject claims. Approval sets item status to `Claimed`; rejection restores `Lost`/`Found` if no other claim is pending.
- **Admin Dashboard**: View system totals (users, reports, lost, found, pending claims), browse users, delete bad/duplicate reports, approve/reject claims, and update item statuses.

## Project Structure
```text
FindIt-MERN/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── utils/matchItems.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── components/
│   │   ├── constants/
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Install & Run Commands

### 1. Backend
```bash
cd FindIt-MERN/backend
npm install
cp .env.example .env
# Edit .env with your MongoDB Atlas URI and JWT_SECRET
npm run dev
```

### 2. Optional Seed Data (12 sample campus items + 2 users)
```bash
cd FindIt-MERN/backend
npm run seed
```
Seeded user credentials: `alice@campus.edu` and `bob@campus.edu`, password: `password123`.

### 3. Frontend
```bash
cd FindIt-MERN/frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## MongoDB Atlas Setup
1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write permissions.
3. Add your IP address (or `0.0.0.0/0` for development) under **Network Access**.
4. Copy the connection string and paste it into `backend/.env` as `MONGO_URI`.

## Creating Your First Admin User
Registration always creates a standard `user` account for security.
1. Register normally through `/register` (for example, `admin@campus.edu`).
2. Open MongoDB Atlas **Browse Collections** (or MongoDB Compass).
3. Open the `users` collection in your `findit` database.
4. Edit that user's document and change `"role": "user"` to `"role": "admin"`.
5. Log out and log back in to access `/admin`.
