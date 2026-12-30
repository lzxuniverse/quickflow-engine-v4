# Isometric subjects, signal motion and balance

Owner request, 2026-12-30: reference block/base construction and connection motion in `quickflow-engine-new`, keeping production changes in the active repository. No other repository was modified.

## Reuse and provenance

Existing local `style2/IsoPlatform.tsx` and `style2/activity.ts` already implement the layered foundation and receipt mechanics found in that reference. Reuse them rather than creating another base renderer. `subjects/ActorArtwork.tsx`, `actorAssemblies.tsx`, `actors.ts` and `isometric.tsx` were copied from the expressly named reference. Imports are local; `subjects/tokens.ts` adapts existing local material helpers and supplies colored actor accents. No external repo or generated-image directory is required at runtime.

## Shared contract

`IsometricSubject` places semantic physical artwork above a layered rhombus foundation. Geometry comes from functional responsibility (`human`, `ai-model`, `mcp-client`, `mcp-server`, `booking-system`, `database`, etc.), independently of display labels and graph layout. `QuantumIcon`, compatibility icon entrypoints, architecture nodes and legacy nodes share the semantic artwork family. Rounded icon cards and the generated toy atlas are retired from active rendering.

Idle artwork stays still. Active artwork has a small bounded lift/scale/glow using the composition clock; the plinth, labels and ports do not move. `SubjectReceipt` identifies the true target and arrival frame. It triggers one finite perimeter flash and an inward port pulse, never an invented operation or endless receiving loop.

`subjectGeometry.ts` and `style2/IsoPlatform` use the same physical sidewall anchors. Routing chooses unobstructed side ports, protecting full tile and label bounds. `SignalPacket` uses a dimensional glass-data parcel. `routePolyline` provides a common rounded path and constant arc-length sampler; `routeSegmentD` keeps the leading light on that same curve. Legacy and architecture edges use these primitives. An invalid visibility-grid endpoint is rejected instead of creating a diagonal shortcut.

`workflowGraphLayout` horizontally centers the complete authored graph and labels, independently of projection state, and protects footer clearance. Current `/mcp` landscape spacing was adjusted to give the hotel inventory its own gap. Portrait positions remain independently authored. Topology, actual requests/results, narration and timing are preserved.

## Deterministic checks

`check-isometric-motion.cjs` covers quiet/active poses, finite receipt and input pulse, physical port identity, rounded packet travel, and complete-graph centering in both orientations. Existing architecture/legacy geometry and narration checks remain required. Passing these checks establishes functional readiness; the owner evaluates visual quality. No AI visual QA or full-video render is performed.

## Owner correction: contact, identity and activation

`MarketSubjectArtwork` uses the actual ChatGPT and MCP silhouettes copied from the explicitly authorized reference repository. A luminance/alpha mask removes white source badges; visible colors are emerald for ChatGPT and cyan/violet for MCP. Human, hotel and inventory subjects use substantial, colorful recognizable forms with a common 140-unit contact baseline, replacing the small generic chip/gate diagrams. Technical internals retain functional assemblies. The nested 0.8/0.76 artwork scales were removed.

`subjectMotionAt` supplies the same global phase and pixel displacement to every active icon. The only actor-specific timing is its short activation ease. The deck and ports remain fixed, and legacy node entrances no longer scale independently of connections.

`chapterActivation` compiles the earliest dispatch, arrival, narration alias word timestamp or explicit cue for each actor within each chapter. Initial state is inactive; once triggered, it remains active until the chapter ends. Popup visibility never activates or deactivates a subject. Chapter boundaries reset activity. Both architecture and legacy renderers use the same timing rules.

Architecture authoring coordinates now identify physical signal baselines, rather than centers of differently sized icon boxes. This prevents little vertical steps between same-row plinths. Forward, reverse and background paths use one canonical cached route per endpoint pair. Regression checks compare route samples, same-row physical port heights, synchronized motion and supplied narration timestamps.

## Current override: use reference assemblies directly

The owner rejected the uniform icon-in-a-box design. `MountedSubjectArtwork` and its invented carrier/base ratios were removed. Do not restore them.

`ReferenceSubjectArtwork` now renders the actual functional assemblies from `quickflow-engine-new`: human, layered AI model, MCP client/server, booking system, database and the other semantic families. ChatGPT and MCP display identities map to application-client/MCP-client functional artwork, while labels and projected native app UIs preserve platform identity. `ActorArtwork.tsx`, `actorAssemblies.tsx` and `actors.ts` were verified byte-for-byte equal to the authorized reference; hashes are recorded in `subjects/reference-manifest.json`. The local `isometric.tsx` only adapts its appearance import.

Artwork uses the same `IsoNode` formula: shared qf4 foundation dimensions (260×230, fitted uniformly inside the current node footprint), reference composition-clock activity pose, and `scale(width/200, height/220)` normalization. The artwork and foundation share the same local origin. There is no per-entity carrier or manually chosen logo-to-box ratio. Existing ports, routes, labels, popup placement and chapter activation remain separate from artwork.

Deterministic tests require the reference adapter/normalization, compare its pose directly with the reference activity function, and reject generic carrier markup. These checks establish source/formula consistency, not owner approval of rendered visual quality.

## Supplied screenshot profile: qf4

The latest owner screenshots identify qf4's native block dimensions (260×230), pink AI application (`client`), blue MCP client, orange MCP server, cyan API gateway, green hotel, amber adapter and lime authorization assembly. The previous wrapper had used different dimensions, per-episode base colors and glow intensity despite copying the assembly shapes. `referenceBlockStyle.ts` replaces those differences with the source profile, including the cyan `#56CFFF` platform/glow, source idle/active opacity and matching full-block frame. Ports derive from this same frame.

`SubjectIdentityRow` supplies the source-style line below the label for authored identity marks, using 36-unit marks and 12-unit gaps. ChatGPT/MCP white source variants are masked into colored silhouettes to preserve the owner's no-white-icon rule. No undeclared hotel/vendor integrations are added. The graph reserves row height in label bounds and retains independent portrait layout.

The complete reference block is uniformly fitted into each current layout node. This preserves the internal reference design proportions; it is not a claim that every screenshot's final screen scale or scene-specific camera composition is identical. The owner remains responsible for visual approval.
