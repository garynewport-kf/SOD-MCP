# SOD-MCP

I dump raw stuff into `/raw`. AI turns it into clean notes in `/wiki`. That's it.

## Folders

- `/raw` — anything I capture: notes, PDFs, screenshots, links
- `/wiki` — clean notes written by AI
- `/projects` — active work, one folder per project, each with its own README
- `/archive` — processed `/raw` files land here so I can see what's been handled

## The Loop

1. Write or drop anything into `/raw`.
2. Run an AI agent with the prompt in `translate.md`.
3. Read the updated `/wiki`.

The whole folder is a git repo, so nothing is ever lost.

# Goals

- [ ] Make the approved Knight Frank Research indices available to internal users through MCP-capable AI environments. See the [developer and business-user access addendum](projects/Knight%20Frank%20Research%20MCP%20Server/architecture/mcp-access-addendum.md).
- [ ] Keep access limited to approved, current Research data. See the [proposed Research data validation](projects/Knight%20Frank%20Research%20MCP%20Server/architecture/azure-mcp-sql-architecture.md#data-and-interface-design) and [access-control procedures](projects/Knight%20Frank%20Research%20MCP%20Server/architecture/azure-mcp-sql-architecture.md#security-operating-procedures); these remain to be agreed.
- [ ] Provide role-restricted MCP access to service performance and access information, once eligible roles, report content and privacy boundaries are approved.
- [ ] Support Research and editorial work such as market commentary and newsletters.

# Confirmed

James Pryor, Senior Analyst in Innovation Analytics, clarified the following:

- Server purpose: proof of concept for internal users, serving Knight Frank-generated, public-facing Research indices.
- Data pipeline: daily Azure / Databricks-hosted jobs migrate Parquet files from Azure Databricks to Azure Blob Storage; the same data is also migrated to Macrobond through an existing process.
- Interfaces: the supplied HTTP URLs use `getAvailableIndices` and `getIndex`; the earlier description named the catalogue route `getMetadata` and MCP tools `Get metadata` and `Get index`. Confirm whether these names refer to the same capabilities.
- Dataset approval: Liam Bailey, Adem Certel, and other Research / Modelling & Intelligence members as needed.
- Support and development: James Pryor and Toby Merritt, and more broadly the Modelling & Intelligence Department. IT / infrastructure issues may be escalated to Solution Architecture when necessary; confirm the escalation route.
- No external / third-party data is delivered by this server. Supplier assessments, agreements, and third-party data licensing are out of scope.

Adem Certel clarified on 26 November 2026 that there are no additional, project-specific audit requirements beyond what is normally collected to monitor access or diagnose issues. Existing logging coverage and settings remain unverified.

Delivery planning clarification (26 November 2026): after the proposed To-Be design is signed off, use the standard project delivery structure. The project lead and Research team management must approve the delivery timeframe and costs. The named project lead, delivery estimates and sign-off are not yet confirmed.

The user reports 250 indices as of 26 November 2026; the catalogue size can change over time.

See the [Solution Overview Document](projects/Knight%20Frank%20Research%20MCP%20Server/README.md) and its [MCP, FastAPI, and FastMCP explainer](projects/Knight%20Frank%20Research%20MCP%20Server/research/mcp-servers-fastapi-fastmcp.md).

# Open Tasks

- [x] Clarify that Research teams own data quality, the app surfaces published data without quality checks, and any data-quality issues should be directed to the Research team.
- [x] Address internal-user authentication and authorization and AI client / transport validation in the to-be design: [security procedures](projects/Knight%20Frank%20Research%20MCP%20Server/architecture/azure-mcp-sql-architecture.md#security-operating-procedures) and [transport decision](projects/Knight%20Frank%20Research%20MCP%20Server/architecture/azure-mcp-sql-architecture.md#hosting-and-transport-decision). Implementation and client validation remain unverified; observed settings are recorded in the [security assessment](projects/Knight%20Frank%20Research%20MCP%20Server/README.md#authentication-and-authorization-assessment).
- [ ] Verify that existing or planned standard access and diagnostic logging is in place and adequate; confirm its coverage, retention, access and routing.
- [x] Document the observed Azure implementation in the [as-is assessment](projects/Knight%20Frank%20Research%20MCP%20Server/architecture/azure-mcp-as-is.md) and proposed [to-be operating and reporting procedures](projects/Knight%20Frank%20Research%20MCP%20Server/architecture/azure-mcp-sql-architecture.md#reporting-alerting-and-audit-procedures). The as-is assessment is a 25 November 2026 snapshot; data and client paths, network and notification routes, monitoring and recovery remain partly unverified. To-be procedures require agreement.
- [x] Replace POC usage and benchmark measures with cited industry-practice service indicators in the [Solution Overview](projects/Knight%20Frank%20Research%20MCP%20Server/README.md#industry-practice-service-objectives-and-acceptance-measures). No universal numeric targets apply; agree service-specific objective values after project approval.
- [ ] Define the role groups, performance metrics, access information, data sources, and detail level available through the proposed MCP reporting capability.
- [ ] Confirm operating escalation arrangements. After To-Be design sign-off, prepare delivery phases using the standard project structure and obtain timeframe and cost approval from the project lead and Research team management.

# Deferred until project approval

After project approval:

- Confirm the current deployment state, proposed To-Be sign-off, named project lead, and primary accountable individual. James Pryor and Toby Merritt / the Modelling & Intelligence Department were identified for ongoing support, but not a single accountable owner. This is a project follow-up, not a task for this document.
- Agree workload-specific service objective values, measurement windows, service hours, forecast load, and recovery objectives with the accountable project and service owners.

# Complete
Documentation is considered complete when the source inventory, architecture, processes, and business rules have been reviewed and remaining gaps are explicitly recorded.

# Publishing

The Vault is published with MkDocs and GitHub Pages.

## Local preview

Install Python and the dependencies in `requirements.txt`, then run:

```powershell
python -m pip install -r requirements.txt
python -m mkdocs serve
```

Open the local address shown by MkDocs, normally `http://127.0.0.1:8000`.
The Research MCP POC page links to a Research Explorer that calls the supplied HTTP APIs. Browser use requires the API owner to allow the site's origin and confirm access controls.

## Local webserver container

After generating the SOD Word download in the `site` directory, rebuild and deploy the wiki with:

```powershell
.\scripts\deploy-local.ps1
```

The script builds the wiki in a temporary directory, copies it into `site` without removing the generated SOD Word download, then deploys it to `C:\Source\Repos\WebServer\sites\SOD-MCP`. It verifies the homepage, solution overview, and both Word downloads over HTTP. Start the existing webserver container separately if it is not running. The script does not generate the SOD Word download, restart the container, or remove old files from the destination.

## GitHub Pages deployment

The workflow in `.github/workflows/deploy-docs.yml` builds the site on pushes to the `master` branch and deploys it through GitHub Pages. In the GitHub repository settings, set **Pages > Build and deployment > Source** to **GitHub Actions**.

The workflow also exports the current Solution Overview Document to Word, including its diagrams, using `Vault/templates/SOD - Solution Overview Document - Template.docx` for Word styles and page layout. It publishes the document next to the overview page. Download it from **Download SOD** in the header or from the overview page. The download is generated by the workflow and is not available in a normal local MkDocs preview. Unchanged exports are cached using the overview, both Azure infrastructure SVGs, Word template, workflow, and Pages URL; changes to these inputs trigger a fresh export. Rendering is retried once on timeout and fails the build if it cannot complete.

The repository must have a GitHub remote configured before it can be pushed. The workflow publishes the pages listed in `mkdocs.yml`; raw captures, archive files, prompts, and agent instructions are excluded from the generated site.