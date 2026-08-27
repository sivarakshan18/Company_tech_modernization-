/**
 * A directory of per-entity CSVs -> one .xlsx workbook.
 *
 * The app accepts either form, so this exists for convenience rather than necessity: it is
 * how public/data/aerodrome-data-template.xlsx was built from a dump of the retired
 * PostgreSQL database, and it is the path anyone holding CSV extracts should take to get a
 * single file they can hand around.
 *
 *   node scripts/build-workbook.mjs <csv-dir> <out.xlsx>
 *
 * Sheet order matches lib/data/schema.ts's SHEETS, so the workbook reads dependencies-first
 * when a human opens it. Cells are carried across as written (`raw: true`, no coercion)
 * because the importer does its own typing, and an editor's opinion about what looks like a
 * date is the commonest way a good file goes bad.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import XLSX from 'xlsx';

const [dir, out] = process.argv.slice(2);
if (!dir || !out) {
  console.error('usage: node scripts/build-workbook.mjs <csv-dir> <out.xlsx>');
  process.exit(1);
}

const ORDER = [
  'business_capabilities',
  'employees',
  'employee_skills',
  'technologies',
  'projects',
  'project_technologies',
  'project_employees',
  'project_status_history',
  'features',
  'feature_technologies',
];

const book = XLSX.utils.book_new();
for (const name of ORDER) {
  // Decoded as UTF-8 HERE rather than handed over as bytes: given a buffer, SheetJS
  // applies its own codepage and quietly turns "Tomás" into "TomÃ¡s". Nothing errors and
  // the row count is unchanged, so it only surfaces as a mangled name in the crew list.
  const parsed = XLSX.read(readFileSync(path.join(dir, `${name}.csv`), 'utf8'), {
    type: 'string',
    raw: true,
  });
  const sheet = parsed.Sheets[parsed.SheetNames[0]];
  XLSX.utils.book_append_sheet(book, sheet, name);
  console.log(`${name.padEnd(24)} ${XLSX.utils.sheet_to_json(sheet).length} rows`);
}

writeFileSync(out, XLSX.write(book, { type: 'buffer', bookType: 'xlsx' }));
console.log(`\nwrote ${out}`);
