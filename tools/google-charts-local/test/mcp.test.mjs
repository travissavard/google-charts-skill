// MCP server smoke tests — verify tools work via the official MCP client SDK.

import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { existsSync, unlinkSync, readFileSync } from 'node:fs';

let client;

test('MCP server', async (t) => {
  const transport = new StdioClientTransport({
    command: 'node',
    args: ['mcp/server.mjs'],
    cwd: new URL('..', import.meta.url).pathname,
  });
  client = new Client({ name: 'test-client', version: '1.0.0' });
  await client.connect(transport);

  await t.test('connects and lists 5 tools', async () => {
    const { tools } = await client.listTools();
    const names = tools.map(t => t.name).sort();
    assert.deepEqual(names, [
      'generate_chart',
      'get_chart_spec_schema',
      'get_example_spec',
      'list_chart_types',
      'recommend_chart',
    ]);
  });

  await t.test('list_chart_types returns all chart types', async () => {
    const res = await client.callTool({ name: 'list_chart_types', arguments: {} });
    const text = res.content[0].text;
    assert.ok(text.includes('ColumnChart'));
    assert.ok(text.includes('PieChart'));
    assert.ok(text.includes('Timeline'));
    assert.ok(text.includes('GeoChart'));
    assert.ok(text.includes('CategoryFilter'));
  });

  await t.test('recommend_chart suggests LineChart for time series', async () => {
    const res = await client.callTool({
      name: 'recommend_chart',
      arguments: { dataDescription: 'monthly sales over time' },
    });
    const text = res.content[0].text;
    assert.ok(text.includes('LineChart'));
  });

  await t.test('get_example_spec returns timeline spec', async () => {
    const res = await client.callTool({
      name: 'get_example_spec',
      arguments: { example: 'timeline' },
    });
    assert.ok(res.content[0].text.includes('Timeline'));
  });

  await t.test('generate_chart from CSV produces valid HTML', async () => {
    const out = '/tmp/mcp_smoke_csv.html';
    if (existsSync(out)) unlinkSync(out);

    const res = await client.callTool({
      name: 'generate_chart',
      arguments: {
        inputFile: '../../.github/skills/google-charts/examples/sales.csv',
        chartType: 'ColumnChart',
        x: 'Month',
        series: 'Sales',
        title: 'Smoke Test',
        outputFile: out,
      },
    });
    assert.ok(!res.isError, res.content?.[0]?.text);
    const html = readFileSync(out, 'utf-8');
    assert.ok(html.includes('gstatic.com/charts/loader.js'));
    assert.ok(html.includes('ColumnChart'));
    assert.ok(html.includes('google.charts.load'));
    unlinkSync(out);
  });

  await t.test('generate_chart from dashboard spec produces Dashboard HTML', async () => {
    const out = '/tmp/mcp_smoke_dash.html';
    if (existsSync(out)) unlinkSync(out);

    const res = await client.callTool({
      name: 'generate_chart',
      arguments: {
        specFile: '../../.github/skills/google-charts/examples/dashboard.spec.json',
        outputFile: out,
      },
    });
    assert.ok(!res.isError, res.content?.[0]?.text);
    const html = readFileSync(out, 'utf-8');
    assert.ok(html.includes('Dashboard'));
    assert.ok(html.includes('ControlWrapper'));
    unlinkSync(out);
  });

  await t.test('generate_chart from inline spec JSON', async () => {
    const out = '/tmp/mcp_smoke_inline.html';
    if (existsSync(out)) unlinkSync(out);

    const res = await client.callTool({
      name: 'generate_chart',
      arguments: {
        spec: JSON.stringify({
          chartType: 'PieChart',
          title: 'Fruit',
          data: { arrayToDataTable: [['Fruit','Count'],['A',10],['B',20]] },
        }),
        outputFile: out,
      },
    });
    assert.ok(!res.isError);
    const html = readFileSync(out, 'utf-8');
    assert.ok(html.includes('PieChart'));
    unlinkSync(out);
  });

  await client.close();
});
