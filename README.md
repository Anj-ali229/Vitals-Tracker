# Vitals Tracker (Healthcare Demo)

A full-stack clinical vitals tracking dashboard built with **Node.js 24+** (`node:sqlite`), **Express**, and **Vue 3** (Vite). The application lets users browse a patient roster, inspect blood pressure trends on an inline SVG chart, review vital sign history with automated threshold flags, and log new vital readings.

> **Disclaimer:** This project uses a synthetic dataset and educational threshold flags only. It is not intended for clinical diagnosis, medical decision-making, or real patient care.

---

## Features

- **Patient Directory (`PatientList.vue`):** Search and filter patients by name or condition, view reading counts, and see the timestamp of the latest vital sign check.
- **Blood Pressure Trend Chart (`TrendChart.vue`):** Custom, library-free inline SVG chart plotting systolic and diastolic blood pressure chronologically (oldest to newest), displaying min/max values and highlighting the most recent reading.
- **Vital Signs History & Threshold Flags (`PatientDetail.vue`, `flags.js`):** Newest-first clinical table highlighting out-of-range metrics and displaying educational status badges (`High BP`, `Low BP`, `Fast pulse`, `Slow pulse`, `Severe hyperglycemia`, `High glucose`, `Low glucose`).
- **Log New Readings (`ReadingForm.vue`):** Client- and server-validated form for recording systolic BP, diastolic BP, heart rate, optional blood glucose, and clinical notes directly into SQLite.
- **Zero-Dependency SQLite Persistence (`node:sqlite`):** Uses Node.js's built-in `DatabaseSync` API with foreign key enforcement and `CHECK` constraints for physiological plausibility.

---

## Tech Stack

- **Backend:** Node.js 24+ (ES Modules), Express, `node:sqlite`
- **Frontend:** Vue 3 (`<script setup>`), Vite, plain JavaScript, custom CSS (no external UI or charting libraries)

---

## Project Structure

```text
vitals/
├── backend/
│   ├── package.json
│   ├── server.js          # Express REST API & SQLite queries
│   ├── schema.sql         # SQLite table definitions & CHECK constraints
│   ├── reset-db.js        # Initializes and seeds vitals.db with synthetic data
│   └── query.js           # CLI helper for inspecting database records
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js     # Dev server config & /api proxy to port 3000
│   └── src/
│       ├── main.js
│       ├── App.vue        # Root state management & API integration
│       ├── style.css      # Responsive dashboard styling
│       ├── flags.js       # Educational vital sign threshold rules
│       └── components/
│           ├── PatientList.vue
│           ├── PatientDetail.vue
│           ├── TrendChart.vue
│           └── ReadingForm.vue
├── .gitignore
└── README.md
