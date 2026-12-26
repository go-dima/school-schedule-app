// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import "../../utils/i18n";
import he from "@/locales/he.json";
import { stubMatchMedia } from "../../testUtils/antdDom";
import type { Child } from "@/types";
import {
  MobileStaffScheduleView,
  type MobileStaffScheduleViewProps,
} from "./MobileStaffScheduleView";
import { buildStaffDayAgenda } from "./dayAgenda";
import {
  mockTimeSlots,
  staffWeekView,
} from "../../stories/fixtures/scheduleFixtures";

// The student picker reads the signed-in role and the roster context (for
// the "add student" row); neither matters here.
vi.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({ roleFlags: {}, permissions: {}, user: { id: "u" } }),
}));
vi.mock("../../contexts/AllChildrenContext", () => ({
  useAllChildrenContext: () => ({ createChild: vi.fn() }),
}));

const alerts = he.schedule.page.alerts;

const baseProps = (
  overrides: Partial<MobileStaffScheduleViewProps> = {}
): MobileStaffScheduleViewProps => ({
  // 2026-10-06 is a Tuesday.
  now: new Date(2026, 9, 6, 9, 0),
  tabs: ["student", "mine", "staff"],
  tab: "mine",
  onTabChange: () => {},
  pageLoading: false,
  gridLoading: false,
  loading: false,
  onRefresh: () => {},
  error: null,
  entriesForDay: day => buildStaffDayAgenda(day, mockTimeSlots, staffWeekView),
  students: {
    list: [] as Child[],
    selectedId: null,
    loading: false,
    onSelect: () => {},
    onAdd: () => {},
  },
  staff: {
    members: [],
    loading: false,
    selected: undefined,
    onSelect: () => {},
  },
  ...overrides,
});

const renderView = (overrides?: Partial<MobileStaffScheduleViewProps>) =>
  render(<MobileStaffScheduleView {...baseProps(overrides)} />);

const refreshButton = () =>
  screen.queryByRole("button", { name: he.common.actions.refresh });

describe("MobileStaffScheduleView", () => {
  beforeAll(stubMatchMedia);
  afterEach(cleanup);

  it("shows only the page spinner while the page loads", () => {
    renderView({ pageLoading: true });
    expect(screen.queryAllByRole("tab")).toHaveLength(0);
    expect(screen.getByText(he.schedule.page.loading)).toBeTruthy();
  });

  it("shows the tab bar for several tabs and hides it for one", () => {
    renderView();
    expect(document.querySelector(".schedule-tabs")).not.toBeNull();
    cleanup();
    renderView({ tabs: ["student"], tab: "student" });
    expect(document.querySelector(".schedule-tabs")).toBeNull();
  });

  it("offers refresh, not print, in the tab bar", () => {
    const onRefresh = vi.fn();
    renderView({ onRefresh });
    fireEvent.click(refreshButton()!);
    expect(onRefresh).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByRole("button", {
        name: new RegExp(he.common.actions.print),
      })
    ).toBeNull();
  });

  it("disables refresh while loading", () => {
    renderView({ loading: true });
    expect((refreshButton() as HTMLButtonElement).disabled).toBe(true);
  });

  it("reports a tab click", () => {
    const onTabChange = vi.fn();
    renderView({ onTabChange });
    fireEvent.click(
      screen.getByRole("tab", { name: he.schedule.page.labels.staffView })
    );
    expect(onTabChange).toHaveBeenCalledWith("staff");
  });

  it("my schedule shows the week with plain rows and no picker", () => {
    renderView({ tab: "mine", onSlotTap: () => {} });
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.queryAllByRole("button", { name: /./ }).length).toBe(1); // refresh only
  });

  it("staff tab with nobody picked asks for a pick and shows no week", () => {
    renderView({ tab: "staff" });
    expect(screen.getByText(alerts.noStaffSelected.title)).toBeTruthy();
    expect(document.querySelector(".mobile-schedule-strip")).toBeNull();
  });

  it("staff tab with a pick shows the week, rows not tappable even with a handler", () => {
    renderView({
      tab: "staff",
      onSlotTap: () => {},
      staff: {
        members: [],
        loading: false,
        selected: "someone",
        onSelect: () => {},
      },
    });
    expect(screen.queryByText(alerts.noStaffSelected.title)).toBeNull();
    expect(document.querySelector(".mobile-schedule-strip")).not.toBeNull();
    // Only the refresh button: the rows are not buttons.
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("students tab with nobody picked asks for a pick and shows no week", () => {
    renderView({ tab: "student" });
    expect(screen.getByText(alerts.noChildSelected.title)).toBeTruthy();
    expect(document.querySelector(".mobile-schedule-strip")).toBeNull();
  });

  it("students tab with a pick makes lesson rows buttons only with a handler", () => {
    const picked = {
      list: [] as Child[],
      selectedId: "student-1",
      loading: false,
      onSelect: () => {},
      onAdd: () => {},
    };
    renderView({ tab: "student", students: picked });
    const plain = screen.getAllByRole("button").length;
    cleanup();
    renderView({ tab: "student", students: picked, onSlotTap: () => {} });
    expect(screen.getAllByRole("button").length).toBeGreaterThan(plain);
  });

  it("students tab says the rows are classes on offer when there is no save target", () => {
    const picked = {
      list: [] as Child[],
      selectedId: "student-1",
      loading: false,
      onSelect: () => {},
      onAdd: () => {},
    };
    renderView({ tab: "student", students: picked });
    expect(screen.queryByText(alerts.classesOnOffer)).toBeNull();
    cleanup();
    renderView({ tab: "student", students: { ...picked, offerOnly: true } });
    expect(screen.getByText(alerts.classesOnOffer)).toBeTruthy();
    cleanup();
    renderView({ tab: "mine", students: { ...picked, offerOnly: true } });
    expect(screen.queryByText(alerts.classesOnOffer)).toBeNull();
  });

  it("shows a load error above the week", () => {
    renderView({ error: "boom" });
    expect(screen.getByText(he.schedule.page.error.loadData)).toBeTruthy();
    expect(screen.getByText("boom")).toBeTruthy();
  });

  it("spins over the week while it loads", () => {
    renderView({ gridLoading: true });
    expect(document.querySelector(".ant-spin-spinning")).not.toBeNull();
  });
});
