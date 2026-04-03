// Spec normalization — combine CLI flags, file input, and spec files into a canonical spec.

import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { parseCSV } from './csv.mjs';
import { inferColumns, buildTypedRows, inferDefaultChart, selectColumns } from './infer.mjs';
import { resolvePackages } from './catalog.mjs';
import { readText, parseJSON, getSpecConstructor } from './util.mjs';

/**
 * Return true if an object looks like a full chart spec (not raw data).
 */
export function isFullSpec(obj) {
  return !!(obj.chartType || obj.constructor || obj.dashboard);
}

/**
 * Load and parse a spec JSON file. Resolves relative data paths.
 */
export function loadSpec(specPath) {
  const raw = readText(specPath);
  const spec = parseJSON(raw, specPath);
  const specDir = dirname(resolve(specPath));

  if (spec.data?.csvPath) {
    spec.data._resolvedCsvPath = resolve(specDir, spec.data.csvPath);
  }
  if (spec.data?.jsonPath) {
    spec.data._resolvedJsonPath = resolve(specDir, spec.data.jsonPath);
  }
  return spec;
}

/**
 * Load input from CSV or JSON file.
 */
export function loadInputData(inputPath, xCol, seriesCols) {
  const raw = readText(inputPath);

  if (inputPath.toLowerCase().endsWith('.csv')) {
    return csvToPartialSpec(raw, xCol, seriesCols);
  }

  const parsed = parseJSON(raw, inputPath);
  if (isFullSpec(parsed)) return parsed;
  return jsonToPartialSpec(parsed, xCol, seriesCols);
}

function csvToPartialSpec(text, xCol, seriesCols) {
  let { headers, rows } = parseCSV(text);

  if (xCol && seriesCols?.length) {
    ({ headers, rows } = selectColumns(headers, rows, xCol, seriesCols));
  }

  const columns = inferColumns(headers, rows);
  const typedRows = buildTypedRows(rows, columns);
  return { data: { columns, rows: typedRows }, _source: 'csv' };
}

function jsonToPartialSpec(parsed, xCol, seriesCols) {
  // Array of objects
  if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'object' && !Array.isArray(parsed[0])) {
    let headers = Object.keys(parsed[0]);
    let rows = parsed.map(obj => headers.map(h => obj[h]));
    if (xCol && seriesCols?.length) {
      ({ headers, rows } = selectColumns(headers, rows, xCol, seriesCols));
    }
    const columns = inferColumns(headers, rows);
    const typedRows = buildTypedRows(rows, columns);
    return { data: { columns, rows: typedRows }, _source: 'json-objects' };
  }

  // Array of arrays (treat as arrayToDataTable)
  if (Array.isArray(parsed) && parsed.length > 0 && Array.isArray(parsed[0])) {
    return { data: { arrayToDataTable: parsed }, _source: 'json-arrays' };
  }

  // Object with columns and rows
  if (parsed.columns && parsed.rows) {
    return { data: parsed, _source: 'json-structured' };
  }

  throw new Error('Unrecognized JSON data format. Expected array of objects, array of arrays, or {columns, rows}.');
}

/**
 * Resolve CSV/JSON file references inside a spec's data block.
 */
function resolveDataFiles(spec, xCol, seriesCols) {
  if (spec.data?._resolvedCsvPath) {
    const csvText = readText(spec.data._resolvedCsvPath);
    let { headers, rows } = parseCSV(csvText);
    if (xCol && seriesCols?.length) {
      ({ headers, rows } = selectColumns(headers, rows, xCol, seriesCols));
    }
    const columns = inferColumns(headers, rows);
    const typedRows = buildTypedRows(rows, columns);
    spec.data = { columns, rows: typedRows };
    spec._source = spec._source || 'csv';
  }

  if (spec.data?._resolvedJsonPath) {
    const jsonText = readText(spec.data._resolvedJsonPath);
    const parsed = parseJSON(jsonText, spec.data._resolvedJsonPath);
    const partial = jsonToPartialSpec(parsed, xCol, seriesCols);
    spec.data = partial.data;
    spec._source = partial._source;
  }
}

/**
 * Normalize all inputs into a canonical spec ready for HTML generation.
 */
export function normalizeSpec(opts) {
  let spec = {};

  if (opts.spec) {
    spec = loadSpec(opts.spec);
  } else if (opts.input) {
    spec = loadInputData(opts.input, opts.x, opts.series);
  } else if (opts.stdinData) {
    spec = typeof opts.stdinData === 'string' ? parseJSON(opts.stdinData, 'stdin') : opts.stdinData;
  }

  // Resolve file references
  resolveDataFiles(spec, opts.x, opts.series);

  // CLI overrides
  if (opts.chart) spec.chartType = opts.chart;
  if (opts.title) spec.title = opts.title;
  if (opts.package) spec.package = opts.package;
  if (opts.containerId) spec.containerId = opts.containerId;
  if (opts.width) spec.width = opts.width;
  if (opts.height) spec.height = opts.height;

  if (opts.options) {
    const extra = parseJSON(opts.options, '--options');
    spec.options = { ...spec.options, ...extra };
  }
  if (opts.view) {
    spec.view = parseJSON(opts.view, '--view');
  }
  if (opts.formatters) {
    spec.formatters = parseJSON(opts.formatters, '--formatters');
  }

  // Normalize 'constructor' to '_constructor' to avoid Object.prototype collision
  const ctor = getSpecConstructor(spec);
  if (ctor) {
    spec._constructor = ctor;
  }

  // Defaults
  if (!spec.chartType && !spec._constructor && !spec.dashboard) {
    spec.chartType = spec.data?.columns
      ? inferDefaultChart(spec.data.columns)
      : 'ColumnChart';
  }

  spec.containerId = spec.containerId || 'chart_div';
  spec.title = spec.title || 'Chart';
  spec.width = spec.width || '100%';
  spec.height = spec.height || '500px';

  // Source description
  if (!spec._source) {
    spec._source = opts.spec ? 'spec' : opts.input ? 'file' : 'stdin';
  }

  // Resolve packages
  spec._packages = resolvePackages(spec);

  return spec;
}

/**
 * Basic spec validation.
 */
export function validateSpec(spec) {
  if (!spec.dashboard && !spec.chartType && !spec._constructor) {
    throw new Error('Spec must have chartType, constructor, or dashboard.');
  }
  return true;
}
