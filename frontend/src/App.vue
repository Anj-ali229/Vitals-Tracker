<script setup>
import { ref, computed, onMounted } from 'vue';
import PatientList from './components/PatientList.vue';
import PatientDetail from './components/PatientDetail.vue';

const patients = ref([]);
const patientsLoading = ref(true);
const patientsError = ref('');

const selectedPatient = ref(null);
const readings = ref([]);
const readingsLoading = ref(false);
const readingsError = ref('');

const totalReadings = computed(() =>
  patients.value.reduce((sum, patient) => sum + (Number(patient.reading_count) || 0), 0)
);

async function fetchPatients() {
  patientsLoading.value = true;
  patientsError.value = '';

  try {
    const response = await fetch('/api/patients');
    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const body = await response.json();
        if (body.error) detail = body.error;
      } catch {
        // Ignore non-JSON error bodies
      }
      throw new Error(`Unable to load patients (${detail}).`);
    }

    const data = await response.json();
    patients.value = Array.isArray(data) ? data : [];

    if (selectedPatient.value) {
      const refreshed = patients.value.find((p) => p.id === selectedPatient.value.id);
      if (refreshed) {
        selectedPatient.value = refreshed;
      }
    }
  } catch (err) {
    patientsError.value =
      err.message ||
      'Failed to connect to the Vitals Tracker API. Check that the backend is running on port 3000.';
  } finally {
    patientsLoading.value = false;
  }
}

async function fetchReadingsForPatient(patient) {
  if (!patient) return;

  readingsLoading.value = true;
  readingsError.value = '';
  readings.value = [];

  try {
    const response = await fetch(`/api/patients/${patient.id}/readings`);
    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const body = await response.json();
        if (body.error) detail = body.error;
      } catch {
        // Ignore non-JSON error bodies
      }
      throw new Error(`Unable to load readings (${detail}).`);
    }

    const data = await response.json();
    readings.value = Array.isArray(data.readings) ? data.readings : [];
  } catch (err) {
    readingsError.value = err.message || 'Failed to load patient readings.';
  } finally {
    readingsLoading.value = false;
  }
}

function handleSelectPatient(patient) {
  selectedPatient.value = patient;
  fetchReadingsForPatient(patient);
}

function handleReadingAdded(newReading) {
  // Prepend the newly saved reading to the detail table immediately
  readings.value = [newReading, ...readings.value];

  // Update the patient's reading_count and latest_reading_at in the roster list
  patients.value = patients.value.map((patient) => {
    if (patient.id !== newReading.patient_id) return patient;
    return {
      ...patient,
      reading_count: (Number(patient.reading_count) || 0) + 1,
      latest_reading_at: newReading.taken_at
    };
  });

  if (selectedPatient.value && selectedPatient.value.id === newReading.patient_id) {
    selectedPatient.value = {
      ...selectedPatient.value,
      reading_count: (Number(selectedPatient.value.reading_count) || 0) + 1,
      latest_reading_at: newReading.taken_at
    };
  }
}

async function handleRefresh() {
  await fetchPatients();
  if (selectedPatient.value) {
    await fetchReadingsForPatient(selectedPatient.value);
  }
}

onMounted(fetchPatients);
</script>

<template>
  <div>
    <header class="topbar">
      <div class="topbar-inner">
        <div class="brand">
          <div class="brand-mark" aria-hidden="true">+</div>
          <div>
            <h1>Vitals Tracker</h1>
            <p>Clinical Telemetry &amp; Patient Roster (Synthetic Demo)</p>
          </div>
        </div>

        <button class="btn-refresh" :disabled="patientsLoading || readingsLoading" @click="handleRefresh">
          {{ patientsLoading || readingsLoading ? 'Loading...' : 'Refresh Data' }}
        </button>
      </div>
    </header>

    <main class="dashboard">
      <section class="kpi-row" aria-label="Roster Summary">
        <div class="kpi-card">
          <div class="kpi-label">Active Patients</div>
          <div class="kpi-value">{{ patients.length }}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Recorded Vitals</div>
          <div class="kpi-value">{{ totalReadings }}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Selected Patient</div>
          <div class="kpi-value kpi-value-sm">{{ selectedPatient ? selectedPatient.name : 'None' }}</div>
        </div>
      </section>

      <div v-if="patientsError" class="error-banner" role="alert">
        <p>{{ patientsError }}</p>
        <button type="button" class="btn-retry" @click="fetchPatients">Try Again</button>
      </div>

      <div class="split-layout">
        <PatientList
          :patients="patients"
          :selected-patient-id="selectedPatient?.id ?? null"
          :loading="patientsLoading"
          :error-message="patientsError"
          @select-patient="handleSelectPatient"
        />

        <PatientDetail
          :patient="selectedPatient"
          :readings="readings"
          :loading="readingsLoading"
          :error-message="readingsError"
          @retry-readings="fetchReadingsForPatient(selectedPatient)"
          @reading-added="handleReadingAdded"
        />
      </div>

      <p class="synthetic-note">
        Synthetic demonstration dataset only — not intended for clinical diagnosis or patient care.
      </p>
    </main>
  </div>
</template>