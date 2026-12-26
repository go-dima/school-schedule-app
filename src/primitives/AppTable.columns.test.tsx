// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import type { TableProps } from "antd";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import "../utils/i18n";
import { stubMatchMedia } from "../testUtils/antdDom";
import { AppTable } from "./AppTable";
import { PrimitivesModeProvider } from "./PrimitivesModeProvider";

// A spy on antd's Table (it still renders): what the columns look like when
// AppTable hands them over.
const seen = vi.hoisted(() => ({ columns: [] as unknown[] }));
vi.mock("antd", async importOriginal => {
  const actual = await importOriginal<typeof import("antd")>();
  const Table = (props: TableProps<object>) => {
    seen.columns = props.columns ?? [];
    return <actual.Table {...props} />;
  };
  return { ...actual, Table: Object.assign(Table, actual.Table) };
});

describe("AppTable columns handed to antd", () => {
  beforeAll(stubMatchMedia);
  afterEach(cleanup);
  afterAll(() => vi.restoreAllMocks());

  it("drops the card hints (card, cardOrder) in mobile mode", () => {
    render(
      <PrimitivesModeProvider mode="mobile">
        <AppTable<{ id: string; name: string }>
          columns={[
            { title: "שם", dataIndex: "name", key: "name" },
            {
              title: "מורה",
              dataIndex: "name",
              key: "teacher",
              card: "aside",
              cardOrder: 2,
            },
          ]}
          dataSource={[{ id: "a", name: "מתמטיקה" }]}
          rowKey="id"
          pagination={false}
        />
      </PrimitivesModeProvider>
    );

    expect(seen.columns).toHaveLength(2);
    for (const column of seen.columns) {
      expect(column).not.toHaveProperty("card");
      expect(column).not.toHaveProperty("cardOrder");
    }
    expect(seen.columns[1]).toMatchObject({ key: "teacher", width: 0 });
  });
});
