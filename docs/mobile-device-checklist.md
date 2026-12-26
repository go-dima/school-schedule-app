# Mobile device checklist

For #384 (the switch that turns mobile mode on). Run it on **a real iPhone and a real Android phone**, with a build of the layer 9 branch (a Vercel preview), before merging. Tick it in the PR.

Why it exists: Storybook and unit tests cannot check the Android back gesture, the on-screen keyboard, 200% text, safe areas or real Supabase writes. Everything else is covered by tests and stories.

## Before you start

- [ ] **Supabase Auth redirect allow-list includes the preview URL.** Google sign-in redirects there; without the entry it fails. (Email and password login works on any URL.) Do not change production data to test this: ask for the allow-list entry, or log in with a password.
- [ ] **Use test-scope data only:** test students and test accounts (rows have a `scope`), never production rows. A "replace" is two writes (remove, then add) and a forced failure restores the old class; do not run those against real children.
- [ ] Accounts ready: staff, admin, moderator, parent (two children), parent (one child), child, staff+parent.
- [ ] Phone shows the mobile look: if not, the profile menu's "תצוגת נייד" switch.

## By role

- [ ] **Staff:** my schedule opens first when the account has a display name (without one, the page opens on students); another staff member's week; on the students tab pick a student, then pick, replace and remove a class; a double-lesson replace; a replace that fails (offline in the middle) restores the old class and says so.
- [ ] **Parent:** the draft/committed switch; committed is read only (rows do not open); in the draft, pick a class into the draft; a parent with two children switches child and picks for each.
- [ ] **Child account:** the same, own schedule, no child tabs.
- [ ] **Staff+parent:** acts as a parent: the day view with the draft switch, not the staff tabs.
- [ ] **Admin:** the schedule has two tabs, my schedule (first, when the account has a display name) and staff, and no students tab (with no display name the page shows the staff tab alone, without a tab bar); classes, students, users: search, filter, add, edit; the roles sheet; pending approvals.
- [ ] **Moderator:** classes page only; the schedule has the same two tabs as the admin's, and no students tab.

## Sheets

- [ ] Scroll the sheet body; close by the button and by tapping the backdrop.
- [ ] **Android back gesture** closes an idle sheet, and does not close one that is saving.
- [ ] Dragging over the backdrop or over a day row opens no sheet and does not scroll the page.
- [ ] Typing with the keyboard open: no iPhone zoom on focus, the footer buttons stay visible above the keyboard.
- [ ] A sheet over a sheet (a person picker inside the filters sheet): back closes the top one only.

## Display

- [ ] **System text at 200%:** nothing clipped on the day list, sheets or cards.
- [ ] **A tablet, both orientations:** cards (columns follow the width), sheet width, no sideways scroll, day view. Tablets get mobile (ADR 0002); the profile menu's "desktop view" is the remedy.
- [ ] **iPhone: day swipe from the screen edge** does not go back a page (if it does, the day list needs `touch-action: pan-y`).
- [ ] **Rotate and resize:** the mode does not change.

## Switch and the rest

- [ ] Profile menu: switch to desktop view and back, on a phone and on a computer ("mobile view").
- [ ] Profile settings: add and edit a child (a sheet).
- [ ] Sign-in, sign-up and the pending page look as before.
- [ ] **Desktop unchanged:** the week grid, the class drawer, the tables.

## Known and expected

- Staff on a phone have no print, no adding class slots, no one-off lessons and no group/track edit. The profile menu's "desktop view" has them.
- The "committed view is read only" notice is off on mobile: the switch already says it.
- Rollback: the profile menu per user; revert the layer 9 merge or promote the previous deployment for everyone (see DEVELOPMENT.md, "Mobile mode").
