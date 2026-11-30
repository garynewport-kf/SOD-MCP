# To-be Azure architecture: Research MCP with SQL and Blob Storage

> **Internal only — not for distribution or use outside Knight Frank.**
>
> **Status: proposed target design; not deployed or approved.** The [as-is assessment](azure-mcp-as-is.md) documents the observed Azure resources and known gaps. An Azure SQL database exists in the resource group, but its relationship to the Research MCP and suitability for this proposed read path are unverified.

## Purpose and scope

Provide internal users with approved Knight Frank Research data through an MCP-capable AI client. Retain the stakeholder-reported daily Databricks-to-Blob Parquet pipeline and propose read-only access to approved SQL data. Whether the inventoried Azure SQL database is the intended source, its contents, and its relationship to Blob data are not yet known.

This design proposes separate, explicitly configured read paths. It does **not** assume SQL Server feeds Blob Storage, that Blob feeds SQL Server, or that both contain identical data. Third-party datasets and supplier MCP services are outside the server's scope.

## Supplied service endpoints

The supplied service exposes these HTTP routes and MCP tools:

| HTTP endpoint | Corresponding MCP tool | Supplied information |
|---|---|---|
| `GET /api/getAvailableIndices` | `search_available_indices` | Retrieve the index catalogue. |
| `GET /api/getIndex?series={seriesCode}` | `return_index` | Retrieve observations for a series. |

The service also exposes an MCP endpoint at `runtime/webhooks/mcp`. See the [POC page](../poc/README.md) for the full URLs and browser CORS limitation. Earlier descriptions used `getMetadata`, `Get metadata` and `Get index`; confirm whether these refer to the observed routes and tools. These endpoints identify an existing service; they do not confirm the proposed SQL extension, private topology, security controls, or approved MCP client compatibility.

## Proposed performance and access endpoints

The To-Be design adds two read-only HTTP routes, each paired with an MCP tool:

| HTTP endpoint | Corresponding MCP tool | Proposed information |
|---|---|---|
| `GET /api/getPerformanceMetrics` | `get_performance_metrics` | Approved service-performance aggregates and time-series, such as request volume, latency, availability and error rate. |
| `GET /api/getAccessMetrics` | `get_access_metrics` | Approved access aggregates and time-series, such as active-user counts and allowed / denied requests. |

These are proposed additions, not deployed routes or verified tool bindings. Both transports must use the same reporting logic and enforce authorization server-side for designated roles. Exact role mappings, metric fields, data sources, time-window parameters, aggregation level, privacy, retention and review remain to be approved. Aggregate access reporting is the default proposal; user-level detail requires explicit approval. Do not expose credentials, prompts, returned records or unrestricted raw logs.

## Architecture diagrams

These are proposed views, not confirmed deployment diagrams. C4 names describe the level of abstraction; the ArchiMate-style view uses labelled element and relationship types rather than claiming formal ArchiMate notation or tool validation.

### C4 level 1: system context

```mermaid
flowchart LR
    U["Person: internal Research / editorial user"]
    AI["External system: approved AI host and MCP client"]
    S["System: Knight Frank Research MCP"]
    DB["External system: Azure Databricks jobs"]
    SQL["External system: SQL Server<br/>hosting and datasets to confirm"]
    ID["External system: Microsoft Entra ID<br/>proposed identity provider"]
    U -->|uses| AI
    AI -->|discovers and invokes tools via MCP / HTTPS| S
    AI -.->|proposed user authentication| ID
    DB -->|existing daily Parquet refresh| S
    S -->|proposed read-only access| SQL
```

In this context view, the daily job supplies data through Blob Storage; the container view makes that intermediate store explicit. SQL Server is a proposed additional source, not a confirmed dependency.

### C4 level 2: containers

