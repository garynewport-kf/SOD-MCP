# Research MCP proof of concept

> **Internal only — not for distribution or use outside Knight Frank.**

## Status

James Pryor describes the Knight Frank Research MCP Server as a proof of concept for internal users. The inspected Function App was running on 2026-11-25; end-to-end readiness and project approval remain unconfirmed. James Pryor and Toby Merritt, and more broadly the Modelling & Intelligence Department, are responsible for ongoing support and development.

The supplied service exposes `getAvailableIndices` and `getIndex` HTTP API URLs and an MCP endpoint. An earlier description called the catalogue API `getMetadata` and identified corresponding `Get metadata` and `Get index` MCP tools; confirm the relationship between the names and the deployed tool schemas. Data is migrated daily from Azure Databricks to Blob Storage as Parquet files. See the [Solution Overview](../README.md) for confirmed information and open issues.

## Research Explorer demo

[Launch the Research Explorer](client/index.html)

The browser POC calls the supplied `getAvailableIndices` and `getIndex` HTTP APIs directly. It supports catalogue search, category filtering, date filtering in the browser, and light and dark themes. A separate service-insights panel displays illustrative mock performance and aggregate access numbers as KPI cards and charts; it is not connected to telemetry or access logs. The browser POC has no sign-in or role checks, so the mock dashboard does not demonstrate role enforcement. It does **not** implement the MCP protocol; the MCP endpoint is provided in the POC for configuration in an MCP-capable AI environment.

Supplied service URLs:

- Catalogue: `https://piri-ranking-api-fhach2c3btfee5g2.uksouth-01.azurewebsites.net/api/getAvailableIndices`
- Index values: `https://piri-ranking-api-fhach2c3btfee5g2.uksouth-01.azurewebsites.net/api/getIndex?series={seriesCode}`
- MCP: `https://piri-ranking-api-fhach2c3btfee5g2.uksouth-01.azurewebsites.net/runtime/webhooks/mcp`

Proposed To-Be reporting endpoints (not deployed):

- `GET /api/getPerformanceMetrics` and MCP tool `get_performance_metrics`
- `GET /api/getAccessMetrics` and MCP tool `get_access_metrics`

These endpoints are proposed for approved role-based reporting; their fields, role mappings, time-window parameters and data sources remain to be agreed. The dashboard below continues to use mock data and does not call these routes.

On 2026-11-25, the configured CORS origins included `http://localhost:8080` and `https://portal.azure.com`. A response allowed the local origin but did not include `Access-Control-Allow-Origin` for `https://newportg.github.io`. Until the API owner allows the published site's origin, browsers cannot read those responses; network access and any required authentication must also be confirmed. CORS is not an access control. The POC has no sign-in; the server must enforce the internal-user restriction independently.

## Interfaces and client compatibility

On 2026-11-25, a read-only inspection of the deployed Function App confirmed the following bindings:

| Interface | Deployed route or tool | Purpose |
| --- | --- | --- |
| HTTP API | `getAvailableIndices` | Retrieve the index catalogue. |
| HTTP API | `getIndex` | Retrieve observations for a series. |
| MCP tool | `search_available_indices` | Retrieve index metadata and series codes. |
| MCP tool | `return_index` | Retrieve a series, optionally bounded by dates. |

The supplied MCP URL uses HTTPS. Azure Functions' MCP extension uses Streamable HTTP, but a successful MCP protocol session with this deployment has not been verified. No specific AI client or client version has been tested or approved; compatibility cannot be established from the bindings alone. In particular, a connection from the Foundry project to this MCP server has not been established by the available evidence.

The Research Explorer is a browser HTTP client, not an MCP client. Its date filters operate on downloaded observations in the browser, so they do not establish the HTTP API's server-side date-filtering capabilities.

The [authentication and authorization assessment](../README.md#authentication-and-authorization-assessment) records the observed access settings, limitations, and proposed controls. These controls have not been implemented or verified.

## Proposed extension and validation

The [Azure architecture](../architecture/azure-mcp-sql-architecture.md) proposes adding read-only SQL Server access while retaining the Blob pipeline. It is a draft, not evidence that SQL access or the proposed security and networking controls are implemented.

The design lists [proposed validation scenarios](../architecture/azure-mcp-sql-architecture.md#poc-validation-and-open-decisions), including client compatibility, authorised access, source-specific reads, available source / freshness metadata, dependency failures, and role-gated performance / access reports. Research teams own data quality; the app surfaces published data without assessing it, and suspected quality issues should be directed to the Research team. Reporting roles, fields and detail level remain undefined. POC user counts, query counts and benchmark-question scores are not service acceptance measures; the architecture records cited industry-practice service indicators and notes that no universal numeric target is appropriate.

The repository's `poc-client` folder contains standalone run and test instructions. Successful browser access and MCP client integration remain to be verified.
