# Google Charts Capabilities Reference

## Local Generator Capabilities

The local generator (`tools/google-charts-local/`) supports:

### Simple Mode (--input)
- CSV input with automatic type inference
- JSON input (array of objects, array of arrays, columns/rows)
- Column selection via `--x` and `--series`
- Chart type selection via `--chart`
- Title, dimensions, container ID
- Pass-through options via `--options`
- Pass-through DataView via `--view`
- Pass-through formatters via `--formatters`

### Spec Mode (--spec)
- **Any Google Charts chart type** via `chartType` or `constructor`
- **Any combination of packages** via `packages`
- **Full options pass-through** — all Google Charts options are supported
- **Dashboard mode** with controls and chart wrappers
- **DataView** configuration
- **Formatter** application
- **Event listener** registration
- **CSV and JSON file references** in spec data
- **dataSourceUrl** for Google Sheets or other query sources
- **Maps API key** injection

## Chart Packages and Constructors

| Constructor | Package | Notes |
|---|---|---|
| AnnotationChart | annotationchart | Time-series with annotations |
| AreaChart | corechart | Supports stacking |
| BarChart | corechart | Horizontal bars |
| BubbleChart | corechart | Size-encoded scatter |
| Calendar | calendar | Day-level heatmap |
| CandlestickChart | corechart | Financial OHLC |
| ColumnChart | corechart | Vertical bars |
| ComboChart | corechart | Mixed series types |
| Gantt | gantt | Task scheduling (SVG-based) |
| Gauge | gauge | Dashboard gauges |
| GeoChart | geochart | Geographic regions/markers |
| Histogram | corechart | Distribution |
| LineChart | corechart | Line series |
| Map | map | Google Maps integration (needs API key) |
| OrgChart | orgchart | Organizational hierarchy |
| PieChart | corechart | Segments of a whole |
| Sankey | sankey | Flow diagrams |
| ScatterChart | corechart | X-Y scatter |
| SteppedAreaChart | corechart | Stepped area |
| Table | table | Interactive data table |
| Timeline | timeline | Duration/range bars |
| TreeMap | treemap | Hierarchical area |
| WordTree | wordtree | Text visualization |

## Dashboard Controls

| Control | Package |
|---|---|
| CategoryFilter | controls |
| ChartRangeFilter | controls |
| DateRangeFilter | controls |
| NumberRangeFilter | controls |
| StringFilter | controls |

Dashboards require the `controls` package in addition to the chart's package.

## Formatters

Formatters modify how data is displayed without changing underlying values:
- `NumberFormat` — currency, percentage, decimal formatting
- `DateFormat` — date/time display patterns
- `ArrowFormat` — up/down arrows based on value
- `BarFormat` — inline bar indicators
- `ColorFormat` — conditional cell colors
- `PatternFormat` — combine multiple columns into formatted text

## DataView

DataView provides a read-only, filtered/transformed view of a DataTable:
- Select a subset of columns
- Reorder columns
- Create calculated columns
- Filter rows

## Limitations and Caveats

- **Internet required**: Google Charts loads from Google's CDN at render time.
- **Gantt charts** use SVG, not the standard `google.visualization` namespace — they use `google.charts.Gantt`.
- **Map chart** requires a Google Maps API key for markers and full features.
- **Some packages** have unique initialization requirements — check Google's docs for package-specific options.
- **The local generator** covers the vast majority of cases. For extremely specialized scenarios, the agent should hand-write HTML using the patterns in `google-charts-notes.md`.
- **Unsupported chart-specific details** should still pass through via spec mode rather than being blocked — the spec format is deliberately open-ended.
