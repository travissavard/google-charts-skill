#!/usr/bin/env node
// MCP Server for Google Charts — exposes chart generation as MCP tools.

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

import { normalizeSpec, validateSpec, loadSpec, loadInputData } from '../lib/spec.mjs';
import { generateHTML } from '../lib/html.mjs';
import { writeText, readText, parseJSON } from '../lib/util.mjs';
import { CHART_CATALOG, CONTROL_CATALOG, lookupPackage, resolvePackages } from '../lib/catalog.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = resolve(__dirname, '..');
const SKILL_ROOT = resolve(PKG_ROOT, '../../.github/skills/google-charts');

// ── Server setup ─────────────────────────────────────────────────────────────

const server = new McpServer({
  name: 'google-charts',
  version: '1.0.0',
});

// ── Tool: generate_chart ─────────────────────────────────────────────────────

server.tool(
  'generate_chart',
  `Generate a standalone Google Charts HTML page from CSV data, JSON data, or a full chart spec.
Supports 23+ chart types including ColumnChart, BarChart, LineChart, PieChart, ScatterChart,
GeoChart, Timeline, Gantt, Sankey, TreeMap, OrgChart, Gauge, Calendar, and more.
Also supports dashboards with controls, DataViews, formatters, and arbitrary chart options.
The generated HTML is portable and opens in any browser.`,
  {
    // Spec mode
    spec: z.string().optional().describe('Full chart spec as a JSON string. Supports chartType, data, options, dashboard, view, formatters, events, etc.'),
    specFile: z.string().optional().describe('Path to a .spec.json file to use as the chart spec.'),
    // Input mode
    inputFile: z.string().optional().describe('Path to a CSV or JSON data file.'),
    // Chart config
    chartType: z.string().optional().describe('Google Charts constructor name, e.g. ColumnChart, PieChart, Timeline, GeoChart.'),
    title: z.string().optional().describe('Chart/page title.'),
    x: z.string().optional().describe('X-axis column name (for CSV/JSON object input).'),
    series: z.string().optional().describe('Comma-separated series column names (for CSV/JSON object input).'),
    packageName: z.string().optional().describe('Override the Google Charts package (e.g. corechart, geochart).'),
    width: z.string().optional().describe('Chart width (CSS value or number, default: 100%).'),
    height: z.string().optional().describe('Chart height (CSS value or number, default: 500px).'),
    options: z.string().optional().describe('Pass-through chart options as a JSON string.'),
    view: z.string().optional().describe('DataView configuration as a JSON string.'),
    formatters: z.string().optional().describe('Formatters configuration as a JSON array string.'),
    // Output
    outputFile: z.string().optional().describe('Output file path (default: chart.html in cwd).'),
  },
  async (params) => {
    try {
      const opts = {};

      // Build opts from params
      if (params.specFile) {
        opts.spec = params.specFile;
      }
      if (params.inputFile) {
        opts.input = params.inputFile;
      }
      if (params.spec && !params.specFile) {
        opts.stdinData = params.spec;
      }
      if (params.chartType) opts.chart = params.chartType;
      if (params.title) opts.title = params.title;
      if (params.x) opts.x = params.x;
      if (params.series) opts.series = params.series.split(',').map(s => s.trim());
      if (params.packageName) opts.package = params.packageName;
      if (params.width) opts.width = params.width;
      if (params.height) opts.height = params.height;
      if (params.options) opts.options = params.options;
      if (params.view) opts.view = params.view;
      if (params.formatters) opts.formatters = params.formatters;

      const outFile = params.outputFile || 'chart.html';
      opts.out = outFile;

      if (!opts.spec && !opts.input && !opts.stdinData) {
        return {
          content: [{ type: 'text', text: 'Error: No input provided. Supply spec, specFile, or inputFile.' }],
          isError: true,
        };
      }

      const spec = normalizeSpec(opts);
      validateSpec(spec);
      const html = generateHTML(spec);
      writeText(outFile, html);

      const chartName = spec.chartType || spec._constructor || 'Dashboard';
      const packages = spec._packages?.join(', ') || 'corechart';

      return {
        content: [{
          type: 'text',
          text: `✓ Generated ${outFile}\n  Chart type: ${chartName}\n  Packages: ${packages}\n  Title: ${spec.title}\n  Size: ${spec.width} × ${spec.height}`,
        }],
      };
    } catch (err) {
      return {
        content: [{ type: 'text', text: `Error generating chart: ${err.message}` }],
        isError: true,
      };
    }
  }
);

// ── Tool: list_chart_types ───────────────────────────────────────────────────