```mermaid
flowchart LR
    C["External: internal user's AI host / MCP client"]
    ID["External: Microsoft Entra ID<br/>proposed"]
    JOB["External: daily Azure Databricks jobs"]
    SQL["External: SQL Server<br/>read-only approved objects"]
    subgraph SYSTEM["Knight Frank Research MCP system"]
        IN["Container: private ingress<br/>optional API Management"]
        APP["Container: Azure Function App<br/>MCP tools and HTTP APIs"]
        B["Data store: Azure Blob Storage<br/>Parquet"]
        KV["External service: Azure Key Vault<br/>optional"]
        MON["External service: Application Insights<br/>and Azure Monitor"]
    end
    C -->|MCP over HTTPS| IN
    C -.->|proposed authentication| ID
    IN -->|HTTPS| APP
    APP -->|approved data read| B
    APP -->|parameterized read, private route / TLS| SQL
    APP -.->|secret read if needed| KV
    APP -.->|operational telemetry| MON
    JOB -->|daily Parquet refresh| B
```

### Azure infrastructure and connections

![Proposed Azure infrastructure showing service icons and connections](azure-mcp-infrastructure.svg)

The Azure service icons are embedded in the diagram; their [licence](azure-icon-license.txt) is included. Databricks and SQL Server are text-labelled because their specific resource hosting is not confirmed. The API Management icon represents an **optional** gateway, not an assertion that it is deployed. The SQL line represents a proposed private network path, not a claim that SQL Server is Azure SQL Database.

### ArchiMate-style layered view

```mermaid
flowchart TB
    subgraph BUSINESS["Business layer"]
        USER["Business actor: Research / editorial user"]
        APPROVER["Business roles: dataset approvers"]
        CAP["Business service: approved Research data access"]
        APPROVER -->|approves datasets for| CAP
        USER -->|uses| CAP
    end
    subgraph APPLICATION["Application layer"]
        CLIENT["Application component: AI host / MCP client"]
        MCP["Application component: Research MCP server"]
        TOOLS["Application service: metadata and index tools"]
        DATA["Data objects: approved index metadata and values"]
        CLIENT -->|invokes| TOOLS
        MCP -->|realizes| TOOLS
        TOOLS -->|accesses| DATA
    end
    subgraph TECHNOLOGY["Technology layer"]
        FUNC["Node: Azure Function App"]
        BLOB["Technology object: Blob / Parquet"]
        SQL["Technology object: SQL Server read-only data"]
        NET["Technology service: private connectivity and DNS"]
        JOB["Technology process: daily Databricks jobs"]
        JOB -->|writes| BLOB
        FUNC -->|reads approved data| BLOB
        FUNC -->|proposed read| SQL
        NET -->|serves| FUNC
    end
    TOOLS -->|realizes| CAP
    USER -->|uses| CLIENT
    FUNC -->|hosts| MCP
    BLOB -.->|stores| DATA
    SQL -.->|may store| DATA
```

### Diagram assumptions

The diagrams are logical, not confirmed network topologies. Private ingress must be reachable by the **MCP client or AI host that actually makes the call**, not merely by the user's browser. A cloud-hosted client without private network access needs an explicitly approved alternative ingress design.

## Components and responsibilities

| Component | Role and design decision |
|---|---|
| MCP client | An approved internal AI host and MCP client invokes discoverable tools over HTTPS. Client support, OAuth behaviour, and network reachability require testing. |
| Private ingress | Use a Function App private endpoint and corporate private connectivity / DNS where compatible. API Management is optional for centralized policy, throttling, and telemetry; if used, it must have a private route to the Function App and its selected tier and network mode must support the design. Prevent bypass of gateway policies. |
| Function App | Hosts the proposed MCP endpoint, existing API capabilities and (if approved) the new role-authorized reporting routes. Start by assessing whether the existing app can host a conformant remote MCP transport; select a Functions hosting plan with the required networking, capacity, and timeout features. Do not assume a particular SDK or transport is already deployed. |
| Research data access | Separate Blob and SQL adapters share input validation, authorization, error handling, and response formatting. Dataset-to-source routing is explicit and approved; there is no silent fallback to a different source. |
| Blob Storage | Existing data store for daily Parquet output. Grant the application read access only to the required data scope. A private endpoint and private DNS are proposed, subject to the existing storage configuration and pipeline connectivity. |
| SQL Server | The intended SQL source is unconfirmed; the existing resource-group database may or may not be suitable. Expose only approved read-only views or stored procedures using a dedicated least-privilege database principal. Do not assume a new database is needed. |
| Entra ID | Proposed identity provider for internal users and the application identity. Actual client compatibility, token flows, and SQL Server authentication support require confirmation. |
| Key Vault | Store SQL credentials only if a supported passwordless authentication method is unavailable; restrict access, rotate credentials, and use managed identity for the Function App's access to the vault. |
| Application Insights / Azure Monitor | Record operational metrics, structured request telemetry, errors, and alerts; apply approved retention and privacy controls. |

