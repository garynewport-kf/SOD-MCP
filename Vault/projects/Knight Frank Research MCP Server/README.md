# Knight Frank Research MCP Server

> **Internal only — not for distribution or use outside Knight Frank.**

<a href="Knight-Frank-Research-MCP-SOD.docx" download>Download the Solution Overview Document (Word)</a>

## Project documentation

- **Overview:** this solution overview records the project context and known facts.
- **Research:** [MCP technical background](research/mcp-servers-fastapi-fastmcp.md), [Oxford Economics](research/oxford-economics.md), and [Macrobond](research/macrobond.md). Supplier notes are background, not dependencies of the Research MCP.
- **Architecture / design:** [as-is Azure assessment](architecture/azure-mcp-as-is.md) and [to-be Azure architecture](architecture/azure-mcp-sql-architecture.md), including C4, ArchiMate-style, Azure infrastructure, security and reporting views.
- **Access addendum:** [developer and business-user access through Microsoft 365 and Azure](architecture/mcp-access-addendum.md).
- **POC:** [proof-of-concept status and validation](poc/README.md).

<a href="research/Knight%20Frank%20Research%20MCP%20Server%20-%20Documentation.docx">The consolidated Word document</a> is a historical snapshot and predates James Pryor's clarifications. Use the current pages for the latest scope and status.

| Document field | Value |
|---|---|
| Author | Gary Newport |
| Date | 2026-11-25 |
| Version | 0.4 |
| Status | Proof of concept; inspected Function App running; project approval not confirmed |
| Domain Architect | Gary Newport |

## Version History

| Version | Comments | Author | Status | Date |
|---|---|---|---|---|
| 0.1 | Initial solution overview drafted from the supplied project brief |  Gary Newport | Draft | 2026-11-23 |
| 0.2 | Updated with clarifications from James Pryor, Senior Analyst, Innovation Analytics | Gary Newport | Draft | 2026-11-25 |
| 0.3 | Distinguished business objectives, observed as-is, proposed to-be and transition | Not recorded | Draft | 2026-11-25 |
| 0.4 | Added as-is cost snapshot and illustrative to-be cost scenario | Not recorded | Draft | 2026-11-25 |

## Executive Summary

### Purpose

Make Knight Frank Research data available to internal users through the AI environment of their choice, using a controlled Model Context Protocol (MCP) server rather than direct uploads.

### Context

Innovation Analytics, part of the Modelling & Intelligence Department, developed the Knight Frank Research MCP Server as a proof of concept. Liam Bailey, Global Head of Research, and the wider editorial team want to access Knight Frank Research data from their AI environments for work such as market commentary and newsletters. The intended scope is Knight Frank-generated datasets only; third-party MCP servers or data providers are outside this solution's remit.

**As-is:** the inspected Azure Function App is running and exposes HTTP routes and MCP tool bindings. The tested HTTP routes returned data without credentials, so internal-only access has not been demonstrated. Data lineage, authenticated MCP use, audit and operating controls remain incompletely assessed.

**To-be:** a proposed controlled service would authenticate and authorize approved users and clients, serve only approved and current data, provide agreed audit, reporting and recovery procedures, and allow designated roles to retrieve approved performance and access information through proposed HTTP routes and corresponding MCP tools. The proposed routes are `GET /api/getPerformanceMetrics` and `GET /api/getAccessMetrics`; neither is deployed. Reporting roles and content remain undefined. Read-only SQL access is an optional extension requiring a separate source and approval decision. The target design is not implemented or approved.

### Key Highlights

- The server uses MCP to expose Knight Frank Research data to AI applications.
- The stated dataset scope comprises Prime Central London (PCL), Prime Outer London (POL), and Prime Country House indices.
- The user reports 250 indices as of 26 November 2026; the catalogue size can change. The original brief stated 255 indices, aggregated by office, region, and price band.
- The stated technology includes Microsoft Azure, Python, FastAPI, and FastMCP.
- Access is intended for internal users, with dataset approval by Research and Modelling & Intelligence stakeholders.
- Stakeholders report daily migration of Parquet data from Azure Databricks to Azure Blob Storage; the deployed path has not been independently traced.

## Business Context

### Business Goals and Objectives

1. Make approved Knight Frank Research indices available to internal users through MCP-capable AI environments.
2. Keep access limited to approved, current Research data under Knight Frank's control.
3. Support Research and editorial work such as market commentary and newsletters.

Third-party data and supplier services are not a goal or dependency of this server. POC usage counts and benchmark-question scores are not service acceptance measures; this document uses industry-practice service indicators, with project-specific target values left for approval.

### Objectives and solution traceability

