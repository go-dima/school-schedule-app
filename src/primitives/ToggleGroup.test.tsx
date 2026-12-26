// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToggleGroup, TintedToggleGroups } from "./ToggleGroup";

type Role = "staff" | "parent" | "child";

const OPTIONS = [
  { value: "staff" as const, label: "צוות", color: "orange" as const },
  { value: "parent" as const, label: "הורה", color: "blue" as const },
  { value: "child" as const, label: "תלמיד", color: "green" as const },
];

const renderGroup = (value: Role | undefined, dir: "rtl" | "ltr" = "rtl") => {
  const onChange = vi.fn();
  render(
    <div dir={dir}>
      <ToggleGroup<Role>
        options={OPTIONS}
        value={value}
        onChange={onChange}
        aria-label="role"
      />
    </div>
  );
  return { onChange };
};

afterEach(cleanup);

describe("ToggleGroup (single)", () => {
  it("renders a radiogroup with nothing checked when value is undefined", () => {
    renderGroup(undefined);
    expect(screen.getByRole("radiogroup")).toBeTruthy();
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(3);
    radios.forEach(r => expect(r.getAttribute("aria-checked")).toBe("false"));
    // With nothing checked, the first option is the Tab stop.
    expect(radios.map(r => r.tabIndex)).toEqual([0, -1, -1]);
  });

  it("marks the selected option checked, with its role color", () => {
    renderGroup("parent");
    const parent = screen.getByRole("radio", { name: "הורה" });
    expect(parent.getAttribute("aria-checked")).toBe("true");
    expect(parent.className).toContain("toggle-group__option--active-blue");
    expect(parent.tabIndex).toBe(0);
    expect(screen.getByRole("radio", { name: "צוות" }).className).not.toContain(
      "--active"
    );
  });

  it("calls onChange with the clicked value", () => {
    const { onChange } = renderGroup(undefined);
    fireEvent.click(screen.getByRole("radio", { name: "תלמיד" }));
    expect(onChange).toHaveBeenCalledWith("child");
  });

  it("does not call onChange when clicking the already-selected option", () => {
    const { onChange } = renderGroup("child");
    fireEvent.click(screen.getByRole("radio", { name: "תלמיד" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("ArrowLeft selects the next option in RTL", () => {
    const { onChange } = renderGroup("staff", "rtl");
    fireEvent.keyDown(screen.getByRole("radio", { name: "צוות" }), {
      key: "ArrowLeft",
    });
    expect(onChange).toHaveBeenCalledWith("parent");
  });

  it("ArrowRight selects the next option in LTR", () => {
    const { onChange } = renderGroup("staff", "ltr");
    fireEvent.keyDown(screen.getByRole("radio", { name: "צוות" }), {
      key: "ArrowRight",
    });
    expect(onChange).toHaveBeenCalledWith("parent");
  });

  it("ArrowDown/ArrowUp wrap around", () => {
    const { onChange } = renderGroup("child");
    fireEvent.keyDown(screen.getByRole("radio", { name: "תלמיד" }), {
      key: "ArrowDown",
    });
    expect(onChange).toHaveBeenLastCalledWith("staff");
    fireEvent.keyDown(screen.getByRole("radio", { name: "תלמיד" }), {
      key: "ArrowUp",
    });
    expect(onChange).toHaveBeenLastCalledWith("parent");
  });

  it("ArrowRight selects the previous option in RTL", () => {
    const { onChange } = renderGroup("parent", "rtl");
    fireEvent.keyDown(screen.getByRole("radio", { name: "הורה" }), {
      key: "ArrowRight",
    });
    expect(onChange).toHaveBeenCalledWith("staff");
  });

  it("ArrowLeft selects the previous option in LTR", () => {
    const { onChange } = renderGroup("parent", "ltr");
    fireEvent.keyDown(screen.getByRole("radio", { name: "הורה" }), {
      key: "ArrowLeft",
    });
    expect(onChange).toHaveBeenCalledWith("staff");
  });

  it("Home and End select the first and last options", () => {
    const { onChange } = renderGroup("parent");
    const parent = screen.getByRole("radio", { name: "הורה" });
    fireEvent.keyDown(parent, { key: "End" });
    expect(onChange).toHaveBeenLastCalledWith("child");
    fireEvent.keyDown(parent, { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith("staff");
  });

  it("disables every option when disabled", () => {
    render(
      <ToggleGroup<Role>
        options={OPTIONS}
        value="parent"
        onChange={() => {}}
        disabled
      />
    );
    expect(screen.getByRole("radiogroup").getAttribute("aria-disabled")).toBe(
      "true"
    );
    screen
      .getAllByRole("radio")
      .forEach(r => expect((r as HTMLButtonElement).disabled).toBe(true));
  });

  it("passes aria-labelledby through to the radiogroup", () => {
    render(
      <>
        <span id="lbl">Role</span>
        <ToggleGroup<Role>
          options={OPTIONS}
          value={undefined}
          onChange={() => {}}
          aria-labelledby="lbl"
        />
      </>
    );
    expect(screen.getByRole("radiogroup", { name: "Role" })).toBeTruthy();
  });
});

describe("ToggleGroup (multiple)", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const renderMulti = (
    value: Role[],
    extra: { doubleClickToIsolate?: boolean; disabled?: boolean } = {}
  ) => {
    const onChange = vi.fn();
    const utils = render(
      <ToggleGroup<Role>
        multiple
        options={OPTIONS}
        value={value}
        onChange={onChange}
        aria-label="roles"
        {...extra}
      />
    );
    return { onChange, ...utils };
  };

  it("renders a labelled group of aria-pressed buttons, colored only when active", () => {
    renderMulti(["staff"]);
    expect(screen.getByRole("group", { name: "roles" })).toBeTruthy();
    const staff = screen.getByRole("button", { name: "צוות" });
    const parent = screen.getByRole("button", { name: "הורה" });
    expect(staff.getAttribute("aria-pressed")).toBe("true");
    expect(staff.className).toContain("toggle-group__option--active-orange");
    expect(parent.getAttribute("aria-pressed")).toBe("false");
    expect(parent.className).not.toContain("--active");
  });

  it("toggles on click after the 250ms grace period", () => {
    vi.useFakeTimers();
    const { onChange } = renderMulti(["staff", "parent"]);
    fireEvent.click(screen.getByRole("button", { name: "הורה" }));
    vi.advanceTimersByTime(249);
    expect(onChange).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onChange).toHaveBeenCalledWith(["staff"]);
  });

  it("double-click isolates the option and cancels the pending toggle", () => {
    vi.useFakeTimers();
    const { onChange } = renderMulti(["staff", "parent", "child"]);
    const child = screen.getByRole("button", { name: "תלמיד" });
    fireEvent.click(child);
    fireEvent.click(child);
    fireEvent.doubleClick(child);
    vi.advanceTimersByTime(500);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(["child"]);
  });

  it("toggles immediately when doubleClickToIsolate is false", () => {
    const { onChange } = renderMulti(["staff"], {
      doubleClickToIsolate: false,
    });
    fireEvent.click(screen.getByRole("button", { name: "הורה" }));
    expect(onChange).toHaveBeenCalledWith(["staff", "parent"]);
  });

  it("clears the pending toggle on unmount", () => {
    vi.useFakeTimers();
    const { onChange, unmount } = renderMulti(["staff"]);
    fireEvent.click(screen.getByRole("button", { name: "הורה" }));
    unmount();
    vi.advanceTimersByTime(500);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("disables every option when disabled", () => {
    renderMulti(["staff"], { disabled: true });
    screen
      .getAllByRole("button")
      .forEach(b => expect((b as HTMLButtonElement).disabled).toBe(true));
  });
});

describe("ToggleGroup tinted", () => {
  it("names its role colour on every option, on or off, and marks the group", () => {
    render(
      <ToggleGroup<Role>
        multiple
        tinted
        options={OPTIONS}
        value={["parent"]}
        onChange={vi.fn()}
      />
    );

    const group = screen.getByRole("group");
    expect(group.classList.contains("toggle-group--tinted")).toBe(true);
    const option = (name: string) => screen.getByRole("button", { name });
    expect(option("צוות").className).toContain(
      "toggle-group__option--color-orange"
    );
    expect(option("צוות").className).not.toContain("--active");
    expect(option("צוות").className).toContain("toggle-group__option--tinted");
    expect(option("צוות").className).not.toContain("toggle-group__option--on");
    expect(option("הורה").className).toContain("toggle-group__option--on");
    expect(option("הורה").className).toContain(
      "toggle-group__option--color-blue"
    );
    expect(option("הורה").className).toContain(
      "toggle-group__option--active-blue"
    );
    expect(option("תלמיד").className).toContain(
      "toggle-group__option--color-green"
    );
  });

  it("carries its label in data-label, so CSS can reserve the bold width", () => {
    render(
      <ToggleGroup<Role>
        multiple
        tinted
        options={OPTIONS}
        value={["parent"]}
        onChange={vi.fn()}
      />
    );

    expect(
      screen.getByRole("button", { name: "צוות" }).getAttribute("data-label")
    ).toBe("צוות");
  });

  it("leaves a group that is not tinted as it was", () => {
    render(
      <ToggleGroup<Role>
        multiple
        options={OPTIONS}
        value={["parent"]}
        onChange={vi.fn()}
      />
    );

    expect(screen.getByRole("group").className).toBe("toggle-group");
    expect(screen.getByRole("button", { name: "צוות" }).className).toBe(
      "toggle-group__option"
    );
    expect(
      screen.getByRole("button", { name: "צוות" }).hasAttribute("data-label")
    ).toBe(false);
  });
});

describe("TintedToggleGroups (a host that tints the groups inside it)", () => {
  const group = (tinted?: boolean) => (
    <ToggleGroup<Role>
      multiple
      tinted={tinted}
      options={OPTIONS}
      value={["parent"]}
      onChange={vi.fn()}
    />
  );

  it("tints a group that does not say, and leaves one outside as it is", () => {
    render(
      <>
        <TintedToggleGroups>{group()}</TintedToggleGroups>
        <div data-testid="outside">{group()}</div>
      </>
    );

    const [inside, outside] = screen.getAllByRole("group");
    expect(inside.classList.contains("toggle-group--tinted")).toBe(true);
    expect(outside.classList.contains("toggle-group--tinted")).toBe(false);
  });

  it("lets a group say no", () => {
    render(<TintedToggleGroups>{group(false)}</TintedToggleGroups>);

    expect(
      screen.getByRole("group").classList.contains("toggle-group--tinted")
    ).toBe(false);
  });

  it("still tints a group that says yes, anywhere", () => {
    render(group(true));

    expect(
      screen.getByRole("group").classList.contains("toggle-group--tinted")
    ).toBe(true);
  });
});