Reuse existing shared infrastructure where practical; resource names, region, SKUs, subscription, and ownership require confirmation. A Function App also requires its own compatible host storage and associated network access; do not assume the Research data account meets that requirement.

## Request and data flow

1. An internal user signs in to an approved AI client. The client obtains an appropriately scoped token and connects to the MCP endpoint through an approved network path.
2. The ingress and/or application validates the token's issuer, audience, expiry, and required access; the application authorizes the user and requested dataset. Exact responsibility and group / role mapping must be agreed. A function key alone is not user authorization.
3. The client discovers and calls `Get metadata` or `Get index`. The supplied HTTP URLs use `getAvailableIndices` and `getIndex`; confirm the relationship with the earlier `getMetadata` name. The API routes and tools should invoke the same validated, authorized business logic; direct API access must enforce equivalent controls. The proposed `get_performance_metrics` and `get_access_metrics` tools pair with the role-authorized HTTP routes described above.
4. The service resolves the approved dataset and configured source, then reads either the required Parquet data from Blob Storage or the approved SQL Server view / procedure. It uses parameterized SQL with a fixed query shape; it never exposes arbitrary SQL, table names, file paths, or database credentials to the model.
5. The service returns bounded results and the dataset's source and freshness metadata **where available**, without assessing or certifying data quality. It records an authorized, privacy-conscious audit event and an operational outcome. An inaccessible source produces an explicit error; the service must not silently switch sources. Direct suspected data-quality issues to the Research team.

The SQL Server path is an extension proposal, not a confirmed implementation of either current tool. Whether SQL-backed datasets use the existing tools, separate tools, or both is a decision for the dataset owners and API designers.

## Data and interface design

| Capability | Proposed behaviour |
|---|---|
| `Get metadata` / catalogue API | Return the approved catalogue, including index code, description, source identifier, last successful refresh or source update where known, and applicable publication status. The supplied HTTP route is `getAvailableIndices`; an earlier description used `getMetadata`. The user reports 250 indices as of 26 November 2026; the catalogue size can change. |
| `Get index` / `getIndex` | Require an approved index code; accept optional start and end dates; validate date order and bound date range, row count, response size, execution time, and pagination according to agreed limits. Return values with dates and source / freshness information where available. |
| Performance reporting (proposed) | `GET /api/getPerformanceMetrics` and MCP tool `get_performance_metrics` return approved service-performance aggregates and time-series, such as request volume, latency, availability and error rate. Define roles, fields, source, time window and aggregation before implementation; enforce access in the service. |
| Access reporting (proposed) | `GET /api/getAccessMetrics` and MCP tool `get_access_metrics` return approved access aggregates and time-series, such as active-user counts and allowed / denied requests. Aggregate detail is the default; approve any user-level detail explicitly. Enforce role checks in the service and do not expose credentials, prompts, returned records, or unrestricted raw logs. |
| SQL access | Use a fixed, parameterized read-only view or stored procedure per approved capability, with database permissions restricted to those objects. Validate inputs before querying; use command timeouts, connection limits, and database-side workload controls. |
| Blob access | Read only approved paths and formats through the configured dataset mapping. Research teams own data-quality validation and publication; the app surfaces published data without assessing its quality and exposes source / freshness metadata where available. |

