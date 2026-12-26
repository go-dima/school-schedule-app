// @vitest-environment jsdom
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { Modal } from "antd";
import { PrimitivesModeProvider } from "@/primitives";
import "../utils/i18n";
import i18n from "../utils/i18n";
import type { ClassWithTimeSlot, TimeSlot } from "@/types";
import { DAYS_OF_WEEK } from "@/types";
import { GetGradeName } from "@/utils/grades";
import {
  stubMatchMedia,
  visibleOptionElements,
  visibleOptions,
} from "../testUtils/antdDom";

const slot: TimeSlot = {
  id: "slot-1",
  name: "שיעור ראשון",
  startTime: "08:00",
  endTime: "08:45",
  createdAt: "",
  updatedAt: "",
};

const makeClass = (
  id: string,
  title: string,
  teacher: string,
  overrides: Partial<ClassWithTimeSlot> = {}
): ClassWithTimeSlot => ({
  id,
  title,
  description: "",
  teacher,
  userId: null,
  slots: [{ dayOfWeek: 0, timeSlotId: slot.id, timeSlot: slot }],
  grades: [3],
  isMandatory: false,
  isDouble: false,
  groupNumber: null,
  trackNumber: null,
  room: "",
  scope: "prod",
  createdAt: "",
  updatedAt: "",
  ...overrides,
});

// The table sorts by day, then title, so rows come out א, ב, ד, then ג
// (the only Monday class).
// Each class differs from k1 (grade 3, Sunday, no track) in at most one
// filterable field, so each filter below narrows to a known set.
const classes = [
  makeClass("k1", "א אמנות", "מירב אלון"),
  makeClass("k2", "ב ביולוגיה", "אורית שמש", { grades: [4] }),
  makeClass("k3", "ג גיאוגרפיה", "מירב אלון", {
    slots: [{ dayOfWeek: 1, timeSlotId: slot.id, timeSlot: slot }],
  }),
  makeClass("k4", "ד דרמה", "Dana Levi", { trackNumber: 1 }),
];

const { getClasses, deleteClass, getClassEnrollmentCounts } = vi.hoisted(
  () => ({
    getClasses: vi.fn(),
    deleteClass: vi.fn(),
    getClassEnrollmentCounts: vi.fn(),
  })
);

vi.mock("@/services/api", () => ({
  classesApi: { getClasses, deleteClass },
  timeSlotsApi: { getTimeSlots: () => Promise.resolve([slot]) },
}));
vi.mock("@/services/enrollmentService", () => ({
  EnrollmentService: { getClassEnrollmentCounts },
}));
// Flipped by the scope-filter test: who may see it, and whether test data is on.
const gate = vi.hoisted(() => ({ admin: false, testScope: false }));

vi.mock("../contexts/AuthContext", () => ({
  useAuth: () => ({
    currentRole: { role: "staff" },
    roleFlags: { isAdmin: gate.admin },
    permissions: {
      canManageClasses: true,
      canCreateClasses: true,
      canDeleteClasses: true,
    },
  }),
}));
// Renders the open class's title, so a test can see which row opened it.
vi.mock("../components/ClassEnrollmentDrawer", () => ({
  default: (props: { open: boolean; classInfo: { title: string } | null }) =>
    props.open ? (
      <div data-testid="enrollment-drawer">{props.classInfo?.title}</div>
    ) : null,
}));
vi.mock("../components/ClassForm", () => ({ default: () => null }));
vi.mock("../utils/env", () => ({
  isTestScopeEnabled: () => gate.testScope,
  getAllowedScopes: () => ["prod"],
  env: {},
}));
vi.mock("../utils/analytics", () => ({
  trackEvent: vi.fn(),
  trackWithActor: vi.fn(),
  AnalyticsEvent: {},
}));

const { default: ClassManagementPage } = await import("./ClassManagementPage");

