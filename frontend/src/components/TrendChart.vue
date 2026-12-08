<script setup>
import { computed } from 'vue';

const props = defineProps({
  readings: {
    type: Array,
    default: () => []
  },
  patientName: {
    type: String,
    default: ''
  }
});

// SVG coordinate system dimensions
const WIDTH = 680;
const HEIGHT = 210;
const PAD_LEFT = 44;
const PAD_RIGHT = 20;
const PAD_TOP = 18;
const PAD_BOTTOM = 28;

// Sort oldest to newest so the timeline flows left-to-right
const chronologicalReadings = computed(() =>
  [...props.readings].sort(
    (a, b) => new Date(a.taken_at).getTime() - new Date(b.taken_at).getTime()
  )
);

function formatShortDate(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

const chartData = computed(() => {
  const items = chronologicalReadings.value;
  if (items.length === 0) return null;

  const systolicValues = items.map((r) => Number(r.systolic));
  const diastolicValues = items.map((r) => Number(r.diastolic));
  const allValues = [...systolicValues, ...diastolicValues];

  const minSystolic = Math.min(...systolicValues);
  const maxSystolic = Math.max(...systolicValues);
  const minDiastolic = Math.min(...diastolicValues);
  const maxDiastolic = Math.max(...diastolicValues);

  // Add slight vertical headroom so lines do not touch the SVG edges
  const rawMin = Math.min(...allValues);
  const rawMax = Math.max(...allValues);
  const yMin = Math.max(20, Math.floor((rawMin - 8) / 5) * 5);
  const yMax = Math.ceil((rawMax + 8) / 5) * 5;
  const ySpan = yMax - yMin || 1;

  const plotWidth = WIDTH - PAD_LEFT - PAD_RIGHT;
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;

  const toY = (value) => PAD_TOP + ((yMax - value) / ySpan) * plotHeight;
  const toX = (index) => {
    if (items.length === 1) {
      return PAD_LEFT + plotWidth / 2;
    }
    return PAD_LEFT + (index / (items.length - 1)) * plotWidth;
  };

  const systolicCoords = items.map((item, idx) => ({
    x: Number(toX(idx).toFixed(1)),
    y: Number(toY(Number(item.systolic)).toFixed(1)),
    value: Number(item.systolic),
    takenAt: item.taken_at
  }));

  const diastolicCoords = items.map((item, idx) => ({
    x: Number(toX(idx).toFixed(1)),
    y: Number(toY(Number(item.diastolic)).toFixed(1)),
    value: Number(item.diastolic),
    takenAt: item.taken_at
  }));

  const systolicPointsAttr = systolicCoords.map((p) => `${p.x},${p.y}`).join(' ');
  const diastolicPointsAttr = diastolicCoords.map((p) => `${p.x},${p.y}`).join(' ');

  const latestSystolic = systolicCoords[systolicCoords.length - 1];
  const latestDiastolic = diastolicCoords[diastolicCoords.length - 1];

  // Horizontal reference grid lines (top, middle, bottom of scale)
  const yMid = Math.round((yMin + yMax) / 2);
  const gridLines = [
    { value: yMax, y: Number(toY(yMax).toFixed(1)) },
    { value: yMid, y: Number(toY(yMid).toFixed(1)) },
    { value: yMin, y: Number(toY(yMin).toFixed(1)) }
  ];

  const firstDateLabel = formatShortDate(items[0].taken_at);
  const lastDateLabel = formatShortDate(items[items.length - 1].taken_at);

  return {
    count: items.length,
    minSystolic,
    maxSystolic,
    minDiastolic,
    maxDiastolic,
    systolicCoords,
    diastolicCoords,
    systolicPointsAttr,
    diastolicPointsAttr,
    latestSystolic,
    latestDiastolic,
    gridLines,
    firstDateLabel,
    lastDateLabel,
    plotLeft: PAD_LEFT,
    plotRight: WIDTH - PAD_RIGHT,
    plotBottom: HEIGHT - PAD_BOTTOM
  };
});
</script>

<template>
  <section v-if="chartData" class="trend-chart-section" aria-label="Blood Pressure Trend Chart">
    <div class="trend-header">
      <div>
        <h3>Blood Pressure Trend</h3>
        <p class="trend-subtitle">
          Oldest to newest ({{ chartData.count }} {{ chartData.count === 1 ? 'reading' : 'readings' }})
        </p>
      </div>

      <div class="trend-legend" aria-hidden="true">
        <span class="legend-item">
          <span class="legend-swatch swatch-systolic"></span>
          Systolic
        </span>
        <span class="legend-item">
          <span class="legend-swatch swatch-diastolic"></span>
          Diastolic
        </span>
      </div>
    </div>

    <div class="trend-minmax-bar">
      <div class="minmax-group">
        <span class="minmax-label">Systolic Min / Max:</span>
        <strong>{{ chartData.minSystolic }} / {{ chartData.maxSystolic }} mmHg</strong>
        <span class="latest-tag">(Latest: {{ chartData.latestSystolic.value }})</span>
      </div>
      <div class="minmax-group">
        <span class="minmax-label">Diastolic Min / Max:</span>
        <strong>{{ chartData.minDiastolic }} / {{ chartData.maxDiastolic }} mmHg</strong>
        <span class="latest-tag">(Latest: {{ chartData.latestDiastolic.value }})</span>
      </div>
    </div>

    <div class="svg-container">
      <svg
        :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
        class="bp-svg"
        role="img"
        :aria-label="`Blood pressure trend chart for ${patientName}`"
      >
        <!-- Horizontal grid lines and Y-axis mmHg labels -->
        <g v-for="line in chartData.gridLines" :key="line.value">
          <line
            :x1="chartData.plotLeft"
            :y1="line.y"
            :x2="chartData.plotRight"
            :y2="line.y"
            class="grid-line"
          />
          <text
            :x="chartData.plotLeft - 8"
            :y="line.y + 4"
            text-anchor="end"
            class="axis-label"
          >
            {{ line.value }}
          </text>
        </g>

        <!-- X-axis date labels (oldest on left, newest on right) -->
        <text
          :x="chartData.plotLeft"
          :y="chartData.plotBottom + 18"
          text-anchor="start"
          class="axis-label"
        >
          {{ chartData.firstDateLabel }}
        </text>
        <text
          v-if="chartData.count > 1"
          :x="chartData.plotRight"
          :y="chartData.plotBottom + 18"
          text-anchor="end"
          class="axis-label"
        >
          {{ chartData.lastDateLabel }}
        </text>

        <!-- Systolic BP polyline -->
        <polyline
          v-if="chartData.count > 1"
          fill="none"
          stroke="#dc2626"
          stroke-width="2.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          :points="chartData.systolicPointsAttr"
        />

        <!-- Diastolic BP polyline -->
        <polyline
          v-if="chartData.count > 1"
          fill="none"
          stroke="#0284c7"
          stroke-width="2.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          :points="chartData.diastolicPointsAttr"
        />

        <!-- Subtle intermediate point markers -->
        <circle
          v-for="(pt, idx) in chartData.systolicCoords.slice(0, -1)"
          :key="`sys-${idx}`"
          :cx="pt.x"
          :cy="pt.y"
          r="3"
          fill="#dc2626"
        />
        <circle
          v-for="(pt, idx) in chartData.diastolicCoords.slice(0, -1)"
          :key="`dia-${idx}`"
          :cx="pt.x"
          :cy="pt.y"
          r="3"
          fill="#0284c7"
        />

        <!-- Highlighted dots for the latest reading -->
        <circle
          :cx="chartData.latestSystolic.x"
          :cy="chartData.latestSystolic.y"
          r="5.5"
          fill="#dc2626"
          stroke="#ffffff"
          stroke-width="2"
        />
        <circle
          :cx="chartData.latestDiastolic.x"
          :cy="chartData.latestDiastolic.y"
          r="5.5"
          fill="#0284c7"
          stroke="#ffffff"
          stroke-width="2"
        />
      </svg>
    </div>
  </section>
</template>