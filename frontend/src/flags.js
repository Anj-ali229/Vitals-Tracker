// Educational threshold rules for demonstration purposes only — not clinical advice.
export function flagsFor(r) {
  if (!r) return [];

  const flags = [];

  if (r.systolic >= 140 || r.diastolic >= 90) {
    flags.push('High BP');
  }

  if (r.systolic < 90 && r.diastolic < 60) {
    flags.push('Low BP');
  }

  if (r.heart_rate > 100) {
    flags.push('Fast pulse');
  }

  if (r.heart_rate < 50) {
    flags.push('Slow pulse');
  }

  if (r.glucose_mg_dl !== null && r.glucose_mg_dl !== undefined) {
    // Source: American Diabetes Association (ADA) Standards of Care — >250 mg/dL severe hyperglycemia threshold
    if (r.glucose_mg_dl > 250) {
      flags.push('Severe hyperglycemia');
    } else if (r.glucose_mg_dl > 180) {
      flags.push('High glucose');
    }

    if (r.glucose_mg_dl < 70) {
      flags.push('Low glucose');
    }
  }

  return flags;
}