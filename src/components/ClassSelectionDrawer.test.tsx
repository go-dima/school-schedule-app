// @vitest-environment jsdom
import {
  act,
  cleanup,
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
import { ConfigProvider } from "antd";
import "../utils/i18n";
import type React from "react";
import he from "@/locales/he.json";
import { PrimitivesModeProvider } from "@/primitives";
import type { ClassWithTimeSlot, TimeSlot } from "@/types";
import { stubMatchMedia } from "../testUtils/antdDom";

vi.mock("@/services/supabase", () => ({ supabase: {} }));

const { default: ClassSelectionDrawer } = await import(
  "./ClassSelectionDrawer"
);

const slot: TimeSlot = {
  id: "ts-1",
  name: "שיעור ראשון",
  startTime: "09:10",
  endTime: "09:50",
  createdAt: "",
  updatedAt: "",
};

const makeClass = (id: string, title: string, patch = {}): ClassWithTimeSlot =>
  ({
    id,
    title,
    description: "",
    teacher: "מורה",
    slots: [{ dayOfWeek: 0, timeSlotId: "ts-1", timeSlot: slot }],
    grades: [3],
    isMandatory: false,
    isDouble: false,
    groupNumber: null,
    trackNumber: null,
    room: "",
    scope: "prod",
    createdAt: "",
    updatedAt: "",
    ...patch,
  }) as ClassWithTimeSlot;

const A = makeClass("a", "מתמטיקה");
const B = makeClass("b", "אנגלית");
const C = makeClass("c", "אומנות");

type Props = React.ComponentProps<typeof ClassSelectionDrawer>;

const onClose = vi.fn();
const onSelect = vi.fn();
const onUnselect = vi.fn();

const mount = (mode: "desktop" | "mobile", props: Partial<Props> = {}) =>
  render(
    <ConfigProvider theme={{ token: { motion: false } }}>
      <PrimitivesModeProvider mode={mode}>
        <ClassSelectionDrawer
          open
          onClose={onClose}
          timeSlot={slot}
          dayOfWeek={0}
          classes={[A, B, C]}
          canSelectClasses
          onClassSelect={onSelect}
          onClassUnselect={onUnselect}
          timeSlots={[slot]}
          {...props}
        />
      </PrimitivesModeProvider>
    </ConfigProvider>
  );

const cardOf = (title: string) =>
  screen.getByText(title).closest<HTMLElement>(".class-selection-card")!;
const buttonOf = (title: string) => within(cardOf(title)).getByRole("button");
const tap = (title: string) => fireEvent.click(buttonOf(title));
const footer = () => document.querySelector<HTMLElement>(".ant-drawer-footer")!;
// Footer order is the contract: Confirm first (rightmost in RTL), Cancel second.
// By position, since a loading Confirm gets an icon label of its own.
const confirm = () => within(footer()).getAllByRole("button")[0];
const cancel = () => within(footer()).getAllByRole("button")[1];

const deferred = () => {
  let resolve: (v: boolean) => void = () => {};
  let reject: (e: Error) => void = () => {};
  const promise = new Promise<boolean>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

describe("ClassSelectionDrawer, mobile (pending choice, confirm to save)", () => {
  beforeAll(stubMatchMedia);
  beforeEach(() => {
    vi.clearAllMocks();
    onSelect.mockResolvedValue(true);
    onUnselect.mockResolvedValue(true);
  });
  afterEach(cleanup);

  it("marks a tapped class without saving, and enables Confirm", () => {
    mount("mobile");
    expect(confirm().hasAttribute("disabled")).toBe(true);
    tap("אנגלית");
    expect(cardOf("אנגלית").classList.contains("selected")).toBe(true);
    expect(onSelect).not.toHaveBeenCalled();
    expect(confirm().hasAttribute("disabled")).toBe(false);
  });

  it("puts Confirm first and Cancel second in the footer (rightmost in RTL)", () => {
    mount("mobile");
    const buttons = within(footer()).getAllByRole("button");
    expect(buttons.map(b => b.textContent)).toEqual([
      he.common.ok,
      he.common.actions.cancel,
    ]);
  });

  it("Confirm saves the mark, then closes", async () => {
    mount("mobile");
    tap("אנגלית");
    fireEvent.click(confirm());
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    expect(onSelect.mock.calls).toEqual([["b"]]);
    expect(onUnselect).not.toHaveBeenCalled();
  });

  it("Cancel drops the pending mark: no writes, closes", () => {
    mount("mobile");
    tap("אנגלית");
    fireEvent.click(cancel());
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
    expect(onUnselect).not.toHaveBeenCalled();
  });

  it("the close button drops the pending mark too", () => {
    mount("mobile");
    tap("אנגלית");
    fireEvent.click(screen.getByRole("button", { name: /close/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("an unchanged choice keeps Confirm disabled", () => {
    mount("mobile", { selectedClasses: ["a"] });
    expect(confirm().hasAttribute("disabled")).toBe(true);
    tap("מתמטיקה"); // unmark
    expect(confirm().hasAttribute("disabled")).toBe(false);
    tap("מתמטיקה"); // mark again
    expect(confirm().hasAttribute("disabled")).toBe(true);
  });

  it("unmark: Confirm unselects the class", async () => {
    mount("mobile", { selectedClasses: ["a"] });
    tap("מתמטיקה");
    fireEvent.click(confirm());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onUnselect.mock.calls).toEqual([["a"]]);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("replace: a tap on another class swaps the mark; Confirm unselects, then selects", async () => {
    const order: string[] = [];
    onUnselect.mockImplementation(async (id: string) => {
      order.push(`unselect ${id}`);
      return true;
    });
    onSelect.mockImplementation(async (id: string) => {
      order.push(`select ${id}`);
      return true;
    });
    mount("mobile", { selectedClasses: ["a"] });
    tap("אנגלית");
    expect(cardOf("מתמטיקה").classList.contains("selected")).toBe(false);
    expect(cardOf("אנגלית").classList.contains("selected")).toBe(true);
    fireEvent.click(confirm());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(order).toEqual(["unselect a", "select b"]);
  });

  it("failed replace: restores the old class, says so, stays open", async () => {
    onSelect.mockImplementation(async (id: string) => id !== "b");
    mount("mobile", { selectedClasses: ["a"] });
    tap("אנגלית");
    fireEvent.click(confirm());
    expect(
      await screen.findByText(he.schedule.drawer.replaceFailedRestored)
    ).toBeTruthy();
    expect(onUnselect.mock.calls).toEqual([["a"]]);
    expect(onSelect.mock.calls).toEqual([["b"], ["a"]]);
    expect(onClose).not.toHaveBeenCalled();
    // The pending choice is the restored class again.
    expect(cardOf("מתמטיקה").classList.contains("selected")).toBe(true);
    expect(cardOf("אנגלית").classList.contains("selected")).toBe(false);
  });

  it("a rejected write counts as a failure", async () => {
    onSelect.mockImplementation(async (id: string) => {
      if (id === "b") throw new Error("boom");
      return true;
    });
    mount("mobile", { selectedClasses: ["a"] });
    tap("אנגלית");
    fireEvent.click(confirm());
    expect(
      await screen.findByText(he.schedule.drawer.replaceFailedRestored)
    ).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("failed replace and failed restore: says the old class is not back", async () => {
    onSelect.mockResolvedValue(false);
    mount("mobile", { selectedClasses: ["a"] });
    tap("אנגלית");
    fireEvent.click(confirm());
    expect(
      await screen.findByText(he.schedule.drawer.replaceFailedNotRestored)
    ).toBeTruthy();
    expect(onSelect.mock.calls).toEqual([["b"], ["a"]]);
    expect(onClose).not.toHaveBeenCalled();
    expect(cardOf("מתמטיקה").classList.contains("selected")).toBe(false);
    expect(cardOf("אנגלית").classList.contains("selected")).toBe(false);
  });

  it("failed unselect: no add call, a plain save error, stays open", async () => {
    onUnselect.mockResolvedValue(false);
    mount("mobile", { selectedClasses: ["a"] });
    tap("אנגלית");
    fireEvent.click(confirm());
    expect(await screen.findByText(he.schedule.drawer.saveFailed)).toBeTruthy();
    expect(onSelect).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("failed mark: a plain save error, the mark stays for a retry", async () => {
    onSelect.mockResolvedValue(false);
    mount("mobile");
    tap("אנגלית");
    fireEvent.click(confirm());
    expect(await screen.findByText(he.schedule.drawer.saveFailed)).toBeTruthy();
    expect(cardOf("אנגלית").classList.contains("selected")).toBe(true);
    expect(confirm().hasAttribute("disabled")).toBe(false);
  });

  it("the next tap clears the error", async () => {
    onSelect.mockResolvedValue(false);
    mount("mobile");
    tap("אנגלית");
    fireEvent.click(confirm());
    await screen.findByText(he.schedule.drawer.saveFailed);
    tap("אנגלית");
    expect(screen.queryByText(he.schedule.drawer.saveFailed)).toBeNull();
  });

  it("saving: Confirm is busy, a second tap writes once, closing is ignored", async () => {
    const pending = deferred();
    onSelect.mockReturnValue(pending.promise);
    mount("mobile");
    tap("אנגלית");
    fireEvent.click(confirm());
    expect(confirm().classList.contains("ant-btn-loading")).toBe(true);
    expect(cancel().hasAttribute("disabled")).toBe(true);
    fireEvent.click(confirm());
    fireEvent.keyDown(document.body, { key: "Escape", keyCode: 27 });
    fireEvent.click(screen.getByRole("button", { name: /close/i }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    await act(async () => pending.resolve(true));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it("a locked marked class cannot be unmarked and greys the others out", () => {
    mount("mobile", { selectedClasses: ["a"], lockedClassIds: ["a"] });
    expect(buttonOf("מתמטיקה").hasAttribute("disabled")).toBe(true);
    expect(buttonOf("אנגלית").hasAttribute("disabled")).toBe(true);
    expect(cardOf("אנגלית").classList.contains("grayed-out")).toBe(true);
    expect(confirm().hasAttribute("disabled")).toBe(true);
  });

  it("an unlocked marked class does not grey the others out (a tap replaces)", () => {
    mount("mobile", { selectedClasses: ["a"] });
    expect(buttonOf("אנגלית").hasAttribute("disabled")).toBe(false);
    expect(cardOf("אנגלית").classList.contains("grayed-out")).toBe(false);
  });

  it("shows the lock reason as text", () => {
    mount("mobile", { lockedClassIds: ["b"] });
    expect(
      screen.getByText(he.schedule.drawer.lockedClassUnselectableTooltip)
    ).toBeTruthy();
  });

  it("a conflicting class cannot be marked and says why", () => {
    mount("mobile", { conflictingClasses: [B] });
    expect(buttonOf("אנגלית").hasAttribute("disabled")).toBe(true);
    expect(screen.getByText(he.schedule.drawer.timeConflictTitle)).toBeTruthy();
  });

  it("two saved classes (an existing conflict) can be reduced to one", async () => {
    mount("mobile", { selectedClasses: ["a", "b"], classes: [A, B, C] });
    tap("מתמטיקה");
    expect(cardOf("אנגלית").classList.contains("selected")).toBe(true);
    fireEvent.click(confirm());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onUnselect.mock.calls).toEqual([["a"]]);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("restores every removed class when a later write fails", async () => {
    onSelect.mockImplementation(async (id: string) => id !== "c");
    mount("mobile", { selectedClasses: ["a", "b"], classes: [A, B, C] });
    tap("אומנות"); // replaces both a and b
    fireEvent.click(confirm());
    await screen.findByText(he.schedule.drawer.replaceFailedRestored);
    expect(onUnselect.mock.calls).toEqual([["a"], ["b"]]);
    expect(onSelect.mock.calls).toEqual([["c"], ["b"], ["a"]]);
  });

  // `selectedClasses` is the child's whole week; the sheet edits one slot.
  const WEEK = Array.from({ length: 11 }, (_, i) => `other-${i}`);

  it("keeps a class saved outside this slot: Confirm never unselects it", async () => {
    mount("mobile", { selectedClasses: ["a", "far"] });
    tap("אנגלית");
    fireEvent.click(confirm());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onUnselect.mock.calls).toEqual([["a"]]);
    expect(onSelect.mock.calls).toEqual([["b"]]);
  });

  it("replace with 12 classes saved week-wide only removes the slot's class", async () => {
    mount("mobile", { selectedClasses: ["a", ...WEEK] });
    tap("אנגלית");
    fireEvent.click(confirm());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onUnselect.mock.calls).toEqual([["a"]]);
    expect(onSelect.mock.calls).toEqual([["b"]]);
  });

  it("a mark in an empty slot only adds, whatever is saved elsewhere", async () => {
    mount("mobile", { selectedClasses: WEEK });
    tap("אנגלית");
    fireEvent.click(confirm());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onUnselect).not.toHaveBeenCalled();
    expect(onSelect.mock.calls).toEqual([["b"]]);
  });

  it("classes saved only elsewhere leave Confirm disabled", () => {
    mount("mobile", { selectedClasses: WEEK });
    expect(confirm().hasAttribute("disabled")).toBe(true);
  });

  it("a failed replace restores only this slot's class", async () => {
    onSelect.mockImplementation(async (id: string) => id !== "b");
    mount("mobile", { selectedClasses: ["a", ...WEEK] });
    tap("אנגלית");
    fireEvent.click(confirm());
    await screen.findByText(he.schedule.drawer.replaceFailedRestored);
    expect(onUnselect.mock.calls).toEqual([["a"]]);
    expect(onSelect.mock.calls).toEqual([["b"], ["a"]]);
  });

  it("a locked class in another slot does not grey out this slot's cards", () => {
    mount("mobile", {
      selectedClasses: ["far", "a"],
      lockedClassIds: ["far"],
    });
    expect(buttonOf("אנגלית").hasAttribute("disabled")).toBe(false);
    expect(cardOf("אנגלית").classList.contains("grayed-out")).toBe(false);
  });

  it("view only: no footer, no buttons", () => {
    mount("mobile", { canSelectClasses: false });
    expect(footer()).toBeNull();
    expect(
      screen.queryAllByRole("button", { name: he.schedule.drawer.selectButton })
    ).toHaveLength(0);
  });

  it("the sheet re-opens with the saved choice, not an old pending one", () => {
    const view = mount("mobile", { selectedClasses: ["a"] });
    tap("אנגלית");
    const reopen = (open: boolean) =>
      view.rerender(
        <ConfigProvider theme={{ token: { motion: false } }}>
          <PrimitivesModeProvider mode="mobile">
            <ClassSelectionDrawer
              open={open}
              onClose={onClose}
              timeSlot={slot}
              dayOfWeek={0}
              classes={[A, B, C]}
              canSelectClasses
              selectedClasses={["a"]}
              onClassSelect={onSelect}
              onClassUnselect={onUnselect}
              timeSlots={[slot]}
            />
          </PrimitivesModeProvider>
        </ConfigProvider>
      );
    reopen(false);
    reopen(true);
    expect(cardOf("מתמטיקה").classList.contains("selected")).toBe(true);
    expect(cardOf("אנגלית").classList.contains("selected")).toBe(false);
  });
});

describe("ClassSelectionDrawer, desktop (a tap saves)", () => {
  beforeAll(stubMatchMedia);
  beforeEach(() => {
    vi.clearAllMocks();
  });
  afterEach(cleanup);

  it("a tap selects at once, and there is no footer", () => {
    mount("desktop");
    tap("אנגלית");
    expect(onSelect.mock.calls).toEqual([["b"]]);
    expect(footer()).toBeNull();
  });

  it("a tap on a selected class unselects it at once", () => {
    mount("desktop", { selectedClasses: ["a"] });
    tap("מתמטיקה");
    expect(onUnselect.mock.calls).toEqual([["a"]]);
  });

  it("greys out the other classes while one is selected", () => {
    mount("desktop", { selectedClasses: ["a"] });
    expect(buttonOf("אנגלית").hasAttribute("disabled")).toBe(true);
  });

  it("shows no lock reason text", () => {
    mount("desktop", { lockedClassIds: ["b"] });
    expect(
      screen.queryByText(he.schedule.drawer.lockedClassUnselectableTooltip)
    ).toBeNull();
  });
});

describe("ClassSelectionDrawer without a provider", () => {
  beforeAll(stubMatchMedia);
  afterEach(cleanup);

  it("is the desktop drawer", () => {
    render(
      <ClassSelectionDrawer
        open
        onClose={onClose}
        timeSlot={slot}
        dayOfWeek={0}
        classes={[A]}
        canSelectClasses
        timeSlots={[slot]}
      />
    );
    expect(document.querySelector(".ant-drawer-left")).not.toBeNull();
    expect(footer()).toBeNull();
  });
});
