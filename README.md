# 🎨 Google Charts Skill for GitHub Copilot CLI

A high-capability [Google Charts](https://developers.google.com/chart) integration for GitHub Copilot CLI that gives the agent the ability to generate standalone, browser-rendered chart HTML files from CSV, JSON, or full chart spec files.

![Timeline Example](https://developers.google.com/chart/interactive/images/timeline.png)

## ✨ Features

- **23+ chart types** — Column, Bar, Line, Pie, Scatter, GeoChart, Timeline, Gantt, Sankey, TreeMap, OrgChart, Gauge, Calendar, and more
- **5 dashboard controls** — CategoryFilter, ChartRangeFilter, DateRangeFilter, NumberRangeFilter, StringFilter
- **Multiple input modes** — CSV files, JSON data, or full spec files
- **Spec pass-through** — expose the entire Google Charts API without artificial limits
- **Dashboards** — multi-control interactive dashboards
- **DataViews, Formatters, Events** — full advanced feature support
- **Zero runtime dependencies** — pure Node.js ESM, no npm install needed
- **Standalone HTML output** — portable files that open in any browser

## 🔌 MCP Server

The tool also runs as a **Model Context Protocol (MCP) server**, making it usable by any MCP-compatible AI agent (Claude Desktop, Copilot, Cursor, etc.):

```bash
# Start the MCP server
node tools/google-charts-local/mcp/server.mjs
```

Add to your MCP client config:

```json
{
  "mcpServers": {
    "google-charts": {
      "command": "node",
      "args": ["tools/google-charts-local/mcp/server.mjs"]
    }
  }
}
```

**MCP Tools exposed:**
- `generate_chart` — Generate HTML from CSV, JSON, or full spec
- `list_chart_types` — List all 23+ supported chart types
- `recommend_chart` — Get chart recommendations for your data description
- `get_chart_spec_schema` — Get the spec JSON schema
- `get_example_spec` — Get example spec files as templates

## 📦 Installation

### Quick Install (copy into your project)

```bash
# Clone the repo
git clone https://github.com/travissavard/google-charts-skill.git /tmp/google-charts-skill

# Copy skill files into your project
cp -r /tmp/google-charts-skill/.github/skills/google-charts .github/skills/google-charts
cp -r /tmp/google-charts-skill/tools/google-charts-local tools/google-charts-local

# Append charting instructions (or merge manually)
cat /tmp/google-charts-skill/.github/copilot-instructions.md >> .github/copilot-instructions.md

# Clean up
rm -rf /tmp/google-charts-skill
```

### Install Script

```bash
curl -fsSL https://raw.githubusercontent.com/travissavard/google-charts-skill/main/install.sh | bash
```

### Manual Install

1. Copy `.github/skills/google-charts/` into your project's `.github/skills/` directory
2. Copy `tools/google-charts-local/` into your project's `tools/` directory
3. Merge the charting section from `.github/copilot-instructions.md` into your own

### After Installing

In Copilot CLI, reload skills:
```
/skills reload
/skills list
```

You should see `google-charts` in the skill list.

## 🚀 Usage

### Just Ask Copilot

Once installed, simply ask Copilot for any chart:

- *"Make a pie chart from sales.csv"*
- *"Create a timeline of project milestones"*
- *"Build a dashboard with filters for this data"*
- *"Show a geographic heatmap of users by country"*

The skill activates automatically whenever charts are relevant.

### Direct CLI Usage

You can also use the generator directly:

```bash
# Column chart from CSV
node tools/google-charts-local/bin/google-charts.mjs \
  --input data.csv --chart ColumnChart --x Month --series Sales --out chart.html

# From a spec file
node tools/google-charts-local/bin/google-charts.mjs \
  --spec myspec.json --out chart.html

# Dashboard
node tools/google-charts-local/bin/google-charts.mjs \
  --spec dashboard.spec.json --out dashboard.html
```

## 📊 Supported Chart Types

| Chart | Package | Best For |
|-------|---------|----------|
| AreaChart | corechart | Trends over time |
| BarChart | corechart | Horizontal comparisons |
| BubbleChart | corechart | 3-variable scatter |
| Calendar | calendar | Day-level heatmaps |
| CandlestickChart | corechart | Financial OHLC data |
| ColumnChart | corechart | Category comparisons |
| ComboChart | corechart | Mixed series types |
| Gantt | gantt | Project scheduling |
| Gauge | gauge | Dashboard dials |
| GeoChart | geochart | Geographic data |
| Histogram | corechart | Distributions |
| LineChart | corechart | Time series |
| Map | map | Google Maps overlay |
| OrgChart | orgchart | Org hierarchies |
| PieChart | corechart | Parts of a whole |
| Sankey | sankey | Flow diagrams |
| ScatterChart | corechart | X-Y correlation |
| SteppedAreaChart | corechart | Stepped trends |
| Table | table | Interactive data tables |
| Timeline | timeline | Duration/event bars |
| TreeMap | treemap | Hierarchical areas |
| WordTree | wordtree | Text visualization |

## 📁 What Gets Installed

```
.github/
  copilot-instructions.md          # Charting instructions for Copilot
  skills/
    google-charts/
      SKILL.md                     # Skill definition & agent instructions
      reference/
        google-charts-notes.md     # Implementation patterns
        google-charts-capabilities.md  # Full feature reference
        google-charts-catalog.json # Chart/control type catalog
        google-charts-spec.schema.json # Spec format schema
      examples/
        sales.csv                  # Sample CSV data
        sales-column.spec.json     # Column chart example
        scatter.spec.json          # Scatter chart example
        dashboard.spec.json        # Dashboard example
        geochart.spec.json         # GeoChart example
        timeline.spec.json         # Timeline example

tools/
  google-charts-local/
    package.json
    README.md
    bin/google-charts.mjs          # CLI entry point
    mcp/server.mjs                 # MCP server (stdio transport)
    lib/                           # Generator library modules
    test/smoke.test.mjs            # Smoke tests
    test/mcp.test.mjs              # MCP server tests
```

## 🧪 Running Tests

```bash
cd tools/google-charts-local
npm test
```

## ⚠️ Requirements

- **Node.js 18+** for the local generator and MCP server
- **`npm install`** in `tools/google-charts-local/` to install MCP SDK dependencies
- **Internet connection** at chart render time (Google Charts loads from Google's CDN)
- **GitHub Copilot CLI** with skills support (for skill mode), or any MCP client (for MCP mode)

## 📄 License

MIT
