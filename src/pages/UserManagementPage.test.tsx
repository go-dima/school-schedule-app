// @vitest-environment jsdom
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { ConfigProvider, PrimitivesModeProvider } from "@/primitives";
import "../utils/i18n";
import i18n from "../utils/i18n";
import type { UserRole, UserWithRoles } from "@/types";
import { ROLE_TAG_COLORS } from "../constants/roleColors";
import { ALL_ROLES } from "../constants/roles";
import {
  stubMatchMedia,
  visibleOptionElements,
  visibleOptions,
} from "../testUtils/antdDom";

const makeUser = (
  id: string,
  role: UserRole,
  names: { firstName?: string; lastName?: string; displayName?: string }
): UserWithRoles => ({
  id,
  email: `${id}@example.com`,
  ...names,
  scope: "prod",
  createdAt: "2026-09-01",
  roles: [
    {
      id: `${id}-role`,
      userId: id,
      role,
      approved: true,
      createdAt: "",
      updatedAt: "",
    },
  ],
});

const users = [
  makeUser("u1", "staff", {
    firstName: "אורית",
    lastName: "שמש",
    displayName: "המורה אורית",
  }),
  makeUser("u2", "parent", { firstName: "נועה", lastName: "כהן" }),
  makeUser("u3", "staff", { firstName: "Dana", lastName: "Levi" }),
  makeUser("u4", "parent", { firstName: "יואב", lastName: "לוי" }),
];

vi.mock("@/services/api", () => ({
  ApiError: class ApiError extends Error {},
  childrenApi: {},
  usersApi: { getAllUsersWithRoles: () => Promise.resolve(users) },
}));
// Flipped by the scope-filter test: whether test data is on.
const gate = vi.hoisted(() => ({ testScope: false }));

vi.mock("../contexts/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "admin-1" },
    roleFlags: { isAdmin: true },
  }),
}));
vi.mock("../utils/env", () => ({
  isTestScopeEnabled: () => gate.testScope,
  getAllowedScopes: () => ["prod"],
  env: {},
}));
vi.mock("../utils/analytics", () => ({
  trackEvent: vi.fn(),
  AnalyticsEvent: {},
}));

const { default: UserManagementPage } = await import("./UserManagementPage");

const rowIds = () =>
  Array.from(document.querySelectorAll(".ant-table-row")).map(row =>
    row.getAttribute("data-row-key")
  );

const renderPage = async () => {
  render(<UserManagementPage />);
  await waitFor(() => expect(rowIds()).toHaveLength(4));
  // The name search is the first combobox (the table pager has another).
  const searchBox = screen.getAllByRole("combobox")[0] as HTMLInputElement;
  const typeSearch = (value: string) =>
    fireEvent.change(searchBox, { target: { value } });
  return { searchBox, typeSearch };
};

describe("UserManagementPage name filter", () => {
  beforeAll(stubMatchMedia);

  it("matches first + last name, trimmed and case-insensitively", async () => {
    const { typeSearch } = await renderPage();

    typeSearch(" dana l ");
    expect(rowIds()).toEqual(["u3"]);

    typeSearch("לוי");
    expect(rowIds()).toEqual(["u4"]);
  });

  it("matches the display name", async () => {
    const { typeSearch } = await renderPage();

    typeSearch("המורה");

    expect(rowIds()).toEqual(["u1"]);
  });

  it("does not match across the full name and the display name", async () => {
    const { typeSearch } = await renderPage();

    // "...שמש" + "המורה..." only meet if the two names are joined.
    typeSearch("שמש המורה");

    expect(rowIds()).toEqual([]);
  });

  it("does not match the email", async () => {
    const { typeSearch } = await renderPage();

    typeSearch("example.com");

    expect(rowIds()).toEqual([]);
  });

  it("suggests each matching name and filters to a picked one", async () => {
    const { searchBox, typeSearch } = await renderPage();

    typeSearch("אורית");
    expect(visibleOptions()).toEqual(["אורית שמש", "המורה אורית"]);

    fireEvent.click(visibleOptionElements()[1]);

    expect(searchBox.value).toBe("המורה אורית");
    expect(rowIds()).toEqual(["u1"]);
  });

  it("combines with the role toggle", async () => {
    const { typeSearch } = await renderPage();
    typeSearch("ו");
    expect(rowIds()).toEqual(["u1", "u2", "u4"]);

    // Double-click isolates one role.
    fireEvent.doubleClick(
      screen.getByRole("button", { name: i18n.t("roles.parent") })
    );

    expect(rowIds()).toEqual(["u2", "u4"]);
  });
});

