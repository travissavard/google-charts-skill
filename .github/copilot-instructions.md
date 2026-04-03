# Copilot Project Instructions

## Charting

- Default to **Google Charts** for browser-rendered charts unless the user explicitly requests another library.
- Inspect local files first when the user provides them (CSV, JSON, spec files).
- Inspect URLs first when the user provides them.
- Use the project skill **google-charts** whenever chart generation is relevant.
- Prefer plain HTML + JavaScript unless the user explicitly asks for another stack.
- Prefer a standalone `chart.html` deliverable unless the user wants an embeddable snippet or an edit to an existing page.
- Use the local generator (`tools/google-charts-local`) when it is the fastest correct path.
- If the user asks for a chart supported by Google Charts, do not artificially narrow scope to only basic charts — expose the full library through spec mode when needed.
