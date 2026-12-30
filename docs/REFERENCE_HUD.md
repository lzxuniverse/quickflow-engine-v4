# Source-backed video HUD

The owner authorized exact reuse of four elements from `quickflow-engine-new`: channel name, progress bar, chapter title and scene title. `src/engine/ReferenceVideoHud.tsx` adapts the source `style2/scene.tsx` chrome and directly reuses its existing `ChannelName`, `CanonicalHeadline`, `ChapterProgress`, stage timing and typography components. The source repository is not a runtime/build dependency. Local dependency and artwork hashes are recorded in `src/engine/reference-hud-manifest.json`.

| Element | Canonical 1920×1080 source behavior |
|---|---|
| Channel | Original owner PNG, original crop `(75,250,2020,240)`; X72/Y32, width250, opacity1. Visible after45 frames at30fps. Underline reveal starts at1.55s, lasts0.6s; sweep starts at2.05s, lasts1.05s. Global clock prevents replay at scene boundaries. |
| Chapter | Right anchor1848, baseline55; cyan `#22D3EE`, 24px/600. Counter baseline30, 16px/500. Source body typography and entrance group. |
| Scene | Canonical geometric display paths, flat treatment, X72/Y96, fixed cap size40, width1760, height140, up to2 lines, left alignment. Source fixed-size fitting and entrance group. |
| Progress | Source `ChapterProgress`: centered96px segments with20px gaps, centerY1031. Completed8px, current12px, upcoming6px. Shared magenta/violet/cyan gradient follows actual painted progress. Current fill uses elapsed chapter fraction, with source track and border; no triangular playhead. Source footer scrim startsY995. |

Landscape metrics match source geometry. Portrait uses native40px scene type, 24px chapter type,250px wordmark and72px edge anchors, with its own available text width. The source footer moves to the native bottom and retains96px segment dimensions when they fit; only an overly wide progress group is uniformly fitted. It does not rescale the whole landscape canvas into portrait.

`SequenceWorkflowScene` uses the same HUD for workflow, roadmap and implementation scenes. `Style2HudOverlay` delegates these four elements to it for legacy videos and groups consecutive captions by chapter. Caption/narration data, actor artwork, explicit connections and closing media remain separate. Three long MCP scene headings were shortened to retain the source fixed40px size in portrait; narration and chapter timings did not change. Projection bounds and diagram reading regions were adjusted to clear the source title lane. The subtitle/footer text stays clear of the progress segments.

Deterministic checks: `node scripts/check-reference-hud.cjs`, `node scripts/check-mcp-production.cjs`, and `npm run typecheck`. The HUD check verifies source hashes, geometry, markup, timing and title fits for both orientations. These checks do not establish visual approval; the owner reviews appearance. No full-video render or visual QA is required.