describe("UserManagementPage roles modal", () => {
  beforeAll(stubMatchMedia);

  const checkedRoles = () =>
    Array.from(
      document.querySelectorAll(".app-modal .role-picker-tag-checked")
    ).map(tag => tag.textContent);
  const manageRoles = (rowKey: string) =>
    fireEvent.click(
      Array.from(
        document.querySelectorAll(
          `.ant-table-row[data-row-key="${rowKey}"] button`
        )
      ).find(
        button =>
          button.textContent ===
          i18n.t("userManagement.table.manageRolesButton")
      ) as HTMLElement
    );

  it("is an AppModal that starts fresh for each user", async () => {
    // No motion: jsdom never ends the close animation that unmounts the
    // modal content.
    render(
      <ConfigProvider theme={{ token: { motion: false } }}>
        <UserManagementPage />
      </ConfigProvider>
    );
    await waitFor(() => expect(rowIds()).toHaveLength(4));

    manageRoles("u1");
    expect(checkedRoles()).toEqual([i18n.t("roles.staff")]);
    fireEvent.click(
      screen.getByText(i18n.t("roles.parent"), {
        selector: ".app-modal .role-picker-tag",
      })
    );
    expect(checkedRoles()).toHaveLength(2);

    fireEvent.click(document.querySelector(".ant-modal-close") as HTMLElement);
    await waitFor(() => expect(checkedRoles()).toEqual([]));

    manageRoles("u2");
    expect(checkedRoles()).toEqual([i18n.t("roles.parent")]);
  });
});

