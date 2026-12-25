// @vitest-environment jsdom
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { ConfigProvider, Form } from "antd";
import "../../utils/i18n";
import { stubMatchMedia } from "../../testUtils/antdDom";
import { EMPTY_CHILD_LINK_DRAFT } from "../../components/childAccountLink";
import type { PendingApproval } from "@/types";
import type {
  ApprovalFormController,
  ApprovalFormValues,
} from "./usePendingApprovalsController";
import { PendingApprovalSheet } from "./PendingApprovalSheet";

const approval: PendingApproval = {
  id: "a1",
  userId: "u1",
  role: "parent",
  approved: false,
  createdAt: "2026-10-01T08:15:00Z",
  updatedAt: "2026-10-01T08:15:00Z",
  user: {
    id: "u1",
    email: "noa@example.com",
    firstName: "נועה",
    lastName: "לוי",
    createdAt: "2026-10-01T08:15:00Z",
    updatedAt: "2026-10-01T08:15:00Z",
  },
};

const Harness = ({
  submitting,
  close,
}: {
  submitting: boolean;
  close: () => void;
}) => {
  const [form] = Form.useForm<ApprovalFormValues>();
  const controller: ApprovalFormController = {
    selectedApproval: approval,
    open: true,
    form,
    needsChildLink: false,
    childLink: EMPTY_CHILD_LINK_DRAFT,
    setChildLink: () => {},
    childLinkComplete: false,
    unlinkedStudents: [],
    unlinkedLoading: false,
    canChooseScope: false,
    submitting,
    close,
    confirm: async () => {},
  };
  return (
    <ConfigProvider theme={{ token: { motion: false } }}>
      <PendingApprovalSheet controller={controller} />
    </ConfigProvider>
  );
};

class FakeCloseWatcher {
  static all: FakeCloseWatcher[] = [];
  onclose: (() => void) | null = null;
  constructor() {
    FakeCloseWatcher.all.push(this);
  }
  destroy() {}
}

describe("PendingApprovalSheet", () => {
  beforeAll(stubMatchMedia);
  beforeEach(() => {
    FakeCloseWatcher.all = [];
    vi.stubGlobal("CloseWatcher", FakeCloseWatcher);
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  const esc = () =>
    fireEvent.keyDown(document.querySelector(".ant-drawer-content-wrapper")!, {
      key: "Escape",
      keyCode: 27,
    });

  it("closes on Esc and on the back gesture when idle", () => {
    const close = vi.fn();
    render(<Harness submitting={false} close={close} />);
    esc();
    expect(close).toHaveBeenCalledTimes(1);
    act(() => FakeCloseWatcher.all[0].onclose?.());
    expect(close).toHaveBeenCalledTimes(2);
  });

  it("does not close on Esc or the back gesture while submitting", () => {
    const close = vi.fn();
    render(<Harness submitting close={close} />);
    esc();
    expect(FakeCloseWatcher.all).toHaveLength(0);
    expect(close).not.toHaveBeenCalled();
  });
});
