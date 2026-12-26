# 0001. Device-based UI Mode on the same routes

- Status: accepted
- Date: 2026-10-05
- Issues: #233 (tracking), #234
- Amended: #384

## Context

Phones need a different UI from desktop. The schedule grid (5 days × N time slots) and the approvals table don't work at 375px. The app is a Vite SPA on Vercel with Supabase auth. The main users on phones are parents and children; admins approve sign-ups on the go.

## Decision

- The **UI Mode** (`mobile` | `desktop`) is the user's override if set, otherwise the **detected device**.
  - ~~Detection uses `navigator.userAgentData.mobile` when available, otherwise a phone-only UA regex.~~ Superseded by [ADR 0002](0002-capability-based-device-detection.md).
  - ~~Tablets get desktop.~~ Superseded by [ADR 0002](0002-capability-based-device-detection.md).
  - The device is detected once per load.
- The override is a per-browser preference (localStorage key `uiMode`), set from the profile menu.
- **Same URLs in both modes.** The router swaps a route's _element_ by mode. It does not use separate paths.
- The schedule and pending approvals have their own mobile page (the router swaps the element by mode). Every other page is one page: its building blocks (sheet, cards, filters sheet) change with the mode through the primitives ([ADR 0007](0007-primitives-mode-and-one-look.md)), so there is no desktop component inside the mobile shell. On the schedule, parents and children get the day view; staff, admins and moderators get the staff day view (`MobileStaffSchedulePage`: students, my schedule, staff; an admin or moderator without the staff role has no students tab, as they have no save target there). Staff on a phone do not have print, adding class slots, one-off lessons or the group and track edit; the profile menu's "desktop view" has them.
- Page logic lives in controller hooks shared by the desktop and mobile views.

## Alternatives rejected

- **An `m.` subdomain:** it needs a second Vercel domain and more Supabase redirect URLs, and the auth session isn't shared across origins.
- **`/m/*` routes:** they duplicate the route tree and guards, and shared links break across devices.
- **Viewport breakpoints only:** a narrow desktop window would flip into the mobile UI, and the schedule needs a structurally different component, not just CSS.
- **Edge middleware that picks HTML by user agent:** too much machinery for a decision the client can make.

## Consequences

- UA detection is heuristic. A wrong guess costs one tap on "switch to desktop/mobile".
- Two views per mobile-enabled page. Logic must stay in the shared controller hooks so it doesn't drift.
