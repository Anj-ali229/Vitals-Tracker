import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'vitals.db');

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON;');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Prepared parameterized statements
const selectAllPatientsStmt = db.prepare(`
  SELECT
    p.id,
    p.name,
    p.birth_year,
    p.condition,
    COUNT(r.id) AS reading_count,
    MAX(r.taken_at) AS latest_reading_at
  FROM patients p
  LEFT JOIN readings r ON r.patient_id = p.id
  GROUP BY p.id
  ORDER BY p.id ASC
`);

const selectPatientByIdStmt = db.prepare(`
  SELECT id, name, birth_year, condition
  FROM patients
  WHERE id = ?
`);

const selectReadingsByPatientIdStmt = db.prepare(`
  SELECT
    id,
    patient_id,
    taken_at,
    systolic,
    diastolic,
    heart_rate,
    glucose_mg_dl,
    note
  FROM readings
  WHERE patient_id = ?
  ORDER BY taken_at DESC, id DESC
`);

const insertReadingStmt = db.prepare(`
  INSERT INTO readings (
    patient_id,
    taken_at,
    systolic,
    diastolic,
    heart_rate,
    glucose_mg_dl,
    note
  )
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const selectReadingByIdStmt = db.prepare(`
  SELECT
    id,
    patient_id,
    taken_at,
    systolic,
    diastolic,
    heart_rate,
    glucose_mg_dl,
    note
  FROM readings
  WHERE id = ?
`);

function parsePositiveId(rawId) {
  if (!/^[1-9]\d*$/.test(String(rawId))) {
    return null;
  }
  return Number(rawId);
}

function validateReadingPayload(body) {
  const errors = [];

  const systolic = Number(body.systolic);
  const diastolic = Number(body.diastolic);
  const heartRate = Number(body.heart_rate);

  if (!Number.isInteger(systolic) || systolic < 50 || systolic > 300) {
    errors.push('Systolic BP must be a whole number between 50 and 300 mmHg.');
  }

  if (!Number.isInteger(diastolic) || diastolic < 30 || diastolic > 200) {
    errors.push('Diastolic BP must be a whole number between 30 and 200 mmHg.');
  }

  if (
    Number.isInteger(systolic) &&
    Number.isInteger(diastolic) &&
    diastolic >= systolic
  ) {
    errors.push('Diastolic BP must be lower than systolic BP.');
  }

  if (!Number.isInteger(heartRate) || heartRate < 25 || heartRate > 250) {
    errors.push('Heart rate must be a whole number between 25 and 250 bpm.');
  }

  let glucoseMgDl = null;
  if (
    body.glucose_mg_dl !== undefined &&
    body.glucose_mg_dl !== null &&
    body.glucose_mg_dl !== ''
  ) {
    const parsedGlucose = Number(body.glucose_mg_dl);
    if (!Number.isInteger(parsedGlucose) || parsedGlucose < 20 || parsedGlucose > 1000) {
      errors.push('Glucose must be a whole number between 20 and 1000 mg/dL.');
    } else {
      glucoseMgDl = parsedGlucose;
    }
  }

  let takenAt = new Date().toISOString();
  if (body.taken_at !== undefined && body.taken_at !== null && body.taken_at !== '') {
    const parsedDate = new Date(body.taken_at);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.push('Timestamp must be a valid date/time.');
    } else {
      takenAt = parsedDate.toISOString();
    }
  }

  const note =
    typeof body.note === 'string' ? body.note.trim().slice(0, 250) : '';

  return {
    errors,
    data: {
      taken_at: takenAt,
      systolic,
      diastolic,
      heart_rate: heartRate,
      glucose_mg_dl: glucoseMgDl,
      note
    }
  };
}

// GET /api/patients — returns all patients with reading count and latest reading timestamp
app.get('/api/patients', (_req, res, next) => {
  try {
    const patients = selectAllPatientsStmt.all();
    res.json(patients);
  } catch (err) {
    next(err);
  }
});

// GET /api/patients/:id/readings — returns one patient's readings sorted newest first
app.get('/api/patients/:id/readings', (req, res, next) => {
  try {
    const patientId = parsePositiveId(req.params.id);
    if (!patientId) {
      return res.status(400).json({ error: 'Invalid patient ID. Must be a positive integer.' });
    }

    const patient = selectPatientByIdStmt.get(patientId);
    if (!patient) {
      return res.status(404).json({ error: `Patient with ID ${patientId} not found.` });
    }

    const readings = selectReadingsByPatientIdStmt.all(patientId);
    return res.json({
      patient,
      readings
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/patients/:id/readings — validates, inserts, and returns the saved reading
app.post('/api/patients/:id/readings', (req, res, next) => {
  try {
    const patientId = parsePositiveId(req.params.id);
    if (!patientId) {
      return res.status(400).json({ error: 'Invalid patient ID. Must be a positive integer.' });
    }

    const patient = selectPatientByIdStmt.get(patientId);
    if (!patient) {
      return res.status(404).json({ error: `Patient with ID ${patientId} not found.` });
    }

    const { errors, data } = validateReadingPayload(req.body ?? {});
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' ') });
    }

    const result = insertReadingStmt.run(
      patientId,
      data.taken_at,
      data.systolic,
      data.diastolic,
      data.heart_rate,
      data.glucose_mg_dl,
      data.note
    );

    const savedReading = selectReadingByIdStmt.get(Number(result.lastInsertRowid));
    return res.status(201).json(savedReading);
  } catch (err) {
    if (err && err.code === 'ERR_SQLITE_CONSTRAINT') {
      return res.status(400).json({ error: 'Reading values failed database range validation.' });
    }
    return next(err);
  }
});

// 404 handler for unknown API routes
app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

// Centralized JSON error handler
app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`Vitals Tracker API listening on http://localhost:${PORT}`);
});