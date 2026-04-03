# google-charts-local

A local CLI tool for generating standalone Google Charts HTML pages from CSV, JSON, or spec files. Designed for use with GitHub Copilot CLI as a fast path to browser-rendered charts.

## What It Does

- Reads CSV or JSON data and generates a self-contained HTML page with a Google Charts visualization
- Supports spec-driven generation for advanced charts, dashboards, formatters, DataViews, and arbitrary Google Charts features
- Produces portable HTML files that open directly in a browser (only external dependency: Google's hosted chart loader)

## Requirements

- Node.js 18+
- `@modelcontextprotocol/sdk` and `zod` (installed automatically via `npm install`)

## Supported Modes

### 1. Simple Mode (`--input`)

Generate a chart from CSV or JSON data with CLI flags:

```bash
node bin/google-charts.mjs --input data.csv --chart ColumnChart --x Month --series Sales --out chart.html
```

### 2. Spec Mode (`--spec`)

Generate from a JSON spec file that can express any Google Charts feature:

```bash
node bin/google-charts.mjs --spec myspec.json --out chart.html
```

### 3. Stdin Mode (`--stdin`)

Pipe a JSON spec via stdin:

```bash
cat spec.json | node bin/google-charts.mjs --stdin --out chart.html
```

### 4. MCP Server Mode

Run as a Model Context Protocol (MCP) server for AI agent integration:

```bash
node mcp/server.mjs
```

Or via npm:

```bash
npm run mcp
```

The MCP server exposes 5 tools over stdio:

| Tool | Description |
|------|-------------|
| `generate_chart` | Generate HTML from CSV, JSON, or inline spec |
| `list_chart_types` | List all 23+ chart types with packages |
| `recommend_chart` | Get chart type recommendations for your data |
| `get_chart_spec_schema` | Get the JSON schema for spec files |
| `get_example_spec` | Get example spec files as starting points |

Plus 4 MCP resources providing reference docs, catalog, and schema.

#### MCP Configuration

Add to your MCP client config (e.g., Claude Desktop, Copilot, etc.):

```json
{
  "mcpServers": {
    "google-charts": {
      "command": "node",
      "args": ["/path/to/tools/google-charts-local/mcp/server.mjs"]
    }
  }
}
```

## Examples

### Simple Column Chart from CSV

```bash
node bin/google-charts.mjs \
  --input ../../.github/skills/google-charts/examples/sales.csv \
  --chart ColumnChart \
  --x Month \
  --series Sales,Expenses \
  --title "Monthly Sales" \
  --out chart.html
```

### Scatter Chart from Spec

```bash
node bin/google-charts.mjs \
  --spec ../../.github/skills/google-charts/examples/scatter.spec.json \
  --out scatter.html
```

### Dashboard from Spec

```bash
node bin/google-charts.mjs \
  --spec ../../.github/skills/google-charts/examples/dashboard.spec.json \
  --out dashboard.html
```

### GeoChart from Spec

```bash
node bin/google-charts.mjs \
  --spec ../../.github/skills/google-charts/examples/geochart.spec.json \
  --out geochart.html
```

### Timeline from Spec

```bash
node bin/google-charts.mjs \
  --spec ../../.github/skills/google-charts/examples/timeline.spec.json \
  --out timeline.html
```

## CLI Flags

| Flag | Description | Default |
|------|-------------|---------|
| `--spec <file>` | JSON spec file | — |
| `--input <file>` | CSV or JSON data file | — |
| `--stdin` | Read JSON spec from stdin | — |
| `--out <file>` | Output HTML file | `chart.html` |
| `--chart <Type>` | Chart constructor name | auto-inferred |
| `--package <pkg>` | Override package | auto-resolved |
| `--title <text>` | Page/chart title | `Chart` |
| `--x <col>` | X-axis column (CSV/JSON objects) | — |
| `--series <cols>` | Series columns, comma-separated | — |
| `--container-id <id>` | Container element ID | `chart_div` |
| `--width <val>` | Chart width | `100%` |
| `--height <val>` | Chart height | `500px` |
| `--options <json>` | Pass-through chart options | — |
| `--view <json>` | DataView config | — |
| `--formatters <json>` | Formatters config | — |
| `--pretty` | Pretty-print metadata | — |
| `--help` | Show usage | — |

## Spec Format

See `.github/skills/google-charts/reference/google-charts-spec.schema.json` for the full schema.

Key fields: `title`, `chartType`, `packages`, `data`, `options`, `view`, `formatters`, `events`, `dashboard`, `mapsApiKey`.

## Limitations

- **Internet required at render time** — the generated HTML loads Google's chart library from their CDN.
- **No bundling** — each HTML page loads the Google Charts loader independently.
- **Date handling** — dates in spec data should be ISO 8601 strings; they are converted to `new Date(...)` in the generated JavaScript.
- **Advanced features** — for extremely custom scenarios beyond spec mode, hand-write the HTML using patterns from the reference docs.

## Running Tests

```bash
npm test
```

Or just the smoke tests:

```bash
npm run smoke
```

Or just the MCP server tests:

```bash
node --test test/mcp.test.mjs
```
