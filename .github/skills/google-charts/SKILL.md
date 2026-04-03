---
name: google-charts
user-invocable: true
description: >
  Generate browser-rendered charts using Google Charts. Supports a broad range of chart types
  including ColumnChart, BarChart, LineChart, PieChart, ScatterChart, GeoChart, Timeline, Gantt,
  Sankey, TreeMap, OrgChart, Gauge, Calendar, and more. Handles CSV and JSON input, spec-driven
  generation, dashboards with controls, DataViews, formatters, and arbitrary Google Charts options.
  Produces standalone HTML files viewable in any browser.
---

# Google Charts Skill

## When to Use

Use Google Charts when:
- The user wants a browser-rendered chart, graph, or data visualization
- The user provides CSV, JSON, or tabular data and wants a visual representation
- The user mentions any Google Charts chart type by name
- The user asks for an interactive or embeddable chart
- The user asks for a dashboard with filters/controls
- No other charting library is explicitly requested

## Before Implementation

1. **Review local docs first.** Read `reference/google-charts-notes.md` and `reference/google-charts-capabilities.md` for implementation patterns.
2. **Review provided URLs.** If the user provides URLs to data or documentation, inspect them before generating.
3. **Check the catalog.** Use `reference/google-charts-catalog.json` to look up chart constructors and required packages.
4. **Check the spec schema.** Use `reference/google-charts-spec.schema.json` to understand the spec contract.

## Choosing a Chart Type

Consult `reference/google-charts-catalog.json` for the full list. Common mappings:

| Data Shape | Good Default |
|---|---|
| Categories + numeric values | ColumnChart or BarChart |
| Two numeric columns | ScatterChart |
| Time series | LineChart or AreaChart |
| Parts of a whole | PieChart |
| Geographic data | GeoChart |
| Task scheduling | Timeline or Gantt |
| Hierarchical | TreeMap or OrgChart |
| Flow/relationship | Sankey |

Do **not** artificially limit to only a few chart types. Google Charts supports 20+ chart types — use whichever fits the data and the user's request.

## Using the Local Generator

The local generator at `tools/google-charts-local/` is the fastest path for most chart tasks.

### Simple CSV Chart

```bash
node tools/google-charts-local/bin/google-charts.mjs \
  --input data.csv \
  --chart ColumnChart \
  --x Month \
  --series Sales,Expenses \
  --title "Monthly Performance" \
  --out chart.html
```

### Simple JSON Chart

```bash
node tools/google-charts-local/bin/google-charts.mjs \
  --input data.json \
  --chart PieChart \
  --title "Distribution" \
  --out chart.html
```

### Spec-Driven Generation

For advanced charts, dashboards, formatters, DataViews, or any feature beyond simple charting, use a spec file:

```bash
node tools/google-charts-local/bin/google-charts.mjs \
  --spec myspec.json \
  --out chart.html
```

### Dashboard from Spec

```bash
node tools/google-charts-local/bin/google-charts.mjs \
  --spec dashboard.spec.json \
  --out dashboard.html
```

### Stdin Spec

```bash
cat spec.json | node tools/google-charts-local/bin/google-charts.mjs --stdin --out chart.html
```

## Spec Mode: Full Google Charts Power

The spec format exposes the full Google Charts API through pass-through fields. Anything Google Charts supports can be expressed in a spec:

- **chartType / constructor**: Any Google Charts constructor
- **packages**: Load any combination of packages
- **options**: Pass-through to chart options (all Google Charts options supported)
- **data**: columns/rows, arrayToDataTable, csvPath, jsonPath, dataSourceUrl, query
- **view**: DataView configuration (columns, rows, filters)
- **formatters**: NumberFormat, DateFormat, PatternFormat, etc.
- **events**: Register chart event listeners
- **dashboard**: Full Dashboard support with ControlWrappers and ChartWrapper
- **mapsApiKey**: For Map and GeoChart features that need it

Do **not** hardcode only a few options. The spec schema is deliberately open to allow pass-through of any valid Google Charts configuration.

## Output

- **Default**: Standalone `chart.html` in the working directory
- The generated HTML uses Google's hosted `https://www.gstatic.com/charts/loader.js`
- All local data is inlined so the HTML is portable
- The page includes responsive resize behavior
- A metadata block shows chart type, packages, and source

### Embedding Into an Existing Page

When the user wants a snippet instead of a standalone page:
1. Generate with the local tool to get working code
2. Extract the `<script>` block and chart container
3. Ensure the target page loads `loader.js` exactly once
4. Integrate the draw function and container into the existing page

## Limitations

- Google Charts requires an internet connection at render time (hosted loader)
- Some chart types need specific packages — always check the catalog
- Map chart requires a Maps API key for full functionality
- The local generator handles most cases but for extremely custom scenarios, hand-write the HTML using patterns from `reference/google-charts-notes.md`

## Examples

See `.github/skills/google-charts/examples/` for working spec files:
- `sales.csv` — sample CSV data
- `sales-column.spec.json` — simple column chart from CSV
- `scatter.spec.json` — scatter chart with inline data
- `dashboard.spec.json` — dashboard with CategoryFilter
- `geochart.spec.json` — geographic chart
- `timeline.spec.json` — project timeline