| Business objective | As-is evidence and gap | To-be response and proposed evidence |
|---|---|---|
| Internal access through MCP | HTTP routes and MCP tool bindings exist; no named AI client or authenticated MCP session has been verified. | Test discovery and calls from each approved client for authorized users; agree compatibility and acceptance criteria. |
| Approved Research data | Stakeholders describe dataset approval and a daily upstream refresh; the data path and internal-only enforcement are not verified. Both tested HTTP routes returned data without credentials. Research teams own data quality; the app surfaces published data without assessing it. | Enforce user and dataset authorization, trace approved sources, and surface source / freshness information where available. Direct data-quality concerns to the Research team; test denied access and service failures. |
| Research and editorial support | Commentary and newsletters are intended uses; POC adoption counts and benchmark-question scores are not service acceptance measures. | Assess service operation against agreed availability, latency, request-success, error and capacity objectives rather than POC usage measures. |
| Role-authorized service visibility | Performance and access information are not currently exposed through verified MCP reporting tools; eligible roles and report scope are not defined. | Add a role-restricted MCP reporting capability after approving roles, measures, data sources, detail level and privacy boundaries; verify permitted and denied role access. |

These are proposed validation approaches, not agreed targets or proof that the business objectives are met.

### Key Stakeholders

| Stakeholder | Role stated or implied by the source |
|---|---|
| Liam Bailey, Global Head of Research | Wants access to Knight Frank Research data in an AI environment |
| Wider editorial team | Intended users; use data for research and editorial work |
| James Pryor, Senior Analyst, Innovation Analytics; Toby Merritt; Modelling & Intelligence Department | Identified as responsible for ongoing support and development; a single accountable owner is not confirmed |
| Liam Bailey, Global Head of Research; Adem Certel, Head Data Curator; other Research / Modelling & Intelligence members as needed | Approve which datasets are accessible within the server |
| Adem Certel, Head Data Curator | Confirmed no additional, project-specific audit requirements beyond normal access monitoring and diagnostic logging; implementation remains unverified |
| Knight Frank Research team | Publishes the indices in formats including quarterly and annual market updates; owns data quality and receives reports of data-quality issues |
| Project lead and Research team management | Approve delivery timeframe and costs after To-Be design sign-off; named individuals are not identified |

The proposed To-Be design must be signed off before delivery planning; the standard project delivery structure should then be used. The project lead and Research team management approve delivery timeframe and costs. The named project lead, current sign-off status, primary accountable individual and delivery estimates are not confirmed. Dataset approval roles and support responsibilities are described above.

### Business Capabilities

The source supports the following high-level capabilities; detailed workflows are not documented:

- Discover and access approved Research data from an AI environment through MCP.
- Make Research indices available to internal users for analysis and content preparation.
- Control which datasets the server exposes.
- Let users in designated roles retrieve approved service performance and access information through MCP; the roles and report content remain to be defined.

### KPIs / Success Metrics

No KPIs, targets, or measurement approach are specified.

## Solution Scope

### In-Scope

- Provide internal access to Knight Frank Research data through an MCP server.
- Make the specified PCL, POL, and Prime Country House indices available.
- Host the server in an Azure Function App and store the Parquet datasets in Azure Blob Storage.
- Expose catalogue and index APIs and the stated MCP tools, `Get metadata` and `Get index`. The supplied HTTP URLs use `getAvailableIndices` and `getIndex`; the earlier catalogue route name was `getMetadata`.
- Serve only internal users and datasets approved by the designated Research / Modelling & Intelligence stakeholders.
- Provide role-authorized retrieval of approved performance and access information through `GET /api/getPerformanceMetrics`, `GET /api/getAccessMetrics` and corresponding MCP tools. Specific roles, metrics, source data, detail level, retention and privacy controls remain open.
- Refresh the Blob data daily through Azure / Databricks-hosted jobs.
- Assess a separately approved read-only SQL extension as a **to-be option**, not a confirmed current data source or committed delivery.

