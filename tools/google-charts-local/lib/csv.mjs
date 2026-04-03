// Lightweight CSV parser with quoted-field support and type inference helpers.

/**
 * Parse a CSV string into { headers: string[], rows: string[][] }.
 */
export function parseCSV(text) {
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const nonEmpty = lines.filter(l => l.trim().length > 0);
  if (nonEmpty.length < 2) {
    throw new Error('CSV must have at least a header row and one data row');
  }
  const headers = parseLine(nonEmpty[0]);
  const rows = nonEmpty.slice(1).map(parseLine);
  return { headers, rows };
}

/**
 * Parse one CSV line, respecting double-quoted fields.
 */
function parseLine(line) {
  const fields = [];
  let cur = '';
  let inQ = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQ = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQ = true;
    } else if (ch === ',') {
      fields.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  fields.push(cur.trim());
  return fields;
}

/**
 * Attempt to coerce a string value to a number. Returns the original string
 * if conversion fails or the value is empty.
 */
export function coerceValue(val, type) {
  if (val === '' || val == null) return null;
  if (type === 'number') {
    const n = Number(val);
    return isNaN(n) ? val : n;
  }
  return val;
}

/**
 * Infer the column type from an array of string values.
 * Conservative: only returns 'number' if every non-empty value parses as a number.
 */
export function inferColumnType(values) {
  const nonEmpty = values.filter(v => v !== '' && v != null);
  if (nonEmpty.length === 0) return 'string';
  const allNum = nonEmpty.every(v => !isNaN(Number(v)) && String(v).trim() !== '');
  return allNum ? 'number' : 'string';
}
