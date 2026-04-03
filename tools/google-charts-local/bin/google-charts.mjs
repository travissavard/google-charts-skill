#!/usr/bin/env node
// google-charts.mjs — CLI for generating standalone Google Charts HTML pages.

import { normalizeSpec, validateSpec } from '../lib/spec.mjs';
import { generateHTML } from '../lib/html.mjs';
import { writeText, fatal } from '../lib/util.mjs';

// ── arg parsing ──────────────────────────────────────────────────────────────

function parseArgs(argv) {
  const args = argv.slice(2);
  const opts = { out: 'chart.html' };
  let i = 0;

  while (i < args.length) {
    const a = args[i];
    switch (a) {
      case '--spec':        opts.spec = args[++i]; break;
      case '--input':       opts.input = args[++i]; break;
      case '--stdin':       opts.useStdin = true; break;
      case '--out':         opts.out = args[++i]; break;
      case '--chart':       opts.chart = args[++i]; break;
      case '--package':     opts.package = args[++i]; break;
      case '--title':       opts.title = args[++i]; break;
      case '--x':           opts.x = args[++i]; break;
      case '--series':      opts.series = args[++i].split(',').map(s => s.trim()); break;
      case '--container-id':opts.containerId = args[++i]; break;
      case '--width':       opts.width = args[++i]; break;
      case '--height':      opts.height = args[++i]; break;
      case '--options':     opts.options = args[++i]; break;
      case '--view':        opts.view = args[++i]; break;
      case '--formatters':  opts.formatters = args[++i]; break;
      case '--pretty':      opts.pretty = true; break;
      case '--help': case '-h':
        printHelp();
        process.exit(0);
      default:
        if (a.startsWith('-')) fatal(`Unknown flag: ${a}. Use --help for usage.`);
        // Positional — treat as input if no input given
        if (!opts.input && !opts.spec) opts.input = a;
        else fatal(`Unexpected argument: ${a}`);
    }
    i++;
  }

  return opts;
}

function printHelp() {
  console.log(`
google-charts — Generate standalone Google Charts HTML pages

USAGE
  google-charts --input <file> [flags]    Generate chart from CSV/JSON data
  google-charts --spec <file> [flags]     Generate chart from spec file
  google-charts --stdin [flags]           Read JSON spec from stdin

FLAGS
  --spec <file>           JSON spec file (full Google Charts spec)
  --input <file>          CSV or JSON data file
  --stdin                 Read JSON spec from stdin
  --out <file>            Output file (default: chart.html)
  --chart <Type>          Chart constructor (e.g. ColumnChart, PieChart)
  --package <pkg>         Override package (e.g. corechart, geochart)
  --title <string>        Chart/page title
  --x <column>            X-axis column name (CSV/JSON object mode)
  --series <col1,col2>    Series column names, comma-separated
  --container-id <id>     Container element ID (default: chart_div)
  --width <value>         Chart width (CSS value or number)
  --height <value>        Chart height (CSS value or number)
  --options <json>        Pass-through chart options (JSON string)
  --view <json>           DataView config (JSON string)
  --formatters <json>     Formatters config (JSON array string)
  --pretty                Pretty-print metadata in output
  --help, -h              Show this help

EXAMPLES
  # Column chart from CSV
  google-charts --input sales.csv --chart ColumnChart --x Month --series Sales

  # Scatter chart from spec
  google-charts --spec scatter.spec.json --out scatter.html

  # Dashboard from spec
  google-charts --spec dashboard.spec.json --out dashboard.html

  # Pipe spec via stdin
  cat spec.json | google-charts --stdin --out chart.html
`.trim());
}

// ── stdin reader ─────────────────────────────────────────────────────────────

async function readStdin() {
  const chunks = [];
  const stdin = process.stdin;
  stdin.setEncoding('utf-8');
  for await (const chunk of stdin) {
    chunks.push(chunk);
  }
  return chunks.join('');
}

// ── main ─────────────────────────────────────────────────────────────────────

async function main() {
  const opts = parseArgs(process.argv);

  if (!opts.spec && !opts.input && !opts.useStdin) {
    fatal('No input provided. Use --input, --spec, or --stdin. See --help.');
  }

  if (opts.useStdin) {
    opts.stdinData = await readStdin();
  }

  try {
    const spec = normalizeSpec(opts);
    validateSpec(spec);
    const html = generateHTML(spec);
    writeText(opts.out, html);
    console.log(`✓ Generated ${opts.out} (${spec.chartType || spec._constructor || 'Dashboard'}, packages: ${spec._packages.join(', ')})`);
  } catch (err) {
    fatal(err.message);
  }
}

main();
