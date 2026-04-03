# Google Charts Implementation Notes

## Standard Loading Pattern

```html
<script src="https://www.gstatic.com/charts/loader.js"></script>
<script>
  google.charts.load('current', { packages: ['corechart'] });
  google.charts.setOnLoadCallback(drawChart);

  function drawChart() {
    // ... create data, options, chart, draw
  }
</script>
```

- The loader **must** be loaded from `https://www.gstatic.com/charts/loader.js`.
- Load the loader **once per page** — never include the script tag twice.
- Call `google.charts.load()` once with all required packages.
- Use `setOnLoadCallback` to ensure packages are ready before drawing.

## DataTable Creation

### Using addColumn / addRows

```javascript
var data = new google.visualization.DataTable();
data.addColumn('string', 'Month');
data.addColumn('number', 'Sales');
data.addRows([
  ['Jan', 1000],
  ['Feb', 1170],
  ['Mar', 660]
]);
```

### Using arrayToDataTable

```javascript
var data = google.visualization.arrayToDataTable([
  ['Month', 'Sales'],
  ['Jan', 1000],
  ['Feb', 1170],
  ['Mar', 660]
]);
```

`arrayToDataTable` infers types from the first data row. The first row is always headers.

## DataView

```javascript
var view = new google.visualization.DataView(data);
view.setColumns([0, 2]); // show only columns 0 and 2
chart.draw(view, options);
```

## Formatters

```javascript
var formatter = new google.visualization.NumberFormat({ prefix: '$' });
formatter.format(data, 1); // format column 1
```

Available formatters: `ArrowFormat`, `BarFormat`, `ColorFormat`, `DateFormat`, `NumberFormat`, `PatternFormat`.

## Redraw on Resize

```javascript
window.addEventListener('resize', function() {
  chart.draw(data, options);
});
```

For dashboards, redraw via `dashboard.draw(data)`.

## Dashboard Pattern

```javascript
var dashboard = new google.visualization.Dashboard(
  document.getElementById('dashboard_div')
);

var control = new google.visualization.ControlWrapper({
  controlType: 'CategoryFilter',
  containerId: 'filter_div',
  options: { filterColumnLabel: 'Category' }
});

var chart = new google.visualization.ChartWrapper({
  chartType: 'PieChart',
  containerId: 'chart_div',
  options: { title: 'My Chart' }
});

dashboard.bind(control, chart);
dashboard.draw(data);
```

## Key Constraints

- The generated HTML should be **immediately viewable** by opening it in a browser.
- All data should be **inlined** so the HTML file is self-contained and portable.
- The loader is the **only** external dependency — do not attempt to self-host it.
- Some chart types (Map, GeoChart with markers) may require a **Maps API key**.
