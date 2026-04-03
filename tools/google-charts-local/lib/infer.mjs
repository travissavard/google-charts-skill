// Inference helpers — derive columns, coerce rows, pick default chart type, select columns.

import { inferColumnType, coerceValue } from './csv.mjs';

/**
 * Build column descriptors from CSV headers + data rows.
 */
export function inferColumns(headers, rows) {
  return headers.map((label, i) => {
    const vals = rows.map(r => r[i]);
    return { type: inferColumnType(vals), label };
  });
}

/**
 * Coerce row values to match column types.
 */
export function buildTypedRows(rows, columns) {
  return rows.map(row =>
    row.map((v, i) => coerceValue(v, columns[i]?.type))
  );
}

/**
 * Choose a sensible default chart constructor based on column types.
 */
export function inferDefaultChart(columns) {
  if (!columns || columns.length === 0) return 'Table';
  const types = columns.map(c => c.type);
  const numCount = types.filter(t => t === 'number').length;
  const strCount = types.filter(t => t === 'string').length;
  if (strCount >= 1 && numCount >= 1) return 'ColumnChart';
  if (numCount >= 2) return 'ScatterChart';
  return 'Table';
}

/**
 * Select specific columns from headers + rows by name.
 * Returns new { headers, rows } containing only the requested columns.
 */
export function selectColumns(headers, rows, xCol, seriesCols) {
  const xIdx = headers.indexOf(xCol);
  if (xIdx === -1) {
    throw new Error(`Column "${xCol}" not found. Available: ${headers.join(', ')}`);
  }
  const seriesIdxs = seriesCols.map(s => {
    const idx = headers.indexOf(s);
    if (idx === -1) {
      throw new Error(`Column "${s}" not found. Available: ${headers.join(', ')}`);
    }
    return idx;
  });

  return {
    headers: [headers[xIdx], ...seriesIdxs.map(i => headers[i])],
    rows: rows.map(row => [row[xIdx], ...seriesIdxs.map(i => row[i])]),
  };
}
