PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS readings;
DROP TABLE IF EXISTS patients;

CREATE TABLE patients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  birth_year INTEGER NOT NULL CHECK (birth_year BETWEEN 1900 AND 2026),
  condition TEXT NOT NULL CHECK (length(trim(condition)) > 0)
);

CREATE TABLE readings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL,
  taken_at TEXT NOT NULL CHECK (length(trim(taken_at)) >= 20),
  systolic INTEGER NOT NULL CHECK (systolic BETWEEN 50 AND 300),
  diastolic INTEGER NOT NULL CHECK (diastolic BETWEEN 30 AND 200),
  heart_rate INTEGER NOT NULL CHECK (heart_rate BETWEEN 25 AND 250),
  glucose_mg_dl INTEGER CHECK (glucose_mg_dl IS NULL OR glucose_mg_dl BETWEEN 20 AND 1000),
  note TEXT DEFAULT '',
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

CREATE INDEX idx_readings_patient_taken ON readings(patient_id, taken_at DESC);