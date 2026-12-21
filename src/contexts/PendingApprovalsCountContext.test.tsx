// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const getPendingApprovalsWithUsers = vi.fn();
vi.mock("@/services/api", () => ({
  usersApi: {
    getPendingApprovalsWithUsers: () => getPendingApprovalsWithUsers(),
  },
}));

let auth: { user: { id: string } | null; permissions: Record<string, boolean> };
vi.mock("./AuthContext", () => ({ useAuth: () => auth }));

const { PendingApprovalsCountProvider } = await import(
  "./PendingApprovalsCountContext"
);
const { usePendingApprovalsCount } = await import(
  "../hooks/usePendingApprovalsCount"
);

type SetCount = (count: number) => void;
let setCount: SetCount = () => undefined;
function Probe() {
  const value = usePendingApprovalsCount();
  setCount = value.setCount;
  return <span data-testid="count">{value.count}</span>;
}

const renderProvider = () =>
  render(
    <PendingApprovalsCountProvider>
      <Probe />
    </PendingApprovalsCountProvider>
  );

// Lets the provider's fetch promise resolve.
const flush = () => act(async () => {});

describe("PendingApprovalsCountProvider", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    getPendingApprovalsWithUsers.mockReset();
    getPendingApprovalsWithUsers.mockResolvedValue([{}, {}, {}]);
    auth = {
      user: { id: "admin-1" },
      permissions: { canApproveSignups: true },
    };
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("fetches the count once, with no polling", async () => {
    renderProvider();
    await flush();
    expect(screen.getByTestId("count").textContent).toBe("3");

    await act(async () => {
      vi.advanceTimersByTime(60_000);
    });
    expect(getPendingApprovalsWithUsers).toHaveBeenCalledTimes(1);
  });

  it("does not fetch without the permission and reads 0", async () => {
    auth = {
      user: { id: "parent-1" },
      permissions: { canApproveSignups: false },
    };
    renderProvider();
    await flush();
    expect(getPendingApprovalsWithUsers).not.toHaveBeenCalled();
    expect(screen.getByTestId("count").textContent).toBe("0");
  });

  it("fetches again for another user", async () => {
    const view = renderProvider();
    await flush();
    auth = {
      user: { id: "admin-2" },
      permissions: { canApproveSignups: true },
    };
    view.rerender(
      <PendingApprovalsCountProvider>
        <Probe />
      </PendingApprovalsCountProvider>
    );
    await flush();
    expect(getPendingApprovalsWithUsers).toHaveBeenCalledTimes(2);
  });

  it("reads 0 when the fetch fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    getPendingApprovalsWithUsers.mockRejectedValue(new Error("offline"));
    renderProvider();
    await flush();
    expect(screen.getByTestId("count").textContent).toBe("0");
  });

  it("takes the count a page pushes", async () => {
    renderProvider();
    await flush();
    act(() => setCount(1));
    expect(screen.getByTestId("count").textContent).toBe("1");
  });

  it("reads 0 and ignores updates without a provider", () => {
    render(<Probe />);
    act(() => setCount(5));
    expect(screen.getByTestId("count").textContent).toBe("0");
  });

  it("keeps a count the page pushed over its own late fetch", async () => {
    let resolve: (list: unknown[]) => void = () => undefined;
    getPendingApprovalsWithUsers.mockReturnValue(
      new Promise(r => {
        resolve = r;
      })
    );
    renderProvider();
    act(() => setCount(1));
    await act(async () => resolve([{}, {}, {}]));
    expect(screen.getByTestId("count").textContent).toBe("1");
  });
});
