import {
  assertNoSidewaysScroll,
  noSidewaysScroll,
} from "./fixtures/noSidewaysScroll";
import type { Meta, StoryObj } from "@storybook/react";
import { userEvent, waitFor, within } from "@storybook/testing-library";
import i18n from "../utils/i18n";
import { closeFiltersSheet, openFiltersSheet } from "./fixtures/filtersSheet";
import UserManagementPage from "../pages/UserManagementPage";
import { AuthContext } from "../contexts/AuthContextObject";
import { usersApi } from "@/services/api";
import type { UserRole, UserWithRoles } from "@/types";
import { MobileShell } from "./fixtures/mobileShell";
import { mockAdminAuth } from "./fixtures/mockAuth";
import { ROUTES } from "../routes/paths";
import { StubbedApis } from "./fixtures/stubApis";
import { never } from "./fixtures/never";

// UserManagementPage loads its rows through usersApi.getAllUsersWithRoles.
// StubbedApis swaps that call for fixtures while the story is mounted, so the
// story makes no Supabase request. Sign-in dates are far in the past, so the
// "last sign in" column shows a fixed date whatever the clock says.
const makeUser = (
  id: string,
  roles: UserRole[],
  names: { firstName?: string; lastName?: string; displayName?: string },
  lastSignInAt?: string,
  pending: UserRole[] = []
): UserWithRoles => ({
  id,
  email: `${id}@example.com`,
  ...names,
  scope: "prod",
  createdAt: "2026-01-10T08:00:00Z",
  lastSignInAt,
  roles: roles.map(role => ({
    id: `${id}-${role}`,
    userId: id,
    role,
    approved: !pending.includes(role),
    createdAt: "2026-01-10T08:00:00Z",
    updatedAt: "2026-01-10T08:00:00Z",
  })),
});

const users: UserWithRoles[] = [
  makeUser(
    "u1",
    ["admin", "staff"],
    { firstName: "אורית", lastName: "שמש", displayName: "המורה אורית" },
    "2026-02-01T09:00:00Z"
  ),
  makeUser(
    "u2",
    ["parent"],
    { firstName: "נועה", lastName: "כהן" },
    "2026-02-03T17:30:00Z"
  ),
  makeUser(
    "u3",
    ["staff"],
    { firstName: "דנה", lastName: "לוי", displayName: "דנה" },
    "2026-01-20T11:00:00Z"
  ),
  makeUser("u4", ["child"], { firstName: "יואב", lastName: "לוי" }),
  makeUser("u5", ["parent", "staff"], { firstName: "יעל", lastName: "בר" }),
];

// Every role, one of them pending, and a long name: the card's roles column
// is as tall as it gets (MobileCards).
const allRoles = makeUser(
  "u6",
  ["admin", "staff", "parent", "child"],
  { firstName: "מיכל", lastName: "אברמוביץ-שפירא בן-דוד" },
  "2026-02-05T08:15:00Z",
  ["parent"]
);

const meta: Meta<typeof UserManagementPage> = {
  title: "Pages/UserManagementPage",
  component: UserManagementPage,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story, { parameters }) => (
      <AuthContext.Provider value={mockAdminAuth}>
        <StubbedApis
          patches={[
            [
              usersApi,
              "getAllUsersWithRoles",
              parameters.fetchUsers ?? (async () => users),
            ],
          ]}>
          <Story />
        </StubbedApis>
      </AuthContext.Provider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoUsers: Story = {
  parameters: { fetchUsers: async () => [] },
};

export const Loading: Story = {
  parameters: { fetchUsers: never },
};

// The phone bar (ADR 0007): the name search and "סינון" on the bar, the role
// toggles (and the scope, for an admin) in the sheet. The table is cards
// (#382).
export const MobileFilters: Story = {
  parameters: { mode: "mobile" },
  tags: ["visual-mobile"],
};

// The sheet, with the parent role isolated: the button counts it, the table
// narrows.
export const MobileFiltersOpen: Story = {
  parameters: { mode: "mobile" },
  tags: ["visual-mobile"],
  play: async ({ canvasElement }) => {
    const sheet = await openFiltersSheet(canvasElement);
    await userEvent.dblClick(
      sheet.getByRole("button", { name: i18n.t("roles.parent") })
    );
  },
};

// The same, closed again: the bar shows "סינון (1)" and the narrowed table.
export const MobileFiltersApplied: Story = {
  parameters: { mode: "mobile" },
  tags: ["visual-mobile"],
  play: async ({ canvasElement }) => {
    const sheet = await openFiltersSheet(canvasElement);
    await userEvent.dblClick(
      sheet.getByRole("button", { name: i18n.t("roles.parent") })
    );
    await closeFiltersSheet(sheet);
  },
};

// The table as cards (#382): one column at 375 and 320, two at 768, three at
// 1024 (the page's own width). The name is the title, the roles are on the
// far side one above the other (a user with all four, one pending, is the
// tallest), the other facts are rows. Untagged, so the runner shoots every width,
// 320 / 768 / 1024 with VISUAL_WIDTHS; the play fails on a sideways scroll.
export const MobileCards: Story = {
  parameters: {
    mode: "mobile",
    fetchUsers: async () => [...users, allRoles],
  },
  play: async ({ canvasElement }) => {
    await noSidewaysScroll(canvasElement);
  },
};

// Layer 8 (#383): the whole page in the real mobile shell. The info box is
// gone, the cards use the width (no card around them), the bar's controls
// are 44px. RTL, on screen right to left: the name search, "סינון", the
// refresh icon (one row, no Add); a card is the name (rightmost),
// "ניהול תפקידים" in its left corner, the roles on the left one above the
// other.
const MobileUsersPage = () => (
  <MobileShell
    auth={mockAdminAuth}
    path={ROUTES.USER_MANAGEMENT_LIST}
    page={<UserManagementPage />}
  />
);

export const MobilePage: Story = {
  parameters: { mode: "mobile" },
  tags: ["visual-mobile"],
  render: () => <MobileUsersPage />,
  play: async ({ canvasElement }) => {
    await noSidewaysScroll(canvasElement);
  },
};

// "ניהול תפקידים" on a card opens the roles form as a sheet over the page.
export const MobileRolesSheet: Story = {
  parameters: { mode: "mobile" },
  tags: ["visual-mobile"],
  render: () => <MobileUsersPage />,
  play: async ({ canvasElement }) => {
    // The table takes no pointer while it loads: click again until it does.
    await waitFor(async () => {
      const [button] = await within(canvasElement).findAllByRole("button", {
        name: new RegExp(i18n.t("userManagement.table.manageRolesButton")),
      });
      await userEvent.click(button);
    });
    await within(document.body).findByRole("dialog");
    assertNoSidewaysScroll();
  },
};
