// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { PrimitivesModeProvider } from "@/primitives";
import "../../utils/i18n";
import i18n from "../../utils/i18n";
import type { Child } from "@/types";
import { GetGradeName } from "@/utils/grades";
import {
  stubMatchMedia,
  visibleOptionElements,
  visibleOptions,
} from "../../testUtils/antdDom";

// Flipped by the scope-filter test: who may see it, and whether test data is on.
const gate = vi.hoisted(() => ({ admin: false, testScope: false }));

vi.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({
    roleFlags: { isAdmin: gate.admin, isParent: false },
    user: { id: "me" },
    permissions: { canManageRoster: true },
  }),
}));
vi.mock("@/services/api", () => ({ childrenApi: {} }));
vi.mock("../../utils/env", () => ({
  isTestScopeEnabled: () => gate.testScope,
  getAllowedScopes: () => ["prod"],
  env: {},
}));
vi.mock("../../utils/analytics", () => ({
  trackEvent: vi.fn(),
  AnalyticsEvent: {},
}));

const makeChild = (
  id: string,
  firstName: string,
  lastName: string,
  grade: number
) =>
  ({
    id,
    firstName,
    lastName,
    grade,
    groupNumber: 1,
    trackNumber: null,
    scope: "prod",
    createdAt: "2026-09-01",
    updatedAt: "",
    createdByName: null,
    assignedParent: true,
  }) as unknown as Child;

const children = [
  makeChild("c1", "נועה", "כהן", 3),
  makeChild("c2", "נועם", "לוי", 4),
  makeChild("c3", "Dana", "Levi", 3),
];

vi.mock("../../contexts/AllChildrenContext", () => ({
  useAllChildrenContext: () => ({
    children,
    loading: false,
    error: null,
    createChild: vi.fn(),
    updateChild: vi.fn(),
    removeChild: vi.fn(),
    refetch: vi.fn(),
  }),
}));

const { default: StudentsPage } = await import("./StudentsPage");

// The name search comes first in the filters row, then the grade filter.
const searchBox = () => screen.getAllByRole("combobox")[1] as HTMLInputElement;
const typeSearch = (value: string) =>
  fireEvent.change(searchBox(), { target: { value } });

// A table row, or a card in mobile mode.
const tableNames = () =>
  Array.from(document.querySelectorAll(".ant-table-row, .data-card")).map(row =>
    row.querySelector("td, .data-card__title")?.textContent?.trim()
  );

const pickGrade = (grade: number) => {
  const gradeSelect = screen.getAllByRole("combobox")[0];
  fireEvent.mouseDown(gradeSelect);
  const dropdown = document.querySelector(
    ".ant-select-dropdown:not(.ant-select-dropdown-hidden)"
  ) as HTMLElement;
  fireEvent.click(within(dropdown).getByText(GetGradeName(grade)));
};

describe("StudentsPage name search (current behavior)", () => {
  beforeAll(stubMatchMedia);

  it("lists every student before searching", () => {
    render(<StudentsPage />);

    expect(tableNames()).toEqual(["נועה כהן", "נועם לוי", "Dana Levi"]);
  });

  it("filters the table by name, case-insensitively", () => {
    render(<StudentsPage />);

    typeSearch("נוע");
    expect(tableNames()).toEqual(["נועה כהן", "נועם לוי"]);

    typeSearch("DANA");
    expect(tableNames()).toEqual(["Dana Levi"]);
  });

  it("trims the search", () => {
    render(<StudentsPage />);

    typeSearch(" נוע ");

    expect(tableNames()).toEqual(["נועה כהן", "נועם לוי"]);
  });

  it("combines the name search with the grade filter", () => {
    render(<StudentsPage />);

    pickGrade(3);
    expect(tableNames()).toEqual(["נועה כהן", "Dana Levi"]);

    typeSearch("נוע");
    expect(tableNames()).toEqual(["נועה כהן"]);
  });

  it("suggests the matching names", () => {
    render(<StudentsPage />);

    typeSearch("נוע");

    expect(visibleOptions()).toEqual(["נועה כהן", "נועם לוי"]);
  });

  it("suggests only students that pass the grade filter", () => {
    render(<StudentsPage />);
    pickGrade(4);

    typeSearch("נוע");

    expect(visibleOptions()).toEqual(["נועם לוי"]);
  });

  it("fills in a picked suggestion and filters to it", () => {
    render(<StudentsPage />);
    typeSearch("נוע");

    fireEvent.click(visibleOptionElements()[1]);

    expect(searchBox().value).toBe("נועם לוי");
    expect(tableNames()).toEqual(["נועם לוי"]);
  });

  it("offers to add a student when nothing matches", () => {
    render(<StudentsPage />);

    typeSearch("שירה גל");

    expect(visibleOptions()).toEqual([
      i18n.t("students.search.addStudent", { name: "שירה גל" }),
    ]);
  });
});