Application-level authentication and authorization and detailed access-control behavior remain to be confirmed. Research teams own data quality; the app surfaces published data without data-quality checks, and issues should be directed to the Research team. See the [security assessment](#authentication-and-authorization-assessment) for observed platform settings and proposed remediation.

### Out-of-Scope

- Third-party datasets, third-party supplier services, and their licensing or supplier assessments are outside the Knight Frank Research MCP's scope.
- Use of other MCP servers alongside this server is outside this solution's remit.
- External users are not permitted.

Specific AI client products and transports remain open decisions, not scope exclusions.

## Solution Architecture

### As-is: observed and reported solution

On 2026-11-25, the supplied `piri-ranking-api` Function App was running in Azure, with two HTTP routes and two MCP tool triggers. Anonymous HTTP requests returned data; an anonymous MCP initialization request returned HTTP 401. The Function App is associated with a Flex Consumption plan and a Blob deployment-package container. The Research data account, refresh job, user-level authorization and Foundry connection have not been independently traced.

The diagram distinguishes observed connections from stakeholder-reported or supplied connections. The [as-is assessment](architecture/azure-mcp-as-is.md) contains the resource inventory, security and audit gaps, and a point-in-time resource-group cost snapshot.

```mermaid
flowchart LR
    U["HTTP caller: inspection environment"] -->|HTTP APIs over HTTPS| S["Azure Function App<br/>piri-ranking-api"]
    AI["MCP client<br/>compatibility unverified"] -.->|supplied MCP endpoint| S
    S -->|configured deployment package| PKG["Blob package container"]
    JOB["Azure / Databricks jobs<br/>stakeholder-reported"] -.->|reported daily migration| DATA["Blob Parquet data<br/>account unverified"]
    S -.->|reported data access<br/>path unverified| DATA
```

Solid arrows are observed; dotted arrows are supplied or reported and not verified end to end.

![As-is Azure infrastructure showing observed and reported connections](architecture/azure-mcp-as-is-infrastructure.svg)

The Azure infrastructure view shows unconnected resources for context, not as confirmed Research MCP dependencies.

### To-be: proposed target solution

The target is a controlled internal Research service: approved AI clients connect through an agreed network path; identity and authorization are enforced for both MCP tools and HTTP APIs; approved data sources are accessed with least privilege; and security, audit, operational reporting and recovery are defined. Designated roles would also retrieve approved performance and access information through MCP, subject to separately defined role assignments, report scope and privacy controls. The design retains the stakeholder-reported Blob pipeline and proposes SQL only if its source, ownership and use are approved. Neither private ingress, SQL integration, role-gated reporting nor the proposed controls should be assumed to exist today.

```mermaid
flowchart LR
    USER["Internal Research / editorial user"] --> CLIENT["Approved AI client"]
    CLIENT -->|proposed identity flow| ID["Microsoft Entra ID"]
    CLIENT -->|proposed MCP or HTTP / HTTPS| IN["Approved ingress<br/>private or controlled public"]
    IN --> APP["Research MCP and HTTP APIs<br/>authorization and source routing"]
    APP -->|approved read| BLOB["Blob / Parquet data"]
    APP -.->|optional approved read| SQL["SQL source<br/>not yet selected"]
    APP -.->|audit and operational events| MON["Approved monitoring and audit"]
    JOB["Daily data job"] -->|published data| BLOB
```

All components and connections in this target diagram are design proposals, not evidence of deployment. See the [to-be architecture](architecture/azure-mcp-sql-architecture.md) for C4, ArchiMate-style and Azure infrastructure views, security procedures, reporting and acceptance scenarios.

![Proposed Azure infrastructure showing service icons and connections](architecture/azure-mcp-infrastructure.svg)

| Target capability | Proposed design and operating procedure |
|---|---|
| Identity and access | Authenticate approved users and service identities; authorize both routes and MCP tools against approved roles and datasets, including direct-backend paths. |
| Data and freshness | Surface approved Research data as published and include source / freshness metadata where available. Research teams own data quality; direct concerns to them. Add read-only SQL only after an explicit source and scope decision. |
| Role-authorized reporting | Provide approved service performance and access information through MCP only to designated roles. Define role mapping, report fields, data sources, detail level and privacy boundaries before implementation. |
| Audit and reporting | Use standard access and diagnostic logging to monitor access and diagnose issues without logging credentials or data payloads; verify coverage and test security and service-availability alerts. No additional, project-specific audit requirements were requested. |
| Operations and recovery | Agree ownership, incident escalation, retention, recovery objectives and restore testing before release. After To-Be design sign-off, use the standard project delivery structure; the project lead and Research team management approve timeframe and costs. Validate each selected client and network path. |

### Key Components

| Component | As-is / target distinction |
|---|---|
| AI environment | Specific clients and successful MCP sessions are unverified; the target requires approved, tested clients. |
| MCP server | Deployed bindings are `search_available_indices` and `return_index`; earlier stakeholder descriptions used `Get metadata` and `Get index`. |
| HTTP API | The supplied `getAvailableIndices` URL returns catalogue records; `getIndex` takes a `series` code and returns index values. An earlier description named the catalogue route `getMetadata` and mentioned optional dates; confirm the relationship and supported parameters. |
| Reporting API (to-be) | Propose `GET /api/getPerformanceMetrics` and `GET /api/getAccessMetrics`, with corresponding MCP tools `get_performance_metrics` and `get_access_metrics`. These role-authorized routes and tools are not deployed; response fields, data sources and permitted detail remain to be agreed. |
| Server application | A Python Azure Function App was observed; FastAPI and FastMCP are stated in the brief, not verified from source. |
| Data storage and refresh | Daily Azure Databricks-to-Blob Parquet migration is stakeholder-reported; the actual Research data account and end-to-end job are unverified. |
| SQL source | A SQL database exists in the resource group, but its relationship to the Research service is unverified. SQL access is a proposed extension, not an as-is dependency. |
| Identity and audit | Existing user-level enforcement and audit are unverified; the target proposes identity, authorization, audit, operational reporting and role-gated retrieval of performance / access information. |
| Dataset approval | Liam Bailey, Adem Certel, and other Research / Modelling & Intelligence members as needed approve accessible datasets |

### Business Architecture

Internal Research and editorial users are intended to use Research data within their AI environment. The intended examples are market commentary and newsletters. The source does not describe a detailed business process, support workflow, or approval flow for adding datasets.

### Application Architecture

The source describes Python, FastAPI and FastMCP; inspection verified Python Azure Functions and the bindings, not the application source or frameworks. The HTTP routes are `getAvailableIndices` and `getIndex`; the MCP tool bindings are `search_available_indices` and `return_index`. The index tool declares a required `series` and optional dates. Confirm the relationship with the earlier names, HTTP date parameters, application authorization, errors and supported clients.

### Data Architecture

The stated datasets are:

- Prime Central London (PCL) indices
- Prime Outer London (POL) indices
- Prime Country House indices

The initial brief states that the indices are aggregated by office, region, and price band, and listed 255 indices. The user reports 250 indices as of 26 November 2026; the number can change over time and is not a fixed requirement. Stakeholders report that daily Azure / Databricks-hosted jobs migrate Parquet data from Azure Databricks to Azure Blob Storage, alongside an existing migration to Macrobond. The deployed Research data path has not been traced. Macrobond is not a data source or service delivered by this MCP server. Research teams own data quality; the app surfaces published data without assessing it. Representation of versions / publication dates is not specified. The indices are public-facing and appear in regular editorial outputs, according to the clarification.

### Technology Architecture

| Area | Technology or detail |
|---|---|
| Interoperability standard | Model Context Protocol (MCP), described in the source as an open standard for connecting AI applications to external systems |
| Hosting | Observed Azure Function App and Blob deployment-package account; Research data account unverified |
| Application | Python observed; FastAPI and FastMCP stated in the brief but not verified |
| Data pipeline | Daily Azure Databricks-to-Blob Parquet migration reported by stakeholders; actual path unverified |
| AI clients | Internal users' MCP-capable AI environments; supported clients and transports are not listed |

Resource topology, identity enforcement, secrets management, monitoring, recovery, and deployment pipeline details remain incompletely assessed. Selected access settings are recorded in the [security assessment](#authentication-and-authorization-assessment).

### Authentication and authorization assessment

**Status: observed gaps and proposed controls, not an approved or implemented design.** On 2026-11-25, read-only Azure configuration checks and requests without credentials to the supplied Function App showed:

| Evidence | Observation | Implication |
|---|---|---|
| Network and platform | The app was running, HTTPS-only, and public network access was enabled. App Service authentication was disabled. | HTTPS protects the connection, but these settings do not establish an internal-user identity or authorization boundary. Other network controls were not fully assessed. |
| HTTP triggers | Both `getAvailableIndices` and `getIndex` were configured with `ANONYMOUS` trigger authorization. Requests without credentials to both routes returned HTTP 200. | The tested routes returned data without user credentials from the inspection environment; the intended internal-only restriction was not demonstrated for those requests. |
| MCP endpoint | An initialization request without credentials returned HTTP 401. | The endpoint rejected that request, but the test does not identify the complete mechanism or demonstrate user-level or dataset-level authorization. |
| Application and client configuration | Deployed source and Foundry agent definitions were not accessible to the inspection identity. No authenticated MCP session or named AI client was verified. | Application-level checks, the use of the MCP by Foundry, and actual client compatibility remain unknown; do not assume they are absent or present. |

Azure Functions MCP documentation describes a system-key mechanism for the extension. Whether this deployment accepts that mechanism was not tested. A shared key alone does not establish an individual user's identity or entitlements, and a key must never be embedded in a browser client or committed to source control. Rotate the key previously shared in the project conversation through the service owner's approved process.

#### Proposed remediation

These recommendations draw on the [OAuth 2.0 Security Best Current Practice](https://www.rfc-editor.org/rfc/rfc9700) and the [OWASP Application Security Verification Standard](https://owasp.org/www-project-application-security-verification-standard/). They are not a formal compliance assessment.

1. **Establish the trust boundary.** Agree the approved AI clients, where they run, the internal-user definition, and whether access is direct or through an approved gateway. Restrict network access where feasible and prevent direct Function App access from bypassing gateway policy; networking is supplementary to identity controls.
2. **Authenticate requests.** Assess Microsoft Entra ID with App Service Authentication or an approved gateway and application enforcement. Configure the API's tenant and audience, require valid tokens on both HTTP routes and the MCP endpoint, and validate signature, issuer, audience, expiry, and applicable token type. Determine how the Azure Functions MCP extension's own key requirement interacts with the chosen design; do not assume enabling Entra removes that requirement.
3. **Authorize users and services.** Require approved application roles or group membership and appropriate delegated scopes, and enforce access consistently for each route, tool, and approved dataset. Handle group overage and membership changes safely. Grant service identities explicit, least-privilege application permissions; a service identity alone must not be treated as proof of the end user's identity.
4. **Integrate clients securely.** Verify that each selected MCP client supports the required Streamable HTTP and token flow, including any extension-key handling. Use authorization code with PKCE for interactive public clients where appropriate; assess delegated or on-behalf-of flows for AI hosts separately. Do not put shared keys or client secrets in browser code. Use managed identity or other approved secretless credentials for service-to-service access where supported.
5. **Protect and monitor operations.** Restrict data-store permissions to the server's required access, manage unavoidable secrets through an approved secret store and rotation process, and use standard access and diagnostic logging without logging tokens, keys, prompts, or returned datasets by default. No additional, project-specific audit requirements were requested; verify the logging implementation, including its coverage, retention and ownership.

#### Verification and open decisions

Before approving access, test both HTTP routes and MCP initialization, discovery, and tool calls through every permitted ingress. Verify that missing, expired, wrong-audience, wrong-tenant, and unapproved-user credentials are rejected; approved internal users can access only approved datasets; and removed access is no longer effective. Test each approved client, service identity, and any gateway-bypass path. Record results with the Security and Research owners. Until these tests and the application-level review are complete, internal-only enforcement and supported client versions remain unconfirmed.

## Alignment with Enterprise Architecture

### Principles Compliance

The stated control objective to make selected datasets available without exposing confidential, restricted, or out-of-date information is consistent with controlled data access. The source does not map the design to formal Knight Frank architecture principles or describe how compliance is verified.

### Target State Alignment

The intended state is internal access to approved Research indices from users' AI environments through the MCP server. The source does not identify a target-state architecture standard or enterprise architecture review outcome.

## Dependencies and Constraints

- The Research indices must be available and suitable for exposure through the server.
- Users' AI environments must be MCP-capable; supported client products, versions, and transport are not listed.
- Daily jobs migrate data from Azure Databricks to Azure Blob Storage. Research teams own data quality; the app surfaces published data and does not perform data-quality checks.
- The same data is also migrated to Macrobond through an existing process, but Macrobond is not a runtime dependency of this MCP server.
- Dataset approval is performed by Liam Bailey, Adem Certel, and other Research / Modelling & Intelligence members as needed.
- Access is intended for internal users. Application-level enforcement remains unverified, and both HTTP routes responded to requests without credentials during inspection.

## Key Functional and Non-Functional Requirements

Requirements below are limited to what the source states or directly supports. No project-specific numeric service targets have been approved; industry-practice measures and target-setting guidance are recorded below.

### Functional Requirements

| ID | Requirement |
|---|---|
| FR-01 | The server must make Knight Frank-generated Research data available to internal users through an MCP-capable AI environment. |
| FR-02 | The stated dataset scope must include PCL, POL, and Prime Country House indices. |
| FR-03 | The server must expose catalogue and index HTTP APIs and corresponding MCP tools. Deployed bindings use `getAvailableIndices`, `getIndex`, `search_available_indices` and `return_index`; reconcile these with the earlier stakeholder names. |
| FR-04 | Index retrieval must accept an index code and support the intended date selection. The MCP binding declares optional dates; server-side HTTP date parameters remain unverified. |
| FR-05 | Dataset availability must be approved by designated Research / Modelling & Intelligence stakeholders. |
| FR-06 | Access must be limited to internal users; enforcement remains to be verified and remediated where necessary. |
| FR-07 | Proposed HTTP `GET /api/getPerformanceMetrics` and `GET /api/getAccessMetrics` endpoints, with corresponding MCP tools, should provide approved performance and access information only to designated roles. Routes are not deployed; role names, measures, sources and information detail remain to be defined and approved. |

### Non-Functional Requirements

| ID | Requirement / objective | Detail to confirm |
|---|---|---|
| NFR-01 | Surface the published Research data to approved users. | Research teams own data quality; the app surfaces source / freshness metadata where available and directs quality concerns to Research. |
| NFR-02 | Limit use to internal users and approved datasets. | Authentication, authorization enforcement, and standard access / diagnostic logging |
| NFR-03 | Host the server and datasets on Azure. | Resource topology, regions, availability, networking, and recovery objectives |
| NFR-04 | Support internal users' MCP-capable AI environments. | Supported clients, transport, connectivity requirements, and compatibility expectations |
| NFR-05 | Restrict performance and access reports to designated roles. | Role mapping, server-side enforcement, permitted data and detail level, privacy, retention and audit |

### Industry-practice service objectives and acceptance measures

Google SRE guidance identifies latency, traffic, errors and saturation as core monitoring signals, and describes availability, request latency, error rate and throughput as common service-level indicators. It recommends objectives based on user expectations rather than aiming for 100% reliability. Microsoft's Azure Well-Architected guidance likewise calls for realistic, stakeholder-agreed targets based on critical user flows, expected demand, dependencies and investment. These are industry practices for selecting measures; they do not establish universal numeric targets for this service. See [Google SRE: Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/), [Google SRE: Service Level Objectives](https://sre.google/sre-book/service-level-objectives/), [Azure Well-Architected: Reliability principles](https://learn.microsoft.com/en-us/azure/well-architected/reliability/principles) and [Performance Efficiency principles](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/principles).

| Service dimension | Industry-practice measure | Application to the Research MCP |
|---|---|---|
| Availability and request success | Eligible requests that return a response meeting the agreed HTTP / MCP contract, as a proportion of all eligible requests over a defined window. | Define service / protocol success, supported service hours, exclusions and the measurement window for each critical flow. This does not assess Research data correctness. Do not assume 100% availability. |
| Latency | End-to-end response-time distribution for user-facing requests; report tail percentiles such as p95 and p99 where traffic supports meaningful estimates, and distinguish successful from failed requests. | Measure catalogue, index retrieval and MCP calls separately. Agree percentile thresholds from user expectations and realistic end-to-end testing; no generic millisecond target is asserted. |
| Traffic and capacity | Request rate and concurrency, supported by saturation indicators for constrained resources. | Use forecast demand to design capacity tests. User counts and query volumes are workload-planning inputs, not POC service-success criteria. |
| Errors | Failed eligible requests as a proportion of total eligible requests, including transport and dependency failures. | Define error classification and exclusions, and use the agreed objective and error budget to guide operations. Expected authorization denials are not service failures. |
| Data freshness | Age of the latest source publication or refresh, where source metadata is available. | Surface source and freshness metadata; align expectations with the reported upstream cadence. Research teams retain responsibility for data quality. |
| Recovery | Measured restoration and data-loss outcomes against recovery time and recovery point objectives (RTO/RPO). | Set RTO/RPO from business impact and recovery requirements; no generic values are assumed. |

These measures replace POC user-count, query-count and benchmark-question targets. Before production acceptance, the project and service owners must approve service-specific thresholds, measurement windows, service hours, expected load, alert ownership and recovery objectives. Until then, these are industry-grounded design criteria, not an agreed SLO, SLA or delivery commitment.

## Risk and Issues

### Risks

These are potential risks inferred from the stated objectives and gaps in the source; they are not recorded assessments.

- The Research-owned upstream publication could fail or provide stale data; Research owns data quality. The app does not assess data quality and should surface source / freshness information where available.
- The tested HTTP routes returned data without credentials; internal-user enforcement has not been demonstrated.
- Compatibility and connectivity may vary across AI environments because supported clients and transport are not listed.
- Deployment topology, networking, monitoring, recovery, and the implementation details for standard access and diagnostic logging remain open.

### Issues

- The inspected Function App is running, but end-to-end service readiness and project-level approval are not confirmed; the work is described as a proof of concept.
- Research teams own data quality; the app surfaces published data without assessing it. A named Research contact or process for handling user-reported quality issues is not specified.
- Application-level authentication and authorization, supported client compatibility, MCP access controls, and standard access / diagnostic logging remain to be verified; observed settings and proposed remediation are documented above.
- Azure topology, networking and monitoring have been partially assessed; end-to-end connections, alert delivery and recovery remain unverified.
- The named project lead, project sign-off, service-specific objective values, delivery phases, timeline and cost estimates are not confirmed. Use the industry-practice measures above; agree service-specific thresholds after project approval. The project lead and Research team management approve timeframe and costs after To-Be design sign-off; operating escalation arrangements remain open.
- Reporting access roles, performance measures, access information, data sources and permitted detail have not been defined; MCP reporting must enforce approved role access and protect sensitive log content.

## Solution Options and Trade-offs

### Explored Options

No formal options analysis is included in the source. Third-party data and supplier services are outside the scope of this Knight Frank Research MCP.

### Recommended Solution

The solution described is the Knight Frank Research MCP Server, intended to deliver approved Knight Frank Research data to internal users through AI environments. The work is a proof of concept; no project-level approval decision or To-Be sign-off is recorded.

### Trade-offs

The stated approach gives Knight Frank a controlled point for choosing which datasets are exposed, rather than relying on direct uploads. The source does not document evaluated trade-offs, costs, or comparisons with alternatives.

## Implementation Roadmap

### Phases

The following are proposed technical gates, not an approved delivery plan. After To-Be sign-off, organize delivery using the standard project structure; the project lead and Research team management approve the timeframe and costs.

1. **Baseline:** trace data, clients, access, audit and operational ownership; identify the approved index catalogue.
2. **Design and approval:** agree identity, network, datasets, reporting, recovery, cost and service-specific acceptance targets using the industry-practice measures above. Decide separately whether SQL access is required.
3. **Implement and test:** in a non-production environment, implement approved changes and test authorized and unauthorized access, client interoperability, data pass-through and available source / freshness metadata, audit, alerting and recovery. Direct data-quality concerns to the Research team.
4. **Approve and transition:** review evidence and residual risks, approve cutover and rollback, then monitor and review outcomes.

### Timeline

No dates, milestones, or estimates are approved. After the proposed To-Be design is signed off, use the standard project delivery structure; the project lead and Research team management must approve the delivery timeframe and costs.

### Key Dependencies

- Document that Research teams own data quality and that users should direct data-quality concerns to the Research team; surface source / freshness metadata where available.
- Verify and remediate authentication and authorization enforcement; validate supported clients / transport and confirm standard access and diagnostic logging.
- Document Azure topology, networking, monitoring, and recovery.
- Agree workload-specific availability, latency, capacity, error and recovery targets after project approval, using the industry-practice measures above. After To-Be design sign-off, prepare the standard project delivery plan and obtain timeframe and cost approval from the project lead and Research team management.

Daily data migration, API and MCP tool inventory, dataset approval roles, and ongoing support owners have been clarified. The remaining items are open for planning, not documented commitments.

## Cost and Benefits Summary

### Estimated Costs

#### As-is: actual resource-group costs

The [as-is assessment](architecture/azure-mcp-as-is.md) records **GBP 104.90** in actual pre-tax charges for the inspected resource group, month to date from 1 to 25 November 2026. This is a snapshot, not a full-month invoice or the isolated Research MCP cost; the group contains other resources and charges may arrive late or be adjusted.

| Service | Actual pre-tax cost, GBP |
|---|---:|
| SQL Database | 97.29 |
| Microsoft Defender for Cloud | 6.75 |
| Azure Monitor | 0.67 |
| Storage | 0.19 |
| Bandwidth | Less than 0.01 |
| Azure App Service, Functions, Azure Cognitive Search | 0.00 reported |
| **Total** | **104.90** |

Values are rounded individually; the total uses unrounded amounts. The SQL charge is attributed to the group's `mcp-database`; its relationship to the Research MCP is unverified. Shared services and resources in other groups or subscriptions, including Databricks, are excluded.

#### To-be: illustrative production scenario

The following is a **partial estimate**, not an approved budget or complete production cost. It includes SQL as requested and assumes one UK South production environment, 730 hours per month, public pay-as-you-go retail rates, no discounts and no free allowances. It is not a forecast of the existing resource group's bill.

| Component | Illustrative monthly usage and rate | Estimated pre-tax cost, GBP |
|---|---|---:|
| Azure Functions Flex Consumption | One always-ready group with two 2-GB instances for 730 hours; 100,000 executions at 0.5 seconds each, using 2 GB throughout. Retail baseline USD 0.000005/GB-second, execution USD 0.000019/GB-second and USD 0.000004 per 10 executions. At the planning conversion below: USD 54.50. | 43.60 |
| Azure SQL serverless compute | General Purpose Gen5, one vCore billed continuously for 730 hours at GBP 0.4904/vCore-hour; no auto-pause assumed. | 357.99 |
| SQL database storage | 32 GB provisioned General Purpose storage at GBP 0.0994/GB-month. | 3.18 |
| Blob data storage | 100 GB Hot ZRS at GBP 0.0180/GB-month. | 1.80 |
| Log Analytics | 10 GB Analytics Logs ingestion at GBP 2.1653/GB; conservatively no free allowance deducted. | 21.65 |
| **Priced-component subtotal** | Sum of unrounded amounts, including SQL. | **428.23** |

Retail meter prices were checked on 2026-11-25 using the [Azure Retail Prices API](https://prices.azure.com/api/retail/prices). The API returned GBP prices rounded to zero for the very small Functions meters, so this illustration uses their USD rates and an **assumed planning conversion of USD 1 = GBP 0.80**, not a verified exchange rate or contractual price. The other rates are GBP retail prices. Actual Functions cost depends on trigger scaling groups, memory, execution time and burst usage; additional always-ready groups add baseline cost. SQL serverless billing and auto-pause depend on actual compute and memory use. Region, SKU availability and zone-redundancy support must be verified.

**Not priced:** private endpoints, private DNS and connectivity; any gateway or API Management; SQL zone redundancy and additional backup or disaster recovery; storage transactions and data transfer; monitoring retention, alerts and security tooling; Entra licences; Foundry models and Databricks; non-production environments; and support or delivery effort. These can be material. In particular, the subtotal does **not** price the resilience and security requirements of a complete production deployment. Obtain an Azure Pricing Calculator or contractual quote after confirming architecture, capacity, retention, network paths, licence entitlement and workload volumes. Do not compare this monthly partial subtotal directly with the month-to-date as-is resource-group snapshot.

Third-party data licensing is not applicable to the Research MCP's stated scope.

### Expected Benefits

The source describes the intended benefits as:

- Giving internal users access to Knight Frank Research data in their AI environments.
- Supporting research and editorial work, including market commentary and newsletters.
- Avoiding direct uploads and retaining control over which datasets are made available.

No benefits have been quantified.

## Governance and Approval

### Approvals Required

The proposed To-Be design must be signed off before delivery planning. After sign-off, use the standard project delivery structure, with the project lead and Research team management approving the delivery timeframe and costs. The named project lead, current sign-off status and approved estimates are not specified. Dataset approval is assigned to Liam Bailey, Adem Certel, and other Research / Modelling & Intelligence members as needed.

### Governance Oversight

Innovation Analytics developed the server. Dataset access is approved by Liam Bailey, Adem Certel, and other Research / Modelling & Intelligence members as needed. James Pryor and Toby Merritt, and more broadly the Modelling & Intelligence Department, are responsible for ongoing support and development. Research teams own data quality; the app surfaces published data and users should direct quality issues to Research. Adem Certel confirmed that no additional, project-specific audit requirements are needed beyond normal access monitoring and diagnostic logging. The primary accountable individual, detailed issue-reporting process, and change-control process are not specified.

## Compliance

The clarification states that the indices exposed by the server are Knight Frank-generated, public-facing, and published in regular editorial outputs. No third-party data is delivered by the server; supplier agreements, third-party data licence reviews, and supplier Information Security Questionnaires are therefore outside this solution's scope. Internal-user access controls and standard access / diagnostic logging still need verification and remediation. No formal classification evidence, retention policy, or compliance assessment is included.

The template and source brief are marked for internal use only; this project document should be handled accordingly.

## Support

### Internal

James Pryor and Toby Merritt, and more broadly Modelling & Intelligence, were identified for support and development. The escalation path, service hours and service-level objectives remain to be confirmed.

### Third parties

No external or third-party data is used or delivered by the Knight Frank Research MCP Server. Macrobond is a destination in an existing parallel data-migration process, not a supplier service or runtime dependency of this MCP server. Third-party data and supplier licensing are outside the solution's remit.

## Appendix

### Glossary

| Term | Meaning |
|---|---|
| AI | Artificial intelligence |
| FastAPI | Python web framework named in the source as part of the server technology |
| FastMCP | MCP development framework named in the source |
| MCP | Model Context Protocol, an open standard for connecting AI applications to external systems |
| PCL | Prime Central London |
| PII | Personally identifiable information |
| POL | Prime Outer London |

### References

- [As-is Azure architecture](architecture/azure-mcp-as-is.md) — observed resources, access settings, monitoring and evidence gaps.
- [To-be Azure architecture](architecture/azure-mcp-sql-architecture.md) — proposed Blob / Parquet and read-only SQL design, with security and reporting procedures.
- [MCP Servers, FastAPI, and FastMCP](research/mcp-servers-fastapi-fastmcp.md) — technical background and Python examples.
- `Knight Frank Research MCP Server.docx` — source brief in `Vault/raw`.
- James Pryor, Senior Analyst, Innovation Analytics — project clarifications provided 2026-11-25.
- `SOD - Solution Overview Document - Template.docx` — solution overview template in `Vault/templates`.
