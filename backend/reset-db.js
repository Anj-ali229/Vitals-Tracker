import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db, { DB_PATH } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.join(__dirname, 'schema.sql');
const schemaSql = readFileSync(schemaPath, 'utf8');

// Recreate tables and constraints from schema.sql
db.exec(schemaSql);

const patients = [
  {
    name: 'Elena Vance',
    birth_year: 1968,
    condition: 'Stage 2 Hypertension',
    readings: [
      { hoursAgo: 168, systolic: 148, diastolic: 94, heart_rate: 82, glucose_mg_dl: 104, note: 'Morning baseline before medication' },
      { hoursAgo: 144, systolic: 156, diastolic: 98, heart_rate: 88, glucose_mg_dl: null, note: 'Elevated evening reading after salty meal' },
      { hoursAgo: 120, systolic: 142, diastolic: 90, heart_rate: 76, glucose_mg_dl: 99, note: 'Fasting morning check' },
      { hoursAgo: 96, systolic: 136, diastolic: 86, heart_rate: 74, glucose_mg_dl: null, note: 'Afternoon seated rest' },
      { hoursAgo: 72, systolic: 164, diastolic: 102, heart_rate: 94, glucose_mg_dl: 112, note: 'Abnormal spike; mild headache reported' },
      { hoursAgo: 48, systolic: 139, diastolic: 88, heart_rate: 75, glucose_mg_dl: null, note: 'Post-walk recovery' },
      { hoursAgo: 24, systolic: 134, diastolic: 84, heart_rate: 71, glucose_mg_dl: 97, note: 'Improved morning reading' },
      { hoursAgo: 4, systolic: 131, diastolic: 82, heart_rate: 70, glucose_mg_dl: null, note: 'Routine afternoon check' }
    ]
  },
  {
    name: 'Marcus Sterling',
    birth_year: 1974,
    condition: 'Type 2 Diabetes',
    readings: [
      { hoursAgo: 160, systolic: 126, diastolic: 80, heart_rate: 72, glucose_mg_dl: 186, note: '2 hours post-breakfast hyperglycemia' },
      { hoursAgo: 136, systolic: 124, diastolic: 78, heart_rate: 70, glucose_mg_dl: 142, note: 'Pre-dinner check' },
      { hoursAgo: 112, systolic: 128, diastolic: 82, heart_rate: 74, glucose_mg_dl: 238, note: 'Abnormal glucose spike after missed dose' },
      { hoursAgo: 88, systolic: 122, diastolic: 76, heart_rate: 68, glucose_mg_dl: 118, note: 'Fasting morning check' },
      { hoursAgo: 64, systolic: 120, diastolic: 77, heart_rate: 69, glucose_mg_dl: 64, note: 'Mild hypoglycemia before lunch' },
      { hoursAgo: 40, systolic: 125, diastolic: 79, heart_rate: 71, glucose_mg_dl: 134, note: 'Post-snack stabilization' },
      { hoursAgo: 18, systolic: 123, diastolic: 78, heart_rate: 67, glucose_mg_dl: 121, note: 'Evening check' },
      { hoursAgo: 3, systolic: 121, diastolic: 75, heart_rate: 66, glucose_mg_dl: 114, note: 'Fasting morning reading' }
    ]
  },
  {
    name: 'Priya Nair',
    birth_year: 1959,
    condition: 'Paroxysmal Atrial Fibrillation',
    readings: [
      { hoursAgo: 170, systolic: 118, diastolic: 74, heart_rate: 76, glucose_mg_dl: null, note: 'Normal sinus rhythm at rest' },
      { hoursAgo: 145, systolic: 112, diastolic: 70, heart_rate: 134, note: 'Abnormal tachycardia episode while resting', glucose_mg_dl: null },
      { hoursAgo: 122, systolic: 116, diastolic: 72, heart_rate: 118, glucose_mg_dl: 95, note: 'Flutter sensation subsiding' },
      { hoursAgo: 98, systolic: 120, diastolic: 76, heart_rate: 72, glucose_mg_dl: null, note: 'Back to baseline pulse' },
      { hoursAgo: 74, systolic: 115, diastolic: 73, heart_rate: 68, glucose_mg_dl: null, note: 'Morning check' },
      { hoursAgo: 50, systolic: 110, diastolic: 68, heart_rate: 128, glucose_mg_dl: 101, note: 'Brief palpitations after coffee' },
      { hoursAgo: 26, systolic: 119, diastolic: 75, heart_rate: 70, glucose_mg_dl: null, note: 'Evening rest' },
      { hoursAgo: 5, systolic: 117, diastolic: 74, heart_rate: 69, glucose_mg_dl: null, note: 'Morning check' }
    ]
  },
  {
    name: 'Devon Brooks',
    birth_year: 1989,
    condition: 'Athletic Bradycardia Monitoring',
    readings: [
      { hoursAgo: 165, systolic: 114, diastolic: 70, heart_rate: 48, glucose_mg_dl: 88, note: 'Low resting heart rate upon waking' },
      { hoursAgo: 140, systolic: 118, diastolic: 72, heart_rate: 52, glucose_mg_dl: null, note: 'Afternoon desk check' },
      { hoursAgo: 115, systolic: 132, diastolic: 78, heart_rate: 108, glucose_mg_dl: null, note: '15 mins post-run cooldown' },
      { hoursAgo: 90, systolic: 112, diastolic: 68, heart_rate: 44, glucose_mg_dl: 84, note: 'Abnormal low overnight/early morning pulse' },
      { hoursAgo: 65, systolic: 116, diastolic: 71, heart_rate: 54, glucose_mg_dl: null, note: 'Hydrated afternoon check' },
      { hoursAgo: 42, systolic: 115, diastolic: 70, heart_rate: 50, glucose_mg_dl: 91, note: 'Pre-workout baseline' },
      { hoursAgo: 16, systolic: 117, diastolic: 72, heart_rate: 53, glucose_mg_dl: null, note: 'Evening rest' },
      { hoursAgo: 2, systolic: 114, diastolic: 69, heart_rate: 49, glucose_mg_dl: 87, note: 'Morning baseline' }
    ]
  },
  {
    name: 'Clara Chen',
    birth_year: 1982,
    condition: 'Orthostatic Hypotension',
    readings: [
      { hoursAgo: 158, systolic: 106, diastolic: 68, heart_rate: 74, glucose_mg_dl: null, note: 'Seated baseline' },
      { hoursAgo: 132, systolic: 86, diastolic: 54, heart_rate: 104, glucose_mg_dl: 92, note: 'Abnormal drop upon standing; lightheaded' },
      { hoursAgo: 108, systolic: 104, diastolic: 66, heart_rate: 76, glucose_mg_dl: null, note: 'After fluids and rest' },
      { hoursAgo: 84, systolic: 88, diastolic: 56, heart_rate: 101, glucose_mg_dl: null, note: 'Morning standing check' },
      { hoursAgo: 60, systolic: 108, diastolic: 70, heart_rate: 72, glucose_mg_dl: 96, note: 'Afternoon seated check' },
      { hoursAgo: 36, systolic: 102, diastolic: 64, heart_rate: 78, glucose_mg_dl: null, note: 'Evening check' },
      { hoursAgo: 14, systolic: 92, diastolic: 58, heart_rate: 95, glucose_mg_dl: 89, note: 'Borderline low morning BP' },
      { hoursAgo: 1, systolic: 107, diastolic: 69, heart_rate: 73, glucose_mg_dl: null, note: 'Stable seated reading' }
    ]
  },
  {
    name: 'Samuel Okafor',
    birth_year: 1963,
    condition: 'Metabolic Syndrome',
    readings: [
      { hoursAgo: 162, systolic: 144, diastolic: 91, heart_rate: 80, glucose_mg_dl: 162, note: 'Elevated fasting glucose and BP' },
      { hoursAgo: 138, systolic: 149, diastolic: 95, heart_rate: 84, glucose_mg_dl: 210, note: 'Abnormal post-lunch reading' },
      { hoursAgo: 114, systolic: 138, diastolic: 88, heart_rate: 78, glucose_mg_dl: 148, note: 'Evening check' },
      { hoursAgo: 92, systolic: 141, diastolic: 89, heart_rate: 79, glucose_mg_dl: 155, note: 'Morning baseline' },
      { hoursAgo: 68, systolic: 135, diastolic: 85, heart_rate: 76, glucose_mg_dl: 138, note: 'After 30-min walk' },
      { hoursAgo: 44, systolic: 146, diastolic: 93, heart_rate: 83, glucose_mg_dl: 194, note: 'Late dinner follow-up' },
      { hoursAgo: 20, systolic: 137, diastolic: 86, heart_rate: 77, glucose_mg_dl: 144, note: 'Morning check' },
      { hoursAgo: 6, systolic: 134, diastolic: 84, heart_rate: 75, glucose_mg_dl: 132, note: 'Pre-lunch check' }
    ]
  }
];

const insertPatient = db.prepare(`
  INSERT INTO patients (name, birth_year, condition)
  VALUES (?, ?, ?)
`);

const insertReading = db.prepare(`
  INSERT INTO readings (patient_id, taken_at, systolic, diastolic, heart_rate, glucose_mg_dl, note)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const nowMs = Date.now();
const hourMs = 60 * 60 * 1000;
let totalReadings = 0;

db.exec('BEGIN;');
try {
  for (const patient of patients) {
    const result = insertPatient.run(patient.name, patient.birth_year, patient.condition);
    const patientId = Number(result.lastInsertRowid);

    for (const r of patient.readings) {
      const takenAt = new Date(nowMs - r.hoursAgo * hourMs).toISOString();
      insertReading.run(
        patientId,
        takenAt,
        r.systolic,
        r.diastolic,
        r.heart_rate,
        r.glucose_mg_dl ?? null,
        r.note
      );
      totalReadings += 1;
    }
  }
  db.exec('COMMIT;');
} catch (error) {
  db.exec('ROLLBACK;');
  throw error;
}

console.log(`Database reset at ${DB_PATH}`);
console.log(`Seeded ${patients.length} patients and ${totalReadings} readings.`);