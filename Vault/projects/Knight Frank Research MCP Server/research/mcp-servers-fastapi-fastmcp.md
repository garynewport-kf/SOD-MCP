# MCP Servers, FastAPI, and FastMCP

## What is an MCP server?

The Model Context Protocol (MCP) is a standard way for an AI application to connect to external capabilities and information. An MCP server makes those capabilities available in a form an MCP client can discover and use.

An MCP server can expose:

- **Tools** — callable operations, such as searching for an index or retrieving a report.
- **Resources** — data the client can read, such as a catalogue or document.
- **Prompts** — reusable prompt templates offered by the server.

An MCP server does not contain the AI model. The AI application (the **host**) typically manages the conversation and model, while an MCP **client** in that host communicates with one or more MCP servers. The host decides when to use a server capability and presents the result in the conversation.

At a high level:

```mermaid
flowchart LR
    U[User] --> H[AI application / host]
    H --> C[MCP client]
    C <-->|MCP messages| S[MCP server]
    S --> D[API, database, or other data]
```

MCP defines how capabilities are described and called; it does not automatically provide authentication, authorization, data governance, or safe business logic. Those remain responsibilities of the application and its deployment.

## MCP and ordinary HTTP APIs

An ordinary REST API exposes routes such as `GET /indices/123`. A client needs to know the route, HTTP method, parameters, and response format.

An MCP server describes capabilities using MCP's protocol. An MCP client can discover available tools and their input schemas, then call a tool through MCP. For example, a server might provide a `find_indices` tool with a `region` input.

The protocols are related but not interchangeable: a regular FastAPI route does not become an MCP tool just because it returns JSON.

## Where FastAPI fits

[FastAPI](https://fastapi.tiangolo.com/) is a Python framework for building HTTP APIs. It is useful for REST endpoints, webhooks, and health checks. It is not, by itself, an MCP server implementation.

Example REST endpoint:

```python
from fastapi import FastAPI

app = FastAPI()


@app.get("/indices/{index_id}")
async def get_index(index_id: str) -> dict[str, str]:
    # Demonstration response; replace with an authorized data lookup.
    return {"index_id": index_id, "status": "example"}
```

Run this example with:

```console
uvicorn app:app --reload
```

A normal HTTP client can call `/indices/{index_id}`. An MCP client cannot discover or call that endpoint as an MCP tool without an MCP server or adapter.

## Where FastMCP fits

FastMCP is a framework for defining and running MCP servers with Python decorators. The example below uses the `FastMCP` class included in the Python MCP SDK. It exposes a `find_indices` tool that returns demonstration data:

```python
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("Research indices")

_demo_indices = [
    {"name": "PCL All Prime", "region": "London"},
    {"name": "POL All Prime", "region": "Outer London"},
]


@mcp.tool()
def find_indices(region: str) -> list[dict[str, str]]:
    """Find demonstration indices for a region."""
    return [
        row for row in _demo_indices
        if row["region"].casefold() == region.casefold()
    ]


if __name__ == "__main__":
    mcp.run(transport="stdio")
```

The `@mcp.tool()` decorator registers the function as an MCP tool and uses its name, type annotations, and docstring to help describe its interface. The server's host application can discover and call it through MCP. The sample data is illustrative and should be replaced with a validated data-access layer.

The example uses **stdio**, commonly used when an MCP host starts a local server process. For a remotely hosted server, use an HTTP transport supported by the MCP SDK (commonly Streamable HTTP) and configure the server and client for the same transport. Transport setup and APIs can vary by SDK version.

There is also a separately distributed `fastmcp` Python package. Check which package and version a project uses before copying imports or transport configuration; examples for one package may not apply to the other.

## Using FastAPI and FastMCP together

They solve different parts of an application and can coexist:

- FastAPI can expose conventional HTTP routes for web apps, integrations, or operational checks.
- FastMCP can expose selected application capabilities to MCP clients.
- Both interfaces should call shared business logic rather than duplicate data-access rules.
- An MCP HTTP transport may be hosted alongside an ASGI application when the MCP SDK version supports that arrangement. Follow that SDK's integration instructions; do not treat an arbitrary FastAPI route as an MCP endpoint.

Whether to run one combined application or separate services depends on deployment, security boundaries, and the supported transport. In either design, validate inputs and enforce authorization in the server-side application, not only in the AI prompt.

## Choosing an approach

| Need | Suitable starting point |
|---|---|
| An HTTP API for web or service clients | FastAPI |
| Tools, resources, or prompts discoverable by MCP clients | FastMCP |
| Both REST endpoints and AI-client integration | FastAPI and FastMCP, sharing the same application/domain logic |

## Security and operational notes

- Expose only the tools and data users are authorized to access.
- Validate tool inputs and apply the same data-access rules used by other application interfaces.
- Treat model-generated tool arguments and returned content as untrusted input.
- Avoid exposing arbitrary database queries, filesystem access, or privileged operations as tools.
- Decide how the MCP client authenticates to a remote server; MCP alone does not grant application authorization.
- Log and monitor server activity without logging secrets or unnecessary sensitive data.

## Related project

The [Knight Frank Research Server Solution Overview Document](../README.md) records the source brief's use of MCP, FastAPI, and FastMCP. It also notes which implementation details were not specified in that brief.
