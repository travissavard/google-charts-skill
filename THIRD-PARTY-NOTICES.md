# Third-Party Notices & Attributions

This project incorporates or depends on the following third-party software,
services, and specifications. Each is listed with its license and a link to
its source.

---

## Google Charts

- **What it is:** A JavaScript charting library hosted by Google that renders
  interactive, browser-based data visualizations. This project generates HTML
  pages that load Google Charts at render time.
- **Website:** <https://developers.google.com/chart>
- **Loader URL:** `https://www.gstatic.com/charts/loader.js`
- **License:** Google Charts is provided under the
  [Google APIs Terms of Service](https://developers.google.com/terms).
  It is free to use and does not require an API key for most chart types.
- **Note:** This project does not bundle, redistribute, or modify Google Charts
  code. Generated HTML files reference the hosted loader via a `<script>` tag,
  and all chart rendering occurs client-side in the user's browser.

---

## Model Context Protocol (MCP)

- **What it is:** An open standard for connecting AI assistants to external
  tools, data sources, and services. This project implements an MCP server so
  that any MCP-compatible client can generate charts.
- **Specification:** <https://modelcontextprotocol.io>
- **GitHub:** <https://github.com/modelcontextprotocol>
- **License:** The MCP specification is published under the
  [MIT License](https://github.com/modelcontextprotocol/specification/blob/main/LICENSE).

---

## @modelcontextprotocol/sdk

- **What it is:** The official TypeScript SDK for building MCP servers and
  clients. Used in this project's MCP server (`mcp/server.mjs`).
- **npm:** <https://www.npmjs.com/package/@modelcontextprotocol/sdk>
- **GitHub:** <https://github.com/modelcontextprotocol/typescript-sdk>
- **Version used:** ^1.29.0
- **License:** MIT License

  ```
  Copyright (c) 2024 Anthropic, PBC

  Permission is hereby granted, free of charge, to any person obtaining a copy
  of this software and associated documentation files (the "Software"), to deal
  in the Software without restriction, including without limitation the rights
  to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
  copies of the Software, and to permit persons to whom the Software is
  furnished to do so, subject to the following conditions:

  The above copyright notice and this permission notice shall be included in all
  copies or substantial portions of the Software.

  THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
  IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
  ```

---

## Zod

- **What it is:** A TypeScript-first schema declaration and validation library.
  Used as a peer dependency of the MCP SDK for defining tool input schemas.
- **npm:** <https://www.npmjs.com/package/zod>
- **GitHub:** <https://github.com/colinhacks/zod>
- **Version used:** ^3.25 / ^4.x (per MCP SDK peer requirement)
- **License:** MIT License

  ```
  Copyright (c) 2020 Colin McDonnell

  Permission is hereby granted, free of charge, to any person obtaining a copy
  of this software and associated documentation files (the "Software"), to deal
  in the Software without restriction, including without limitation the rights
  to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
  copies of the Software, and to permit persons to whom the Software is
  furnished to do so, subject to the following conditions:

  The above copyright notice and this permission notice shall be included in all
  copies or substantial portions of the Software.

  THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
  IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
  ```

---

## Node.js

- **What it is:** A JavaScript runtime built on Chrome's V8 engine. This
  project requires Node.js 18 or later for the CLI tool, MCP server, and
  built-in test runner.
- **Website:** <https://nodejs.org>
- **GitHub:** <https://github.com/nodejs/node>
- **License:** MIT License — <https://github.com/nodejs/node/blob/main/LICENSE>

---

## GitHub Copilot CLI

- **What it is:** An AI-powered command-line assistant by GitHub. This project's
  skill file (`.github/skills/google-charts/SKILL.md`) is designed to be loaded
  by Copilot CLI so the agent can generate charts on behalf of the user.
- **Website:** <https://github.com/features/copilot>
- **Note:** GitHub Copilot is a commercial product. This project is an
  independent, community-created skill and is not affiliated with, endorsed by,
  or sponsored by GitHub, Inc.

---

## JSON Schema (Draft-07)

- **What it is:** A vocabulary for annotating and validating JSON documents.
  This project includes a JSON Schema file
  (`reference/google-charts-spec.schema.json`) that describes the chart spec
  format.
- **Specification:** <https://json-schema.org/specification-links#draft-7>
- **License:** The JSON Schema specification is published under a
  BSD-like license — see <https://json-schema.org/license>.

---

## Trademarks

- **Google**, **Google Charts**, **Google Maps**, and related marks are
  trademarks of Google LLC. Use of these trademarks in this project is for
  identification purposes only and does not imply endorsement.
- **GitHub** and **GitHub Copilot** are trademarks of GitHub, Inc.
- **Node.js** is a trademark of the OpenJS Foundation.

This project is not affiliated with, endorsed by, or sponsored by any of the
above trademark holders.
