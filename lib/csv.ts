export function detectDelimiter(text: string): string {
  const sample = text.split(/\r?\n/).slice(0, 8).join('\n');
  const candidates = [',', '\t', ';', '|'];
  const counts = candidates.map(delimiter => {
    let quoted = false, count = 0;
    for (let i = 0; i < sample.length; i++) {
      if (sample[i] === '"') {
        if (quoted && sample[i + 1] === '"') i++;
        else quoted = !quoted;
      } else if (sample[i] === delimiter && !quoted) count++;
    }
    return count;
  });
  return candidates[counts.indexOf(Math.max(...counts))] || ',';
}

export function parseCSV(text: string, delimiter = detectDelimiter(text)): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ''; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (quoted && text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = !quoted;
    } else if (ch === delimiter && !quoted) { row.push(cell); cell = ''; }
    else if ((ch === '\n' || ch === '\r') && !quoted) {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); if (row.some(v => v.length)) rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  row.push(cell); if (row.some(v => v.length)) rows.push(row);
  if (quoted) throw new Error('The file contains an unclosed quoted field. Check the source file.');
  return rows;
}

export function stringifyCSV(rows: unknown[][]): string {
  return rows.map(row => row.map(value => {
    const s = value == null ? '' : String(value);
    // Quote spreadsheet formula-like values as text to reduce formula injection risk.
    const safe = /^[\s]*[=+@]/.test(s) ? `'${s}` : s;
    return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  }).join(',')).join('\r\n');
}

export function jsonToRows(data: unknown): unknown[][] {
  if (!Array.isArray(data) || data.length === 0 || typeof data[0] !== 'object' || data[0] === null || Array.isArray(data[0])) {
    throw new Error('Expected a non-empty JSON array of objects, for example [{"name":"Alex","amount":25}].');
  }
  const headers = Array.from(new Set(data.flatMap(item => Object.keys(item as object))));
  return [headers, ...data.map(item => headers.map(key => {
    const value = (item as Record<string, unknown>)[key];
    return value !== null && typeof value === 'object' ? JSON.stringify(value) : value ?? '';
  }))];
}

export function rowsToObjects(rows: unknown[][]): Record<string, unknown>[] {
  if (rows.length < 2) throw new Error('Include a header row and at least one data row.');
  const headers = rows[0].map((h, i) => String(h || `column_${i + 1}`).trim());
  if (new Set(headers).size !== headers.length) throw new Error('Column names must be unique to create JSON objects.');
  return rows.slice(1).map(row => Object.fromEntries(headers.map((h, i) => [h, row[i] ?? ''])));
}