// A table row, or a card in mobile mode.
// A card's name is its title without the subtitle (the teacher).
const cardName = (card: Element) =>
  (
    card.querySelector(".data-card__name") ??
    card.querySelector(".data-card__title")
  )?.textContent?.trim();
const rowTitles = () =>
  Array.from(document.querySelectorAll(".ant-table-row, .data-card")).map(
    row =>
      row.classList.contains("data-card")
        ? cardName(row)
        : row.querySelector("td")?.textContent?.trim()
  );

// Found by its placeholder while it's still empty, then reused.
const comboboxByPlaceholder = (key: string) =>
  screen
    .getAllByRole("combobox")
    .find(el =>
      el.closest(".ant-select")?.textContent?.includes(i18n.t(key))
    ) as HTMLInputElement;

const renderPage = async () => {
  render(<ClassManagementPage />);
  await waitFor(() => expect(rowTitles()).toHaveLength(4));
  const teacherBox = comboboxByPlaceholder(
    "classManagement.page.searchTeacherPlaceholder"
  );
  const typeTeacher = (value: string) =>
    fireEvent.change(teacherBox, { target: { value } });
  return { teacherBox, typeTeacher };
};

beforeEach(() => {
  getClasses.mockReset();
  getClasses.mockImplementation(() => Promise.resolve(classes));
  deleteClass.mockReset();
  deleteClass.mockResolvedValue(undefined);
  getClassEnrollmentCounts.mockReset();
  getClassEnrollmentCounts.mockResolvedValue(new Map());
});

describe("ClassManagementPage teacher filter", () => {
  beforeAll(stubMatchMedia);

  it("lists every teacher, once and sorted, before typing", async () => {
    const { teacherBox } = await renderPage();
    fireEvent.mouseDown(teacherBox);

    expect(visibleOptions()).toEqual(["Dana Levi", "אורית שמש", "מירב אלון"]);
  });

  it("filters the table by teacher, case-insensitively", async () => {
    const { typeTeacher } = await renderPage();

    typeTeacher("מירב");
    expect(rowTitles()).toEqual(["א אמנות", "ג גיאוגרפיה"]);

    typeTeacher("dana");
    expect(rowTitles()).toEqual(["ד דרמה"]);
  });

  it("trims the typed text", async () => {
    const { typeTeacher } = await renderPage();

    typeTeacher(" מירב ");

    expect(rowTitles()).toEqual(["א אמנות", "ג גיאוגרפיה"]);
    expect(visibleOptions()).toEqual(["מירב אלון"]);
  });

  it("suggests each matching teacher once, sorted", async () => {
    const { typeTeacher } = await renderPage();

    typeTeacher("ו");

    expect(visibleOptions()).toEqual(["אורית שמש", "מירב אלון"]);
  });

  it("fills in a picked suggestion and filters to it", async () => {
    const { teacherBox, typeTeacher } = await renderPage();
    typeTeacher("אור");

    fireEvent.click(visibleOptionElements()[0]);

    expect(teacherBox.value).toBe("אורית שמש");
    expect(rowTitles()).toEqual(["ב ביולוגיה"]);
  });
});

const t = (key: string, options?: Record<string, unknown>) =>
  i18n.t(`classManagement.page.${key}`, options);

// A filter label as shown on screen: the text with exactly one trailing
// colon, whether the colon comes from the i18n string or from FilterField.
const shownLabel = (labelKey: string) => `${t(labelKey).replace(/:$/, "")}:`;

// Each filter pair in the bar, in DOM order: a FilterField whose first child is the
// label (rightmost in RTL). The clear button isn't a pair, so it's skipped.
const filterPairs = () =>
  Array.from(
    document.querySelectorAll(
      ".filters-row > .filters-bar__filters > .ant-space-item > .filter-field"
    )
  );

const filterLabels = () =>
  filterPairs().map(pair => pair.firstElementChild?.textContent?.trim() ?? "");

