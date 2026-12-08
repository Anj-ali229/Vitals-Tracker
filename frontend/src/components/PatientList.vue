<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  patients: {
    type: Array,
    required: true
  },
  selectedPatientId: {
    type: Number,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  },
  errorMessage: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['select-patient']);

const searchQuery = ref('');
const currentYear = new Date().getFullYear();

const filteredPatients = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) return props.patients;

  return props.patients.filter(
    (patient) =>
      patient.name.toLowerCase().includes(query) ||
      patient.condition.toLowerCase().includes(query)
  );
});

function getInitials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function formatDateTime(isoString) {
  if (!isoString) return 'No readings yet';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function handleSelect(patient) {
  emit('select-patient', patient);
}
</script>

<template>
  <aside class="panel list-panel" aria-labelledby="roster-heading">
    <div class="panel-header">
      <h2 id="roster-heading">Patient Directory</h2>
      <span class="count-pill">{{ filteredPatients.length }}</span>
    </div>

    <input
      v-model="searchQuery"
      class="search-input"
      type="search"
      placeholder="Filter by name or condition..."
      aria-label="Filter patients by name or condition"
    />

    <div v-if="loading" class="status-box" role="status" aria-live="polite">
      <div class="spinner" aria-hidden="true"></div>
      <p>Loading patients...</p>
    </div>

    <div v-else-if="!errorMessage && filteredPatients.length === 0" class="status-box">
      <p v-if="patients.length === 0">No patients found in the database.</p>
      <p v-else>No patients match "{{ searchQuery }}".</p>
    </div>

    <ul v-else class="patient-list" role="listbox" aria-label="Patients">
      <li v-for="patient in filteredPatients" :key="patient.id">
        <button
          type="button"
          class="patient-item"
          :class="{ 'is-selected': patient.id === selectedPatientId }"
          :aria-selected="patient.id === selectedPatientId"
          @click="handleSelect(patient)"
        >
          <div class="patient-item-top">
            <div class="avatar" aria-hidden="true">{{ getInitials(patient.name) }}</div>
            <div class="patient-info">
              <div class="patient-name">{{ patient.name }}</div>
              <div class="patient-meta">
                ID #{{ patient.id }} &bull; Born {{ patient.birth_year }}
                <span v-if="patient.birth_year"> (Age {{ currentYear - patient.birth_year }})</span>
              </div>
            </div>
          </div>

          <div class="patient-item-bottom">
            <span class="condition-badge">{{ patient.condition }}</span>
            <span class="reading-summary">
              {{ patient.reading_count ?? 0 }} readings &bull; {{ formatDateTime(patient.latest_reading_at) }}
            </span>
          </div>
        </button>
      </li>
    </ul>
  </aside>
</template>