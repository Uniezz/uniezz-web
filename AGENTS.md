# Agent instructions

## Code style

- Read and follow `docs/csg.md` for React code, including web code. Adapt React Native-specific APIs and examples to their web equivalents while preserving the guide's component, hook, typing, organization, and separation-of-concerns principles; also follow this codebase's established patterns.
- Inspect nearby components and hooks before changing structure. Prefer the smallest change that fits the established pattern.
- Destructure hook results to the values a component uses. Call shared TanStack Query hooks in the components that need them; rely on the query cache instead of adding context or prop plumbing for cached server data.
- Keep components responsible for their own UI and local interaction state. Put feature-specific components in separate files under `src/components/features/<feature>`. Put components intended for reuse across features in `src/ui/components`. Do not create catch-all component modules just to shorten a file.
- Follow the UI component folder pattern in `src/ui/components/UISegmented`: give each UI component its own folder, a component file, an `index.ts` that exports its public API, and an export from `src/ui/components/index.ts`. Keep public prop types explicit and export them from the folder index.
- When multiple reasonable component structures or style conventions remain, ask the user which they prefer before refactoring. Do not ask about formatting choices already settled by Prettier or the surrounding code.

## Project conventions

- Use conventional commit subjects with a lowercase type prefix, such as `feat:` or `fix:`.
- Reuse existing UI components, hooks, API functions, schemas, and query patterns.
- Keep API calls in `src/api`, query and mutation logic in `src/hooks`, route composition in `src/routes`, and feature UI in `src/components/features`.
- Track every user action through PostHog. Autocapture already records clicks, changes, submits, pageviews, page leaves, and scroll depth; add a named `captureAnalytics` event only for outcomes autocapture cannot see, such as success or failure, and track mutations with `meta.analyticsAction`.
- Give every clickable element a clear action description in `data-ph-capture-attribute-label`, because PostHog masks DOM text. `UIButton` derives it from its `aria-label` or plain-text children; set it explicitly on raw `button`, `a`, `Link`, and other shared controls. When the element shows user content, such as names, messages, post titles, or tags, use a fixed description such as `"Open conversation"` and never the content itself.
- Preserve existing behavior unless the request calls for changing it.
- The `/api` proxy (`server/sessionProxy.ts`) sends the session to every backend path except `/auth/...`, which it treats as sign-in. When the web calls a new `/auth/...` endpoint that needs a signed-in user (staff tools such as roles or universities), add it to the proxy's allowlist and its test, or the request reaches the backend without a token and fails with 401.
- Do not start a development server unless the user explicitly asks.