// A filter's control, found through the label rendered beside it.
const pairFor = (labelKey: string) =>
  filterPairs().find(
    pair => pair.firstElementChild?.textContent?.trim() === shownLabel(labelKey)
  );

const comboboxFor = (labelKey: string) =>
  pairFor(labelKey)?.querySelector("[role=combobox]") as HTMLInputElement;

const pick = (labelKey: string, optionText: string) => {
  fireEvent.mouseDown(comboboxFor(labelKey));
  const option = visibleOptionElements().find(
    o => o.textContent === optionText
  ) as HTMLElement;
  fireEvent.click(option);
};

const typeTitle = (value: string) =>
  fireEvent.change(comboboxFor("searchLabel"), { target: { value } });

const clearFilters = () =>
  fireEvent.click(
    screen.getByRole("button", { name: t("clearFiltersButton") })
  );

const dayName = (key: number) =>
  DAYS_OF_WEEK.find(day => day.key === key)?.name as string;

const allTitles = ["א אמנות", "ב ביולוגיה", "ד דרמה", "ג גיאוגרפיה"];

// Characterization: pins today's filter behaviour so the #174 layout move
// can't change it.
describe("ClassManagementPage filters (current behavior)", () => {
  beforeAll(stubMatchMedia);

  it("narrows by class title", async () => {
    await renderPage();

    typeTitle("ביו");

    expect(rowTitles()).toEqual(["ב ביולוגיה"]);
  });

  it("narrows by grade", async () => {
    await renderPage();

    pick("gradeFilterLabel", GetGradeName(4));

    expect(rowTitles()).toEqual(["ב ביולוגיה"]);
  });

  it("narrows by day", async () => {
    await renderPage();

    pick("dayFilterLabel", dayName(1));

    expect(rowTitles()).toEqual(["ג גיאוגרפיה"]);
  });

  it("narrows by track, including 'no track'", async () => {
    await renderPage();

    pick("trackFilterLabel", t("trackFilterOptionNone"));
    expect(rowTitles()).toEqual(["א אמנות", "ב ביולוגיה", "ג גיאוגרפיה"]);

    pick("trackFilterLabel", t("trackFilterOption", { track: 1 }));
    expect(rowTitles()).toEqual(["ד דרמה"]);
  });

  it("clear resets title, grade, day and track", async () => {
    await renderPage();
    pick("gradeFilterLabel", GetGradeName(3));
    pick("dayFilterLabel", dayName(0));
    pick("trackFilterLabel", t("trackFilterOptionNone"));
    typeTitle("א");
    expect(rowTitles()).toEqual(["א אמנות"]);

    clearFilters();

    expect(rowTitles()).toEqual(allTitles);
    expect(comboboxFor("searchLabel").value).toBe("");
  });

  it("clear also resets the teacher search (#231)", async () => {
    const { teacherBox, typeTeacher } = await renderPage();
    typeTeacher("dana");
    expect(rowTitles()).toEqual(["ד דרמה"]);

    clearFilters();

    expect(teacherBox.value).toBe("");
    expect(rowTitles()).toEqual(allTitles);
  });

  it("refresh locks the controls while it refetches", async () => {
    await renderPage();
    let resolve: (value: ClassWithTimeSlot[]) => void = () => {};
    getClasses.mockImplementationOnce(
      () => new Promise<ClassWithTimeSlot[]>(r => (resolve = r))
    );
    const refresh = () =>
      screen.getByRole("button", {
        name: new RegExp(i18n.t("common.actions.refresh")),
      }) as HTMLButtonElement;

    fireEvent.click(refresh());

    await waitFor(() => expect(refresh().disabled).toBe(true));
    expect(comboboxFor("gradeFilterLabel").disabled).toBe(true);
    expect(getClasses).toHaveBeenCalledTimes(2);

    resolve(classes);

    await waitFor(() => expect(refresh().disabled).toBe(false));
    expect(comboboxFor("gradeFilterLabel").disabled).toBe(false);
  });
});

