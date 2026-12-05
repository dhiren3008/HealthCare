# HealthCare — Patient, Doctor & Appointment Management

A responsive healthcare web application built with HTML, CSS, Vanilla JavaScript, and `json-server` (`db.json`).

## Features

- **Landing Page (`public/index.html`)**: Hero layout with quick access to the patient registration modal and dashboard pages.
- **Patient Records (`public/patient.html`)**: Register, validate, search, filter, sort, paginate (6 per page), edit, and delete patient records with live gender and total stats.
- **Doctor Directory (`public/doctor.html`)**: Browse specialists, filter by specialization/experience/availability, sort by experience, paginate, and view full doctor details.
- **Appointment Booking (`public/appointment.html`)**: Book appointments for patients and doctors, validate required fields, prevent duplicate active slots (ignoring `Cancelled` bookings and the record being edited), reschedule, mark `Completed`, cancel with confirmation popup, and track today's local-time statistics.

## Project Structure

```text
Dr/
├── public/
│   ├── assets/
│   │   └── hero-doctor-patient.jpg
│   ├── css/
│   │   ├── base.css
│   │   ├── components.css
│   │   ├── layout.css
│   │   ├── style.css
│   │   └── variables.css
│   ├── js/
│   │   ├── appointments.js
│   │   ├── doctors.js
│   │   └── form.js
│   ├── appointment.html
│   ├── doctor.html
│   ├── index.html
│   └── patient.html
├── .gitignore
├── db.json
├── package.json
└── README.md
```

> **Note on filenames:** HTML dashboard pages use singular names (`patient.html`, `doctor.html`, `appointment.html`) while `db.json` endpoints use plural names (`/patients`, `/doctors`, `/appointments`) so `json-server` never confuses a static HTML file with a JSON API route.

## How to Run Locally

1. **Install dependencies** (first time only):
   ```bash
   npm install
   ```
2. **Start the server**:
   ```bash
   npm start
   ```
   Open `http://localhost:3000/` in your browser (`json-server` serves both `public/` and the `db.json` API endpoints).

   *(Optional)* If you also use VS Code Live Server on port 5500, keep `json-server` running on port 3000 and open `public/index.html` through Live Server.

## How to Deploy (Render / Railway)

Because this project uses `json-server` to serve `public/` and read/write `db.json`, deploy it as a **Node.js Web Service** (e.g., Render or Railway, not a static-only host):

- **Build Command**: `npm install`
- **Start Command**: `npm start`

*(Note: On free hosting tiers, `db.json` resets to the committed version whenever the server restarts or wakes up from sleep.)*
