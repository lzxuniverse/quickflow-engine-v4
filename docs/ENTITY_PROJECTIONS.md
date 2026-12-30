# Entity-owned platform projections

Every diagram block can own a projection. Entity IDs, subject icons and geometric layout do not select or limit this capability. A real app/tool should be illustrated with its recognizable colorful dark UI and the chapter's actual messages, actions and data. An internal concept can have an authored detail view without pretending it is a commercial application. Capability is optional and chapter-specific; it does not force all windows to open simultaneously.

## Authoring

`ProjectionCue` now uses the shared `EntityProjectionCue` contract, with these content kinds:

- `chat` and `hotel`: compatibility presets for the current proof-style windows.
- `platform`: any existing `PlatformMockupKind` (ChatGPT, Gemini, Claude, GitHub, Shopify, PostgreSQL, Cursor, Antigravity, Stripe, Gmail, Sheets, Airtable, Booking and explicit internal inspectors).
- `application`: a declarative `ApplicationProjection` with the real application's title, brand accent, optional domain, and table/editor/inbox/dashboard/form content. This supports additional platforms without hardcoded actor branches. Authors supply the platform-specific structure and real scenario data; the engine does not claim every generic layout exactly reproduces every product.
- `detail`: an explicitly authored technical explanation, with no invented application identity or browser controls.

Every cue specifies its `entity` and content. `start`/`end` are chapter-relative. Different entities may open windows concurrently; competing cues for the same entity are deduplicated by the existing solver. Platform identifiers can be inherited from `SequenceActor.platform` or its default projection content. Missing identifiers, missing application definitions, invalid table columns and out-of-chapter times fail explicitly instead of falling back to hotel UI.

An actor may declare defaults and activate them from the existing signal/audio event:

```ts
{
  id: 'payments', label: 'Payments', role: 'Payment status',
  subject: 'connector', semanticActor: 'payment-system', color: '#A58BFA',
  platform: 'stripe',
  projection: {
    when: 'activation', durationFrames: 150,
    content: {
      kind: 'platform', status: 'Payment received',
      prompt: 'Check the current payment.', answer: 'Payment received.'
    }
  }
}
```

Set `when: 'authored'` to retain defaults but open only through a chapter cue. Explicit chapter cues override automatic generation for that entity. Do not invent a projection/platform for actors without authored content. Projection timing is separate from latched block activity.

A custom inventory application can be shown through `kind: 'application'`, with `application: {id:'inventory', title:'Hotel inventory', accent:'#34DBB0', layout:'table', columns:['Room','Available'], rows:[['Ocean View','3']]}`. Name a real vendor only if that vendor is established by the episode inputs.

## Rendering and placement

`entityProjectionCues` resolves per-actor defaults, authored cues and optional activation-triggered windows. `EntityPlatformWindow` dispatches the shared renderers. `HolographicProjection` supplies entity-anchored energy, scan and stable hold for all content kinds. Existing adaptive placement and collision checks remain shared. If a dense chapter has no readable room for a window, author a focused chapter/layout or change cue timing; never cover neighboring blocks or shrink text indefinitely.

Legacy `WorkflowNodeDef`/`CalloutDef` already accept platform ownership on any node. Their platform UIs remain shared. The older radial compatibility renderer now also uses the generic dispatcher. Current `/mcp` narration, cues and duration are preserved; no arbitrary new platform was invented for its internal blocks.

## Verification

`node scripts/check-entity-projections.cjs` tests all 15 known platform renderers, seven entity owners in both orientations with available layout space, an activation-triggered Stripe owner with an unrelated ID, authored override, custom application data, missing-platform rejection and activation persistence after window closure. These are deterministic capability tests, not visual approval.
