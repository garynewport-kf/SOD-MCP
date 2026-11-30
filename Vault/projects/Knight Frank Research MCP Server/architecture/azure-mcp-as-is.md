# As-is Azure architecture: Research MCP

> **Internal only.** This is a point-in-time, read-only assessment on 2026-11-25, not a complete security audit. It covers subscription `00a39c18-f62a-412a-b937-f55dcefa917d`, resource group `rg-kfr-foundry-poc-fea-ne`, the supplied Research endpoints, and stakeholder statements. It does not establish relationships merely because resources share a resource group. See the [to-be architecture](azure-mcp-sql-architecture.md) for proposed changes.

## Context and evidence

James Pryor describes an internal Research MCP proof of concept and daily Azure / Databricks jobs moving Parquet data to Blob Storage. That pipeline is stakeholder-reported: the job, source workspace, destination account and end-to-end execution were not verified in this assessment.

Azure management-plane reads identified the resources and settings below. Anonymous requests returned HTTP 200 from each of the supplied catalogue and index APIs and HTTP 401 for MCP initialization. These are point-in-time observations from the inspection environment, not evidence of all possible network paths or application-level controls.

The Function App's deployed source and the Foundry project agent definitions were unavailable to the inspection identity during the preceding review. The Foundry agent read was denied and the deployment container did not grant Blob data read access. Their implementation, credentials, data access, and any Foundry-to-MCP connection therefore remain unverified. No keys or connection strings were retrieved.

## C4-style as-is view

Solid arrows denote an observed resource relationship or successful request; dotted arrows identify supplied or stakeholder-reported relationships which have not been independently traced.

```mermaid
flowchart LR
    U["HTTP caller<br/>inspection environment"] -->|HTTPS: catalogue and index| APP
    MCP["MCP-capable client<br/>compatibility unverified"] -.->|supplied MCP endpoint| APP
    subgraph RG["Inspected resource group"]
        APP["Azure Functions: piri-ranking-api<br/>UK South, Python 3.14"]
        PLAN["Flex Consumption plan<br/>ASP-rgkfrfoundrypocfeane-a88a"]
        PKG["Storage: rgkfrfoundrypocfeanb739<br/>deployment package container"]
        DATA["Storage: kfresearchmcp<br/>Research data relationship unverified"]
        SQL["Azure SQL: mcp-database-server / mcp-database<br/>MCP relationship unverified"]
        FOUNDRY["Foundry: mf-foundry-poc / mi-agent<br/>West Europe"]
        OTHER["Other Function App, storage,<br/>Search and Document Intelligence"]
        APP -->|hosted on| PLAN
        APP -->|configured deployment package| PKG
    end
    JOB["Azure / Databricks daily jobs<br/>stakeholder-reported"]
    BLOB["Parquet in Azure Blob Storage<br/>destination not independently identified"]
    JOB -.->|reported daily migration| BLOB
    APP -.->|reported Research data access;<br/>actual storage path not verified| BLOB
```

The SQL database, Foundry project, `kfresearchmcp` account, and second Function App exist, but no connection between them and the Research MCP has been established. A resource's presence does not establish that it is used.

## Azure infrastructure and connections

![As-is Azure infrastructure showing observed and reported connections](azure-mcp-as-is-infrastructure.svg)

The diagram uses the same Azure service icons and [licence](azure-icon-license.txt) as the to-be view. Solid arrows identify observed relationships; dashed arrows identify supplied or stakeholder-reported connections without a verified end-to-end session or data path. Unconnected resources are shown for context, not as confirmed Research MCP dependencies.

## Resource inventory

