// HTML generator — produces a standalone Google Charts HTML page.

import { escapeHTML, cssDim } from './util.mjs';

const LOADER_URL = 'https://www.gstatic.com/charts/loader.js';

// ── public API ───────────────────────────────────────────────────────────────

/**
 * Generate a complete standalone HTML page from a normalized spec.
 */
export function generateHTML(spec) {
  const isDashboard = !!spec.dashboard;
  const title = spec.title || 'Chart';
  const packages = spec._packages || ['corechart'];
  const chartType = isDashboard
    ? (spec.dashboard.chartWrapper?.chartType || 'Table')
    : (spec.chartType || spec._constructor || 'ColumnChart');
  const source = spec._source || 'spec';
  const containerId = spec.containerId || 'chart_div';
  const width = cssDim(spec.width) || '100%';
  const height = cssDim(spec.height) || '500px';

  const loadOpts = { packages };
  if (spec.mapsApiKey) loadOpts.mapsApiKey = spec.mapsApiKey;

  const jsBody = isDashboard
    ? dashboardJS(spec)
    : singleChartJS(spec);

  const containerHTML = isDashboard
    ? dashboardContainers(spec)
    : `<div id="${escapeHTML(containerId)}"></div>`;

  const containerCSS = isDashboard
    ? dashboardCSS(spec, width, height)
    : `#${containerId} { width: ${width}; height: ${height}; background: #fff; border: 1px solid #e0e0e0; border-radius: 4px; }`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHTML(title)}</title>
  <script src="${LOADER_URL}"></script>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 20px; background: #fafafa; }
    h1 { margin: 0 0 8px; font-size: 1.4em; color: #333; }
    #chart-meta { font-size: 0.8em; color: #666; margin-bottom: 16px; padding: 8px 12px; background: #f0f0f0; border-radius: 4px; font-family: monospace; }
    ${containerCSS}
  </style>
</head>
<body>
  <h1>${escapeHTML(title)}</h1>
  <div id="chart-meta">Chart: ${escapeHTML(chartType)} | Packages: ${escapeHTML(packages.join(', '))} | Source: ${escapeHTML(source)}</div>
  ${containerHTML}
  <script>
    google.charts.load('current', ${JSON.stringify(loadOpts)});
    google.charts.setOnLoadCallback(draw);

    function draw() {
${jsBody}
    }

    window.addEventListener('resize', function() { draw(); });
  </script>
</body>
</html>
`;
}

// ── single chart ─────────────────────────────────────────────────────────────

function singleChartJS(spec) {
  const lines = [];
  const indent = '      ';

  // Data
  lines.push(...dataCreationLines(spec));

  // DataView
  if (spec.view) {
    lines.push(`var view = new google.visualization.DataView(data);`);
    if (spec.view.columns) lines.push(`view.setColumns(${JSON.stringify(spec.view.columns)});`);
    if (spec.view.rows) lines.push(`view.setRows(${JSON.stringify(spec.view.rows)});`);
  }

  // Formatters
  if (spec.formatters?.length) {
    for (let i = 0; i < spec.formatters.length; i++) {
      const f = spec.formatters[i];
      lines.push(`var fmt${i} = new google.visualization.${f.type}(${JSON.stringify(f.options || {})});`);
      lines.push(`fmt${i}.format(data, ${f.column});`);
    }
  }

  // Options
  lines.push(`var options = ${JSON.stringify(spec.options || {}, null, 2)};`);

  // Chart instantiation
  const ct = spec.chartType || spec._constructor || 'ColumnChart';
  const ctor = ct.includes('.') ? ct : `google.visualization.${ct}`;
  lines.push(`var chart = new ${ctor}(document.getElementById('${spec.containerId || 'chart_div'}'));`);

  const dataVar = spec.view ? 'view' : 'data';
  lines.push(`chart.draw(${dataVar}, options);`);

  // Events
  if (spec.events?.length) {
    for (const evt of spec.events) {
      lines.push(`google.visualization.events.addListener(chart, '${evt.event}', function(e) { ${evt.handler} });`);
    }
  }

  return lines.map(l => `      ${l}`).join('\n');
}

// ── dashboard ────────────────────────────────────────────────────────────────

function dashboardJS(spec) {
  const lines = [];
  const db = spec.dashboard;

  // Data
  lines.push(...dataCreationLines(spec));

  // Dashboard
  const dbId = db.containerId || 'dashboard_div';
  lines.push(`var dashboard = new google.visualization.Dashboard(document.getElementById('${dbId}'));`);

  // Controls
  const ctrlVars = [];
  for (let i = 0; i < db.controls.length; i++) {
    const ctrl = db.controls[i];
    const v = `ctrl${i}`;
    ctrlVars.push(v);
    lines.push(`var ${v} = new google.visualization.ControlWrapper(${JSON.stringify(ctrl, null, 2)});`);
  }

  // ChartWrapper
  lines.push(`var chartWrapper = new google.visualization.ChartWrapper(${JSON.stringify(db.chartWrapper, null, 2)});`);

  // Bind
  const ctrlArg = ctrlVars.length === 1 ? ctrlVars[0] : `[${ctrlVars.join(', ')}]`;
  lines.push(`dashboard.bind(${ctrlArg}, chartWrapper);`);

  // Draw
  lines.push(`dashboard.draw(data);`);

  return lines.map(l => `      ${l}`).join('\n');
}

function dashboardContainers(spec) {
  const db = spec.dashboard;
  const dbId = db.containerId || 'dashboard_div';
  const parts = [`<div id="${escapeHTML(dbId)}">`];
  for (const ctrl of db.controls) {
    parts.push(`  <div id="${escapeHTML(ctrl.containerId)}" style="padding: 8px 0;"></div>`);
  }
  parts.push(`  <div id="${escapeHTML(db.chartWrapper.containerId)}"></div>`);
  parts.push(`</div>`);
  return parts.join('\n  ');
}

function dashboardCSS(spec, width, height) {
  const db = spec.dashboard;
  const dbId = db.containerId || 'dashboard_div';
  const chartId = db.chartWrapper.containerId;
  return `#${dbId} { width: ${width}; }
    #${chartId} { width: 100%; height: ${height}; background: #fff; border: 1px solid #e0e0e0; border-radius: 4px; }`;
}