const filterGroups = () =>
  Array.from(
    document.querySelectorAll(
      ".filters-row > .filters-bar__filters, .filters-row > .filters-actions"
    )
  );

const textsOf = (root: Element, selector: string) =>
  Array.from(root.querySelectorAll(selector)).map(el => el.textContent?.trim());

// Structural (#174): one shared FiltersBar holds every filter and action.
describe("ClassManagementPage filters bar", () => {
  beforeAll(stubMatchMedia);

  it("renders a single FiltersBar with no caption or old wrappers", async () => {
    await renderPage();

    expect(document.querySelectorAll(".filters-section")).toHaveLength(1);
    expect(screen.queryByText("מסננים")).toBeNull();
    expect(document.querySelector(".header-main")).toBeNull();
    expect(document.querySelector(".class-management-controls")).toBeNull();
  });

  // DOM order. The bar's groups are RTL, so the first child is rightmost:
  // on screen, right to left, class search ... track, then clear.
  it("puts the class search first and clear last (DOM order)", async () => {
    await renderPage();
    const [filters] = filterGroups();

    expect(filters.lastElementChild?.textContent?.trim()).toBe(
      t("clearFiltersButton")
    );
    expect(filterLabels()).toEqual([
      shownLabel("searchLabel"),
      shownLabel("searchTeacherLabel"),
      shownLabel("gradeFilterLabel"),
      shownLabel("dayFilterLabel"),
      shownLabel("trackFilterLabel"),
    ]);
  });

  // Refresh first in the DOM is rightmost of the RTL actions group.
  it("puts refresh first, then Add, in the actions group (DOM order)", async () => {
    await renderPage();
    const groups = filterGroups();

    expect(groups).toHaveLength(2);
    expect(textsOf(groups[1], "button")).toEqual([
      i18n.t("common.actions.refresh"),
      t("addNewClass"),
    ]);
  });
});

// Characterization (#40): pins the grade filter's behaviour and the filter
// labels, so moving FilterSelect onto FilterField can't change them.
describe("ClassManagementPage grade filter", () => {
  beforeAll(stubMatchMedia);

  it("narrows to the picked grade", async () => {
    await renderPage();

    pick("gradeFilterLabel", GetGradeName(4));

    expect(rowTitles()).toEqual(["ב ביולוגיה"]);
  });

  it("the select's own clear icon brings every row back", async () => {
    await renderPage();
    pick("gradeFilterLabel", GetGradeName(4));
    const clearIcon = pairFor("gradeFilterLabel")?.querySelector(
      ".ant-select-clear"
    ) as HTMLElement;

    fireEvent.mouseDown(clearIcon);

    expect(rowTitles()).toEqual(allTitles);
  });

  it("'clear filters' resets the grade", async () => {
    await renderPage();
    pick("gradeFilterLabel", GetGradeName(4));

    clearFilters();

    expect(rowTitles()).toEqual(allTitles);
    expect(
      pairFor("gradeFilterLabel")?.querySelector(".ant-select-selection-item")
    ).toBeNull();
  });

  it("shows every filter label with a single colon", async () => {
    await renderPage();

    const labels = filterLabels();

    expect(labels).toHaveLength(5);
    labels.forEach(label => expect(label).toMatch(/[^:]:$/));
  });
});