| Resource | Observed configuration / relationship |
|---|---|
| `piri-ranking-api` | Running Linux Function App in UK South, Python 3.14, system-assigned identity, Flex Consumption plan `ASP-rgkfrfoundrypocfeane-a88a` (`FC1`). Configured maximum 100 instances and 512 MB per instance; this is configuration, not measured capacity. HTTPS-only; minimum TLS 1.2; public network access enabled. |
| `rgkfrfoundrypocfeanb739` | UK South Standard LRS storage account. Its Blob container is configured as the Function App's deployment-package location; this does not establish where Research data is stored. |
| `kfresearchmcp` | UK South Standard LRS storage account. Its contents and relationship to the Research service were not inspected. |
| `mcp-database-server` / `mcp-database` | UK South Azure SQL logical server and online serverless General Purpose database (`GP_S_Gen5`); server public network access enabled, minimum TLS 1.2, database zone redundancy disabled. The system `master` database also exists. SQL firewall rules, data, usage and app connectivity were not inspected. |
| `mf-foundry-poc` / `mi-agent` | Foundry account and project in West Europe; account `S0`, system-assigned identity, public network access enabled. Model deployments exist; agent definitions and Research MCP connections were not verified. |
| `safoundrypoc`, `aisearchservice-foundry-poc`, `difoundry-poc` | Foundry-group storage in West Europe (`Standard_RAGRS`), Search in UK South (`free`), and Cognitive Services in UK South (`F0`). Their roles in this project were not verified. |
| `Knight-Frank-Research-Internal`, `ASP-rgkfrfoundrypocfeane-87b5`, `rgkfrfoundrypocfeana8bc` | A second running Python 3.14 Function App, Flex Consumption plan and storage account in UK South. The app-to-plan association is confirmed; its relationship to the first app and storage account is unverified. |
| Metric alerts | Eleven enabled metric alerts were listed: CPU, memory, disk queue and HTTP queue for each plan; storage availability for the two plan-associated storage accounts and `kfresearchmcp`. The inspected definitions referenced no action groups. Other notification mechanisms and alert effectiveness were not verified. |

All four listed storage accounts reported public network access enabled, network default action `Allow`, minimum TLS 1.2, shared-key access allowed, and anonymous Blob public access disabled. Public network access is not equivalent to anonymous access to the stored data.

No virtual networks, private endpoints or action groups were listed **in this resource group**. Network resources in other groups or subscriptions were not inventoried. No resource-level diagnostic settings were listed on the Research Function App, `kfresearchmcp`, SQL server, or Foundry account; child-resource diagnostics, application telemetry and destinations elsewhere were not assessed.

## Interfaces and access

| Interface | Observed setting / behaviour |
|---|---|
| HTTP `getAvailableIndices`, `getIndex` | Both HTTP triggers are configured `ANONYMOUS`; each returned HTTP 200 without credentials during inspection. App Service authentication was disabled. This does not establish whether other application-level controls exist, but the tested calls did not demonstrate internal-user enforcement. |
| MCP `search_available_indices`, `return_index` | Two MCP tool triggers are registered. `return_index` requires `series` and accepts optional date bounds. The endpoint rejected an anonymous initialization request with HTTP 401; its full mechanism and an authenticated session were not verified. |
| CORS | The configured origins were `https://portal.azure.com` and `http://localhost:8080`. An HTTP response allowed the local origin but did not allow `https://newportg.github.io`. CORS controls browser access, not caller authentication. |
| AI clients | No specific product/version, successful MCP session, or Foundry integration has been verified. The Research Explorer uses the HTTP APIs and is not an MCP client. |

## Missing or unverified security controls

| Area | Evidence and gap | Required follow-up |
|---|---|---|
| Internal-user access | Both HTTP routes returned data to requests without credentials; App Service authentication was disabled. The intended internal-only restriction was not demonstrated for those requests. | Establish and test approved identity and authorization controls for both HTTP and MCP paths, including direct-backend access. |
| MCP and dataset authorization | Anonymous MCP initialization returned 401, but the mechanism, authenticated session, user identity, and dataset-level permissions were not verified. | Review source and configuration; test approved and denied users, service identities, clients, and datasets. |
| Network boundaries | Function App, storage accounts, SQL server and Foundry account reported public network access enabled. The inspection did not establish all firewall rules or external network paths. | Map real network paths and apply approved ingress, egress and private-connectivity controls where appropriate; verify they cannot be bypassed. |
| Credentials and service access | The four storage accounts allow shared-key access; the Function App has a system-assigned identity, but its permissions and data-access method were not assessed. A key was previously shared in the project conversation. | Review least-privilege access and service dependencies; rotate the shared key through the approved process and reduce key use where supported. |
| Data and recovery | The Research data account, refresh job, data permissions, backup arrangements and restore tests are not confirmed. | Trace the complete data path and assign owners; verify approved datasets, recovery controls and restore evidence. |

