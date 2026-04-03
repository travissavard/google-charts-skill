// Utility helpers — file I/O, JSON, errors.

import { readFileSync, writeFileSync } from 'node:fs';

/** Read a text file; throw a friendly error on failure. */
export function readText(filePath) {
  try {
    return readFileSync(filePath, 'utf-8');
  } catch (err) {
    throw new Error(`Cannot read file "${filePath}": ${err.message}`);
  }
}

/** Write text to a file; throw a friendly error on failure. */
export function writeText(filePath, content) {
  try {
    writeFileSync(filePath, content, 'utf-8');
  } catch (err) {
    throw new Error(`Cannot write file "${filePath}": ${err.message}`);
  }
}

/** Parse JSON with a descriptive error. */
export function parseJSON(text, label = 'input') {
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new Error(`Invalid JSON in ${label}: ${err.message}`);
  }
}

/** Stable pretty-print for JSON, handling undefined gracefully. */
export function prettyJSON(obj) {
  return JSON.stringify(obj, null, 2);
}

/** Format a CSS dimension value — numbers get 'px' suffix. */
export function cssDim(val) {
  if (val == null) return undefined;
  if (typeof val === 'number') return `${val}px`;
  return String(val);
}

/** Escape HTML special characters. */
export function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Safely read the 'constructor' spec field without hitting Object.prototype.constructor.
 * Returns undefined if not an own property or not a string.
 */
export function getSpecConstructor(spec) {
  if (Object.hasOwn(spec, 'constructor') && typeof spec.constructor === 'string') {
    return spec.constructor;
  }
  return undefined;
}

/** Fatal error — print message and exit. */
export function fatal(msg) {
  console.error(`Error: ${msg}`);
  process.exit(1);
}
