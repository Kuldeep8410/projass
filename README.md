# Expert Booking App

A full-stack app for finding experts and booking sessions with them. Booked slots are broadcast in real time to other people viewing the same expert.

## Features

- Browse experts and view their available slots
- Book a slot with contact details and notes
- Look up bookings by email
- Live slot updates through Socket.IO rooms
- Double-booking protection: a unique MongoDB index on expert, date and time rejects a second booking with a `409` response

## Tech stack

- **Frontend:** React, Vite, Tailwind CSS, React Hook Form, Zod, Framer Motion
- **Backend:** Node.js, Express, Socket.IO
- **Database:** MongoDB with Mongoose

## Run locally

You need Node.js and a running MongoDB instance.

```bash
git clone https://github.com/Kuldeep8410/projass.git
cd projass
```

Create `backend/.env`:

```env
PORT=5001
MONGO_URI=mongodb://localhost:27017/expert_booking
```

Start the backend:

```bash
cd backend
npm install
node seed.js     # adds sample experts
node server.js
```

Start the frontend in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend calls `http://localhost:5001/api` by default. Set `VITE_API_URL` to use a different API address.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/experts` | List experts |
| GET | `/api/experts/:id` | Get one expert |
| POST | `/api/bookings` | Create a booking |
| GET | `/api/bookings?email=` | List bookings for an email |
| PATCH | `/api/bookings/:id/status` | Update a booking's status |
| GET | `/health` | Health check |
