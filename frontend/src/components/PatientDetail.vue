<script setup>
import { computed } from 'vue';
import { flagsFor } from '../flags.js';
import TrendChart from './TrendChart.vue';
import ReadingForm from './ReadingForm.vue';

const props = defineProps({
  patient: {
    type: Object,
    default: null
  },
  readings: {
    type: Array,
    default: () => []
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

const emit = defineEmits(['retry-readings', 'reading-added']);

const currentYear = new Date().getFullYear();

const sortedReadingsWithFlags = computed(() =>
  [...props.readings]
    .sort((a, b) => new Date(b.taken_at).getTime() - new Date(a.taken_at).getTime())
    .map((reading) => ({
      ...reading,
      flags: flagsFor(reading)
    }))
);

const flaggedCount = computed(
  () => sortedReadingsWithFlags.value.filter((reading) => reading.flags.length > 0).length
);

const flagSummary = computed(() => {
  const total = sortedReadingsWithFlags.value.length;
  return `${flaggedCount.value} of ${total} ${total === 1 ? 'reading' : 'readings'} flagged`;
});

function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function handleReadingAdded(newReading) {
  emit('reading-added', newReading);
}
</script>

<template>
  <section class="panel detail-panel" aria-live="polite">
    <div v-if="!patient" class="empty-detail">
      <div class="empty-icon" aria-hidden="true">&#9825;</div>
      <h2>Select a Patient</h2>
      <p>Choose a patient from the directory on the left to inspect their vital sign history.</p>
    </div>

    <template v-else>
      <div class="detail-header">
        <div>
          <div class="detail-title-row">
            <h2>{{ patient.name }}</h2>
            <span class="condition-badge">{{ patient.condition }}</span>
          </div>
          <p class="detail-subtitle">
            Patient ID #{{ patient.id }} &bull; Born {{ patient.birth_year }}
            <span v-if="patient.birth_year"> (Age {{ currentYear - patient.birth_year }})</span>
          </p>
        </div>

        <div class="detail-count">
          <span class="stat-label">Threshold Summary</span>
          <span class="flag-summary-pill" :class="{ 'has-flags': flaggedCount > 0 }">
            {{ flagSummary }}
          </span>
        </div>
      </div>

      <div v-if="errorMessage" class="error-banner" role="alert">
        <p>{{ errorMessage }}</p>
        <button type="button" class="btn-retry" @click="emit('retry-readings')">Retry</button>
      </div>

      <div v-if="loading" class="status-box" role="status">
        <div class="spinner" aria-hidden="true"></div>
        <p>Loading readings for {{ patient.name }}...</p>
      </div>

      <div v-else-if="!errorMessage && sortedReadingsWithFlags.length === 0" class="status-box">
        <p>No vital sign readings recorded for {{ patient.name }}.</p>
      </div>

      <template v-else-if="sortedReadingsWithFlags.length > 0">
        <TrendChart
          :key="patient.id"
          :readings="readings"
          :patient-name="patient.name"
        />

        <div class="table-wrap">
          <table class="readings-table">
            <thead>
              <tr>
                <th>Date / Time</th>
                <th>Systolic BP</th>
                <th>Diastolic BP</th>
                <th>Heart Rate</th>
                <th>Glucose</th>
                <th>Flags</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="reading in sortedReadingsWithFlags" :key="reading.id">
                <td class="col-time">{{ formatDateTime(reading.taken_at) }}</td>
                <td>
                  <span
                    class="metric-cell"
                    :class="{
                      'is-flagged':
                        reading.flags.includes('High BP') || reading.flags.includes('Low BP')
                    }"
                  >
                    {{ reading.systolic }} <small>mmHg</small>
                  </span>
                </td>
                <td>
                  <span
                    class="metric-cell"
                    :class="{
                      'is-flagged':
                        reading.flags.includes('High BP') || reading.flags.includes('Low BP')
                    }"
                  >
                    {{ reading.diastolic }} <small>mmHg</small>
                  </span>
                </td>
                <td>
                  <span
                    class="metric-cell"
                    :class="{
                      'is-flagged':
                        reading.flags.includes('Fast pulse') || reading.flags.includes('Slow pulse')
                    }"
                  >
                    {{ reading.heart_rate }} <small>bpm</small>
                  </span>
                </td>
                <td>
                  <span
                    v-if="reading.glucose_mg_dl !== null && reading.glucose_mg_dl !== undefined"
                    class="metric-cell"
                    :class="{
                      'is-flagged':
                        reading.flags.includes('Severe hyperglycemia') ||
                        reading.flags.includes('High glucose') ||
                        reading.flags.includes('Low glucose')
                    }"
                  >
                    {{ reading.glucose_mg_dl }} <small>mg/dL</small>
                  </span>
                  <span v-else class="muted-text">&mdash;</span>
                </td>
                <td class="col-flags">
                  <div v-if="reading.flags.length > 0" class="flag-badge-list">
                    <span
                      v-for="flag in reading.flags"
                      :key="flag"
                      class="red-flag-badge"
                      :class="{ 'is-critical': flag === 'Severe hyperglycemia' }"
                    >
                      {{ flag }}
                    </span>
                  </div>
                  <span v-else class="normal-tag">Normal</span>
                </td>
                <td class="col-note">{{ reading.note || '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <p class="educational-disclaimer">
        Educational threshold flags only — not medical or clinical advice.
      </p>

      <ReadingForm
        :key="patient.id"
        :patient-id="patient.id"
        :patient-name="patient.name"
        @reading-added="handleReadingAdded"
      />
    </template>
  </section>
</template>