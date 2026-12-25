// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import i18n from "../utils/i18n";
import { LessonTypeTag } from "./LessonTypeTag";

describe("LessonTypeTag", () => {
  afterEach(cleanup);

  it("mandatory: red tag with the mandatory label", () => {
    render(<LessonTypeTag isMandatory />);
    const tag = screen.getByText(i18n.t("classManagement.table.mandatoryType"));
    expect(tag.className).toContain("ant-tag-red");
  });

  it("elective: blue tag with the elective label", () => {
    render(<LessonTypeTag isMandatory={false} />);
    const tag = screen.getByText(i18n.t("classManagement.table.electiveType"));
    expect(tag.className).toContain("ant-tag-blue");
  });
});
