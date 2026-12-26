# School Schedule

Elementary school (grades 1–6) weekly class scheduling. Children select from classes laid out on a Sunday–Thursday grid of Time Slots; some classes are assigned to a child automatically rather than chosen freely.

## Language

**Time Slot**:
A time-of-day period (e.g. 08:00–08:45), independent of day.

**Break / Meeting Slot**:
A Time Slot that isn't a lesson (ארוחת בוקר, הפסקה, מפגש בוקר, ...). It can hold Classes like any Time Slot, but only staff select or deselect them for a Child. A selected Class replaces the slot's label; with none, the cell shows the slot's name.
_Avoid_: Locked slot (a Locked Selection is a different thing)

**Class Slot**:
A (Day, Time Slot) pair occupied by a Class. A Class has one or more Class Slots; most have one, some have several.

**Double Lesson**:
A Class attribute (`is_double`) meaning the Class occupies two sequential Class Slots on the same day. Set via a dedicated form toggle that auto-fills the second slot; a Class can also carry additional, non-sequential Class Slots added manually alongside or instead of this.

**Group**:
A Child and Class attribute with value 1, 2, or none. When a Child's Group matches a Class's Group (and the Class's grade matches the Child's grade), the Class is auto-assigned to the Child's schedule as a Locked Selection. Convention: used for grades 1–2, alongside Mandatory — both attributes exist on every Class and Child regardless of grade, and neither the grade convention nor the Group/Mandatory pairing is enforced by the schema. Hebrew label: קבוצה.
_Avoid_: Track, Cohort for this attribute — Group and Track are two distinct, independently-set attributes; do not conflate them.

**Track**:
A Child and Class attribute with value 1, 2, or none, matched the same way as Group (to produce a Locked Selection) but tracked independently of it — a Class or Child can carry a Group, a Track, both, or neither. Convention: used for grades 3–6, in place of Group. Hebrew label: מסלול.
_Avoid_: Group, Cohort — kept distinct from Group even though both follow the same 1/2/none shape and matching mechanism.

**Mandatory**:
A Class attribute meaning a Child cannot unset it once selected, producing a Locked Selection. Used mainly for grades 1–2.

**Locked Selection**:
A Selection the Child cannot remove. Produced by Mandatory, a Group match, or a Track match. All three triggers are implemented: Track locking lives in `SchedulePage`'s track-change sync flow; Mandatory and Group share a single auto-assign-and-lock mechanism (`GroupMandatoryLockService`), synced whenever the active child's schedule is viewed.

**Selection**:
A Class a Child has chosen for their schedule. Free by default; a Locked Selection is the exception.

**Override**:
A staff-authored one-off lesson (title, teacher, room, Class Slot) placed directly into a single Child's schedule, outside the Class catalog. In a Child's schedule it takes that Class Slot's place instead of any Selection there. In a Staff View, Overrides that share a title and Class Slot appear as one lesson listing all their Children.
_Avoid_: Exception, custom class

**Special Class**:
A placeholder Class whose catalog teacher doesn't say who actually teaches a given Child: חונכות, שילוב, מחויבות אישית (the staff-only ones, hidden from parents) and כישורי חיים. Who teaches it is decided per Child, not by the catalog.
_Avoid_: Staff-only class, as a synonym (staff-only Special Classes are a subset)

**Staff View**:
A read-only view of the schedule grid showing one staff member's week. For a staff member with an account it includes the Classes and Overrides linked to them (their Linked Teacher classes, excluding Special Classes) plus the staff-only Special Classes they committed for Children, each listing those Children; for a teacher without an account, the Classes and Overrides whose teacher text names them. It flags two different lessons in the same Class Slot as a conflict, marking only the cell where they overlap. שילוב never counts as a conflict: it happens inside another lesson. It is the counterpart to the student view, which shows one Child's Selections. כישורי חיים never appears: it is pre-selected, so nothing records who teaches it to each Child.
_Avoid_: Teacher schedule, staff mode

**My Schedule**:
The Staff View of the signed-in staff member (tab המערכת שלי). Offered only once they have a Display Name.

**Display Name**:
The name a staff member is shown under: the teacher label on their Linked Teacher Classes and Overrides, and their entry in the Staff View picker. Unique; set by the staff member on their profile or by an admin.
_Avoid_: Teacher name (that is the free-text `teacher` label, which for a Linked Teacher is a copy of the Display Name)

**Linked Teacher**:
A Class or Override whose teacher is a user account (`user_id`), not just a name. Its teacher label follows that user's Display Name. Teachers without an account stay name-only.

**UI Mode**:
Which UI a user gets: mobile or desktop. Decided by the device (phones and tablets get mobile; computers, including touch laptops, get desktop), unless the user switched it themselves from the profile menu. It applies to every role and never changes on window resize. Same URLs in both modes. The schedule and pending approvals have their own mobile page; every other page is the same page, whose building blocks (sheet, cards, filters sheet) change with the mode.
_Avoid_: Responsive mode, mobile site (there is no separate site or route)

**Primitive**:
A generic UI building block in `src/primitives` (a re-exported antd component or a thin wrapper with app defaults, such as `AppDrawer` or `PageLoading`). It knows nothing of the school domain: no scopes, roles, tracks, staff or time slots. The only place antd is imported. See ADR 0004.
_Avoid_: Component (too broad; components in `src/components` are domain-aware)

**Element**:
A small domain piece in `src/elements` built on Primitives, such as `TrackTag` or `DraftBanner`.