Dataset approval remains with Liam Bailey, Adem Certel, and other Research / Modelling & Intelligence members as needed. Research teams own data quality and users should direct quality concerns to them. Agree the authoritative source **per dataset**, owner, expected refresh cadence, available source / freshness metadata, and change process before exposure. Do not infer that a daily job guarantees data freshness.

## Security and networking

- **Internal access:** require an approved user identity and an authorized client. A private endpoint provides network isolation but does not replace authentication or per-dataset authorization.
- **Inbound:** use private DNS and corporate network connectivity to the private ingress. If an AI host runs outside that network, assess private connectivity or a separately approved public ingress protected by Entra authentication, authorization, and network / gateway controls. Do not claim private access works until the actual host is tested.
- **Outbound:** integrate the Function App with a VNet and use approved private routes and DNS to Blob, Key Vault if used, and SQL Server. For on-premises SQL Server, use existing ExpressRoute or site-to-site VPN and validate routing, firewall rules, DNS, and the SQL port. For SQL Server in Azure, use an approved private network path to its host. The SQL Server host and network model remain open.
- **Service identity:** use managed identity for Blob and Key Vault where supported. SQL Server is not automatically equivalent to Azure SQL Database: confirm the server version, hosting, identity integration, driver, and supported authentication. If managed identity cannot authenticate to the chosen SQL Server, use an approved SQL Server authentication mechanism and secure credential storage and rotation.
- **Transport:** encrypt connections using TLS; validate the SQL Server certificate and hostname. Confirm required encryption and network policies with infrastructure and security owners.
- **Observability and audit:** Adem Certel confirmed that no additional, project-specific audit requirements are needed beyond what is normally collected to monitor access or diagnose issues. Use standard access and operational logging, verify its coverage and retention, and avoid tokens, credentials, full prompts, and result data in logs by default.
- **MCP safety:** treat client inputs and retrieved content as untrusted; enforce allowlists, limits, and data access in server code rather than relying on prompts.

## Security operating procedures

These are proposed procedures to agree with Security, Research and the service owner before rollout. Named operational owners, thresholds, retention and review frequencies are not approved.

| Procedure | Required actions and evidence |
|---|---|
| Access and identity | Approve the internal-user population, eligible clients and roles allowed to retrieve performance / access reports; assign least-privilege roles through an owned access process; review membership and service identities periodically; remove access on role change or departure. Record requests, approvals, reviews, removals and exceptions. |
| Identity and ingress enforcement | Validate tokens and permissions for HTTP and MCP routes, including direct-backend paths. Test client token flows, function-extension key handling, gateway bypass, private DNS and actual AI-host reachability. Block unapproved paths before cutover. |
| Dataset governance | Research / M&I approvers record dataset owner, source, allowed audiences, approval and publication state; the service enforces the approved mapping. Research teams own data quality, including any associated checks and remediation; route user concerns to them. The service does not assess or certify data quality and must not silently substitute sources. |
| Credentials and privileged access | Prefer managed identity and role-based access where supported; inventory unavoidable credentials, restrict secret-store access, rotate and revoke on exposure, and record ownership and expiration. Do not commit credentials or expose shared keys in browser code. Review administrative access separately. |
| Secure delivery and change | Use reviewed changes, dependency and infrastructure scanning, separated deployment privileges, and a tested rollback. Assess configuration drift, logging configuration and security exceptions with an owner and expiry; changes to identity, data access and networking require approval. |
| Incident response | Detect and triage denied-access spikes, exposed credentials, suspicious usage and data or refresh incidents; open an incident with severity, owner, timestamps and evidence. Contain through approved controls, notify the designated Security and service teams, preserve evidence under policy, recover, and record root cause and follow-up. Exercise the procedure and confirm escalation and notification deadlines with owners. |
| Recovery and assurance | Define RTO/RPO and backup responsibilities for each source and configuration; periodically test restoration and access revocation. Test negative and positive access cases, client compatibility and privacy controls before release and after material change. |

## Reporting, alerting and audit procedures

The following are proposed reporting and monitoring practices, not evidence of existing telemetry. Adem Certel confirmed that normal access monitoring and diagnostic logging are sufficient; no additional, project-specific audit requirements were requested. Verify the actual data collection, coverage, retention, access and routing. Avoid tokens, keys, prompts, returned records and unnecessary personal data in telemetry.

