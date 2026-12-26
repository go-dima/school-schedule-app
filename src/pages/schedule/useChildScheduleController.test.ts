// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import he from "@/locales/he.json";
import type { Child, ClassWithTimeSlot } from "@/types";

// The controller is shared by the desktop and mobile Schedule pages. These
// tests pin what its selection actions do, with every data hook mocked:
// `toggle` (the desktop save path, which must not change), the explicit
// `select` / `unselect` (the mobile sheet's writes) and the save target
// (committed for staff, draft for a parent or child).

const mocks = vi.hoisted(() => ({
  messageWarning: vi.fn(),
  messageError: vi.fn(),
  trackWithActor: vi.fn(),
  hookSelect: vi.fn(),
  hookUnselect: vi.fn(),
  hookRefetch: vi.fn(),
  useSelectedScheduleArgs: vi.fn(),
}));

vi.mock("antd", async importOriginal => ({
  ...(await importOriginal<typeof import("antd")>()),
  message: {
    warning: mocks.messageWarning,
    error: mocks.messageError,
  },
}));

vi.mock("../../utils/analytics", () => ({
  AnalyticsEvent: {
    ClassSelected: "class_selected",
    ClassUnselected: "class_unselected",
  },
  trackWithActor: mocks.trackWithActor,
}));

const auth = {
  role: "parent" as "parent" | "child" | "staff" | "admin" | "moderator",
  // A second approved role (staff+parent holds both, acting as the parent).
  alsoStaff: false,
  canPickSchedule: true,
  canManageClasses: false,
};
vi.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({
    currentRole: { role: auth.role },
    roleFlags: {
      isAdmin: auth.role === "admin",
      isStaff: auth.role === "staff" || auth.alsoStaff,
    },
    permissions: {
      canPickSchedule: auth.canPickSchedule,
      canManageChildren: false,
      canManageClasses: auth.canManageClasses,
    },
  }),
}));

const make = (id: string, patch: Partial<Child> = {}) =>
  ({
    id,
    firstName: id,
    lastName: "x",
    grade: 1,
    groupNumber: null,
    trackNumber: null,
    ...patch,
  }) as unknown as Child;

const childCtx = {
  selectedChild: make("kid") as Child | undefined,
  setSelectedChild: vi.fn(),
  children: [] as Child[],
  loading: false,
  error: null as string | null,
  updateChild: vi.fn(),
};
vi.mock("../../contexts/ChildContext", () => ({
  useChildContext: () => childCtx,
}));

const allChildrenCtx = {
  children: [] as Child[],
  loading: false,
  selectedChild: undefined as Child | undefined,
  setSelectedChild: vi.fn(),
  updateChild: vi.fn(),
};
vi.mock("../../contexts/AllChildrenContext", () => ({
  useAllChildrenContext: () => allChildrenCtx,
}));

const cls = (id: string, patch: Partial<ClassWithTimeSlot> = {}) =>
  ({
    id,
    title: id,
    grades: [1],
    groupNumber: null,
    isMandatory: false,
    trackNumber: null,
    slots: [],
    ...patch,
  }) as unknown as ClassWithTimeSlot;

const catalog = {
  classes: [] as ClassWithTimeSlot[],
  timeSlots: [],
  weeklySchedule: {},
  loading: false,
  error: null as string | null,
  loadScheduleData: vi.fn(),
};
vi.mock("../../hooks/useScheduleCatalog", () => ({
  useScheduleCatalog: () => catalog,
}));

// The ids the (mocked) selections hook reports as saved.
let savedIds: string[] = [];
vi.mock("../../hooks/useSelectedSchedule", () => ({
  useSelectedSchedule: (target: unknown, status: unknown) => {
    mocks.useSelectedScheduleArgs(target, status);
    return {
      schedule: savedIds.map(classId => ({
        classId,
        class: cls(classId),
      })),
      loading: false,
      error: null,
      select: mocks.hookSelect,
      unselect: mocks.hookUnselect,
      isClassSelected: (id: string) => savedIds.includes(id),
      refetch: mocks.hookRefetch,
    };
  },
}));
vi.mock("../../hooks/useDraftSelectionAwareness", () => ({
  useDraftSelectionAwareness: () => ({ draftClassIds: new Set<string>() }),
}));
vi.mock("../../hooks/useScheduleOverrides", () => ({
  useScheduleOverrides: () => ({
    overrides: [],
    createOverride: vi.fn(),
    updateOverride: vi.fn(),
    deleteOverride: vi.fn(),
  }),
}));

const { useChildScheduleController } = await import(
  "./useChildScheduleController"
);

const render = () => renderHook(() => useChildScheduleController()).result;

