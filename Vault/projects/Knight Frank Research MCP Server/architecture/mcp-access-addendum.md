# Addendum: making Research MCP available to users

> **Internal only — not for distribution or use outside Knight Frank.**
>
> **Status: proposed, not implemented or approved.** This addendum supports the goal of making approved Research indices available to internal users through MCP-capable AI environments. Product capabilities below are based on Microsoft documentation reviewed on 26 November 2026; Knight Frank's licences, policies, client support and connectivity have not been verified.

## Context and recommendation

The existing service exposes an MCP endpoint and two tool bindings, `search_available_indices` and `return_index`. A successful authenticated MCP session and a Foundry connection have not been verified. In the 25 November assessment, both HTTP APIs returned data without credentials. See the [as-is assessment](azure-mcp-as-is.md) and [POC status](../poc/README.md).

**Recommended approach:** publish a Research agent in Microsoft 365 Copilot and Teams for approved business users, and provide approved developers with a governed MCP connection. Use a SharePoint catalogue page as the common entry point for instructions and support; it complements rather than replaces the agent or MCP registration. Pilot Microsoft Agent 365 server registration only if its preview constraints and Knight Frank's security requirements are acceptable.

These are options for decision, not evidence that an agent, catalogue, server registration or access controls already exist.

## Options and audiences

| Route | Audience and experience | What it provides | Important constraint |
|---|---|---|---|
| Microsoft 365 Copilot / Teams Research agent | Research and editorial users ask questions in an approved agent. | An agent calls the Research MCP tools; users do not configure a server URL. The agent can be shared with a pilot group or submitted for the organisation's agent catalogue. | Agent publishing, user access, the MCP connection and backend authorisation are separate controls. Microsoft 365, Copilot Studio, licensing and tenant policy availability must be confirmed. |
| Developer MCP connection | Approved developers configure a supported MCP client or agent using an approved endpoint and identity flow. | Direct tool discovery and testing, or integration into a developer-built agent. | Client version, Streamable HTTP, authentication, extension-key handling and network reachability must be tested. A server URL alone does not grant access. |
| Agent 365 BYO MCP registration | Administrators and developers discover and govern a registered server in supported surfaces. | Server registration, administrator review and approval, permission consent and supported-client discovery through the Agent 365 tooling gateway. | **Preview, not for production:** Microsoft documents a publicly accessible server endpoint and lists Copilot Studio and VS Code as supported surfaces; Foundry and Microsoft 365 declarative agents are not supported through this preview registration path. Preview registration cannot republish new server versions. Confirm current prerequisites, licence and tenant eligibility before a pilot. |
| SharePoint catalogue page | Business users find the agent; developers find approved onboarding instructions. | A familiar internal M365 entry point with ownership, access requests and support information. | A catalogue is a signpost, not an MCP client, registry, authentication mechanism or entitlement. |

## Prerequisites for every route

