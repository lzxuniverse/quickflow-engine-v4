# MCP research and editorial boundaries

Rechecked against official documentation on December 31, 2026 for the Cinematic Workflow v2 revision.

- [Current specification](https://modelcontextprotocol.io/specification/latest) resolves to revision **2026-07-28** at this check. The existing stateless/discovery narration therefore remains applicable to the technical example.
- [Official SDK directory](https://modelcontextprotocol.io/docs/sdk): SDKs adopt protocol revisions on their own schedules. No hotel MCP SDK is installed or executed by this Remotion episode; the three companion prompts require the implementer to verify, pin and disclose actual supported SDK versions rather than invent a shared version.
- [OpenAI custom MCP server guide](https://developers.openai.com/api/docs/guides/custom-mcp-server) documents custom read/write tools, installation and workspace constraints. Its authentication guidance also references initialization; do not present this illustrative 2026-07-28 diagram as a verified wire capture of ChatGPT.
- Editorial angle remains owner-assigned: a familiar room search followed by explicit approval and booking. No current viral/trend ranking is claimed or used to replace this requested example.

- [MCP 2026-07-28 changes](https://modelcontextprotocol.io/specification/2026-07-28/changelog): stateless requests, request metadata, `server/discover`, required `resultType`. The video does not teach the older initialization handshake as the current revision.
- [MCP architecture](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture): host, client and server responsibilities.
- [Server concepts](https://modelcontextprotocol.io/docs/2026-07-28/learn/server-concepts): tools, resources and prompts.
- [Architecture specification](https://modelcontextprotocol.io/specification/2026-07-28/architecture/index): protocol boundaries and transports.
- [OpenAI custom MCP servers](https://developers.openai.com/api/docs/guides/custom-mcp-server): ChatGPT read/write tools, installation and workspace constraints, confirmation settings. Product documentation can refer to older protocol operations; the illustrative technical example is explicitly revision 2026-07-28 and is not presented as a captured ChatGPT wire trace.

The hotel, room inventory, messages and booking are fictional fixtures. A connected app is assumed; an ordinary unconnected chat cannot inspect this inventory. Search does not reserve. Host approval, account authorization and hotel business validation are distinct checks. Inventory transactions, deduplication and checking an unknown business outcome belong to the implementation, rather than being automatic MCP guarantees.

Fixture: two adults, July 10–13, 2027, three nights at $80/night, $240 total with no additional charges in this example. Three matching rooms initially; two after the successful `HB-2048` booking. Failure chapters are independent alternative outcomes, not additional mutations of the successful reservation.

Implementation prompts require checking and pinning the actual official SDK version and supported protocol revision. They do not promise every SDK or ChatGPT deployment already implements the same revision. The prompts request mock data and local tests, not a real booking or deployment.