describe("useChildScheduleController selection actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.role = "parent";
    auth.alsoStaff = false;
    auth.canPickSchedule = true;
    auth.canManageClasses = false;
    childCtx.selectedChild = make("kid");
    allChildrenCtx.selectedChild = undefined;
    catalog.classes = [];
    savedIds = [];
    mocks.hookSelect.mockResolvedValue(undefined);
    mocks.hookUnselect.mockResolvedValue(undefined);
  });

  describe("toggle (the desktop path)", () => {
    it("selects an unselected class, then tracks it", async () => {
      const result = render();
      await act(() => result.current.selection.toggle("a"));
      expect(mocks.hookSelect).toHaveBeenCalledWith("a");
      expect(mocks.hookUnselect).not.toHaveBeenCalled();
      expect(mocks.trackWithActor).toHaveBeenCalledWith(
        "class_selected",
        "parent",
        { classId: "a" }
      );
    });

    it("unselects a selected class, then tracks it", async () => {
      savedIds = ["a"];
      const result = render();
      await act(() => result.current.selection.toggle("a"));
      expect(mocks.hookUnselect).toHaveBeenCalledWith("a");
      expect(mocks.hookSelect).not.toHaveBeenCalled();
      expect(mocks.trackWithActor).toHaveBeenCalledWith(
        "class_unselected",
        "parent",
        { classId: "a" }
      );
    });

    it("warns and writes nothing when unselecting a locked class", async () => {
      savedIds = ["t"];
      childCtx.selectedChild = make("kid", { trackNumber: 2 });
      catalog.classes = [cls("t", { trackNumber: 2 })];
      const result = render();
      await act(() => result.current.selection.toggle("t"));
      expect(mocks.messageWarning).toHaveBeenCalledWith(
        he.schedule.page.error.lockedClassCannotUnselect
      );
      expect(mocks.hookUnselect).not.toHaveBeenCalled();
      expect(mocks.trackWithActor).not.toHaveBeenCalled();
    });

    it("shows the error's message and resolves when the write fails", async () => {
      mocks.hookSelect.mockRejectedValue(new Error("boom"));
      const result = render();
      await act(() => result.current.selection.toggle("a"));
      expect(mocks.messageError).toHaveBeenCalledWith("boom");
      expect(mocks.trackWithActor).not.toHaveBeenCalled();
    });

    it("shows the generic message for a non-Error rejection", async () => {
      mocks.hookSelect.mockRejectedValue("nope");
      const result = render();
      await act(() => result.current.selection.toggle("a"));
      expect(mocks.messageError).toHaveBeenCalledWith(
        he.schedule.page.error.updateClassSelection
      );
    });

    it("ignores a second tap on the same class while its write is in flight", async () => {
      let finish: () => void = () => {};
      mocks.hookSelect.mockReturnValue(
        new Promise<void>(resolve => {
          finish = resolve;
        })
      );
      const result = render();
      let first: Promise<unknown> = Promise.resolve();
      act(() => {
        first = result.current.selection.toggle("a");
      });
      await act(() => result.current.selection.toggle("a"));
      expect(mocks.hookSelect).toHaveBeenCalledTimes(1);
      await act(async () => {
        finish();
        await first;
      });
      await act(() => result.current.selection.toggle("a"));
      expect(mocks.hookSelect).toHaveBeenCalledTimes(2);
    });

    it("does nothing without a save target", async () => {
      childCtx.selectedChild = undefined;
      const result = render();
      await act(() => result.current.selection.toggle("a"));
      expect(mocks.hookSelect).not.toHaveBeenCalled();
      expect(mocks.hookUnselect).not.toHaveBeenCalled();
    });
  });

  describe("select and unselect (the explicit writes)", () => {
    it("select writes and resolves true", async () => {
      const result = render();
      let ok: boolean | undefined;
      await act(async () => {
        ok = await result.current.selection.select("a");
      });
      expect(ok).toBe(true);
      expect(mocks.hookSelect).toHaveBeenCalledWith("a");
      expect(mocks.trackWithActor).toHaveBeenCalledWith(
        "class_selected",
        "parent",
        { classId: "a" }
      );
    });

    it("unselect writes and resolves true", async () => {
      savedIds = ["a"];
      const result = render();
      let ok: boolean | undefined;
      await act(async () => {
        ok = await result.current.selection.unselect("a");
      });
      expect(ok).toBe(true);
      expect(mocks.hookUnselect).toHaveBeenCalledWith("a");
      expect(mocks.trackWithActor).toHaveBeenCalledWith(
        "class_unselected",
        "parent",
        { classId: "a" }
      );
    });

    it("resolves false and shows the error toast when the write fails", async () => {
      mocks.hookSelect.mockRejectedValue(new Error("boom"));
      const result = render();
      let ok: boolean | undefined;
      await act(async () => {
        ok = await result.current.selection.select("a");
      });
      expect(ok).toBe(false);
      expect(mocks.messageError).toHaveBeenCalledWith("boom");
    });

    it("resolves false with the lock warning for a locked class", async () => {
      savedIds = ["t"];
      childCtx.selectedChild = make("kid", { trackNumber: 2 });
      catalog.classes = [cls("t", { trackNumber: 2 })];
      const result = render();
      let ok: boolean | undefined;
      await act(async () => {
        ok = await result.current.selection.unselect("t");
      });
      expect(ok).toBe(false);
      expect(mocks.messageWarning).toHaveBeenCalledWith(
        he.schedule.page.error.lockedClassCannotUnselect
      );
      expect(mocks.hookUnselect).not.toHaveBeenCalled();
    });

    it("does not read the render closure: remove, add, restore in a row", async () => {
      // `savedIds` never changes here (the mock does not refetch), as a
      // stale render closure would see it; explicit calls track their own
      // writes, so the restore of "a" still goes through.
      savedIds = ["a"];
      const result = render();
      await act(async () => {
        await result.current.selection.unselect("a");
        await result.current.selection.select("b");
        await result.current.selection.select("a");
      });
      expect(mocks.hookUnselect.mock.calls).toEqual([["a"]]);
      expect(mocks.hookSelect.mock.calls).toEqual([["b"], ["a"]]);
    });

    it("does not write a class that is already selected", async () => {
      savedIds = ["a"];
      const result = render();
      let ok: boolean | undefined;
      await act(async () => {
        ok = await result.current.selection.select("a");
      });
      expect(ok).toBe(true);
      expect(mocks.hookSelect).not.toHaveBeenCalled();
    });

    it("does not unselect a class that is not selected", async () => {
      const result = render();
      let ok: boolean | undefined;
      await act(async () => {
        ok = await result.current.selection.unselect("a");
      });
      expect(ok).toBe(true);
      expect(mocks.hookUnselect).not.toHaveBeenCalled();
    });

    it("resolves false without a save target", async () => {
      childCtx.selectedChild = undefined;
      const result = render();
      let ok: boolean | undefined;
      await act(async () => {
        ok = await result.current.selection.select("a");
      });
      expect(ok).toBe(false);
      expect(mocks.hookSelect).not.toHaveBeenCalled();
    });
  });

  describe("save target", () => {
    it("a parent edits the child's draft", () => {
      auth.role = "parent";
      const result = render();
      act(() => result.current.view.setCommitted(false));
      expect(mocks.useSelectedScheduleArgs).toHaveBeenLastCalledWith(
        { childId: "kid" },
        "draft"
      );
    });

    it("a child user edits their own draft", () => {
      auth.role = "child";
      const result = render();
      act(() => result.current.view.setCommitted(false));
      expect(mocks.useSelectedScheduleArgs).toHaveBeenLastCalledWith(
        { childId: "kid" },
        "draft"
      );
    });

    it("staff edit the picked student's committed schedule", () => {
      auth.role = "staff";
      auth.canPickSchedule = false;
      childCtx.selectedChild = undefined;
      allChildrenCtx.selectedChild = make("student");
      const result = render();
      expect(mocks.useSelectedScheduleArgs).toHaveBeenLastCalledWith(
        { childId: "student" },
        "committed"
      );
      expect(result.current.selection.canSelect).toBe(true);
    });

    it("a parent in the committed view cannot select", () => {
      auth.role = "parent";
      const result = render();
      // The controller opens on the committed (read-only) view.
      expect(result.current.view.committed).toBe(true);
      expect(result.current.selection.canSelect).toBe(false);
      act(() => result.current.view.setCommitted(false));
      expect(result.current.selection.canSelect).toBe(true);
    });
  });

  // Who may pick classes, per role, on any platform (the mobile day view and
  // the desktop grid share this controller): the staff role picks for a
  // student in the committed schedule; admin and moderator alone cannot (they
  // read it); parent and child pick only in their draft.
  describe("who can pick", () => {
    const asStaffLike = (role: typeof auth.role) => {
      auth.role = role;
      auth.canPickSchedule = false;
      auth.canManageClasses = true;
      childCtx.selectedChild = undefined;
      allChildrenCtx.selectedChild = make("student");
    };

    it("staff can pick for the picked student", () => {
      asStaffLike("staff");
      expect(render().current.selection.canSelect).toBe(true);
    });

    it.each(["admin", "moderator"] as const)(
      "%s alone cannot pick, even with a student picked",
      role => {
        asStaffLike(role);
        const result = render();
        expect(result.current.selection.canSelect).toBe(false);
        // Nothing to write to either.
        expect(mocks.useSelectedScheduleArgs).toHaveBeenLastCalledWith(
          undefined,
          expect.anything()
        );
      }
    );

    it("an admin who also holds the staff role picks, committed", () => {
      asStaffLike("admin");
      auth.alsoStaff = true;
      const result = render();
      expect(result.current.selection.canSelect).toBe(true);
      expect(mocks.useSelectedScheduleArgs).toHaveBeenLastCalledWith(
        { childId: "student" },
        "committed"
      );
    });

    it("staff+parent acts as the parent: draft only, own child", () => {
      auth.role = "parent";
      auth.alsoStaff = true;
      allChildrenCtx.selectedChild = make("student");
      const result = render();
      expect(result.current.selection.canSelect).toBe(false);
      act(() => result.current.view.setCommitted(false));
      expect(result.current.selection.canSelect).toBe(true);
      expect(mocks.useSelectedScheduleArgs).toHaveBeenLastCalledWith(
        { childId: "kid" },
        "draft"
      );
    });

    it("a child user picks only in their draft", () => {
      auth.role = "child";
      const result = render();
      expect(result.current.selection.canSelect).toBe(false);
      act(() => result.current.view.setCommitted(false));
      expect(result.current.selection.canSelect).toBe(true);
    });
  });
});
