# 0005. Responsive rules: container queries for components and pages

- Status: proposed
- Date: 2026-12-19
- Issues: #309

## Context

Components and pages adapted to the window width through `@media (max-width)` rules. A component then lays out by the window, not by the space it has. The desktop sidebar makes this worse: at 768px and below it leaves the flow (`position: fixed`), so the content area is wider at a 768px window (728px) than at a 769px one (625px). The page CSS also leaked: `.class-title` and `.header-main` rules written for one component shrank text in another, depending on which CSS loaded last.

## Decision

- **Components query themselves.** A shared component that changes layout with its width puts `container-type: inline-size` on its own root and writes `@container (max-width: N)` rules for its descendants: `FiltersBar` (`.filters-section`), `ScheduleTable` (`.schedule-table-container`), `WeekStrip` (`.week-strip`). A container query styles descendants only, never the container itself. A container must have a definite width (a block-level element, a grid track, `flex: 1`); a shrink-to-fit container collapses to zero.
- **Pages query the shell.** The shell's content area is a named container: `container: content / inline-size` on `.app-layout-content` (desktop) and `.mobile-app-content` (mobile). Page rules use `@container content (max-width: N)`. Content in a portal (drawers, modals, bottom sheets) has no `content` ancestor, so page rules never style it; components there bring their own container.
- **Thresholds are measured, not copied.** Each `N` is the width the component (or the content area) has at the old viewport breakpoint, measured in every place it renders (desktop shell, mobile shell, Storybook), taking the widest so the old layout holds at the old breakpoint. The CSS comment next to each rule says where the number comes from.
- **`@media` width rules stay only in the shell**: `src/layouts/**` (header, sidebar, content padding), `src/pages/AuthPages.css` (full-page screens outside the shell) and `src/components/ProfileDropdown.css` (it sits in the shell header, whose width is the window; its shrink-to-fit parent would collapse as a container). User settings stay `@media` everywhere: `print`, `prefers-reduced-motion`, `pointer`.
- **Lint:** stylelint `media-feature-name-disallowed-list` bans `width`, `min-width`, `max-width` and the `device-width` variants in media queries, with an override that lifts it for the shell files above. A one-off exception needs a `stylelint-disable-next-line` comment with the reason. The only one today is in `ClassSelectionDrawer.css`: it pins the teacher-name size the old global ScheduleTable rule gave the drawer cards, and a drawer (a portal) has no container above it.

## Alternatives rejected

- **Keep `@media` and re-tune the numbers:** still wrong for a component in a drawer, a sheet or the mobile shell.
- **A container on every drawer, modal and sheet body:** components already carry their own container, and no page rule renders in a portal.
- **Unnamed containers for pages:** a page rule would match the nearest container, which may be a component's own.

## Consequences

- The window range where a narrow layout applies changes, because the content area is not monotonic in the window width: from 769px to about 980px the desktop content area is narrower than at 768px, so pages and components there now get their narrow layout (filter bars stacked up to about 960px, the narrow table up to about 980px, page rules up to about 910px). The same holds just above each old breakpoint wherever the container is narrower than the window: the Schedule summary chips shrink at windows up to about 520px (desktop shell) or 504px (mobile shell), and in the mobile shell the 768px rules and stacked bars apply up to about 792px and 850px. Phones up to 480px, the old breakpoints themselves, and 1024px and up are unchanged.
- Storybook's decorator is a `content` container too, so a page story without the shell gets the page rules at its canvas width.
- jsdom does not evaluate `@container`; responsive behaviour is checked in Storybook and the browser (`VISUAL_WIDTHS=1 npm run test:visual`).
