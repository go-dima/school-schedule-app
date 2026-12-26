// @vitest-environment jsdom
import React from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FilterPlace } from "./FilterPlace";
import { splitByPlace } from "./splitByPlace";

const text = (items: { node: React.ReactNode }[]) =>
  items.map(item => {
    const { container } = render(<>{item.node}</>);
    return container.textContent;
  });

describe("FilterPlace", () => {
  it("renders its child as is", () => {
    const { container } = render(
      <FilterPlace on="sheet" label="x">
        <b>child</b>
      </FilterPlace>
    );

    expect(container.innerHTML).toBe("<b>child</b>");
  });
});

describe("splitByPlace", () => {
  it("puts unmarked nodes in the default place, marked ones where they say, in order", () => {
    const { page, sheet } = splitByPlace(
      [
        <i key="a">a</i>,
        <FilterPlace key="b" on="page">
          <i>b</i>
        </FilterPlace>,
        <i key="c">c</i>,
      ],
      "sheet"
    );

    expect(text(page)).toEqual(["b"]);
    expect(text(sheet)).toEqual(["a", "c"]);
  });

  it("flattens fragments and arrays, skips false, null and empty", () => {
    const { page, sheet } = splitByPlace(
      <>
        {false}
        {null}
        <>
          <i>a</i>
          <FilterPlace on="page">
            <i>b</i>
          </FilterPlace>
        </>
        {[<i key="k">c</i>]}
      </>,
      "sheet"
    );

    expect(text(page)).toEqual(["b"]);
    expect(text(sheet)).toEqual(["a", "c"]);
  });

  it("keeps the label of a marked node", () => {
    const { sheet } = splitByPlace(
      <FilterPlace on="sheet" label="grade">
        <i>a</i>
      </FilterPlace>,
      "page"
    );

    expect(sheet.map(item => item.label)).toEqual(["grade"]);
  });

  it("keeps whether a marked node is active (a filter in force), false when it says nothing", () => {
    const { sheet } = splitByPlace(
      [
        <FilterPlace key="a" on="sheet" active>
          <i>a</i>
        </FilterPlace>,
        <FilterPlace key="b" on="sheet" active={false}>
          <i>b</i>
        </FilterPlace>,
        <FilterPlace key="c" on="sheet">
          <i>c</i>
        </FilterPlace>,
        <i key="d">d</i>,
      ],
      "sheet"
    );

    expect(sheet.map(item => item.active)).toEqual([true, false, false, false]);
  });

  it("does not look inside a custom component: it takes the default place", () => {
    const Wrapped = () => (
      <FilterPlace on="page">
        <i>a</i>
      </FilterPlace>
    );

    const { page, sheet } = splitByPlace(<Wrapped />, "sheet");

    expect(page).toHaveLength(0);
    expect(sheet).toHaveLength(1);
  });

  it("gives every item its own key", () => {
    const { sheet } = splitByPlace(
      <>
        <>
          <i>a</i>
        </>
        <>
          <i>b</i>
        </>
      </>,
      "sheet"
    );

    expect(new Set(sheet.map(item => item.key)).size).toBe(2);
  });
});
