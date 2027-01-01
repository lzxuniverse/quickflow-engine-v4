# MCP — Independent 10-minute visual demo

Historical brief: the radial overview design below was rejected by the owner. The later owner-requested one-minute experiment and current diagram/projection direction are documented in `README.md`, using `visual-style.png` as the primary reference. Do not implement this older radial plan as the current approved design.

Status: storyboard and production specification; no rendered video or new audio is claimed.
Owner request: create a separate `mcp` experiment, not a revision or copy of an existing demo.
Owner override (2026-12-31): the old-engine playbook is not a prerequisite in this repository. Use AGENTS.md, the approved storytelling and `references/concept-visual-style/1.png` through `4.png`. The radial design below remains historical.
The owner-requested working title is `mcp`; do not invent a sequential production ID.

## Audience and promise

An everyday traveler asks ChatGPT to find a hotel, sees real availability returned, approves a specific offer, and receives a reservation. Explain MCP through that visible cause and effect. This is an illustrative integration using fictional hotel data, not a claim that every ChatGPT account or booking provider supports this workflow out of the box. A compatible ChatGPT integration and a configured hotel connector are prerequisites.

All on-screen text, narration and implementation prompts are English. Narration must be newly written for this episode and actually present before delivery; silence and stretched static scenes are not acceptable substitutes.

## Stable overview: one center, four satellites

| Identity | Role | Recognizable object | Story |
| --- | --- | --- | --- |
| MCP connection | Center; connection standard used by the integration | Sculpted cyan/violet connector joining two matching pieces | Carry supported requests and structured results |
| You | Satellite; person | Colored traveler miniature and suitcase | Ask, choose and approve |
| ChatGPT | Satellite; application | Native-green dimensional chat object | Understand the request and explain returned information |
| Hotel system | Satellite; application | Sculpted blue hotel with colored windows | Check availability and create reservations |
| Booking confirmation | Satellite; result artifact | Teal/violet reservation ticket | Show what was actually confirmed |

Positions remain stable across chapter returns. Use the approved primary reference's dimensional bases, bevels, volume, navy atmosphere and restrained light. The result artifact is not a fifth backend application.

Author only these semantic relationships: You <-> ChatGPT; ChatGPT <-> MCP connection; MCP connection <-> Hotel system; Hotel system -> Booking confirmation after a successful authorized reservation; Booking confirmation -> ChatGPT for the returned receipt. Narration distinguishes query and write operations. No invented center spokes or orbit flow.

## Satellite stories and focused sub-diagrams

| Portal owner | Focused diagram subjects | Visible demonstration |
| --- | --- | --- |
| You | Traveler, ChatGPT, Trip details, Approval | Type a request, supply missing dates, approve one exact offer |
| ChatGPT | ChatGPT, Search request, MCP connection, Hotel result | A natural-language request becomes a supported search, then an answer grounded in returned hotel data |
| Hotel system | Hotel system, Availability, Room price, Reservation | Return dated availability and total price; recheck before creating a reservation |
| Booking confirmation | Reservation, Confirmation number, ChatGPT, Traveler | Return the actual confirmation reference and dates; never imply success before the system confirms |
| MCP connection (center chapter) | ChatGPT, Supported hotel tools, MCP connection, Hotel system | Show the adapter accepting supported operations and returning structured results, without transport acronyms or raw JSON taking over the screen |

Approval is attached to the traveler story, not represented as a separate software service. Availability and pricing belong inside the hotel story rather than bloating the overview. Abstract subjects use dimensional objects and small status cues, never invented browser windows.

## Exact 10-minute editorial budget

30 fps; total 18,000 frames including the existing 454-frame closing. Main content occupies frames [0, 17546). All intervals are end-exclusive.

| Chapter | Frames | Story and motion |
| --- | --- | --- |
| 1 — Hook | 0–1200 | Start with a recognizable ChatGPT request. Reveal the hotel that must actually be checked. Return to the five-subject map. |
| 2 — The real-world setup | 1200–3300 | Introduce traveler, ChatGPT and hotel through their actual interactions. Reveal MCP as the configured connection; briefly preview the journey. |
| 3 — Follow the flow | 3300–7200 | Type request, resolve missing dates, send a search, highlight hotel availability, return two options, choose and explicitly approve. |
| 4 — Under the hood | 7200–10500 | Portal into the central connection and hotel stories. Supported operations, structured results, fresh availability and the difference between checking and booking. |
| 5 — When things go wrong | 10500–13200 | A selected room becomes unavailable. Stop the booking, return alternatives, require approval for the changed offer. Also show a brief connection failure without pretending there is a result. |
| 6 — Takeaways | 13200–15000 | Finish the successful reservation and inspect its reference. Reassemble the unchanged overview and replay only the meaningful relationships. |
| 7 — Build it with AI | 15000–17546 | Explain the integration contract, sample-data boundaries and three complete implementation prompts for TypeScript, Python and Go. Provide copyable companion text rather than asking viewers to read code walls. |
| Closing | 17546–18000 | Existing 300-frame branded intro followed by the 154-frame thank-you composition. |

Time is earned through narrated interactions and decisions. Do not pad duration by looping a pulse or leaving a static chat panel on screen. Each chapter needs authored event beats and narration timing; word timing drives highlights where available. A quiet hold is allowed for reading, not as filler.

## Shared motion and projection grammar

- Overview -> subject highlight -> portal -> static focused sub-diagram -> return to the same overview.
- Use colored 2.5D objects on thick beveled navy bases at every level. Platform windows are temporary, locally anchored projections with a short emergence/retraction animation.
- ChatGPT windows show typing, the submitted request, tool progress and grounded answers. Hotel windows show the same dates, room, price and reservation state as the chat. Never rotate ChatGPT into Claude or Gemini.
- Use the owner's native-color platform treatment, colored controls and colored icons; no pure-white monochrome symbols. Keep the surrounding scene navy.
- Animate a packet only for an authored request or result. Direction, timing and changed state explain the operation; continuous decorative traffic does not.
- Multiple platform entities may project simultaneously when the story requires it. Placement must avoid complete labels, subject bounds, other projections and safe areas. If detail cannot fit, use the chapter's readable focus framing; do not shrink text to force it in.
- The same entity IDs, data and event order drive landscape and native portrait compositions. The circular overview is an orientation map, not a guarantee of phone readability. Detailed reading uses focused framing.

## Delivery conditions

Create fresh episode content and independent compositions; reuse engine capabilities rather than old episode timelines, scripts or audio. Preserve existing demos. Implement any missing radial material, portal, projection or timing capabilities in reusable engine components.

Required readiness checks: TypeScript, asset existence, narration duration/windows, exact duration, event ordering, explicit-edge endpoints, supported platform metadata, deterministic geometry/label/projection bounds for both orientations. The owner reviews visual quality. Do not run AI screenshot/browser QA, full-video renders, commits, pushes or publication.
