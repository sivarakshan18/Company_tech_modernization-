/**
 * Minimal RFC-4180 CSV serializer.
 *
 * Hand-rolled deliberately: this project's dependency list is small on purpose, and a
 * flat table of already-derived values needs escaping and nothing else.
 */

export type CsvValue = string | number | boolean | Date | null | undefined;

function escapeCell(value: CsvValue): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString();
  const text = String(value);
  // Quote when the cell could otherwise break the row, doubling embedded quotes.
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(columns: string[], rows: CsvValue[][]): string {
  const lines = [columns.map(escapeCell).join(',')];
  for (const row of rows) {
    lines.push(row.map(escapeCell).join(','));
  }
  // Trailing newline so the last record is well-formed for strict readers.
  return lines.join('\r\n') + '\r\n';
}