server.tool(
  'list_chart_types',
  'List all supported Google Charts chart types with their default packages.',
  {},
  async () => {
    const lines = ['# Supported Google Charts Types\n'];

    lines.push('## Charts');
    for (const [name, info] of Object.entries(CHART_CATALOG)) {
      lines.push(`- **${name}** → package: \`${info.package}\``);
    }

    lines.push('\n## Dashboard Controls');
    for (const [name, info] of Object.entries(CONTROL_CATALOG)) {
      lines.push(`- **${name}** → package: \`${info.package}\``);
    }

    return {
      content: [{ type: 'text', text: lines.join('\n') }],
    };
  }
);

// ── Tool: get_chart_spec_schema ──────────────────────────────────────────────

server.tool(
  'get_chart_spec_schema',
  'Get the JSON schema for chart spec files. Use this to understand the full spec format for advanced chart generation.',
  {},
  async () => {
    try {
      const schemaPath = resolve(SKILL_ROOT, 'reference/google-charts-spec.schema.json');
      if (!existsSync(schemaPath)) {
        return {
          content: [{ type: 'text', text: 'Schema file not found. The skill reference files may not be installed.' }],
          isError: true,
        };
      }
      const schema = readText(schemaPath);
      return {
        content: [{ type: 'text', text: schema }],
      };
    } catch (err) {
      return {
        content: [{ type: 'text', text: `Error reading schema: ${err.message}` }],
        isError: true,
      };
    }
  }
);

// ── Tool: recommend_chart ────────────────────────────────────────────────────

server.tool(
  'recommend_chart',
  `Recommend a Google Charts chart type based on a description of the data.
Provide a description of your data shape and what you want to visualize,
and this tool will suggest the best chart type(s).`,
  {
    dataDescription: z.string().describe('Description of your data, e.g. "monthly sales numbers over time" or "geographic data by country" or "project tasks with start and end dates".'),
    columnTypes: z.string().optional().describe('Comma-separated column types, e.g. "string,number,number" or "string,date,date".'),
  },
  async ({ dataDescription, columnTypes }) => {
    const desc = dataDescription.toLowerCase();
    const recommendations = [];

    // Pattern matching for recommendations
    if (desc.includes('time') || desc.includes('trend') || desc.includes('over time') || desc.includes('series')) {
      recommendations.push({ type: 'LineChart', reason: 'Great for showing trends over time' });
      recommendations.push({ type: 'AreaChart', reason: 'Like LineChart but emphasizes volume' });
    }
    if (desc.includes('compar') || desc.includes('categor') || desc.includes('bar') || desc.includes('column')) {
      recommendations.push({ type: 'ColumnChart', reason: 'Ideal for comparing categories' });
      recommendations.push({ type: 'BarChart', reason: 'Horizontal comparison of categories' });
    }
    if (desc.includes('proportion') || desc.includes('percent') || desc.includes('share') || desc.includes('part') || desc.includes('distribution')) {
      recommendations.push({ type: 'PieChart', reason: 'Shows parts of a whole' });
    }
    if (desc.includes('scatter') || desc.includes('correlation') || desc.includes('xy') || desc.includes('two numeric')) {
      recommendations.push({ type: 'ScatterChart', reason: 'Shows correlation between two numeric variables' });
    }
    if (desc.includes('geo') || desc.includes('map') || desc.includes('country') || desc.includes('region') || desc.includes('state')) {
      recommendations.push({ type: 'GeoChart', reason: 'Visualize data on a geographic map' });
    }
    if (desc.includes('timeline') || desc.includes('schedule') || desc.includes('start') && desc.includes('end')) {
      recommendations.push({ type: 'Timeline', reason: 'Shows events or tasks on a timeline' });
    }
    if (desc.includes('gantt') || desc.includes('project') || desc.includes('task')) {
      recommendations.push({ type: 'Gantt', reason: 'Project scheduling and task dependencies' });
    }
    if (desc.includes('tree') || desc.includes('hierarch')) {
      recommendations.push({ type: 'TreeMap', reason: 'Hierarchical data visualization' });
      recommendations.push({ type: 'OrgChart', reason: 'Organizational hierarchy' });
    }
    if (desc.includes('flow') || desc.includes('sankey') || desc.includes('relationship')) {
      recommendations.push({ type: 'Sankey', reason: 'Shows flow between nodes' });
    }
    if (desc.includes('gauge') || desc.includes('meter') || desc.includes('kpi')) {
      recommendations.push({ type: 'Gauge', reason: 'Dashboard-style gauge meter' });
    }
    if (desc.includes('calendar') || desc.includes('daily') || desc.includes('heatmap')) {
      recommendations.push({ type: 'Calendar', reason: 'Calendar heatmap of daily data' });
    }
    if (desc.includes('stock') || desc.includes('candlestick') || desc.includes('ohlc')) {
      recommendations.push({ type: 'CandlestickChart', reason: 'Financial OHLC data' });
    }
    if (desc.includes('bubble')) {
      recommendations.push({ type: 'BubbleChart', reason: 'Three-dimensional scatter with bubble sizes' });
    }
    if (desc.includes('histogram') || desc.includes('frequency')) {
      recommendations.push({ type: 'Histogram', reason: 'Frequency distribution' });
    }
    if (desc.includes('table') || desc.includes('tabular')) {
      recommendations.push({ type: 'Table', reason: 'Interactive sortable table' });
    }
    if (desc.includes('combo') || desc.includes('mixed')) {
      recommendations.push({ type: 'ComboChart', reason: 'Mix bars and lines in one chart' });
    }
    if (desc.includes('word') || desc.includes('text')) {
      recommendations.push({ type: 'WordTree', reason: 'Text/word relationship tree' });
    }
    if (desc.includes('annotation')) {
      recommendations.push({ type: 'AnnotationChart', reason: 'Time series with annotations' });
    }

    // Fallback
    if (recommendations.length === 0) {
      recommendations.push({ type: 'ColumnChart', reason: 'Good general-purpose chart for categorical data' });
      recommendations.push({ type: 'LineChart', reason: 'Good general-purpose chart for sequential data' });
      recommendations.push({ type: 'Table', reason: 'Safe default that shows all data' });
    }

    // Deduplicate
    const seen = new Set();
    const unique = recommendations.filter(r => {
      if (seen.has(r.type)) return false;
      seen.add(r.type);
      return true;
    });

    const lines = ['# Recommended Chart Types\n'];
    for (const rec of unique) {
      const pkg = lookupPackage(rec.type);
      lines.push(`- **${rec.type}** (package: \`${pkg}\`) — ${rec.reason}`);
    }

    lines.push(`\nTo generate, use the \`generate_chart\` tool with \`chartType: "${unique[0].type}"\`.`);

    return {
      content: [{ type: 'text', text: lines.join('\n') }],
    };
  }
);