These are observed gaps or unverified controls, not findings of exploitation or a completed compliance assessment. Public network access alone does not establish that stored data is anonymously accessible.

## Missing or unverified audit and operational reporting

| Area | Evidence and gap | Required follow-up |
|---|---|---|
| Resource diagnostics | No resource-level diagnostic settings were listed on the four inspected resources: Research Function App, `kfresearchmcp`, SQL server and Foundry account. Child-resource diagnostics and external telemetry destinations were not assessed. | Identify the actual audit and telemetry sources, destinations, permissions, retention and coverage; do not infer that no logs exist anywhere. |
| Access and diagnostic logging | User identity, access decisions, dataset activity, administrative changes and log retention were not verified. Adem Certel confirmed that normal access monitoring and diagnostic logging are sufficient; no additional project-specific audit requirements were requested. | Identify the actual logging sources, destinations and coverage; verify privacy controls, access and retention without assuming logs are absent outside the inspected scope. |
| Alerts and escalation | Eleven enabled metric-alert definitions referenced no action groups. Other notification mechanisms, recipients, escalation and alert delivery were not verified. | Confirm and test alert routing, acknowledgement, escalation and alternative notification mechanisms. |
| Service and data reporting | Usage, error and latency reporting, refresh success, data freshness, recovery tests and incident reporting were not verified. Research teams own data quality; the app surfaces published data without assessing it. | Verify service telemetry and whether source / freshness metadata is available. Research teams handle data-quality issues; the named contact and reporting process are not specified. |

The [to-be architecture](azure-mcp-sql-architecture.md#reporting-alerting-and-audit-procedures) proposes the reporting and security procedures; they are not established as implemented.

## Current Azure costs

**Snapshot: 2026-11-25, month to date.** Azure Cost Management returned **GBP 104.90** in actual pre-tax charges for the inspected resource group, from 1 November to the query date. This is a point-in-time reported-usage snapshot, not an invoice, monthly forecast, or the cost of the Research MCP alone. Usage and charges can arrive late or be adjusted.

| Cost Management service | Actual pre-tax cost, GBP |
|---|---:|
| SQL Database | 97.29 |
| Microsoft Defender for Cloud | 6.75 |
| Azure Monitor | 0.67 |
| Storage | 0.19 |
| Bandwidth | Less than 0.01 |
| Azure App Service, Functions, Azure Cognitive Search | 0.00 reported |
| **Total** | **104.90** |

Values are rounded individually; the total is calculated from unrounded amounts. The resource-level response attributed the SQL Database charge to `mcp-database` and GBP 6.53 of the Defender charge to `mcp-database-server`. Neither resource has been confirmed as a Research MCP dependency. A reported zero does not establish that a service will always be free.

This scope includes other resources in the group and excludes shared or external resources, such as Databricks jobs or services billed in other groups or subscriptions. It may also omit charges not yet available or not allocated to this group. Confirm ownership, shared-cost allocation, billing scope, reporting currency and complete-month costs before using these figures as a budget or service estimate.

## Evidence and follow-up

Inventory: Azure Resource Manager resource listing and read-only Function App, Storage, SQL, Foundry, network and Azure Monitor configuration queries on 2026-11-25. Interface observations: function binding and CORS metadata plus unauthenticated HTTPS requests on the same date. Costs: Azure Cost Management `ActualCost` / `MonthToDate`, grouped by service and resource, queried on 2026-11-25. Permissions and scope limitations are noted above.

Confirm the data lineage and account/container with James Pryor and Toby Merritt; request access to the source and Foundry definitions; identify the owners and actual alert destinations; and inspect diagnostics, retention, backups, networking and controls in their actual resource scopes. Adem Certel confirmed that no additional, project-specific audit requirements are needed beyond normal access monitoring and diagnostic logging.
