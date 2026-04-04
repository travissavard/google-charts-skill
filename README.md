# Google Charts Skill & MCP Server

An open-source toolkit that brings the full power of
[Google Charts](https://developers.google.com/chart) to AI coding assistants
and the command line. It works in three complementary ways:

1. **Copilot CLI Skill** — a project skill that teaches GitHub Copilot CLI how
   to generate charts on your behalf.
2. **MCP Server** — a
   [Model Context Protocol](https://modelcontextprotocol.io) server that
   exposes chart generation to any MCP-compatible client (Claude Desktop,
   Cursor, Copilot, and others).
3. **Standalone CLI** — a Node.js command-line tool you can run directly to
   produce self-contained HTML chart pages from CSV, JSON, or spec files.

All three modes share the same generator engine, so you get identical output
regardless of how you invoke the tool.

> **Tip:** The generated HTML loads Google's hosted chart library at render time,
> so charts work in any modern browser with an internet connection — no build
> step, no bundler, no framework required.

---

## Features

| Category | Details |
|----------|---------|
| **Chart types** | 23 chart constructors — Area, Bar, Bubble, Calendar, Candlestick, Column, Combo, Gantt, Gauge, Geo, Histogram, Line, Map, Org, Pie, Sankey, Scatter, SteppedArea, Table, Timeline, TreeMap, WordTree, and Annotation |
| **Dashboard controls** | CategoryFilter, ChartRangeFilter, DateRangeFilter, NumberRangeFilter, StringFilter |
| **Input formats** | CSV files, JSON arrays/objects, structured `{columns, rows}`, `arrayToDataTable`, Google Sheets data source URLs, and full spec JSON |
| **Advanced features** | DataViews, formatters (NumberFormat, DateFormat, PatternFormat, etc.), chart event listeners, custom options pass-through |
| **Output** | Portable, standalone HTML files with all data inlined and responsive resize behaviour |
| **Spec pass-through** | The spec format is deliberately open-ended — anything Google Charts supports can be expressed, so the tool never artificially limits what you can build |

---

## Quick Start

### Option A — Use as an MCP Server

Add the server to your MCP client's configuration file. The server
communicates over **stdio** and requires no API keys.

```jsonc
// Claude Desktop: ~/Library/Application Support/Claude/claude_desktop_config.json
// Cursor / VS Code: .cursor/mcp.json or settings
{
  "mcpServers": {
    "google-charts": {
      "command": "node",
      "args": ["/absolute/path/to/tools/google-charts-local/mcp/server.mjs"]
    }
  }
}
```

Install dependencies once:

```bash
cd tools/google-charts-local && npm install
```

The MCP server exposes five tools and four resources:

| Tool | Description |
|------|-------------|
| `generate_chart` | Generate an HTML page from CSV data, JSON data, or a full chart spec |
| `list_chart_types` | List every supported chart type and its required package |
| `recommend_chart` | Describe your data in plain English and get chart-type suggestions |
| `get_chart_spec_schema` | Retrieve the JSON Schema that defines the spec format |
| `get_example_spec` | Get a ready-to-use example spec (column, scatter, dashboard, geochart, timeline) |

| Resource | URI |
|----------|-----|
| Implementation notes | `reference://google-charts/notes` |
| Capabilities reference | `reference://google-charts/capabilities` |
| Chart type catalog | `reference://google-charts/catalog` |
| Spec JSON Schema | `reference://google-charts/spec-schema` |

### Option B — Use as a Copilot CLI Skill

Copy the skill into your project and reload:

```bash
# One-liner installer
curl -fsSL https://raw.githubusercontent.com/travissavard/google-charts-skill/main/install.sh | bash
```

Or manually:

```bash
git clone https://github.com/travissavard/google-charts-skill.git /tmp/gcs
cp -r /tmp/gcs/.github/skills/google-charts  .github/skills/google-charts
cp -r /tmp/gcs/tools/google-charts-local     tools/google-charts-local
cat  /tmp/gcs/.github/copilot-instructions.md >> .github/copilot-instructions.md
cd   tools/google-charts-local && npm install
rm -rf /tmp/gcs
```

Then in Copilot CLI:

```
/skills reload
/skills list        # should show "google-charts"
```

Now just ask naturally:

- *"Make a pie chart from sales.csv"*
- *"Create a timeline of project milestones"*
- *"Build a dashboard with filters for this data"*
- *"Show a geographic heatmap of users by country"*

### Option C — Use as a Standalone CLI

```bash
cd tools/google-charts-local && npm install

# Column chart from CSV
node bin/google-charts.mjs \
  --input data.csv --chart ColumnChart --x Month --series Sales --out chart.html

# Scatter chart from a spec file
node bin/google-charts.mjs --spec scatter.spec.json --out scatter.html

# Dashboard with filters
node bin/google-charts.mjs --spec dashboard.spec.json --out dashboard.html

# Pipe a spec through stdin
cat spec.json | node bin/google-charts.mjs --stdin --out chart.html
```

Run `node bin/google-charts.mjs --help` for the full flag reference.

---

## Supported Chart Types

| Chart | Package | Best For |
|-------|---------|----------|
| AnnotationChart | annotationchart | Time series with annotations |
| AreaChart | corechart | Trends over time |
| BarChart | corechart | Horizontal category comparison |
| BubbleChart | corechart | Three-variable scatter |
| Calendar | calendar | Day-level heatmaps |
| CandlestickChart | corechart | Financial OHLC data |
| ColumnChart | corechart | Vertical category comparison |
| ComboChart | corechart | Mixed bar + line series |
| Gantt | gantt | Project scheduling |
| Gauge | gauge | Dashboard-style dials |
| GeoChart | geochart | Geographic choropleth |
| Histogram | corechart | Frequency distributions |
| LineChart | corechart | Sequential / time-series data |
| Map | map | Markers on a Google Map |
| OrgChart | orgchart | Organisational hierarchies |
| PieChart | corechart | Parts of a whole |
| Sankey | sankey | Flow / relationship diagrams |
| ScatterChart | corechart | X-Y correlation |
| SteppedAreaChart | corechart | Stepped trends |
| Table | table | Sortable, paginated data tables |
| Timeline | timeline | Event and duration bars |
| TreeMap | treemap | Hierarchical area proportions |
| WordTree | wordtree | Text / word-tree visualisation |

---

## Project Structure

```
.
├── .github/
│   ├── copilot-instructions.md            # Agent-level charting instructions
│   └── skills/google-charts/
│       ├── SKILL.md                       # Skill definition (YAML front-matter)
│       ├── reference/
│       │   ├── google-charts-notes.md     # Loading patterns & best practices
│       │   ├── google-charts-capabilities.md
│       │   ├── google-charts-catalog.json # 23 charts + 5 controls
│       │   └── google-charts-spec.schema.json
│       └── examples/
│           ├── sales.csv
│           ├── sales-column.spec.json
│           ├── scatter.spec.json
│           ├── dashboard.spec.json
│           ├── geochart.spec.json
│           └── timeline.spec.json
│
├── tools/google-charts-local/
│   ├── package.json
│   ├── README.md                          # Detailed generator docs
│   ├── bin/google-charts.mjs              # CLI entry point
│   ├── mcp/server.mjs                     # MCP server (stdio)
│   ├── lib/
│   │   ├── catalog.mjs                    # Chart → package mapping
│   │   ├── csv.mjs                        # CSV parser & type inference
│   │   ├── infer.mjs                      # Column / chart-type inference
│   │   ├── spec.mjs                       # Spec normalisation & validation
│   │   ├── html.mjs                       # HTML page generator
│   │   └── util.mjs                       # File I/O & helpers
│   └── test/
│       ├── smoke.test.mjs                 # 7 generator smoke tests
│       └── mcp.test.mjs                   # 8 MCP server tests
│
├── LICENSE                                # MIT
├── THIRD-PARTY-NOTICES.md                 # Attributions & third-party licenses
├── install.sh                             # One-liner installer script
└── README.md                              # ← you are here
```

---

## Running Tests

```bash
cd tools/google-charts-local
npm install          # first time only

npm test             # runs all tests (15 total)
npm run smoke        # generator tests only (7)
node --test test/mcp.test.mjs   # MCP server tests only (8)
```

---

## Requirements

- **Node.js 18 or later** — the CLI, MCP server, and test runner all use
  modern ESM and the built-in `node:test` module.
- **Internet connection at render time** — generated HTML files load Google's
  chart library from `https://www.gstatic.com/charts/loader.js`.
- **An MCP-compatible client** (for MCP mode) or **GitHub Copilot CLI with
  skills support** (for skill mode). The standalone CLI has no client
  requirements.

---

## How It Works

1. **Input** — you provide data (CSV, JSON, or a spec file) and optionally
   choose a chart type.
2. **Normalise** — the generator infers column types, resolves the right
   Google Charts package(s), and builds a canonical spec object.
3. **Render** — the spec is compiled into a self-contained HTML page with
   inline data, responsive layout, and a metadata header.
4. **View** — open the HTML file in any browser. Google's loader fetches the
   chart library on the fly and renders the visualisation.

For advanced use cases the spec format supports the entire Google Charts API
surface: custom options, DataViews, formatters, event listeners, dashboard
controls, and arbitrary package loading.

---

## Limitations & Caveats

- **Google Charts is loaded at render time** from Google's CDN. The generated
  HTML will not render without an internet connection.
- **The Map chart type** requires a Google Maps API key passed via the
  `mapsApiKey` spec field.
- **Not all chart-specific nuances** are encoded in the generator's inference
  logic. For highly specialised configurations, use spec mode to pass options
  through directly.
- **This project does not bundle or redistribute Google Charts.** It generates
  HTML that references Google's hosted loader.

---

## Contributing

Contributions are welcome. Please open an issue or pull request on GitHub.

When submitting a pull request:

1. Ensure all 15 tests pass (`npm test` from `tools/google-charts-local/`).
2. If you add a new chart type, update `lib/catalog.mjs` and
   `reference/google-charts-catalog.json`.
3. If you add a new MCP tool, add a corresponding test in `test/mcp.test.mjs`.

---

## Third-Party Notices

This project uses or references several third-party libraries and services.
Full attribution details, including licence texts, are in
**[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)**.

Key dependencies:

| Dependency | Purpose | License |
|------------|---------|---------|
| [Google Charts](https://developers.google.com/chart) | Client-side chart rendering (loaded at runtime, not bundled) | [Google APIs ToS](https://developers.google.com/terms) |
| [@modelcontextprotocol/sdk](https://github.com/modelcontextprotocol/typescript-sdk) | MCP server implementation | MIT |
| [Zod](https://github.com/colinhacks/zod) | Input schema validation (MCP SDK peer dep) | MIT |
| [Node.js](https://nodejs.org) | Runtime environment | MIT |

---

## License

This project is released under the **MIT License**. See [LICENSE](LICENSE) for
the full text.

Copyright © 2025 Travis Savard
