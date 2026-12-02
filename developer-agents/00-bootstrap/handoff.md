# D00 Handoff

## What is ready
- Next.js App Router scaffolding with TypeScript and ESLint.
- Base layout, typography, and theme tokens.
- Placeholder routes: `/` and `/work/[slug]`.
- Baseline content data for work entries.

## Conventions
- Update density mode via `data-density` on `html` (`comfortable` or `condensed`).
- Keep section IDs aligned with navigation anchors.
- Add assets under `public/assets/` and keep `content/` as the data source for copy.

## Suggested next steps
- Swap placeholder copy with approved content from content team.
- Add case study visuals and restructure `/work/[slug]` page once assets arrive.
- Extend metadata with real domain and social handles.

## R04 coordination
- Copy rewrite pass in `app/page.tsx`, `app/work/page.tsx`, `components/WorkCard.tsx`, `content/profile.ts`, `content/work.ts`, plus tone-toggle styles in `app/globals.css`.

## D01 coordination
- Implementing app shell + anchored navigation updates in `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, and `components/SiteHeader.tsx` for homepage sections, skip link, and active section tracking.

## D05 coordination
- Implementing motion utilities + approved interactions in `lib/`, `app/`, and `components/` with reduced-motion and condensed-mode support.
- Wire motion to `.layer-bg`, `.layer-mid`, `.layer-fg`, `.layer-fx`, `.layer-ui` hooks for scenes 01 and 02.

## D03 coordination
- Moving user-provided scene assets into `public/assets/scene-01-hero/` and `public/assets/scene-02-who-i-am/` to replace placeholders.

## Systems design infrastructure maps

Project data lives under `content/system-deep-dives/`. The infrastructure section and live markup board share that data. Keep the documented workflow, evidence gaps, and hypothetical scale options explicit when updating either rendering.

## Compact systems deep dives

Merchant and payments content, the architecture view, and the shared page integration have separate owners. The system panel links to the selected diagram in a shared room. Preserve legacy section hashes, board IDs, and locked guide coordinates.

## Documented implementation maps

Implementation notes under `content/system-deep-dives/` use public-level descriptions grounded in the project briefs. The Architecture tab and its documented whiteboard share those notes. Scale options remain hypothetical. Legacy infrastructure boards retain their board ID and guide coordinates.

## System one-pagers and runtime context

Round 1 and each deep dive read one shared summary. Project implementation, published platform architecture, and unverified deployment details have separate labels. Runtime annotations on the Architecture whiteboard sit beside the existing guide.

## System architecture diagrams

The architecture view and drawing room share a logical graph for each project. The graph, responsive renderer, and whiteboard guides have separate owners. Keep documented component roles distinct from deployment examples and preserve existing room coordinates when introducing a new guide.

## Round 1 interview sheet

Round 1 opens with project selection and speaking notes at #tldr. Each project’s notes use the public case study, and detailed diagrams can return to the selected notes when opened from this sheet.

The flagship refund walkthrough follows the interview rubric. The project cards carry shorter design reflections, and the values section points to specific decisions from the same four systems.