// Structural (#174): the row is the shared FiltersBar, not a styled div.
describe("StudentsPage filters bar", () => {
  beforeAll(stubMatchMedia);

  it("puts the filters and the Add button in one FiltersBar", () => {
    render(<StudentsPage />);

    const sections = document.querySelectorAll(".filters-section");
    expect(sections).toHaveLength(1);
    // DOM order: grade, then search, in the filters group; Add in actions.
    // The groups are RTL, so on screen grade is rightmost, then search.
    const [filters, actions] = Array.from(
      sections[0].querySelectorAll(
        ".filters-row > .filters-bar__filters, .filters-row > .filters-actions"
      )
    );
    expect(within(filters as HTMLElement).getAllByRole("combobox")).toEqual(
      screen.getAllByRole("combobox").slice(0, 2)
    );
    expect(
      within(actions as HTMLElement)
        .getAllByRole("button")
        .map(b => b.textContent?.trim())
    ).toEqual([i18n.t("students.page.addButton")]);
  });

  it("has no inline style on the bar or its wrapper", () => {
    render(<StudentsPage />);

    const section = document.querySelector(".filters-section") as HTMLElement;
    expect(section.hasAttribute("style")).toBe(false);
    expect(section.parentElement?.hasAttribute("style")).toBe(false);
    expect(document.querySelector(".page-content > [style]")).toBeNull();
  });
});

// Mobile mode (#381): the grade is in a sheet behind "סינון"; the name search
// stays on the bar.
describe("StudentsPage filters on a phone", () => {
  beforeAll(stubMatchMedia);

  const renderMobile = () =>
    render(
      <PrimitivesModeProvider mode="mobile">
        <StudentsPage />
      </PrimitivesModeProvider>
    );
  const filtersButton = () =>
    screen.getByRole("button", {
      name: new RegExp(i18n.t("filtersBar.title")),
    });

  it("filters by a grade chosen in the sheet, counts it, and clears everything", () => {
    renderMobile();
    // Only the name search is on the bar; the grade is not.
    const bar = document.querySelector(".filters-section") as HTMLElement;
    const search = within(bar).getByRole("combobox") as HTMLInputElement;
    fireEvent.change(search, { target: { value: "נוע" } });
    expect(tableNames()).toEqual(["נועה כהן", "נועם לוי"]);
    expect(filtersButton().textContent).not.toMatch(/\(/);

    fireEvent.click(filtersButton());
    const sheet = screen.getByRole("dialog");
    fireEvent.mouseDown(within(sheet).getByRole("combobox"));
    fireEvent.click(
      visibleOptionElements().find(o => o.textContent === GetGradeName(4))!
    );

    expect(tableNames()).toEqual(["נועם לוי"]);
    expect(filtersButton().textContent).toContain("(1)");

    fireEvent.click(
      within(sheet).getByRole("button", { name: i18n.t("common.clear") })
    );

    expect(tableNames()).toEqual(["נועה כהן", "נועם לוי", "Dana Levi"]);
    expect(filtersButton().textContent).not.toMatch(/\(/);
    expect(search.value).toBe("");
  });
});

// Mobile mode (#382): the table is cards, the name is the title and the menu
// is in the corner.
describe("StudentsPage cards on a phone", () => {
  beforeAll(stubMatchMedia);

  it("shows a card per student, with the menu in the corner", async () => {
    render(
      <PrimitivesModeProvider mode="mobile">
        <StudentsPage />
      </PrimitivesModeProvider>
    );

    expect(document.querySelector("table")).toBeNull();
    expect(tableNames()).toEqual(["נועה כהן", "נועם לוי", "Dana Levi"]);
    const card = document.querySelector(".data-card") as HTMLElement;
    // The grade is in the meta line (no label), the other facts are rows.
    expect(card.querySelector(".data-card__meta")?.textContent).toBe(
      GetGradeName(3)
    );
    // The group and track tags are on the far side.
    expect(card.querySelector(".data-card__aside")?.textContent).toContain(
      i18n.t("classManagement.table.groupTag", { group: 1 })
    );
    expect(
      [...card.querySelectorAll("dt")].map(dt => dt.textContent)
    ).not.toContain(i18n.t("students.table.grade"));
    expect(
      [...card.querySelectorAll("dt")].map(dt => dt.textContent)
    ).toContain(i18n.t("students.table.createdDate"));

    fireEvent.click(
      card.querySelector(".data-card__actions button") as HTMLElement
    );
    expect(await screen.findByText(i18n.t("common.actions.edit"))).toBeTruthy();
  });
});

describe("StudentsPage scope filter on a phone", () => {
  beforeAll(stubMatchMedia);

  it("counts a narrowed scope only while the scope filter is shown", () => {
    gate.admin = true;
    gate.testScope = true;
    // A new element each time, so the rerender is not skipped.
    const ui = () => (
      <PrimitivesModeProvider mode="mobile">
        <StudentsPage />
      </PrimitivesModeProvider>
    );
    const { rerender } = render(ui());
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
    gate.admin = false;
  });
});
