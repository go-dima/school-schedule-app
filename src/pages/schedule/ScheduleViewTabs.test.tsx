// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import "../../utils/i18n";
import { stubMatchMedia } from "../../testUtils/antdDom";
import { ScheduleViewTabs } from "./ScheduleViewTabs";

const tabNames = () => screen.getAllByRole("tab").map(tab => tab.textContent);

describe("ScheduleViewTabs", () => {
  beforeAll(stubMatchMedia);
  afterEach(cleanup);

  it("lists students, my schedule, staff in that DOM order (first = rightmost in RTL)", () => {
    render(
      <ScheduleViewTabs
        tabs={["student", "mine", "staff"]}
        tab="mine"
        onChange={() => {}}
      />
    );
    expect(tabNames()).toEqual(["תלמידים", "המערכת שלי", "צוות"]);
  });

  it("has no my-schedule tab when the list has none", () => {
    render(
      <ScheduleViewTabs
        tabs={["student", "staff"]}
        tab="student"
        onChange={() => {}}
      />
    );
    expect(tabNames()).toEqual(["תלמידים", "צוות"]);
  });

  it("marks the current tab selected", () => {
    render(
      <ScheduleViewTabs
        tabs={["student", "mine", "staff"]}
        tab="staff"
        onChange={() => {}}
      />
    );
    expect(
      screen.getByRole("tab", { name: "צוות" }).getAttribute("aria-selected")
    ).toBe("true");
  });

  it("reports the tab that was clicked", () => {
    const onChange = vi.fn();
    render(
      <ScheduleViewTabs
        tabs={["student", "mine", "staff"]}
        tab="student"
        onChange={onChange}
      />
    );
    fireEvent.click(screen.getByRole("tab", { name: "צוות" }));
    expect(onChange).toHaveBeenCalledWith("staff");
  });

  it("renders the extra content at the end", () => {
    render(
      <ScheduleViewTabs
        tabs={["student"]}
        tab="student"
        onChange={() => {}}
        extra={<button>refresh</button>}
      />
    );
    expect(screen.getByRole("button", { name: "refresh" })).toBeTruthy();
  });
});
