Owner-reviewed timing repair: `flow-result` uses projection `readableAt` to synchronize its real return path with "Three Ocean View rooms". `flow-approval` uses flow `timing` with phase `arrival` for "approve this exact offer". The shared compiler resolves measured audio words, preserves causal hops and uses per-message travel timing throughout rendering. Run `node scripts/check-narration-sync.cjs` for these two regressions; a pass is not whole-video publish approval.

## Shared presentation update — Cinematic Workflow v4 (2026-12-31)

Projection ownership now uses a bright source emitter, continuous luminous spine and local fan. Current concept artwork is preserved, with reference-derived contact-anchored scale, synchronized active motion and finite true-port receipt effects. Projected surfaces use brighter layered brand colors. Shared roadmap placement centers incomplete rows. Complete actor, label, platform-example row and group bounds clear the canonical progress footer, including portal entrances. Category-example brand marks never imply integrations; internal concepts have no inferred vendor marks. Route badges use measured whole-word lines, border-box bounds and protected rounded-route clearance. Bottom-left sample boilerplate is removed from both shared renderers; episode metadata and narration retain sample-data context.

Reference effects were reviewed read-only in the explicitly authorized source repository; hashes are in `references/concept-visual-style/effects-reference-review.json`. Brand asset provenance is in `public/assets/quickflow/brands/examples-provenance.json`. Run `npm run check:production` for deterministic presentation, geometry and state checks. No AI visual review or full-video render is part of these checks.

# MCP full production preview

## Owner correction — Cinematic Workflow v3

The 2026-12-31 screenshot feedback supersedes the earlier v2 implementation. No narration subtitles are burned into workflow, roadmap or build chapters; standalone SRT tracks remain. Keep native material color at full opacity even while inactive. Fit solid-alpha object bounds, clip each atlas cell explicitly, and keep substantially sized objects near the compressed-depth deck. Foundations and physical ports use the same transform. Group bounds include complete labels; group headers, annotations and projections participate in collision protection. Compact annotations belong beside their real route rather than in a detached reading corner. Local projection fans attach to the nearest facing window edge and mask unrelated actors/labels; never route a projection tether around the screen border. Preserve HUD, audio, explicit topology and chapter-latched activity.


## Cinematic Workflow v2 — 2026-12-31

Current reference: `references/concept-visual-style/1.png` through `4.png`. The shared engine now uses transparent layered subject artwork, metallic/glass objects on blue rhombus foundations, source-owned readable app windows, a user-interface-first Hook and progressive host/client/server explanation. Data scenes retain the real graph at left and give the returned answer a large reading surface. Landscape and portrait are authored independently. The canonical HUD and closing are retained.

`scripts/mcp_storyboard.py` authors this episode's stages and sample stay; the engine consumes generic presentation, orientation, group, focus and result contracts. Return paths include Hotel API; result cards wait for actual packet arrival. Inventory returns availability before it is shown. Search results say Not booked; reservation results use HB-2048 and two remaining rooms. Approval timing follows its dispatch/arrival cue. Earlier audio is reused byte-for-byte because narration has not changed.

Run `npm run check:production` for the combined readiness checks. Bundle with `npx remotion bundle src/index.ts --out-dir out/mcp-cinematic-v2-bundle`. Owner render commands are `npx remotion render src/index.ts mcp out/mcp.mp4` and `npx remotion render src/index.ts mcp-Vertical out/mcp-vertical.mp4`; agents must not execute these full-video commands.

The older proof described below is retained as provenance, not the active art target.

`mcp` and `mcp-Vertical` use the shared engine proof visual system documented in `docs/VISUAL_STANDARD.md`. The target is `references/drafts/mcp-style-proof-v1.png`. The migration also applies to legacy `WorkflowVideoScene` videos through shared icons, tiles, platform palettes, circuit materials, backgrounds and HUD typography.

`/mcp` and `/mcp-Vertical` now contain 35 audio-timed scenes, seven numbered chapters, a roadmap, the existing branded closing and an end screen: 26,729 frames at 30fps (14:50.97). Natural narration made the complete episode longer than the approximately 12-minute target; it remains within the engine's 10–15-minute production range. Initial Studio playback is 0.75×, with a duration-specific reset of old preview marks and looping. The timeline uses elapsed time.

The episode follows ChatGPT → MCP client → hotel MCP server → hotel API/system, with separate inventory, approval, resources and prompts details. Chapter activity latches across its constituent scenes and resets at the next chapter. Application windows are entity-owned, including custom tool inspectors, inventory, permissions and audit views. Landscape and portrait positions are compiled independently. Only the current flow annotation occupies its reserved reading region, while prior completed routes remain visible.

See [chapters](chapters.md), [transcript](transcript.md), [English subtitles](captions.en.srt), [three complete implementation prompts](build-prompts.md), [research](research.md) and [timing manifest](delivery.json). Downloadable companions are also under `public/mcp/`. The old 60-second fixture is retained as `mcpSequence60s.ts` with its original narration manifest; it is not registered as a public composition. `McpHowItWorks` is unchanged.

Rebuild inputs with `python scripts/author-mcp-production.py`; generate changed narration with the existing `generate-preview-narration.py` command; compile timing automatically through `mcpProduction.ts`; regenerate delivery files with `node scripts/deliver-mcp-production.cjs`. Check with `npm run typecheck` and `node scripts/check-mcp-production.cjs`. Bundle with `npx remotion bundle src/index.ts --out-dir out/mcp-production-bundle`.

Functional checks do not establish owner visual approval. No full-video render, publication or commit is performed by the agent.