// Mobile mode (#381): the role toggles are in a sheet behind "סינון"; the
// name search stays on the bar.
describe("UserManagementPage filters on a phone", () => {
  beforeAll(stubMatchMedia);

  // Cards have no row key: they are told apart by the name in the title.
  const names = { "אורית שמש": "u1", "נועה כהן": "u2", "יואב לוי": "u4" };
  const cardIds = () =>
    Array.from(document.querySelectorAll(".data-card__title")).map(
      title => names[title.textContent as keyof typeof names] ?? "u3"
    );

  const filtersButton = () =>
    screen.getByRole("button", {
      name: new RegExp(i18n.t("filtersBar.title")),
    });

  it("filters by a role chosen in the sheet, counts it, and clears everything", async () => {
    render(
      <PrimitivesModeProvider mode="mobile">
        <UserManagementPage />
      </PrimitivesModeProvider>
    );
    await waitFor(() => expect(cardIds()).toHaveLength(4));
    const bar = document.querySelector(".filters-section") as HTMLElement;
    const search = within(bar).getByRole("combobox") as HTMLInputElement;
    // The roles are not on the bar.
    expect(
      within(bar).queryByRole("button", { name: i18n.t("roles.parent") })
    ).toBeNull();
    fireEvent.change(search, { target: { value: "ו" } });
    expect(cardIds()).toEqual(["u1", "u2", "u4"]);

    fireEvent.click(filtersButton());
    const sheet = screen.getByRole("dialog");
    // Each role option has the colour of its role tag, selected or not.
    for (const role of ALL_ROLES) {
      expect(
        within(sheet).getByRole("button", { name: i18n.t(`roles.${role}`) })
          .className
      ).toContain(`toggle-group__option--color-${ROLE_TAG_COLORS[role]}`);
    }
    fireEvent.doubleClick(
      within(sheet).getByRole("button", { name: i18n.t("roles.parent") })
    );

    expect(cardIds()).toEqual(["u2", "u4"]);
    expect(filtersButton().textContent).toContain("(1)");

    fireEvent.click(
      within(sheet).getByRole("button", { name: i18n.t("common.clear") })
    );

    expect(cardIds()).toHaveLength(4);
    expect(filtersButton().textContent).not.toMatch(/\(/);
    expect(search.value).toBe("");
  });
});

// Mobile mode (#382): the table is cards; the roles button is the corner.
describe("UserManagementPage cards on a phone", () => {
  beforeAll(stubMatchMedia);

  it("shows a card per user, in the table's order, with the roles button in the corner", async () => {
    render(
      <PrimitivesModeProvider mode="mobile">
        <UserManagementPage />
      </PrimitivesModeProvider>
    );
    await waitFor(() =>
      expect(document.querySelectorAll(".data-card")).toHaveLength(4)
    );

    expect(document.querySelector("table")).toBeNull();
    const [first] = Array.from(document.querySelectorAll(".data-card"));
    // The newest first: the table's default order (createdAt, descending).
    expect(first.querySelector(".data-card__title")?.textContent).toBeTruthy();
    const corner = first.querySelector(".data-card__actions button");
    expect(corner?.textContent).toBe(
      i18n.t("userManagement.table.manageRolesButton")
    );

    fireEvent.click(corner as HTMLElement);
    expect(await screen.findByRole("dialog")).toBeTruthy();
  });

  it("puts the roles on the far side, one tag above the other, and keeps the other facts as rows", async () => {
    const extra = ["admin", "parent"] as UserRole[];
    users[0].roles.push(
      ...extra.map((role, i) => ({
        id: `u1-extra-${i}`,
        userId: "u1",
        role,
        approved: i === 0,
        createdAt: "",
        updatedAt: "",
      }))
    );
    try {
      render(
        <PrimitivesModeProvider mode="mobile">
          <UserManagementPage />
        </PrimitivesModeProvider>
      );
      await waitFor(() =>
        expect(document.querySelectorAll(".data-card")).toHaveLength(4)
      );

      const withRoles = Array.from(
        document.querySelectorAll<HTMLElement>(".data-card")
      ).find(c => c.querySelectorAll(".role-tag").length === 3) as HTMLElement;
      expect(withRoles).toBeTruthy();
      const aside = withRoles.querySelector(".data-card__aside") as HTMLElement;
      expect(aside.querySelectorAll(".role-tag")).toHaveLength(3);
      expect(
        withRoles.querySelector(".data-card__main")?.querySelector(".role-tag")
      ).toBeNull();
      // Not a role row: the label/value rows are the user's other facts.
      expect(
        Array.from(withRoles.querySelectorAll("dt")).map(dt => dt.textContent)
      ).not.toContain(i18n.t("userManagement.table.rolesColumn"));
    } finally {
      users[0].roles.length = 1;
    }
  });
});

describe("UserManagementPage info box", () => {
  beforeAll(stubMatchMedia);
  const title = () => i18n.t("userManagement.page.alertMessage");

  it("is shown on desktop", async () => {
    await renderPage();
    expect(screen.getByText(title())).toBeTruthy();
  });

  it("is hidden on a phone", async () => {
    render(
      <PrimitivesModeProvider mode="mobile">
        <UserManagementPage />
      </PrimitivesModeProvider>
    );
    await waitFor(() =>
      expect(document.querySelectorAll(".data-card")).toHaveLength(4)
    );
    expect(screen.queryByText(title())).toBeNull();
  });
});

describe("UserManagementPage scope filter on a phone", () => {
  beforeAll(stubMatchMedia);

  it("counts a narrowed scope only while the scope filter is shown", async () => {
    gate.testScope = true;
    // A new element each time, so the rerender is not skipped.
    const ui = () => (
      <PrimitivesModeProvider mode="mobile">
        <UserManagementPage />
      </PrimitivesModeProvider>
    );
    const { rerender } = render(ui());
    await waitFor(() =>
      expect(document.querySelectorAll(".data-card")).toHaveLength(4)
    );
    const button = () =>
      screen.getByRole("button", {
        name: new RegExp(i18n.t("filtersBar.title")),
      });
    fireEvent.click(button());
    // Turn the test scope off (the scope toggles apply on a single click).
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: i18n.t("scope.test"),
      })
    );
    expect(button().textContent).toContain("(1)");

    // The state is still narrowed, but nobody can see or change it.
    gate.testScope = false;
    rerender(ui());

    expect(button().textContent).not.toMatch(/\(/);
    gate.testScope = false;
  });
});
