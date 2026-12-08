// Import synchronous file-system read and write helpers from Node's built-in 'fs' module
import { writeFileSync, readFileSync } from 'node:fs';

// Declare an array containing 5 fictional patient objects with synthetic vital readings
const patients = [
  // Start of patient 1 object
  {
    // Unique numeric identifier for patient 1
    id: 1,
    // Fictional patient name
    name: 'Elena Vance',
    // Four-digit birth year
    birthYear: 1978,
    // Fictional clinical condition label
    condition: 'Hypertension',
    // Array of vital-sign reading objects for patient 1
    readings: [
      // First reading showing elevated systolic pressure
      { systolic: 145, diastolic: 92, heartRate: 78 },
      // Second reading showing slightly lower but still elevated systolic pressure
      { systolic: 138, diastolic: 88, heartRate: 74 }
    ]
  },
  // Start of patient 2 object
  {
    // Unique numeric identifier for patient 2
    id: 2,
    // Fictional patient name
    name: 'Marcus Sterling',
    // Four-digit birth year
    birthYear: 1985,
    // Fictional clinical condition label
    condition: 'Healthy',
    // Array of vital-sign reading objects for patient 2
    readings: [
      // First normal reading
      { systolic: 118, diastolic: 76, heartRate: 64 },
      // Second normal reading
      { systolic: 121, diastolic: 79, heartRate: 68 }
    ]
  },
  // Start of patient 3 object
  {
    // Unique numeric identifier for patient 3
    id: 3,
    // Fictional patient name
    name: 'Priya Nair',
    // Four-digit birth year
    birthYear: 1964,
    // Fictional clinical condition label
    condition: 'Arrhythmia',
    // Array of vital-sign reading objects for patient 3
    readings: [
      // First reading with high systolic pressure and elevated heart rate
      { systolic: 152, diastolic: 95, heartRate: 92 },
      // Second reading with elevated systolic pressure and heart rate
      { systolic: 148, diastolic: 90, heartRate: 88 },
      // Third reading showing partial stabilization
      { systolic: 136, diastolic: 84, heartRate: 80 }
    ]
  },
  // Start of patient 4 object
  {
    // Unique numeric identifier for patient 4
    id: 4,
    // Fictional patient name
    name: 'Devon Brooks',
    // Four-digit birth year
    birthYear: 1992,
    // Fictional clinical condition label
    condition: 'Asthma',
    // Array of vital-sign reading objects for patient 4
    readings: [
      // First normal blood pressure reading
      { systolic: 124, diastolic: 80, heartRate: 72 },
      // Second normal blood pressure reading
      { systolic: 126, diastolic: 82, heartRate: 76 }
    ]
  },
  // Start of patient 5 object
  {
    // Unique numeric identifier for patient 5
    id: 5,
    // Fictional patient name
    name: 'Clara Chen',
    // Four-digit birth year
    birthYear: 1971,
    // Fictional clinical condition label
    condition: 'Pre-hypertension',
    // Array of vital-sign reading objects for patient 5
    readings: [
      // First borderline reading below 140
      { systolic: 139, diastolic: 87, heartRate: 70 },
      // Second reading reaching the 140 threshold
      { systolic: 140, diastolic: 89, heartRate: 72 }
    ]
  }
];

// Filter patients to keep only those who have at least one reading with systolic >= 140
const highSystolicPatients = patients.filter((patient) =>
  // Check whether any object in the patient's readings array meets the >= 140 condition
  patient.readings.some((reading) => reading.systolic >= 140)
);

// Print a section header to the console for high-systolic patients
console.log('Patients with systolic >= 140:');
// Loop over each matched patient and log their name and condition
highSystolicPatients.forEach((patient) => {
  // Output formatted patient details to standard output
  console.log(`- ${patient.name} (${patient.condition})`);
});

// Transform each patient object using map and destructure name and readings directly in the parameter
const averageHeartRates = patients.map(({ name, readings }) => {
  // Sum all heartRate values across the patient's readings array using reduce
  const totalHeartRate = readings.reduce((sum, { heartRate }) => sum + heartRate, 0);
  // Divide the total heart rate by the number of readings to get the arithmetic mean
  const average = totalHeartRate / readings.length;
  // Return a new summary object containing the patient's name and rounded average heart rate
  return { name, averageHeartRate: Number(average.toFixed(1)) };
});

// Print a blank line followed by the section header for average heart rates
console.log('\nAverage heart rate per patient:');
// Loop through each summary object, destructuring name and averageHeartRate
averageHeartRates.forEach(({ name, averageHeartRate }) => {
  // Output each patient's name and calculated average heart rate in bpm
  console.log(`- ${name}: ${averageHeartRate} bpm`);
});

// Serialize the patients array into a formatted JSON string with 2-space indentation
const jsonOutput = JSON.stringify(patients, null, 2);
// Write the serialized JSON string synchronously to 'patients.json' using UTF-8 encoding
writeFileSync('patients.json', jsonOutput, 'utf8');
// Confirm in the console that the file was written
console.log('\nSaved patients array to patients.json');

// Read the raw JSON text back from 'patients.json' using UTF-8 encoding
const rawJson = readFileSync('patients.json', 'utf8');
// Parse the raw JSON string back into a live JavaScript array of objects
const parsedPatients = JSON.parse(rawJson);

// Print confirmation of the record count and the first parsed patient's name
console.log(`Read back ${parsedPatients.length} patients from patients.json. First record: ${parsedPatients[0].name}`);