# HealthCare — Patient Registration & Records (Day 1 & Day 2)

A responsive healthcare web application for registering, viewing, searching, filtering, sorting, paginating, editing, and deleting patient records using HTML, CSS, Vanilla JavaScript, and `db.json` (`json-server`).

## Features

- **Landing Page (`index.html`)**: Branded healthcare hero layout with quick access to the registration modal and the patient records view.
- **Patient Registration Modal**: Captures **Full Name**, **Age**, **Gender**, **Mobile**, **Email**, **Blood Group**, **Registration Status** (on `patient.html`, defaulting to `Active` on `index.html`), and **Address**, automatically recording `registeredAt` (`YYYY-MM-DD`).
- **JavaScript Form Validation**:
  - Enforces all mandatory fields with field-level error messages and clears each field's error as the user fills or updates it.
  - Validates 10-digit Indian mobile numbers (`^[6-9]\d{9}$`), prevents duplicate mobile numbers across both pages (ignoring the current record during edits via `editingId`), and validates email format, age range (`1–120`), and minimum lengths for name and address.
- **Patient Records Dashboard (`patient.html`)**:
  - Pre-populated with 22 patient records in `db.json` including registration `status` and `registeredAt` dates.
  - Runs a unified `applyFilter()` pipeline (**search -> filter -> sort -> stats -> paginate -> render**) while keeping the fetched `patients` array intact.
  - **Search & Filtering**: Live search by full name or mobile number, dropdown filters for **Gender**, **Blood Group**, and **Registration Status**, plus a **Reset** button.
  - **Sorting**: Alphabetical sorting (`Name (A-Z)`, `Name (Z-A)`) and registration date sorting (`Newest First`, `Oldest First`) on a shallow copy of the array.
  - **Statistics**: Displays live total patient count alongside gender-wise counts (**Male**, **Female**, **Other**) calculated with `.reduce()` in `updateStats()`.
  - **Pagination**: Shows **6 patients per page** (`pageSize = 6`) with Previous/Next controls, `Page X of Y` indicator, continuous row numbering across pages, and automatic reset to Page 1 whenever search, filters, or sort options change.
  - Supports **Add**, **Edit** (reusing the same form via `editingId`), and **Delete** (with a confirmation warning modal), plus success/error status banners.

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
- **Why copy an array before sorting it?**
  - Array `.sort()` mutates the array in place rather than creating a new one. Copying `[...patients]` before sorting keeps the original fetched order untouched so switching back to **Default Order** or changing filters preserves the original sequence.
- **How is the page slice calculated?**
  - With `pageSize = 6`, `startIndex = (currentPage - 1) * pageSize` and `endIndex = startIndex + pageSize`. Calling `.slice(startIndex, endIndex)` returns only the records for the current page, while `totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))` determines the page bounds.
