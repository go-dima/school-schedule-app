// @vitest-environment jsdom
import React from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import "../utils/i18n";
import i18n from "../utils/i18n";
import { stubMatchMedia } from "../testUtils/antdDom";
import { FilterField } from "./FilterField";
import { FilterPlace } from "./FilterPlace";
import { FiltersBar } from "./FiltersBar";
import { PrimitivesModeProvider } from "./PrimitivesModeProvider";
import { TextSearch } from "./TextSearch";

const groups = () =>
  Array.from(document.querySelectorAll(".filters-row > .ant-space"));

const refreshButton = () =>
  screen.getByRole("button", {
    name: new RegExp(i18n.t("common.actions.refresh")),
  }) as HTMLButtonElement;

describe("FiltersBar", () => {
  beforeAll(stubMatchMedia);

  // DOM order. Both groups are RTL, so refresh (first) is rightmost of the
  // actions group.
  it("puts children in the first group and refresh, then actions, in the second (DOM order)", () => {
    render(
      <FiltersBar actions={<button>action</button>} canRefresh>
        <span>filter-a</span>
        <span>filter-b</span>
      </FiltersBar>
    );

    const [filters, actions] = groups();
    expect(filters.textContent).toBe("filter-afilter-b");
    const buttons = Array.from(actions.querySelectorAll("button"));
    expect(buttons.map(b => b.textContent?.trim())).toEqual([
      i18n.t("common.actions.refresh"),
      "action",
    ]);
  });

  it("renders no actions group when there are no actions and no refresh", () => {
    render(
      <FiltersBar>
        <span>filter</span>
      </FiltersBar>
    );

    expect(groups()).toHaveLength(1);
  });

  it("calls onRefresh when refresh is clicked", () => {
    const onRefresh = vi.fn();
    render(
      <FiltersBar canRefresh onRefresh={onRefresh}>
        <span>filter</span>
      </FiltersBar>
    );

    fireEvent.click(refreshButton());

    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("shows refresh as loading while refreshing", () => {
    render(
      <FiltersBar canRefresh refreshing>
        <span>filter</span>
      </FiltersBar>
    );

    expect(refreshButton().classList.contains("ant-btn-loading")).toBe(true);
  });

  it("locks the whole bar when disabled", () => {
    render(
      <FiltersBar canRefresh disabled actions={<button>action</button>}>
        <input aria-label="filter" />
      </FiltersBar>
    );

    const section = document.querySelector(
      ".filters-section"
    ) as HTMLFieldSetElement;
    expect(section.disabled).toBe(true);
    expect(section.classList.contains("filters-section--disabled")).toBe(true);
    expect(refreshButton().disabled).toBe(true);
  });

  it("defaults to the boxed variant", () => {
    render(
      <FiltersBar>
        <span>filter</span>
      </FiltersBar>
    );

    const section = document.querySelector(".filters-section") as HTMLElement;
    expect(section.classList.contains("filters-section--boxed")).toBe(true);
    expect(section.classList.contains("filters-section--disabled")).toBe(false);
  });

  it("renders the flat variant", () => {
    render(
      <FiltersBar variant="flat">
        <span>filter</span>
      </FiltersBar>
    );

    const section = document.querySelector(".filters-section") as HTMLElement;
    expect(section.classList.contains("filters-section--flat")).toBe(true);
  });
});

describe("FiltersBar in mobile mode", () => {
  beforeAll(stubMatchMedia);

  const renderMobile = (ui: React.ReactElement) =>
    render(<PrimitivesModeProvider mode="mobile">{ui}</PrimitivesModeProvider>);

  const filtersButton = () =>
    screen.getByRole("button", {
      name: new RegExp(i18n.t("filtersBar.title")),
    });

  const openSheet = () => {
    fireEvent.click(filtersButton());
    return screen.getByRole("dialog");
  };

  const Page = ({ children }: { children?: React.ReactNode }) => (
    <FiltersBar
      canRefresh
      actions={<button>action</button>}
      activeCount={2}
      onClearAll={() => {}}>
      <FilterPlace on="page">
        <input aria-label="search" />
      </FilterPlace>
      <input aria-label="grade" />
      {children}
    </FiltersBar>
  );

  it("keeps the page filters on the bar and the others in the sheet, opened by the button", () => {
    renderMobile(<Page />);

    expect(screen.getByLabelText("search")).toBeTruthy();
    expect(screen.queryByLabelText("grade")).toBeNull();

    const sheet = openSheet();

    expect(within(sheet).getByLabelText("grade")).toBeTruthy();
    expect(within(sheet).queryByLabelText("search")).toBeNull();
    expect(screen.getByLabelText("search")).toBeTruthy();
  });

  it("puts the button right after the page filters, before the actions", () => {
    renderMobile(<Page />);

    const [filters, actions] = groups();
    expect(
      Array.from(filters.querySelectorAll("input, button")).map(
        e => e.getAttribute("aria-label") ?? e.textContent
      )
    ).toEqual([
      "search",
      expect.stringContaining(i18n.t("filtersBar.title")),
      i18n.t("common.actions.refresh"),
    ]);
    expect(actions.textContent).toBe("action");
    // The class the CSS makes the full-width Add row of.
    expect(actions.classList.contains("filters-actions")).toBe(true);
  });

  it("shows the count on the button only when filters are in force", () => {
    const { rerender } = renderMobile(<Page />);
    expect(filtersButton().textContent).toContain(
      i18n.t("filtersBar.titleCount", { count: 2 })
    );

    rerender(
      <PrimitivesModeProvider mode="mobile">
        <FiltersBar activeCount={0}>
          <input aria-label="grade" />
        </FiltersBar>
      </PrimitivesModeProvider>
    );
    expect(filtersButton().textContent).toBe(i18n.t("filtersBar.title"));
  });

  it("has one clear button in the sheet, which clears all and keeps the sheet open; the other button closes it", () => {
    const onClearAll = vi.fn();
    renderMobile(
      <FiltersBar onClearAll={onClearAll}>
        <input aria-label="grade" />
      </FiltersBar>
    );
    const sheet = openSheet();

    const clear = within(sheet).getAllByRole("button", {
      name: i18n.t("common.clear"),
    });
    expect(clear).toHaveLength(1);
    fireEvent.click(clear[0]);
    expect(onClearAll).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeNull();

    fireEvent.click(
      within(sheet).getByRole("button", { name: i18n.t("common.close") })
    );
    expect(filtersButton().getAttribute("aria-expanded")).toBe("false");
  });

  it("moves an action marked for the sheet into it; the others stay on the page", () => {
    renderMobile(
      <FiltersBar
        canRefresh
        actions={
          <>
            <button>add</button>
            <FilterPlace on="sheet" label="scope">
              <button>scope-toggle</button>
            </FilterPlace>
          </>
        }>
        <input aria-label="grade" />
      </FiltersBar>
    );

    const [, actions] = groups();
    expect(
      Array.from(actions.querySelectorAll("button")).map(b =>
        b.textContent?.trim()
      )
    ).toEqual(["add"]);

    const sheet = openSheet();
    expect(within(sheet).getByText("scope-toggle")).toBeTruthy();
    expect(within(sheet).getByText("scope:")).toBeTruthy();
  });

  it("skips false and null, flattens fragments, and gives a filter in a custom component the default place", () => {
    const Custom = () => (
      <FilterPlace on="page">
        <input aria-label="custom" />
      </FilterPlace>
    );
    renderMobile(
      <FiltersBar>
        {false}
        {null}
        <>
          <input aria-label="grade" />
          <FilterPlace on="page">
            <input aria-label="search" />
          </FilterPlace>
        </>
        <Custom />
      </FiltersBar>
    );

    expect(screen.getByLabelText("search")).toBeTruthy();
    expect(screen.queryByLabelText("custom")).toBeNull();
    const sheet = openSheet();
    expect(within(sheet).getByLabelText("grade")).toBeTruthy();
    expect(within(sheet).getByLabelText("custom")).toBeTruthy();
  });

  it("lists suggestions as you type in a person picker inside the sheet (a sheet over the sheet)", () => {
    const people = ["Noa Cohen", "Yoav Levi", "Dana Levi"];
    renderMobile(
      <FiltersBar>
        <TextSearch<string>
          mode="pick"
          items={people}
          getText={p => p}
          getKey={p => p}
          value={undefined}
          onSelect={() => {}}
          placeholder="pick person"
        />
      </FiltersBar>
    );
    const filters = openSheet();

    fireEvent.click(
      within(filters).getByRole("button", { name: /pick person/ })
    );
    const search = screen.getByPlaceholderText("pick person");
    fireEvent.change(search, { target: { value: "levi" } });

    expect(
      screen.getAllByRole("option").map(option => option.textContent)
    ).toEqual(["Yoav Levi", "Dana Levi"]);
    expect(screen.getAllByRole("dialog")).toHaveLength(2);
  });

  it("closes only the picker sheet on Esc, then the filters sheet on the next", async () => {
    renderMobile(
      <FiltersBar>
        <TextSearch<string>
          mode="pick"
          items={["Noa Cohen"]}
          getText={p => p}
          getKey={p => p}
          value={undefined}
          onSelect={() => {}}
          placeholder="pick person"
        />
      </FiltersBar>
    );
    const filters = openSheet();
    fireEvent.click(
      within(filters).getByRole("button", { name: /pick person/ })
    );
    expect(screen.getAllByRole("dialog")).toHaveLength(2);

    // Esc goes to the sheet the focus is in: the picker's, the one on top.
    fireEvent.keyDown(screen.getByPlaceholderText("pick person"), {
      key: "Escape",
      keyCode: 27,
    });
    await waitFor(() => expect(screen.getAllByRole("dialog")).toHaveLength(1));
    expect(screen.queryByPlaceholderText("pick person")).toBeNull();
    expect(filtersButton().getAttribute("aria-expanded")).toBe("true");

    fireEvent.keyDown(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: i18n.t("common.close"),
      }),
      { key: "Escape", keyCode: 27 }
    );
    await waitFor(() =>
      expect(filtersButton().getAttribute("aria-expanded")).toBe("false")
    );
  });

  it("has no button when nothing is destined for the sheet, and with sheetOnMobile={false}", () => {
    const { unmount } = renderMobile(
      <FiltersBar>
        <FilterPlace on="page">
          <input aria-label="search" />
        </FilterPlace>
      </FiltersBar>
    );
    expect(screen.queryByText(i18n.t("filtersBar.title"))).toBeNull();
    unmount();

    renderMobile(
      <FiltersBar sheetOnMobile={false}>
        <input aria-label="grade" />
      </FiltersBar>
    );
    expect(screen.queryByText(i18n.t("filtersBar.title"))).toBeNull();
    expect(screen.getByLabelText("grade")).toBeTruthy();
  });

  it("locks the button, the clear button and the controls in an open sheet when disabled", () => {
    const onClearAll = vi.fn();
    const { rerender } = renderMobile(
      <FiltersBar onClearAll={onClearAll}>
        <input aria-label="grade" />
      </FiltersBar>
    );
    openSheet();
    const sheet = screen.getByRole("dialog");
    const clear = () =>
      within(sheet).getByRole("button", {
        name: i18n.t("common.clear"),
      }) as HTMLButtonElement;
    expect(clear().disabled).toBe(false);

    rerender(
      <PrimitivesModeProvider mode="mobile">
        <FiltersBar disabled onClearAll={onClearAll}>
          <input aria-label="grade" />
        </FiltersBar>
      </PrimitivesModeProvider>
    );

    expect((filtersButton() as HTMLButtonElement).disabled).toBe(true);
    // Clearing mid-fetch would change filters under a refetch in flight; the
    // footer's close stays enabled.
    expect(clear().disabled).toBe(true);
    fireEvent.click(clear());
    expect(onClearAll).not.toHaveBeenCalled();
    expect(
      (
        within(sheet).getByRole("button", {
          name: i18n.t("common.close"),
        }) as HTMLButtonElement
      ).disabled
    ).toBe(false);
    expect(
      (
        within(sheet)
          .getByLabelText("grade")
          .closest("fieldset") as HTMLFieldSetElement
      ).disabled
    ).toBe(true);
  });
  describe("refresh", () => {
    const [refreshName] = [i18n.t("common.actions.refresh")];

    it("is an icon-only button after the filters button, not an action", () => {
      renderMobile(<Page />);

      const [filters, actions] = groups();
      const buttons = Array.from(filters.querySelectorAll("button"));
      expect(buttons).toHaveLength(2);
      expect(buttons[0]).toBe(filtersButton());
      expect(buttons[1].textContent).toBe("");
      expect(buttons[1].getAttribute("aria-label")).toBe(refreshName);
      expect(buttons[1].title).toBe(refreshName);
      expect(buttons[1].classList.contains("ant-btn-icon-only")).toBe(true);
      expect(actions.textContent).toBe("action");
      expect(screen.getAllByRole("button", { name: refreshName })).toHaveLength(
        1
      );
    });

    it("is left out without canRefresh, and calls onRefresh, shows loading, locks when disabled", () => {
      const onRefresh = vi.fn();
      const { rerender } = renderMobile(
        <FiltersBar>
          <input aria-label="grade" />
        </FiltersBar>
      );
      expect(screen.queryByRole("button", { name: refreshName })).toBeNull();

      const bar = (props: { refreshing?: boolean; disabled?: boolean }) => (
        <PrimitivesModeProvider mode="mobile">
          <FiltersBar canRefresh onRefresh={onRefresh} {...props}>
            <input aria-label="grade" />
          </FiltersBar>
        </PrimitivesModeProvider>
      );
      rerender(bar({}));
      fireEvent.click(screen.getByRole("button", { name: refreshName }));
      expect(onRefresh).toHaveBeenCalledTimes(1);

      rerender(bar({ refreshing: true }));
      expect(
        screen
          .getByRole("button", { name: refreshName })
          .classList.contains("ant-btn-loading")
      ).toBe(true);

      rerender(bar({ disabled: true }));
      expect(
        (screen.getByRole("button", { name: refreshName }) as HTMLButtonElement)
          .disabled
      ).toBe(true);
    });

    it("uses refreshLabel as its name", () => {
      renderMobile(
        <FiltersBar canRefresh refreshLabel="טען מחדש">
          <input aria-label="grade" />
        </FiltersBar>
      );

      expect(screen.getByRole("button", { name: "טען מחדש" }).title).toBe(
        "טען מחדש"
      );
    });

    it("stays a text action on the page with sheetOnMobile={false}, and when nothing is in the sheet", () => {
      const { unmount } = renderMobile(
        <FiltersBar canRefresh sheetOnMobile={false}>
          <input aria-label="grade" />
        </FiltersBar>
      );
      const [, actions] = groups();
      expect(actions.textContent).toBe(refreshName);
      unmount();

      renderMobile(
        <FiltersBar canRefresh>
          <FilterPlace on="page">
            <input aria-label="search" />
          </FilterPlace>
        </FiltersBar>
      );
      expect(groups()[1].textContent).toBe(refreshName);
    });
  });

  it("marks the label of a field whose control names itself as hidden on the phone bar", () => {
    renderMobile(
      <FiltersBar>
        <FilterPlace on="page">
          <FilterField label="חיפוש" labelHiddenOnPhone>
            <input aria-label="search" />
          </FilterField>
        </FilterPlace>
        <input aria-label="grade" />
      </FiltersBar>
    );

    const label = document.querySelector(".filter-field__label");
    expect(label?.textContent).toBe("חיפוש:");
    expect(label?.classList.contains("filter-field__label--phone-hidden")).toBe(
      true
    );
    expect(label?.closest(".filters-section--mobile")).not.toBeNull();
    expect(screen.getByLabelText("search")).toBeTruthy();
  });

  it("leaves the label of any other field on the phone bar to show", () => {
    renderMobile(
      <FiltersBar>
        <FilterPlace on="page">
          <FilterField label="עובד">
            <input aria-label="staff" />
          </FilterField>
        </FilterPlace>
        <input aria-label="grade" />
      </FiltersBar>
    );

    const label = document.querySelector(".filter-field__label");
    expect(label?.textContent).toBe("עובד:");
    expect(label?.classList.contains("filter-field__label--phone-hidden")).toBe(
      false
    );
  });
});

describe("FiltersBar clear button on desktop", () => {
  beforeAll(stubMatchMedia);

  it("adds none without clearLabel", () => {
    render(
      <FiltersBar onClearAll={() => {}}>
        <span>filter</span>
      </FiltersBar>
    );

    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("ends the filters with it when clearLabel is set", () => {
    const onClearAll = vi.fn();
    render(
      <FiltersBar onClearAll={onClearAll} clearLabel="clear all">
        <span>filter</span>
      </FiltersBar>
    );

    const [filters] = groups();
    const last = filters.lastElementChild!.querySelector("button")!;
    expect(last.textContent).toBe("clear all");
    fireEvent.click(last);
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });
});
