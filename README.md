# HealthCare — Patient Registration & Records (Day 1)

A responsive healthcare web application for registering, viewing, editing, and deleting patient records using HTML, CSS, Vanilla JavaScript, and `db.json` (`json-server`).

## Features

- **Landing Page (`index.html`)**: Branded healthcare hero layout with quick access to the registration modal and the patient records view.
- **Patient Registration Modal**: Captures **Full Name**, **Age**, **Gender**, **Mobile**, **Email**, **Blood Group**, and **Address**.
- **JavaScript Form Validation**:
  - Enforces all mandatory fields with field-level error messages.
  - Validates 10-digit Indian mobile numbers (`^[6-9]\d{9}$`), email format, age range (`1–120`), and minimum lengths for name and address.
- **Patient Records Dashboard (`patient.html`)**:
  - Displays all saved patients dynamically in a table via `renderTable()` and a shared `patients` array.
  - Supports **Add**, **Edit** (reusing the same form via `editingId`), and **Delete** (with a confirmation warning modal).
  - Shows live patient count, empty state when no records exist, and success/error status banners.

## Tech Stack

- **Frontend**: HTML5, CSS3 (modular stylesheets with CSS custom properties), Vanilla JavaScript (ES6+, Fetch API)
- **Database**: `db.json` served via `json-server`

## Project Structure

```text
Dr/
├── assets/
│   └── hero-doctor-patient.jpg
├── css/
│   ├── base.css
│   ├── components.css
│   ├── layout.css
│   ├── style.css
│   └── variables.css
├── js/
│   └── form.js
├── db.json
├── index.html
├── patient.html
└── README.md
```

## How to Run Locally

1. **Start the JSON database server** (requires Node.js):
   ```bash
   npx json-server --watch db.json --port 3000
   ```
   The API will be available at `http://localhost:3000/patients`.

2. **Open the app with a local web server**:
   - Serve the project folder using VS Code **Live Server** (or any static server) and open `index.html`.
   - Click **Registration Form** to add a patient, or **View List** to open `patient.html` and manage records.

## Review Practice Notes

- **How does edit mode differ from add mode?**
  - In **Add mode**, `editingId` is `null`, the form starts empty with `"Register Patient"`, and submitting sends a `POST` request to `/patients`.
  - In **Edit mode**, `editingId` stores the selected patient's `id`, the form is pre-filled with that patient's data (`"Update Patient"`), and submitting sends a `PUT` request to `/patients/:id` to update the existing record.
- **Why validate in JavaScript and not only with HTML attributes?**
  - HTML attributes (`required`, `pattern`, `type="email"`) can be inspected or bypassed in browser DevTools, show inconsistent browser-specific tooltips, and cannot easily express custom business rules or unified inline error styling. JavaScript validation guarantees consistent checks, custom error messages, and clean UX across all browsers.
