# MCP hotel implementation prompts

## TypeScript

Build a local educational hotel MCP integration using the official TypeScript MCP SDK. Inspect its current documentation, pin the dependency versions, and declare the protocol revision actually supported. Prefer 2026-07-28 when supported; otherwise document compatibility explicitly. Never mix old initialize messages with new stateless request metadata. Do not hand-roll JSON-RPC or claim an untested protocol version.

Separate the MCP transport adapter, hotel service and repository. Provide an offline hotel API mock with Ocean View rooms, 2 adults, check-in 2027-07-10 and checkout 2027-07-13. Seed 3 available rooms for all three nights at USD 80 per night, USD 240 total with no extra charges in this fixture. Expose search_rooms as read-only and create_reservation as a write tool with typed schemas and structured results. Add hotel://policies/cancellation as a resource and plan_hotel_stay as a reusable prompt. Provide meaningful tool descriptions and advertise implemented capabilities.

Keep host-side user approval separate from authorization. Creating a reservation requires an application-validated approval for the exact offer and a booking request key. Recheck dates, price and inventory during an atomic commit. Persist an idempotency record so duplicate attempts return the original reservation. Use an explicit unavailable result without a confirmation on failure. Do not treat an MCP request ID as a booking idempotency key.

Write automated tests: search performs no writes; invalid dates and guest counts fail; no approval changes nothing; successful approval yields HB-2048 and 2 rooms remaining; a repeated request creates only one reservation; concurrent attempts cannot oversell; a lost reply is reported as unknown until operation status is checked. Cover cancellation-policy reads and planning-prompt retrieval. Use fake credentials and no external booking, payment or account side effects.

Provide a README with exact setup and test commands, an MCP Inspector walkthrough, supported transport and protocol revision, and sample request/results. Use stdio for the simplest local demonstration or Streamable HTTP when the SDK supports it. Clearly separate the local demonstration from steps required for an actual protected remote service. Reuse established SDK authorization and secure transport facilities; do not implement custom cryptography.

Use strict TypeScript, typed schema validation, a testable service layer and a persistent local SQLite repository. Show dependency scripts for start, typecheck and test. The host adapter must allow a future real hotel API without changing the MCP tool contract.

## Python

Build a local educational hotel MCP integration using the official Python MCP SDK. Inspect its current documentation, pin the dependency versions, and declare the protocol revision actually supported. Prefer 2026-07-28 when supported; otherwise document compatibility explicitly. Never mix old initialize messages with new stateless request metadata. Do not hand-roll JSON-RPC or claim an untested protocol version.

Separate the MCP transport adapter, hotel service and repository. Provide an offline hotel API mock with Ocean View rooms, 2 adults, check-in 2027-07-10 and checkout 2027-07-13. Seed 3 available rooms for all three nights at USD 80 per night, USD 240 total with no extra charges in this fixture. Expose search_rooms as read-only and create_reservation as a write tool with typed schemas and structured results. Add hotel://policies/cancellation as a resource and plan_hotel_stay as a reusable prompt. Provide meaningful tool descriptions and advertise implemented capabilities.

Keep host-side user approval separate from authorization. Creating a reservation requires an application-validated approval for the exact offer and a booking request key. Recheck dates, price and inventory during an atomic commit. Persist an idempotency record so duplicate attempts return the original reservation. Use an explicit unavailable result without a confirmation on failure. Do not treat an MCP request ID as a booking idempotency key.

Write automated tests: search performs no writes; invalid dates and guest counts fail; no approval changes nothing; successful approval yields HB-2048 and 2 rooms remaining; a repeated request creates only one reservation; concurrent attempts cannot oversell; a lost reply is reported as unknown until operation status is checked. Cover cancellation-policy reads and planning-prompt retrieval. Use fake credentials and no external booking, payment or account side effects.

Provide a README with exact setup and test commands, an MCP Inspector walkthrough, supported transport and protocol revision, and sample request/results. Use stdio for the simplest local demonstration or Streamable HTTP when the SDK supports it. Clearly separate the local demonstration from steps required for an actual protected remote service. Reuse established SDK authorization and secure transport facilities; do not implement custom cryptography.

Use Python type annotations and validated input/output models, a testable service layer and SQLite transactions. Provide an isolated virtual-environment setup and pytest acceptance cases. Keep transport handlers thin and inject the hotel repository for tests.

## Go

Build a local educational hotel MCP integration using the official Go MCP SDK. Inspect its current documentation, pin the dependency versions, and declare the protocol revision actually supported. Prefer 2026-07-28 when supported; otherwise document compatibility explicitly. Never mix old initialize messages with new stateless request metadata. Do not hand-roll JSON-RPC or claim an untested protocol version.

Separate the MCP transport adapter, hotel service and repository. Provide an offline hotel API mock with Ocean View rooms, 2 adults, check-in 2027-07-10 and checkout 2027-07-13. Seed 3 available rooms for all three nights at USD 80 per night, USD 240 total with no extra charges in this fixture. Expose search_rooms as read-only and create_reservation as a write tool with typed schemas and structured results. Add hotel://policies/cancellation as a resource and plan_hotel_stay as a reusable prompt. Provide meaningful tool descriptions and advertise implemented capabilities.

Keep host-side user approval separate from authorization. Creating a reservation requires an application-validated approval for the exact offer and a booking request key. Recheck dates, price and inventory during an atomic commit. Persist an idempotency record so duplicate attempts return the original reservation. Use an explicit unavailable result without a confirmation on failure. Do not treat an MCP request ID as a booking idempotency key.

Write automated tests: search performs no writes; invalid dates and guest counts fail; no approval changes nothing; successful approval yields HB-2048 and 2 rooms remaining; a repeated request creates only one reservation; concurrent attempts cannot oversell; a lost reply is reported as unknown until operation status is checked. Cover cancellation-policy reads and planning-prompt retrieval. Use fake credentials and no external booking, payment or account side effects.

Provide a README with exact setup and test commands, an MCP Inspector walkthrough, supported transport and protocol revision, and sample request/results. Use stdio for the simplest local demonstration or Streamable HTTP when the SDK supports it. Clearly separate the local demonstration from steps required for an actual protected remote service. Reuse established SDK authorization and secure transport facilities; do not implement custom cryptography.

Use Go modules, request contexts and bounded timeouts, a service/repository interface and transactional SQLite persistence. Add table-driven unit tests, race/concurrency tests and clear error results. Keep MCP transport integration separate from hotel business logic.
