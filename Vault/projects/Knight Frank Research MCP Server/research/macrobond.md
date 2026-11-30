# Macrobond

> **Internal only — not for distribution or use outside Knight Frank.**
>
> Public-source overview reviewed 24 November 2026. Knight Frank's Macrobond agreement, subscriptions, and underlying source licences have not been reviewed. This is not a legal or licence determination.

## Who are they?

[Macrobond](https://www.macrobond.com/) provides a macroeconomic research and analytics platform. It brings together economic and financial time-series data from multiple sources and provides tools for discovery, analysis, visualisation, and delivery to other systems. Its [data page](https://www.macrobond.com/platform/data) describes public, institutional, and private data sources.

## What information do they supply?

Macrobond describes structured historical and point-in-time time series, metadata, source information, and revision history. The categories on its [data page](https://www.macrobond.com/platform/data) include:

- Labour-market and national-accounts data.
- Business statistics, surveys, and leading indicators.
- Balance-of-payments and ESG data.
- Financial and other macroeconomic series.

Its catalogue contains data from many underlying publishers; the rights and availability of individual series may differ. The public catalogue description does not establish which series Knight Frank licenses.

## Access and MCP

- Macrobond advertises [data feeds](https://www.macrobond.com/platform/data) for delivery by API or cloud data platforms and an [AI Data Feed](https://www.macrobond.com/platform/ai-data-feed) for AI and LLM workflows. It describes the AI Data Feed as specifically licensed for those workflows.
- The project brief says Knight Frank Research indices are available internally via Macrobond or SQL Server and identifies Macrobond as an example of a provider marketing an MCP server. It does **not** identify the Research MCP server's runtime data source, confirm a connection to a Macrobond MCP service, or specify which Macrobond products Knight Frank licenses. See the [project SOD](../README.md).
- Macrobond can be a distribution platform for data from other owners. Availability on Macrobond does not by itself establish ownership of an index or permission to redistribute it through a different service.

## Restrictions and licensing

### Publicly documented restrictions

Macrobond's [website terms](https://www.macrobond.com/terms-and-conditions) apply to its website; they restrict copying or distributing website content without prior written permission and prohibit automated scraping. These website terms are not a substitute for the subscription, data-feed, or API agreement. They also state that additional terms may apply to services.

Macrobond's [additional data-provider terms](https://help.macrobond.com/legal/legal-data-providers-additional-terms-and-conditions/) state that some third-party providers impose pass-through terms on customers. The published examples below apply only where the relevant provider's data and terms apply:

| Underlying source | Example in Macrobond's published provider terms |
|---|---|
| FactSet | The listed terms limit data access to authorised users; redistribution to downstream applications or databases may require a separate order form and additional fees. The page also distinguishes FactSet Connector and API terms. |
| FTSE | The listed terms permit internal viewing and restrict other uses, including making data available in an application or to the public. |
| STOXX and DAX | The page says index information is limited to internal use from 1 April 2026, with a separate licence available for external uses. |

These are **source-specific examples**, not general restrictions on Macrobond's entire catalogue or confirmed restrictions on Knight Frank Research indices. Read the original provisions and applicable agreements before drawing conclusions about a particular series.

Macrobond's [data page](https://www.macrobond.com/platform/data) says its Data Feed products are governed by an Acceptable AI Use Policy. That page does not set out the policy's detailed terms; obtain the applicable version rather than assuming what it permits or prohibits.

### Rights to confirm before use

Ask the contract owner, legal team, and Macrobond account team to identify the relevant subscription, data-feed terms, AI policy, and upstream provider terms for each dataset. Confirm:

- Which users, affiliates, data sources, and series are entitled to access.
- Whether a supplier-operated AI feed, MCP access, or a separately built MCP server is covered.
- Whether API extraction, automated processing, internal applications, caching, and retention are permitted.
- Whether data may be sent to a third-party AI provider or used for retrieval, model training, or fine-tuning.
- Rules for redistribution, external publication, derived data, attribution, volume, and deletion at expiry.

Until confirmed, these are **open questions**, not established restrictions in Knight Frank's contract. Do not expose third-party series through the Research MCP server solely because they can be viewed in Macrobond.

## Sources

- [Macrobond: homepage](https://www.macrobond.com/)
- [Macrobond: Data](https://www.macrobond.com/platform/data)
- [Macrobond: AI Data Feed](https://www.macrobond.com/platform/ai-data-feed)
- [Macrobond: Website Terms of Use](https://www.macrobond.com/terms-and-conditions) — page dated 10 July 2025.
- [Macrobond: Data Providers' Additional Terms and Conditions](https://help.macrobond.com/legal/legal-data-providers-additional-terms-and-conditions/) — page states it was last updated 25 September 2025; terms can change.

[Back to the project SOD](../README.md) · [Oxford Economics](oxford-economics.md)
