<script setup>
import { ref } from 'vue';

const props = defineProps({
  patientId: {
    type: Number,
    required: true
  },
  patientName: {
    type: String,
    required: true
  }
});

const emit = defineEmits(['reading-added']);

const systolic = ref(120);
const diastolic = ref(80);
const heartRate = ref(72);
const glucose = ref(null);
const note = ref('');

const saving = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

function validateForm() {
  if (!Number.isInteger(systolic.value) || systolic.value < 50 || systolic.value > 300) {
    return 'Systolic BP must be a whole number between 50 and 300 mmHg.';
  }
  if (!Number.isInteger(diastolic.value) || diastolic.value < 30 || diastolic.value > 200) {
    return 'Diastolic BP must be a whole number between 30 and 200 mmHg.';
  }
  if (diastolic.value >= systolic.value) {
    return 'Diastolic BP must be lower than systolic BP.';
  }
  if (!Number.isInteger(heartRate.value) || heartRate.value < 25 || heartRate.value > 250) {
    return 'Heart rate must be a whole number between 25 and 250 bpm.';
  }
  if (glucose.value !== null && glucose.value !== '') {
    if (!Number.isInteger(glucose.value) || glucose.value < 20 || glucose.value > 1000) {
      return 'Glucose must be a whole number between 20 and 1000 mg/dL.';
    }
  }
  return '';
}

async function handleSubmit() {
  errorMessage.value = '';
  successMessage.value = '';

  const validationError = validateForm();
  if (validationError) {
    errorMessage.value = validationError;
    return;
  }

  saving.value = true;

  try {
    const payload = {
      systolic: systolic.value,
      diastolic: diastolic.value,
      heart_rate: heartRate.value,
      glucose_mg_dl: glucose.value === '' ? null : glucose.value,
      note: note.value.trim()
    };

    const response = await fetch(`/api/patients/${props.patientId}/readings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || `Failed to save reading (HTTP ${response.status}).`);
    }

    emit('reading-added', data);

    // Reset optional fields after a successful save
    glucose.value = null;
    note.value = '';
    successMessage.value = `Saved new reading for ${props.patientName}.`;
  } catch (err) {
    errorMessage.value = err.message || 'Unable to save vital sign reading.';
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <section class="reading-form-section" aria-labelledby="add-reading-heading">
    <div class="form-header">
      <h3 id="add-reading-heading">Log New Vital Reading</h3>
      <span class="form-hint">Recording for {{ patientName }}</span>
    </div>

    <div v-if="errorMessage" class="error-banner" role="alert">
      <p>{{ errorMessage }}</p>
    </div>

    <div v-if="successMessage" class="success-banner" role="status">
      <p>{{ successMessage }}</p>
    </div>

    <form class="reading-form" @submit.prevent="handleSubmit">
      <div class="form-grid">
        <label class="form-field">
          <span>Systolic BP (mmHg) *</span>
          <input
            v-model.number="systolic"
            type="number"
            min="50"
            max="300"
            step="1"
            required
            :disabled="saving"
          />
        </label>

        <label class="form-field">
          <span>Diastolic BP (mmHg) *</span>
          <input
            v-model.number="diastolic"
            type="number"
            min="30"
            max="200"
            step="1"
            required
            :disabled="saving"
          />
        </label>

        <label class="form-field">
          <span>Heart Rate (bpm) *</span>
          <input
            v-model.number="heartRate"
            type="number"
            min="25"
            max="250"
            step="1"
            required
            :disabled="saving"
          />
        </label>

        <label class="form-field">
          <span>Glucose (mg/dL)</span>
          <input
            v-model.number="glucose"
            type="number"
            min="20"
            max="1000"
            step="1"
            placeholder="Optional"
            :disabled="saving"
          />
        </label>
      </div>

      <label class="form-field form-field-full">
        <span>Clinical Note</span>
        <input
          v-model="note"
          type="text"
          maxlength="250"
          placeholder="Optional observation (e.g., Fasting morning check)"
          :disabled="saving"
        />
      </label>

      <div class="form-actions">
        <button type="submit" class="btn-save" :disabled="saving">
          {{ saving ? 'Saving...' : 'Save Reading' }}
        </button>
      </div>
    </form>
  </section>
</template>