// ── Tool: get_example_spec ───────────────────────────────────────────────────

server.tool(
  'get_example_spec',
  'Get an example chart spec file to use as a starting point. Available examples: sales-column, scatter, dashboard, geochart, timeline.',
  {
    example: z.enum(['sales-column', 'scatter', 'dashboard', 'geochart', 'timeline']).describe('Which example spec to retrieve.'),
  },
  async ({ example }) => {
    try {
      const examplePath = resolve(SKILL_ROOT, `examples/${example}.spec.json`);
      if (!existsSync(examplePath)) {
        return {
          content: [{ type: 'text', text: `Example "${example}" not found. Available: sales-column, scatter, dashboard, geochart, timeline` }],
          isError: true,
        };
      }
      const content = readText(examplePath);
      return {
        content: [{ type: 'text', text: `# Example: ${example}.spec.json\n\n\`\`\`json\n${content}\n\`\`\`` }],
      };
    } catch (err) {
      return {
        content: [{ type: 'text', text: `Error reading example: ${err.message}` }],
        isError: true,
      };
    }
  }
);

// ── Resource: reference docs ─────────────────────────────────────────────────

server.resource(
  'google-charts-notes',
  'reference://google-charts/notes',
  { description: 'Google Charts implementation patterns and best practices.' },
  async () => {
    const p = resolve(SKILL_ROOT, 'reference/google-charts-notes.md');
    const text = existsSync(p) ? readText(p) : 'Reference file not found.';
    return { contents: [{ uri: 'reference://google-charts/notes', mimeType: 'text/markdown', text }] };
  }
);

server.resource(
  'google-charts-capabilities',
  'reference://google-charts/capabilities',
  { description: 'Google Charts capabilities, features, and limitations.' },
  async () => {
    const p = resolve(SKILL_ROOT, 'reference/google-charts-capabilities.md');
    const text = existsSync(p) ? readText(p) : 'Reference file not found.';
    return { contents: [{ uri: 'reference://google-charts/capabilities', mimeType: 'text/markdown', text }] };
  }
);

server.resource(
  'google-charts-catalog',
  'reference://google-charts/catalog',
  { description: 'Full catalog of Google Charts types and their packages.' },
  async () => {
    const p = resolve(SKILL_ROOT, 'reference/google-charts-catalog.json');
    const text = existsSync(p) ? readText(p) : '{}';
    return { contents: [{ uri: 'reference://google-charts/catalog', mimeType: 'application/json', text }] };
  }
);

server.resource(
  'google-charts-spec-schema',
  'reference://google-charts/spec-schema',
  { description: 'JSON Schema for Google Charts spec files.' },
  async () => {
    const p = resolve(SKILL_ROOT, 'reference/google-charts-spec.schema.json');
    const text = existsSync(p) ? readText(p) : '{}';
    return { contents: [{ uri: 'reference://google-charts/spec-schema', mimeType: 'application/json', text }] };
  }
);

// ── Start server ─────────────────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Google Charts MCP server running on stdio');
}

main().catch((err) => {
  console.error('Failed to start MCP server:', err);
  process.exit(1);
});
