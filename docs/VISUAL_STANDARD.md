# QuickFlow proof visual system

Primary target: `references/drafts/mcp-style-proof-v1.png`.

## Shared implementation

- `proofStyle.ts`: navy canvas, saturated jewel colors, glossy tile and pill materials. No diagram positions.
- `ProofArtwork.tsx`: source viewports for exact approved user, ChatGPT, connector, hotel, room-data tiles/objects and warm room image; a 24-subject technical atlas supplies the remaining icon library. Raster source art stays separate from live English labels and data.
- `WorkflowSubjectTile.tsx`, `QuantumIcon.tsx`, `WorkflowNodeCard.tsx`: one artwork family for architecture and legacy video configurations. `VividSubjectIcon`, `ReferenceSubjectIcon`, `SculptedSubject` are compatibility adapters; rejected manual SVG and procedural subject drawings are removed.
- `ProjectionWindowFrame`, `RadialPlatformWindow`, `PlatformMockup25D`: glossy colored rims, native dark surfaces, clear interaction and vivid status/data. All 15 platform palettes default to dark. Platform-specific body layouts remain distinct.
- `HolographicProjection`, `CalloutCard`: entity-owned activation, energy source, reconstruction scan and static reading hold. Mask legacy projection beams around nodes/labels.
- `CircuitEdge`, `SequenceWorkflowScene`: semantic directional traces and light packets; cyan request, violet tool call, emerald result. Never connect neighbors merely because they are nearby.
- `WorkflowVideoScene`, `Style2HudOverlay`: shared navy background without grid, sculpted note art, readable sans-serif titles. Branded closing sequences retain existing authored animation and audio.

## Content and orientation

No node-count cap or fixed row/radial arrangement. Preserve each episode's authored graph, chapter expansion, messages, narration and timing. Existing geometry engines protect complete labels and concurrent projection footprints in separately authored landscape and portrait layouts. A shrunken landscape video cannot guarantee all small text is readable on a phone; native portrait composition and focused chapter framing remain necessary.

## Asset provenance and limits

The runtime proof is copied byte-for-byte from the owner-selected source. Technical atlas generated once with built-in image generation, using that source as reference, with a 6-column by 4-row grid. No external platform screenshots or paid asset libraries are required. Viewport extraction happens in SVG at runtime; files are not destructively edited. Raster objects have finite source resolution, so arbitrary extreme zoom is not supported as lossless vector artwork. New subject artwork must follow the same material/color standard.

## Verification boundary

Run typecheck, asset/artwork coverage checks, both geometry suites and Studio playback/canvas regressions. A Remotion bundle verifies project packaging. These checks establish functional readiness only, not screenshot fidelity, visual approval or successful full-video rendering. Do not run AI visual QA or full-video renders.

## Application window revision 2

ChatGPT and hotel windows use a 680-unit artboard, with a single SVG viewport scale for chrome and content. Browser controls, 76-unit brand header, source header marks, avatar/message bubble, pill composer/send control and inset photo/price result card retain their proportions when a projection is resized. Small-window modes no longer replace these controls with thinner generic widgets or remove the hotel image. Both architecture and legacy platform entrypoints share these windows. The engine measures complete prompts against available body height above the composer; room counts, prices and confirmation IDs remain live content. This is an implementation correction based on owner-supplied screenshots, not an AI visual approval.
