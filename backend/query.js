import db from './db.js';

const sql = process.argv.slice(2).join(' ').trim();

if (!sql) {
  console.error('Usage: node query.js "<SQL statement>"');
  console.error('Example: node query.js "SELECT * FROM patients;"');
  process.exit(1);
}

try {
  const normalized = sql.replace(/^\s*--.*$/gm, '').trim().toUpperCase();
  const returnsRows =
    normalized.startsWith('SELECT') ||
    normalized.startsWith('PRAGMA') ||
    normalized.startsWith('WITH') ||
    normalized.startsWith('EXPLAIN') ||
    /\bRETURNING\b/.test(normalized);

  if (returnsRows) {
    const rows = db.prepare(sql).all();
    if (rows.length === 0) {
      console.log('Query executed successfully. 0 rows returned.');
    } else {
      console.table(rows);
      console.log(`(${rows.length} row${rows.length === 1 ? '' : 's'})`);
    }
  } else {
    const info = db.prepare(sql).run();
    console.table([
      {
        changes: info.changes,
        lastInsertRowid: Number(info.lastInsertRowid)
      }
    ]);
  }
} catch (error) {
  console.error(`SQLite Error: ${error.message}`);
  process.exitCode = 1;
}