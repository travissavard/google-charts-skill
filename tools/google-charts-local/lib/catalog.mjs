// Google Charts catalog — chart constructors, packages, and control types.

const CHART_CATALOG = {
  AnnotationChart:    { package: 'annotationchart' },
  AreaChart:          { package: 'corechart' },
  BarChart:           { package: 'corechart' },
  BubbleChart:        { package: 'corechart' },
  Calendar:           { package: 'calendar' },
  CandlestickChart:   { package: 'corechart' },
  ColumnChart:        { package: 'corechart' },
  ComboChart:         { package: 'corechart' },
  Gantt:              { package: 'gantt' },
  Gauge:              { package: 'gauge' },
  GeoChart:           { package: 'geochart' },
  Histogram:          { package: 'corechart' },
  LineChart:          { package: 'corechart' },
  Map:                { package: 'map' },
  OrgChart:           { package: 'orgchart' },
  PieChart:           { package: 'corechart' },
  Sankey:             { package: 'sankey' },
  ScatterChart:       { package: 'corechart' },
  SteppedAreaChart:   { package: 'corechart' },
  Table:              { package: 'table' },
  Timeline:           { package: 'timeline' },
  TreeMap:            { package: 'treemap' },
  WordTree:           { package: 'wordtree' },
};

const CONTROL_CATALOG = {
  CategoryFilter:     { package: 'controls' },
  ChartRangeFilter:   { package: 'controls' },
  DateRangeFilter:    { package: 'controls' },
  NumberRangeFilter:  { package: 'controls' },
  StringFilter:       { package: 'controls' },
};

/** Look up the default package for a chart or control constructor. */
export function lookupPackage(name) {
  return CHART_CATALOG[name]?.package ?? CONTROL_CATALOG[name]?.package ?? null;
}

/** Return true if the spec involves dashboard controls. */
export function needsControls(spec) {
  return Array.isArray(spec.dashboard?.controls) && spec.dashboard.controls.length > 0;
}

/**
 * Resolve the full set of packages required for a spec.
 * Merges explicit packages, chart type defaults, and dashboard control packages.
 */
export function resolvePackages(spec) {
  const pkgs = new Set();

  if (spec.packages) spec.packages.forEach(p => pkgs.add(p));
  if (spec.package) pkgs.add(spec.package);

  const chartType = spec.chartType || spec._constructor;
  if (chartType) {
    const pkg = lookupPackage(chartType);
    if (pkg) pkgs.add(pkg);
  }

  if (spec.dashboard) {
    if (spec.dashboard.chartWrapper?.chartType) {
      const pkg = lookupPackage(spec.dashboard.chartWrapper.chartType);
      if (pkg) pkgs.add(pkg);
    }
    if (spec.dashboard.controls) {
      for (const ctrl of spec.dashboard.controls) {
        const pkg = lookupPackage(ctrl.controlType);
        if (pkg) pkgs.add(pkg);
      }
      pkgs.add('controls');
    }
  }

  if (pkgs.size === 0) pkgs.add('corechart');
  return [...pkgs];
}

export { CHART_CATALOG, CONTROL_CATALOG };
