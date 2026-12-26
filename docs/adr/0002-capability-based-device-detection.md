# 0002. Detect the device by capability, not user agent

- Status: accepted
- Date: 2026-12-14
- Issues: #302
- Supersedes: the detection bullet of [ADR 0001](0001-device-based-ui-mode.md) (and its "Tablets get desktop" bullet)

## Context

ADR 0001 detects the device from `navigator.userAgentData.mobile` (Chromium only), otherwise a phone-only user-agent regex. That is two detectors. The regex needs upkeep and cannot see what the device can do. The question the app cares about is about input: is this a touch-only device?

## Decision

- A device is `mobile` when the media query `(pointer: coarse) and (hover: none)` matches. Everything else is `desktop`.
- **All tablets get mobile** (iPad and Android tablets have a coarse pointer and no hover). This reverses ADR 0001's "Tablets get desktop".
- Laptops and desktops have a fine pointer or can hover, so they stay desktop, touchscreen or not.
- There is no screen-size condition. The rule reads input capability only, so a narrow desktop window stays desktop.
- There is no user-agent fallback. A browser without `matchMedia` gets desktop.
- Detection is wrapped so a throwing browser API gives desktop and never blanks the app.
- A stored `uiMode` override equal to the detected mode is cleared on load, so the user follows detection again.
- Unchanged from ADR 0001: detection runs once per load; the override wins; same URLs in both modes.

## Alternatives rejected

- **Keep the user-agent regex as a fallback:** two detectors stay alive.
- **Add a screen-size cut-off (shorter side under 600 CSS px):** it splits tablets by size and keeps small tablets on mobile and large ones on desktop. The author chose one rule for all tablets.
- **Leave an override equal to the detected mode alone:** it would pin the user if detection changes again.

## Consequences

- Tablet users who got desktop before now get mobile. The profile-menu switch is the remedy.
- With the mobile layers on (#384), a tablet gets the mobile shell and also sheets, cards and the day view, at any width and orientation. The rule is unchanged; the effect is larger than the shell alone. It is checked on a real tablet in the device checklist ([mobile-device-checklist.md](../mobile-device-checklist.md)).
- A phone with "Request desktop site" still matches the media query and gets mobile.
- A browser that reports hover on a touch device gets desktop. One tap on the switch fixes it.
- The share of `detected = mobile` in `ui_mode_resolved` steps up on release (tablets). No analytics change was made.