| Report / trigger | Measures and action | Proposed recipient / cadence |
|---|---|---|
| Access and diagnostic monitoring | Use standard access and operational diagnostic telemetry to monitor access and investigate issues; verify that the deployed sources cover the service paths in use and restrict access to logs. No additional, project-specific audit requirements were requested. | Service and Security owners to confirm logging coverage, access, retention and review arrangements. |
| Security alerts and incidents | Alert on agreed denial patterns, suspicious usage, exposed credentials, unexpected public exposure and audit pipeline failure. Route to an action group or approved equivalent, test delivery and escalation, and track acknowledgement through closure. | Security and service support; immediate notification and response targets to be agreed. |
| Service health | Report availability, request and error rates, latency, traffic, saturation, throttling, dependency failures, cold starts and alert-delivery health by route/tool; correlate failures without storing payloads. Compare with approved service objectives when set. | James Pryor / Toby Merritt and M&I, proposed operational review cadence to be agreed. |
| MCP performance and access reports | Provide approved performance metrics and access information through dedicated MCP reporting operations to designated roles only. Define whether reporting is aggregate or user-level and which fields and time periods are permitted; enforce role checks server-side and exclude credentials, prompts, result payloads and unrestricted raw logs. | Designated reporting roles and service owner; role mapping, report scope, access review and cadence to be approved. |
| Data publication information | Surface source-provided publication / freshness metadata where available. Research teams own data-quality checks and remediation; direct user concerns to Research. The app surfaces published data without assessing its quality. | Research team owns data quality; confirm a contact or reporting route for user concerns. |
| Governance, recovery and cost | Report access reviews, open incidents and exceptions, restore-test results, service objectives and Azure spend against agreed budget. Record owner, due date and sign-off for overdue actions. | Service owner, Security, Research and infrastructure owners; cadence and thresholds to be agreed. |

Use Azure Monitor / Application Insights and Log Analytics, or approved enterprise equivalents, only after confirming existing services, RBAC, network routing, data residency and cost. Define alert severity, numeric thresholds, aggregation windows, action-group recipients and response targets; test alert delivery and telemetry outages. An enabled metric alert without a confirmed notification route is not an operational reporting procedure.

## Transition and approval gates

1. Trace the existing data pipeline, client paths, permissions and dependencies; confirm whether the inventoried SQL database and monitoring resources are relevant. Record owners, baseline behaviour and a rollback plan.
2. Agree the target identity, ingress, data, reporting and recovery designs with Research, Security and infrastructure owners. Select compatible clients and approve service objectives, data classification, retention and cost before implementation.
3. Implement and test in a separate non-production environment. Exercise authorized and unauthorized HTTP and MCP requests, direct-backend bypass, data-source failures, audit and alert delivery, credential rotation and recovery. No Azure configuration changes are authorized by this document.
4. Approve a production change and cutover only after owners review evidence, incident response arrangements and rollback. Monitor after release, review the first reports and record residual risks and exceptions.

## Hosting and transport decision

Propose a remote **MCP Streamable HTTP** endpoint, subject to verification against the actual MCP clients, SDK, Function App hosting plan, and any gateway. An HTTP API route alone is not an MCP server. Prototype the complete `initialize`, tool discovery, and tool invocation exchange, including the selected SDK's streaming and session behaviour, gateway timeouts, scale-out, and reconnect behaviour. Do not assume that mounting an ASGI application or using an HTTP-triggered function automatically supports all MCP transport features.

If the Function App / gateway combination cannot support the chosen transport and client behaviour, evaluate an Azure Container Apps or App Service hosted MCP endpoint while retaining the same authorization and data-access design. This is a fallback design decision, not an approved change to the deployed service.

## Operations, resilience, and cost

After the proposed To-Be design is signed off, use the standard project delivery structure. The project lead and Research team management must approve delivery timeframe and costs; no delivery plan or estimates are approved in this document.