// ── data helpers ─────────────────────────────────────────────────────────────

function dataCreationLines(spec) {
  const lines = [];
  const data = spec.data;

  if (!data) {
    lines.push(`var data = new google.visualization.DataTable();`);
    return lines;
  }

  if (data.dataSourceUrl) {
    lines.push(`var query = new google.visualization.Query('${data.dataSourceUrl}');`);
    if (data.query) lines.push(`query.setQuery('${data.query}');`);
    lines.push(`query.send(function(response) {`);
    lines.push(`  if (response.isError()) { console.error(response.getMessage()); return; }`);
    lines.push(`  var data = response.getDataTable();`);
    lines.push(`  // continue chart drawing with data`);
    lines.push(`});`);
    lines.push(`return; // async query — drawing happens inside callback`);
    return lines;
  }

  if (data.arrayToDataTable) {
    lines.push(`var data = google.visualization.arrayToDataTable(${serializeArrayToDataTable(data.arrayToDataTable)});`);
    return lines;
  }

  if (data.columns && data.rows) {
    lines.push(`var data = new google.visualization.DataTable();`);
    for (const col of data.columns) {
      const args = [`'${col.type}'`, JSON.stringify(col.label)];
      if (col.id) args.push(JSON.stringify(col.id));
      if (col.role) {
        if (!col.id) args.push('undefined');
        args.push(JSON.stringify(col.role));
      }
      lines.push(`data.addColumn(${args.join(', ')});`);
    }
    lines.push(`data.addRows(${serializeRows(data.rows, data.columns)});`);
    return lines;
  }

  lines.push(`var data = new google.visualization.DataTable();`);
  return lines;
}

/**
 * Serialize rows, handling date columns by emitting new Date(...) constructors.
 */
function serializeRows(rows, columns) {
  const hasDateCols = columns?.some(c => c.type === 'date' || c.type === 'datetime');
  if (!hasDateCols) return JSON.stringify(rows);

  const lines = rows.map(row => {
    const vals = row.map((v, i) => serializeValue(v, columns[i]));
    return `[${vals.join(', ')}]`;
  });
  return `[\n        ${lines.join(',\n        ')}\n      ]`;
}

function serializeArrayToDataTable(arr) {
  // arrayToDataTable: first row is headers (strings), rest is data.
  // We don't know column types so serialize as-is.
  return JSON.stringify(arr);
}

function serializeValue(val, col) {
  if (val === null || val === undefined) return 'null';
  if (col && (col.type === 'date' || col.type === 'datetime') && typeof val === 'string') {
    return `new Date('${val}')`;
  }
  return JSON.stringify(val);
}
