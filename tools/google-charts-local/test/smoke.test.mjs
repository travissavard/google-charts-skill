// Smoke tests for google-charts-local generator.

import { describe, it } from 'node:test';
import { strict as assert } from 'node:assert';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = resolve(__dirname, '../../..');
const EXAMPLES = join(ROOT, '.github', 'skills', 'google-charts', 'examples');

import { normalizeSpec } from '../lib/spec.mjs';
import { generateHTML } from '../lib/html.mjs';

describe('google-charts-local smoke tests', () => {

  it('generates ColumnChart from sales.csv', () => {
    const spec = normalizeSpec({
      input: join(EXAMPLES, 'sales.csv'),
      chart: 'ColumnChart',
      x: 'Month',
      series: ['Sales'],
      title: 'Sales Test',
    });
    const html = generateHTML(spec);

    assert.ok(html.includes('https://www.gstatic.com/charts/loader.js'), 'should include loader URL');
    assert.ok(html.includes('google.charts.load'), 'should call google.charts.load');
    assert.ok(html.includes('ColumnChart'), 'should reference ColumnChart');
    assert.ok(html.includes('Sales Test'), 'should include title');
    assert.ok(html.includes('corechart'), 'should load corechart package');
  });

  it('generates ScatterChart from scatter.spec.json', () => {
    const spec = normalizeSpec({
      spec: join(EXAMPLES, 'scatter.spec.json'),
    });
    const html = generateHTML(spec);

    assert.ok(html.includes('https://www.gstatic.com/charts/loader.js'), 'should include loader URL');
    assert.ok(html.includes('google.charts.load'), 'should call google.charts.load');
    assert.ok(html.includes('ScatterChart'), 'should reference ScatterChart');
    assert.ok(html.includes('Age vs Weight'), 'should include title from spec');
  });

  it('generates ColumnChart from sales-column.spec.json (CSV ref)', () => {
    const spec = normalizeSpec({
      spec: join(EXAMPLES, 'sales-column.spec.json'),
    });
    const html = generateHTML(spec);

    assert.ok(html.includes('ColumnChart'), 'should reference ColumnChart');
    assert.ok(html.includes('Monthly Sales'), 'should include spec title');
    assert.ok(html.includes('addColumn'), 'should create DataTable columns');
    assert.ok(html.includes('addRows'), 'should add rows');
  });

  it('generates Dashboard from dashboard.spec.json', () => {
    const spec = normalizeSpec({
      spec: join(EXAMPLES, 'dashboard.spec.json'),
    });
    const html = generateHTML(spec);

    assert.ok(html.includes('https://www.gstatic.com/charts/loader.js'), 'should include loader URL');
    assert.ok(html.includes('google.charts.load'), 'should call google.charts.load');
    assert.ok(html.includes('Dashboard'), 'should reference Dashboard');
    assert.ok(html.includes('ControlWrapper'), 'should create ControlWrapper');
    assert.ok(html.includes('ChartWrapper'), 'should create ChartWrapper');
    assert.ok(html.includes('controls'), 'should load controls package');
    assert.ok(html.includes('dashboard_div'), 'should have dashboard container');
  });

  it('generates GeoChart from geochart.spec.json', () => {
    const spec = normalizeSpec({
      spec: join(EXAMPLES, 'geochart.spec.json'),
    });
    const html = generateHTML(spec);

    assert.ok(html.includes('GeoChart'), 'should reference GeoChart');
    assert.ok(html.includes('geochart'), 'should load geochart package');
  });

  it('generates Timeline from timeline.spec.json', () => {
    const spec = normalizeSpec({
      spec: join(EXAMPLES, 'timeline.spec.json'),
    });
    const html = generateHTML(spec);

    assert.ok(html.includes('Timeline'), 'should reference Timeline');
    assert.ok(html.includes('timeline'), 'should load timeline package');
    assert.ok(html.includes("new Date("), 'should serialize dates as Date constructors');
  });

  it('generates chart from CSV with auto-inferred chart type', () => {
    const spec = normalizeSpec({
      input: join(EXAMPLES, 'sales.csv'),
    });
    const html = generateHTML(spec);

    assert.ok(html.includes('google.charts.load'), 'should call google.charts.load');
    assert.ok(html.includes('ColumnChart'), 'should infer ColumnChart for string+number data');
  });

});