describe("ClassManagementPage clear filters", () => {
  beforeAll(stubMatchMedia);

  const pickFirstOption = (box: HTMLInputElement) => {
    fireEvent.mouseDown(box);
    fireEvent.click(visibleOptionElements()[0]);
  };
  // Picked values in the filters bar only -- the table's page-size Select
  // also shows a selection item once rows are back.
  const selectedItems = () =>
    document.querySelectorAll(".filters-section .ant-select-selection-item");

  it("resets every filter and shows every class again", async () => {
    const { teacherBox, typeTeacher } = await renderPage();
    const titleBox = comboboxByPlaceholder(
      "classManagement.page.searchPlaceholder"
    );
    const selectBoxes = [
      "classManagement.page.dayFilterPlaceholder",
      "classManagement.page.gradeFilterPlaceholder",
      "classManagement.page.trackFilterPlaceholder",
    ].map(comboboxByPlaceholder);

    typeTeacher("מירב");
    fireEvent.change(titleBox, { target: { value: "אמנות" } });
    selectBoxes.forEach(pickFirstOption);
    expect(rowTitles()).toEqual([]);
    expect(selectedItems()).toHaveLength(3);

    fireEvent.click(
      screen.getByRole("button", {
        name: i18n.t("classManagement.page.clearFiltersButton"),
      })
    );

    expect(teacherBox.value).toBe("");
    expect(titleBox.value).toBe("");
    expect(selectedItems()).toHaveLength(0);
    expect(rowTitles()).toEqual(allTitles);
  });
});

// #229: the title filter runs on the shared TextSearch. Its own data adds a
// Latin title (case-insensitivity) and a repeated title (suggested once).
// Rows sort by day, then title; all of these are Sunday.
const titleClasses = [
  makeClass("t1", "א אמנות", "מירב אלון"),
  makeClass("t2", "ב ביולוגיה", "אורית שמש"),
  makeClass("t3", "ג גיאוגרפיה", "מירב אלון"),
  makeClass("t4", "ד Drama", "Dana Levi"),
  makeClass("t5", "ב ביולוגיה", "Dana Levi"),
];

describe("ClassManagementPage title filter", () => {
  beforeAll(stubMatchMedia);
  beforeEach(() => {
    getClasses.mockImplementation(() => Promise.resolve(titleClasses));
  });

  const renderTitlePage = async () => {
    render(<ClassManagementPage />);
    await waitFor(() => expect(rowTitles()).toHaveLength(titleClasses.length));
    const titleBox = comboboxByPlaceholder(
      "classManagement.page.searchPlaceholder"
    );
    const typeTitle = (value: string) =>
      fireEvent.change(titleBox, { target: { value } });
    const typeTeacher = (value: string) =>
      fireEvent.change(
        comboboxByPlaceholder("classManagement.page.searchTeacherPlaceholder"),
        { target: { value } }
      );
    return { titleBox, typeTitle, typeTeacher };
  };

  it("lists every title, once and sorted, before typing", async () => {
    const { titleBox } = await renderTitlePage();
    fireEvent.mouseDown(titleBox);

    expect(visibleOptions()).toEqual([
      "א אמנות",
      "ב ביולוגיה",
      "ג גיאוגרפיה",
      "ד Drama",
    ]);
  });

  it("trims the typed text", async () => {
    const { typeTitle } = await renderTitlePage();

    typeTitle(" גיא ");

    expect(rowTitles()).toEqual(["ג גיאוגרפיה"]);
    expect(visibleOptions()).toEqual(["ג גיאוגרפיה"]);
  });

  it("filters the table by title, case-insensitively", async () => {
    const { typeTitle } = await renderTitlePage();

    typeTitle("ביו");
    expect(rowTitles()).toEqual(["ב ביולוגיה", "ב ביולוגיה"]);

    typeTitle("DRAMA");
    expect(rowTitles()).toEqual(["ד Drama"]);
  });

  it("suggests each matching title once, sorted", async () => {
    const { typeTitle } = await renderTitlePage();

    typeTitle("ו");

    expect(visibleOptions()).toEqual(["א אמנות", "ב ביולוגיה", "ג גיאוגרפיה"]);
  });

  it("fills in a picked suggestion and filters to it", async () => {
    const { titleBox, typeTitle } = await renderTitlePage();
    typeTitle("גיא");

    fireEvent.click(visibleOptionElements()[0]);

    expect(titleBox.value).toBe("ג גיאוגרפיה");
    expect(rowTitles()).toEqual(["ג גיאוגרפיה"]);
  });

  it("combines with the teacher filter", async () => {
    const { typeTeacher, typeTitle } = await renderTitlePage();

    typeTitle("ביו");
    typeTeacher("dana");

    expect(rowTitles()).toEqual(["ב ביולוגיה"]);
  });
});