- **Data quality and freshness:** Research teams own publication quality and any quality checks. The app surfaces published data without assessing it and returns source / freshness metadata when available; direct suspected quality issues to Research. The app monitors its own service and dependency availability, not data quality.
- **Availability and performance:** use industry-practice indicators for request success / availability, latency distribution, traffic, errors and saturation. Agree service-specific production targets from critical user flows, expected demand, dependencies and investment; no universal numeric target or POC usage measure is assumed. Test cold starts, SQL latency, concurrency, throttling, dependency failures, and gateway / transport timeouts against approved targets. Avoid unbounded retries against SQL Server.
- **Recovery:** use existing Blob recovery / backup arrangements and SQL Server backup and restore processes; verify owners, restoration procedures, and test results. Define RTO and RPO rather than assuming either.
- **Support:** James Pryor and Toby Merritt, and more broadly Modelling & Intelligence, were identified for support and development. Confirm escalation to the appropriate infrastructure and SQL owners, on-call arrangements, and service hours.
- **Costs:** estimate the selected Functions plan, storage transactions, networking / private endpoints, monitoring, optional API Management and Key Vault, and SQL Server workload impact. No cost or SKU has been approved; the project lead and Research team management approve the delivery costing after To-Be sign-off.

## POC validation and open decisions

The following are proposed validation scenarios, not agreed acceptance targets:

1. An authorized internal user can discover and call the two tools from each selected client. An unauthorized user and an unapproved dataset are rejected.
2. The deployed transport successfully handles MCP initialization, discovery, calls, and its selected session / streaming mode through the actual ingress and scaled hosting configuration.
3. Approved Blob and SQL Server datasets return bounded results from the approved source; invalid dates, unknown index codes, and unavailable dependencies produce the agreed explicit outcomes. The app surfaces source / freshness metadata where available without judging data quality; direct suspected data-quality issues to Research.
4. SQL credentials cannot be obtained through the MCP interface; the service's database principal cannot write or read outside approved objects.
5. Verify the app returns source-provided publication / freshness metadata where available and reports source-read failures clearly. Research teams own refresh quality and remediation; direct suspected data-quality issues to them.
6. Use industry-practice service indicators for availability / request success, latency percentiles, errors, traffic and saturation; assess data freshness where source metadata is available. User counts, query counts and benchmark-question scores are not POC service-success measures. Before production acceptance, agree workload-specific thresholds, measurement windows, service hours, forecast load and accountable owners; industry guidance does not prescribe universal numeric targets.
7. After approving the reporting roles and scope, verify that designated roles can retrieve the permitted performance and access information through both new HTTP routes and corresponding MCP tools, while other users are denied. Reports must not expose credentials, prompts, result payloads or unrestricted raw logs.

Open decisions: SQL Server hosting / version and dataset ownership; relationship and authoritative source for each dataset; supported client products and network reachability; identity and SQL authentication; MCP tool routing and transport compatibility; reporting role names and assignment; approved performance measures, access information, source data and detail level; privacy, retention and review requirements for reports; standard access and diagnostic logging coverage, retention and ownership; available source / freshness metadata and the Research issue-reporting contact; networking and hosting plan; availability, recovery, cost, and operational approvals.

## Reference guidance

The design is informed by the Azure Well-Architected Framework service guides for [Azure Functions](https://learn.microsoft.com/azure/well-architected/service-guides/azure-functions), [Azure Blob Storage](https://learn.microsoft.com/azure/well-architected/service-guides/azure-blob-storage) and [Azure SQL Database](https://learn.microsoft.com/azure/well-architected/service-guides/azure-sql-database), the [reliability principles](https://learn.microsoft.com/en-us/azure/well-architected/reliability/principles) and [performance-efficiency principles](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/principles), and Google SRE guidance on [service-level objectives](https://sre.google/sre-book/service-level-objectives/) and [monitoring's four golden signals](https://sre.google/sre-book/monitoring-distributed-systems/). These sources provide measurement and target-setting practices, not universal numeric objectives for this service. This is not a formal standards-compliance assessment.
