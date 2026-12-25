// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Child } from "@/types";

const auth = { isStaff: true, canPickSchedule: false };

const make = (id: string, grade: number) =>
  ({ id, firstName: id, lastName: "x", grade }) as unknown as Child;

const ctx = {
  children: [] as Child[],
  loading: false,
  selectedChild: undefined as Child | undefined,
  setSelectedChild: vi.fn(),
  updateChild: vi.fn(),
};

vi.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({
    roleFlags: { isStaff: auth.isStaff },
    permissions: { canPickSchedule: auth.canPickSchedule },
  }),
}));
vi.mock("../../contexts/AllChildrenContext", () => ({
  useAllChildrenContext: () => ctx,
}));

const { useStaffStudentPicker } = await import("./useStaffStudentPicker");

const setGrade = vi.fn();
const render = () =>
  renderHook(() => useStaffStudentPicker({ setGrade })).result;

describe("useStaffStudentPicker", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.isStaff = true;
    auth.canPickSchedule = false;
    ctx.children = [make("a", 3), make("b", 5)];
    ctx.loading = false;
    ctx.selectedChild = undefined;
  });

  it("is active for staff who cannot pick a schedule", () => {
    expect(render().current.active).toBe(true);
  });

  it("is not active for staff+parent (acts as parent, #192)", () => {
    auth.canPickSchedule = true;
    expect(render().current.active).toBe(false);
  });

  it("is not active without the staff role", () => {
    auth.isStaff = false;
    expect(render().current.active).toBe(false);
  });

  it("select(id) picks the student and follows their grade", () => {
    const result = render();
    act(() => result.current.select("b"));
    expect(ctx.setSelectedChild).toHaveBeenCalledWith(ctx.children[1]);
    expect(setGrade).toHaveBeenCalledWith(5);
  });

  it("select(undefined) clears the pick, grade untouched", () => {
    const result = render();
    act(() => result.current.select(undefined));
    expect(ctx.setSelectedChild).toHaveBeenCalledWith(undefined);
    expect(setGrade).not.toHaveBeenCalled();
  });

  it("select(unknown id) clears the pick, grade untouched", () => {
    const result = render();
    act(() => result.current.select("nope"));
    expect(ctx.setSelectedChild).toHaveBeenCalledWith(undefined);
    expect(setGrade).not.toHaveBeenCalled();
  });

  it("add(child) picks the new student and follows their grade", () => {
    const result = render();
    const created = make("new", 2);
    act(() => result.current.add(created));
    expect(ctx.setSelectedChild).toHaveBeenCalledWith(created);
    expect(setGrade).toHaveBeenCalledWith(2);
  });

  it("passes the context values through unchanged", () => {
    ctx.selectedChild = ctx.children[0];
    ctx.loading = true;
    const { current } = render();
    expect(current.list).toBe(ctx.children);
    expect(current.loading).toBe(true);
    expect(current.selected).toBe(ctx.selectedChild);
    expect(current.updateChild).toBe(ctx.updateChild);
    expect(current.setSelected).toBe(ctx.setSelectedChild);
  });
});
