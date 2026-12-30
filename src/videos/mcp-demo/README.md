# MCP full production preview

`mcp` and `mcp-Vertical` use the shared engine proof visual system documented in `docs/VISUAL_STANDARD.md`. The target is `references/drafts/mcp-style-proof-v1.png`. The migration also applies to legacy `WorkflowVideoScene` videos through shared icons, tiles, platform palettes, circuit materials, backgrounds and HUD typography.

`/mcp` and `/mcp-Vertical` now contain 35 audio-timed scenes, seven numbered chapters, a roadmap, the existing branded closing and an end screen: 26,729 frames at 30fps (14:50.97). Natural narration made the complete episode longer than the approximately 12-minute target; it remains within the engine's 10–15-minute production range. Initial Studio playback is 0.75×, with a duration-specific reset of old preview marks and looping. The timeline uses elapsed time.

The episode follows ChatGPT → MCP client → hotel MCP server → hotel API/system, with separate inventory, approval, resources and prompts details. Chapter activity latches across its constituent scenes and resets at the next chapter. Application windows are entity-owned, including custom tool inspectors, inventory, permissions and audit views. Landscape and portrait positions are compiled independently. Only the current flow annotation occupies its reserved reading region, while prior completed routes remain visible.

See [chapters](chapters.md), [transcript](transcript.md), [English subtitles](captions.en.srt), [three complete implementation prompts](build-prompts.md), [research](research.md) and [timing manifest](delivery.json). Downloadable companions are also under `public/mcp/`. The old 60-second fixture is retained as `mcpSequence60s.ts` with its original narration manifest; it is not registered as a public composition. `McpHowItWorks` is unchanged.

Rebuild inputs with `python scripts/author-mcp-production.py`; generate changed narration with the existing `generate-preview-narration.py` command; compile timing automatically through `mcpProduction.ts`; regenerate delivery files with `node scripts/deliver-mcp-production.cjs`. Check with `npm run typecheck` and `node scripts/check-mcp-production.cjs`. Bundle with `npx remotion bundle src/index.ts --out-dir out/mcp-production-bundle`.

Functional checks do not establish owner visual approval. No full-video render, publication or commit is performed by the agent.
