import dayjs from 'dayjs';

const drugName = process.argv.slice(2).join(' ').trim();

if (!drugName) {
  console.error('Usage: node drug-lookup.js <generic-drug-name>');
  console.error('Example: node drug-lookup.js ibuprofen');
  process.exit(1);
}

const encodedName = encodeURIComponent(drugName);
const endpoint = `https://api.fda.gov/drug/label.json?search=openfda.generic_name:${encodedName}&limit=3`;

async function lookupDrug(url, queryName) {
  try {
    const res = await fetch(url);

    if (res.status === 404) {
      console.log(`No FDA drug labels were found matching "${queryName}".`);
      return;
    }

    if (!res.ok) {
      throw new Error(`openFDA API responded with HTTP ${res.status} (${res.statusText})`);
    }

    const data = await res.json();
    const results = Array.isArray(data.results) ? data.results : [];

    if (results.length === 0) {
      console.log(`No FDA drug labels were found matching "${queryName}".`);
      return;
    }

    console.log(`Showing ${results.length} result(s) for "${queryName}":\n`);

    results.forEach((record, index) => {
      const brandName = record.openfda?.brand_name?.[0] ?? 'Unknown Brand Name';

      const rawDate = record.effective_time;
      const formattedDate =
        rawDate && dayjs(rawDate, 'YYYYMMDD').isValid()
          ? dayjs(rawDate).format('MMM D, YYYY')
          : 'Unknown Date';

      const rawIndications = Array.isArray(record.indications_and_usage)
        ? record.indications_and_usage.join(' ').replace(/\s+/g, ' ').trim()
        : '';

      const indicationsSnippet = rawIndications
        ? rawIndications.slice(0, 90)
        : 'No indications and usage text provided.';

      console.log(`${index + 1}. Brand Name : ${brandName}`);
      console.log(`   Label Date : ${formattedDate}`);
      console.log(`   Indications: ${indicationsSnippet}${rawIndications.length > 90 ? '...' : ''}\n`);
    });
  } catch (error) {
    console.error(`Error looking up "${queryName}": ${error.message}`);
    process.exitCode = 1;
  }
}

await lookupDrug(endpoint, drugName);