1. Research and Security agree the eligible internal-user population, approved datasets, service owner, support and access-request process. Define separately which roles may retrieve performance and access reports through MCP and which information each role may see. Dataset approvals remain with Liam Bailey, Adem Certel and other Research / Modelling & Intelligence members as needed.
2. Remediate and test authentication and authorisation on **all** HTTP APIs and MCP tools, including the proposed `GET /api/getPerformanceMetrics`, `GET /api/getAccessMetrics`, `get_performance_metrics` and `get_access_metrics` interfaces, plus direct-backend paths. Use an approved Microsoft Entra identity and delegated user flow where supported; validate tokens and enforce user, dataset and reporting-role entitlements at the service. An agent's managed identity or a shared function key alone does not identify or authorise the end user.
3. Agree the ingress and network path for each client. The reported public Function App settings and unauthenticated API results are not approval to expose data. A private endpoint is useful only where the actual agent or client can reach it; test connectivity and DNS.
4. Confirm that the MCP extension, selected client and identity mechanism work together, including any extension system-key requirement. Do not put keys, secrets, tokens or personalised connection strings in a catalogue, browser client or repository.
5. Verify standard access and diagnostic logging, including privacy, coverage and retention; document that Research teams own data quality and users should direct quality concerns to them. Agree access reviews, incident escalation and recovery. No additional, project-specific audit requirements were requested. Implement and test the controls before user rollout; see the [to-be security procedures](azure-mcp-sql-architecture.md#security-operating-procedures) and [reporting procedures](azure-mcp-sql-architecture.md#reporting-alerting-and-audit-procedures).
6. Confirm licences, tenant settings, data-loss-prevention policies, data residency and where prompts, responses and logs are processed. Assess cost and support arrangements for each selected Microsoft product.

## Business users: publish a Research agent

### Copilot Studio route

1. An authorised maker creates a Research agent in an approved Copilot Studio environment, enables generative orchestration and reviews its instructions and tool permissions.
2. In the agent's **Tools** page, use **Add a tool > New tool > Model Context Protocol** to connect to the approved Research endpoint. Select and configure the approved OAuth 2.0 flow and connection; coordinate any Entra app registration, consent and callback configuration with the identity owners. Confirm actual support for the required user identity and any additional function-extension key before selecting this route.
3. Add and test the permitted catalogue and index tools. Verify approved and denied users and datasets, source / freshness metadata where available, and failure messages through the actual connection. Direct suspected data-quality issues to the Research team. Microsoft documents Streamable transport support; an HTTP URL by itself does not prove that this deployed server is compatible.
4. Publish for the maker and test a small approved pilot. Enable the Microsoft 365 and Teams channels, share the agent with the pilot group and provide the installation link. Where appropriate, submit it for administrator approval in the organisation's Teams / Microsoft 365 agent catalogue.
5. Administrators control the permitted discovery and installation audience; the agent and service must independently enforce access. Confirm the selected sharing model, app policies and user sign-in behaviour before wider release. Give business users the agent link and example questions, not raw server credentials.

Microsoft documents an onboarding wizard and a Power Apps custom connector as alternatives for connecting an existing server. A connector or agent publication does not itself establish backend user-level authorisation. [Copilot Studio MCP onboarding](https://learn.microsoft.com/en-us/microsoft-copilot-studio/mcp-add-existing-server-to-agent); [publish to Teams and Microsoft Copilot](https://learn.microsoft.com/en-us/microsoft-copilot-studio/publication-add-bot-to-microsoft-teams).

### Foundry alternative

If Knight Frank chooses a Foundry-hosted agent, configure and test its MCP tool connection and downstream identity, then use an approved Foundry publishing route for Microsoft 365 Copilot and Teams. The existing Foundry project has **not** been shown to contain such an agent or connection. Confirm the selected Foundry network topology and publishing prerequisites: Microsoft documents additional requirements for private-network publishing. Catalogue visibility, agent invocation rights and Research MCP permissions remain separate. [Foundry MCP tools](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/model-context-protocol); [Foundry publishing](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/publish-copilot).

## Developers: use or register the MCP service

### Approved direct client connection

1. Obtain access through the agreed Research / service-owner approval process and use an approved Microsoft development environment and MCP client.
2. Follow the catalogue's client-specific onboarding instructions for the approved endpoint, transport and sign-in. Do not assume a generic configuration or a static key will work: test the chosen client's OAuth support, network path and any Azure Functions MCP extension key requirement.
3. Initialise an MCP session, discover `search_available_indices` and `return_index`, and call each with approved test data. Record client product and version, protocol / transport behaviour, identity, test date and results. Confirm access denial after revocation and for an unapproved user or dataset.
4. For agent development, configure a separate approved connection in the chosen environment, then test the agent's actual delegated identity or service identity and data permissions. Registering a connection is not the same as publishing an agent.

[Microsoft's Visual Studio MCP guidance](https://learn.microsoft.com/en-us/visualstudio/ide/mcp-servers) describes adding a remote MCP server. Use only a client and authentication configuration verified by Knight Frank; no specific client or version is currently approved.

### Agent 365 BYO MCP registration — optional preview

1. Confirm with the Microsoft 365 administrator that Agent 365 preview is enabled, licensed and acceptable for a non-production pilot. Microsoft's documented BYO flow requires a publicly accessible endpoint; do not make a private service public merely to satisfy registration. Security must approve any public ingress and independently enforced authentication and authorisation.
2. An authorised developer registers the existing server using the Agent 365 CLI, supplying the approved endpoint, publisher, description, authentication type and reviewed tool definitions. Confirm the chosen Entra OAuth scopes and consent with identity owners; do not use `NoAuth` or rely on an API key alone for internal-user authorisation.
3. An authorised administrator reviews the server request in the Microsoft 365 admin centre and separately grants required Entra consent. Test discovery and actual calls from each approved, supported client after approval.
4. Maintain the server owner, tool inventory, supported clients and operational status in the catalogue. Registration approves the server for the governed path; it does not publish an agent or secure a direct route around the gateway. Microsoft states that new remote-server versions cannot be republished during the preview, so agree a change and withdrawal process before testing.

Microsoft's [BYO MCP server guidance](https://learn.microsoft.com/en-us/microsoft-agent-365/admin/manage-byo-mcp-server) describes supported surfaces and current preview limitations. [MCP request review](https://learn.microsoft.com/en-us/microsoft-agent-365/admin/manage-plugins-skills-mcp-servers#review-and-approve-mcp-requests) is separate from plugin and agent availability.

## Internal catalogue page

Create a restricted SharePoint page or use an existing approved M365 service catalogue. Assign an owner and review date. The page should include:

- Purpose, approved audiences, data scope, current service status and a clear **internal only** label.
- For business users: a link to the approved Research agent, eligibility, example questions and how to request access or report an issue.
- For developers: approved environment and endpoint identifier, supported client / version and transport, identity prerequisites, onboarding and test instructions, and links to the tool descriptions. Publish the endpoint only after Security approves the intended audience; never publish credentials.
- Service and data owners, support / escalation route, change notices, last reviewed date and links to this addendum and the [POC status](../poc/README.md).

The catalogue page must not become the access-control boundary. A user who can see or install an agent is not necessarily authorised to invoke the Research service or access every dataset.

## Rollout and acceptance

1. **Agree:** select the business-agent route, developer access route and catalogue owner; confirm licensing, policies, identity, ingress and the Research data approval process.
2. **Secure and integrate:** remediate and test both APIs and MCP tools in non-production. Connect an agent and at least one approved developer client using the agreed identity and network paths.
3. **Pilot:** use a small approved Research group. Demonstrate catalogue discovery, sign-in, MCP initialisation and tool calls, approved data pass-through, source / freshness information where available, and useful failure messages.
4. **Assure:** test unauthorised users and datasets, expired or invalid credentials, direct-backend bypass, access removal and service failure. Confirm that data-quality concerns are directed to the Research team. Check audit events and alert delivery without exposing secrets or data payloads.
5. **Approve and release:** record evidence and residual risks with Research, Security, identity, M365 and service owners. Approve agent distribution, support, incident and rollback arrangements separately from any server registration.

## Open decisions

- Which Microsoft 365 Copilot, Copilot Studio, Foundry and Agent 365 capabilities and licences are available and approved for Knight Frank?
- Which client products and versions, Entra flows, network routes and MCP extension-key arrangements work end to end?
- Who owns the agent, server, SharePoint catalogue, approvals, support, audit and service operations? Which Research contact or process should receive user-reported data-quality issues?
- Is Agent 365 preview acceptable for a pilot, and can its public-endpoint requirement be met without weakening the approved security design?
- Which agent distribution and sharing settings give the intended pilot audience access without broadening access to Research data?
- Which roles may retrieve performance and access information through MCP, and what measures, detail level, data sources and privacy limits are approved?