// #253: deleting a class is a soft delete that hides its Selections, so the
// confirmation shows how many children are enrolled before the admin agrees.
describe("ClassManagementPage delete confirmation", () => {
  beforeAll(stubMatchMedia);
  // Modal.confirm renders outside the test's React tree, so a closing
  // dialog from an earlier test lingers in the DOM. Drop it.
  afterEach(() => {
    Modal.destroyAll();
    document.body
      .querySelectorAll(".ant-modal-root")
      .forEach(el => el.parentElement?.remove());
  });

  const openDeleteConfirm = async (title: string) => {
    const row = Array.from(document.querySelectorAll(".ant-table-row")).find(
      r => r.querySelector("td")?.textContent?.trim() === title
    ) as HTMLElement;
    fireEvent.click(
      row.querySelector(
        `button[title="${i18n.t("classManagement.table.actions.more")}"]`
      ) as HTMLElement
    );
    fireEvent.click(await screen.findByText(i18n.t("common.actions.delete")));
    const titles = await screen.findAllByText(
      i18n.t("classManagement.table.deleteConfirmDescription")
    );
    return titles[titles.length - 1].closest(".ant-modal") as HTMLElement;
  };

  it("shows the class's enrolled-children count", async () => {
    getClassEnrollmentCounts.mockResolvedValue(new Map([["k2", 7]]));
    await renderPage();

    const dialog = await openDeleteConfirm("ב ביולוגיה");

    expect(dialog.textContent).toContain(
      i18n.t("schedule.enrollment.students", { count: 7 })
    );
  });

  it("shows a zero count for a class nobody enrolled in", async () => {
    await renderPage();

    const dialog = await openDeleteConfirm("א אמנות");

    expect(dialog.textContent).toContain(
      i18n.t("schedule.enrollment.students", { count: 0 })
    );
  });

  it("deletes on confirm and drops the class from the list", async () => {
    await renderPage();
    const dialog = await openDeleteConfirm("א אמנות");
    getClasses.mockImplementation(() =>
      Promise.resolve(classes.filter(cls => cls.id !== "k1"))
    );

    fireEvent.click(
      within(dialog).getByRole("button", {
        name: i18n.t("common.confirmDelete.ok.delete"),
      })
    );

    await waitFor(() => expect(deleteClass).toHaveBeenCalledWith("k1"));
    await waitFor(() => expect(rowTitles()).not.toContain("א אמנות"));
  });
});

describe("ClassManagementPage row opens the enrollment drawer", () => {
  beforeAll(stubMatchMedia);

  const rowOf = (title: string) =>
    Array.from(document.querySelectorAll<HTMLElement>(".ant-table-row")).find(
      row => row.querySelector("td")?.textContent?.trim() === title
    ) as HTMLElement;

  it("opens on a click", async () => {
    await renderPage();

    fireEvent.click(rowOf("א אמנות"));

    expect(screen.getByTestId("enrollment-drawer").textContent).toBe("א אמנות");
  });

  it("opens on Enter from the focused row", async () => {
    await renderPage();
    const row = rowOf("א אמנות");

    row.focus();
    fireEvent.keyDown(row, { key: "Enter" });

    expect(document.activeElement).toBe(row);
    expect(screen.getByTestId("enrollment-drawer").textContent).toBe("א אמנות");
  });

  it("does not open from the row's more button", async () => {
    await renderPage();
    const more = rowOf("א אמנות").querySelector("button") as HTMLElement;

    fireEvent.click(more);
    fireEvent.keyDown(more, { key: "Enter" });

    expect(screen.queryByTestId("enrollment-drawer")).toBeNull();
  });
});

