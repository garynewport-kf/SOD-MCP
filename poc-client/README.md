# Research Explorer POC

A browser interface styled after the Asset and Party POCs, published as part of the MkDocs site. It calls the supplied Research HTTP APIs for the index catalogue and time-series values. The interface supports catalogue search, category filtering, browser-side date ranges, and dark / light themes. A separate service-insights panel uses clearly labelled mock data to show performance and aggregate access numbers with KPI cards and charts; it is not connected to telemetry or access logs. The To-Be design proposes `GET /api/getPerformanceMetrics` and `GET /api/getAccessMetrics` plus corresponding MCP tools; these routes are not implemented. The browser POC has no sign-in or role checks, so the dashboard does not demonstrate role enforcement. It is an HTTP API client, not an MCP protocol client; the supplied MCP endpoint is shown for use in an MCP-capable AI environment.

## Run locally

From the repository root:

```powershell
python -m http.server 8765 --directory 'Vault\projects\Knight Frank Research MCP Server\poc\client' --bind 127.0.0.1
```

Open `http://127.0.0.1:8765`. The browser makes requests to the Research API. The API must allow the exact page origin through CORS, including the port for local development; as observed on 2026-11-25, the supplied service does not return the required CORS headers. To use the **Documentation** link back to the POC page, start `python -m mkdocs serve` and launch the app from that page instead; the standalone server does not host MkDocs.

To run the focused data tests:

```powershell
node --test poc-client\tests\api.test.cjs
```

No sign-in or credentials are implemented. The service must independently enforce internal access; CORS is not authentication. Confirm browser connectivity, applicable authentication, and MCP transport and tool schemas before use.
