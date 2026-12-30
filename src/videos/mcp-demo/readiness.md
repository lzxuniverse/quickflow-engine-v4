# MCP deterministic delivery checks

- Compositions: `mcp` (1920×1080) and `mcp-Vertical` (1080×1920), 30fps.
- Duration: 26,729 frames / 890.97 seconds, including 724 closing frames; within the required 10–15 minutes. The complete natural narration exceeds the approximate 12-minute planning target.
- 35 contiguous scenes, 35 measured English voice clips, seven numbered chapters plus roadmap. All measured clips fit their assigned windows. Shared closing audio assets exist.
- 92 directed route checks and 50 scheduled window checks across both orientations, plus cue-boundary placement checks. Nodes, labels, annotations and projections pass deterministic overlap/bounds checks. Paths are orthogonal and avoid unrelated tiles/labels. Chat content fits above composers.
- TypeScript and Remotion bundling pass. Existing regression checks pass for reference artwork, platform palettes, packet/base geometry, activation, arbitrary projection owners, old preview behavior, Fiber null-target protection and responsive routing.
- Studio port 3000 and a new narration asset respond HTTP 200. Duration-specific playback recovery removes obsolete short preview ranges, disables looping and sets initial preview rate to 0.75×. No browser playback test was performed.
- The old `McpHowItWorks` composition remains unchanged. The original 60-second configuration and its original narration manifest are retained as a regression fixture.
- Sources and compatibility boundaries are in `research.md`. Full prompts, English transcript, subtitles and chapter markers are supplied locally and under `public/mcp/`.

No full-video render, AI visual review, publication or commit was performed. Visual quality remains for the owner to review in Studio. The canonical engineering playbook path is absent in this repository; the existing root rules and owner instructions were used.