describe("ClassManagementPage info box on desktop", () => {
  beforeAll(stubMatchMedia);

  it("is shown", async () => {
    render(<ClassManagementPage />);
    await waitFor(() => expect(rowTitles()).toHaveLength(4));
    expect(screen.getByText(t("managementAlertTitle"))).toBeTruthy();
  });
});

// Mobile mode (#381): only the class search stays on the bar; the teacher
// search, grade, day and track are in a sheet behind "סינון".
describe("ClassManagementPage filters on a phone", () => {
  beforeAll(stubMatchMedia);

  const renderMobile = async () => {
    render(
      <PrimitivesModeProvider mode="mobile">
        <ClassManagementPage />
      </PrimitivesModeProvider>
    );
    await waitFor(() => expect(rowTitles()).toHaveLength(4));
  };
  const filtersButton = () =>
    screen.getByRole("button", {
      name: new RegExp(i18n.t("filtersBar.title")),
    });
  // A select shows its placeholder while empty: find it by that.
  const byPlaceholder = (sheet: HTMLElement, key: string) =>
    within(sheet)
      .getAllByRole("combobox")
      .find(el =>
        el.closest(".ant-select")?.textContent?.includes(t(key))
      ) as HTMLInputElement;
  const gradeControl = (sheet: HTMLElement) =>
    byPlaceholder(sheet, "gradeFilterPlaceholder");
  const teacherControl = (sheet: HTMLElement) =>
    byPlaceholder(sheet, "searchTeacherPlaceholder");

  it("filters from the sheet, counts the filters in it, and clears everything", async () => {
    await renderMobile();
    const bar = document.querySelector(".filters-section") as HTMLElement;
    // On the bar: the class search and the button; no clear button, no grade.
    expect(within(bar).getAllByRole("combobox")).toHaveLength(1);
    expect(
      within(bar).queryByRole("button", { name: t("clearFiltersButton") })
    ).toBeNull();
    fireEvent.change(within(bar).getByRole("combobox"), {
      target: { value: "ביו" },
    });
    expect(rowTitles()).toEqual(["ב ביולוגיה"]);
    expect(filtersButton().textContent).not.toMatch(/\(/);

    fireEvent.click(filtersButton());
    const sheet = screen.getByRole("dialog");
    fireEvent.mouseDown(gradeControl(sheet));
    fireEvent.click(
      visibleOptionElements().find(o => o.textContent === GetGradeName(3))!
    );
    fireEvent.change(teacherControl(sheet), {
      target: { value: "אורית" },
    });

    expect(rowTitles()).toEqual([]);
    expect(filtersButton().textContent).toContain("(2)");

    fireEvent.click(
      within(sheet).getByRole("button", { name: i18n.t("common.clear") })
    );

    expect(rowTitles()).toEqual(allTitles);
    expect(filtersButton().textContent).not.toMatch(/\(/);
    expect((within(bar).getByRole("combobox") as HTMLInputElement).value).toBe(
      ""
    );
  });

  it("suggests teachers while typing in the sheet", async () => {
    await renderMobile();
    fireEvent.click(filtersButton());
    const sheet = screen.getByRole("dialog");

    fireEvent.change(teacherControl(sheet), {
      target: { value: "ו" },
    });

    expect(visibleOptions()).toEqual(["אורית שמש", "מירב אלון"]);
  });
});

// Mobile mode (#382): the table is cards; a card opens the enrollment drawer
// like a row, and its corner menu is its own.
describe("ClassManagementPage cards on a phone", () => {
  beforeAll(stubMatchMedia);

  const cardOf = (title: string) =>
    Array.from(document.querySelectorAll<HTMLElement>(".data-card")).find(
      card => cardName(card) === title
    ) as HTMLElement;
  const renderMobile = async () => {
    render(
      <PrimitivesModeProvider mode="mobile">
        <ClassManagementPage />
      </PrimitivesModeProvider>
    );
    await waitFor(() => expect(rowTitles()).toHaveLength(4));
  };

  it("hides the info box on a phone", async () => {
    await renderMobile();
    expect(screen.queryByText(t("managementAlertTitle"))).toBeNull();
  });

  it("shows a card per class, in the table's default order", async () => {
    await renderMobile();

    expect(document.querySelector("table")).toBeNull();
    expect(rowTitles()).toEqual(allTitles);
  });

  it("reads as the name with its teacher, the time, and the grade, the type and the count on the other side", async () => {
    getClassEnrollmentCounts.mockResolvedValue(new Map([["k4", 3]]));
    await renderMobile();
    const card = cardOf("ד דרמה");

    expect(card.querySelector(".data-card__name")?.textContent).toBe("ד דרמה");
    expect(card.querySelector(".data-card__subtitle")?.textContent).toBe(
      "Dana Levi"
    );
    // Nothing under the name but the time: the grade and the count are on the
    // other side.
    expect(card.querySelector(".data-card__meta")).toBeNull();

    const rows = card.querySelector(".data-card__rows") as HTMLElement;
    const time = rows.firstElementChild as HTMLElement;
    // The time is a bare line (no label) before the labelled rows.
    expect(time.querySelector("dt")).toBeNull();
    expect(time.textContent).toContain(
      DAYS_OF_WEEK.find(day => day.key === 0)?.name
    );
    expect(time.textContent).toContain("08:00");
    expect(
      Array.from(rows.querySelectorAll("dt")).map(dt => dt.textContent)
    ).toEqual([i18n.t("classManagement.table.roomColumn")]);

    // The far side, top to bottom: the grade, the type tags (the track is one
    // of them), then the enrolled count.
    const aside = card.querySelector(".data-card__aside") as HTMLElement;
    expect(card.querySelector(".data-card__main")?.contains(aside)).toBe(false);
    const items = Array.from(
      aside.querySelectorAll(".data-card__aside-item")
    ) as HTMLElement[];
    expect(items).toHaveLength(3);
    expect(items[0].textContent).toBe(GetGradeName(3));
    expect(items[1].textContent).toContain(
      i18n.t("classManagement.table.trackTag", { track: 1 })
    );
    expect(items[2].textContent?.trim()).toBe("3");
  });

  it("opens the enrollment drawer on a card click and on Enter", async () => {
    await renderMobile();

    fireEvent.click(cardOf("א אמנות"));
    expect(screen.getByTestId("enrollment-drawer").textContent).toBe("א אמנות");

    const card = cardOf("ב ביולוגיה");
    card.focus();
    fireEvent.keyDown(card, { key: "Enter" });
    expect(screen.getByTestId("enrollment-drawer").textContent).toBe(
      "ב ביולוגיה"
    );
  });

  it("opens the corner menu without opening the drawer", async () => {
    await renderMobile();
    const more = cardOf("א אמנות").querySelector(
      ".data-card__actions button"
    ) as HTMLElement;

    fireEvent.click(more);

    expect(screen.queryByTestId("enrollment-drawer")).toBeNull();
    expect(await screen.findByText(i18n.t("common.actions.edit"))).toBeTruthy();
  });
});

describe("ClassManagementPage scope filter on a phone", () => {
  beforeAll(stubMatchMedia);

  it("counts a narrowed scope only while the scope filter is shown", async () => {
    gate.testScope = true;
    gate.admin = true;
    // A new element each time, so the rerender is not skipped.
    const ui = () => (
      <PrimitivesModeProvider mode="mobile">
        <ClassManagementPage />
      </PrimitivesModeProvider>
    );
    const { rerender } = render(ui());
    await waitFor(() => expect(rowTitles()).toHaveLength(4));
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
