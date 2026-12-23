import type { Meta, StoryObj } from "@storybook/react";
import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import PendingApprovalsPage from "../pages/pendingApprovals/PendingApprovalsPage";
import MobilePendingApprovalsPage from "../pages/pendingApprovals/MobilePendingApprovalsPage";
import { AuthContext } from "../contexts/AuthContextObject";
import { UiModeContext } from "../contexts/UiModeContextObject";
import { PendingApprovalsCountProvider } from "../contexts/PendingApprovalsCountContext";
import { usersApi } from "@/services/api";
import type { PendingApproval, UserRole } from "@/types";
import { ROUTES } from "../routes/paths";
import { mockAdminAuth } from "./fixtures/mockAuth";
import { MobileShell } from "./fixtures/mobileShell";
import { StubbedApis } from "./fixtures/stubApis";
import "../layouts/layouts.css";

// Pending Approvals inside the real app shell, signed in as an admin: the
// page title is the shell's (icon only, no count); the count shows on the
// sidebar item and comes from PendingApprovalsCountProvider, as in the app. The page has
// no title of its own.
const approval = (role: UserRole, firstName: string): PendingApproval => ({
  id: `approval-${role}-${firstName}`,
  userId: `user-${role}-${firstName}`,
  role,
  approved: false,
  createdAt: "2026-10-01T08:15:00Z",
  updatedAt: "2026-10-01T08:15:00Z",
  user: {
    id: `user-${role}-${firstName}`,
    email: `${role}.${firstName}@example.com`,
    firstName,
    lastName: "כהן",
    createdAt: "2026-10-01T08:15:00Z",
    updatedAt: "2026-10-01T08:15:00Z",
  },
});

const approvals = [
  approval("parent", "דנה"),
  approval("staff", "יוסי"),
  approval("parent", "רון"),
];

const meta: Meta = {
  title: "Pages/PendingApprovalsInShell",
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story, { parameters }) => (
      <AuthContext.Provider value={mockAdminAuth}>
        <StubbedApis
          patches={[
            [
              usersApi,
              "getPendingApprovalsWithUsers",
              parameters.fetchApprovals ?? (async () => approvals),
            ],
          ]}>
          <PendingApprovalsCountProvider>
            <Story />
          </PendingApprovalsCountProvider>
        </StubbedApis>
      </AuthContext.Provider>
    ),
  ],
};

export default meta;
type Story = StoryObj;

const Desktop = () => (
  <UiModeContext.Provider
    value={{
      mode: "desktop",
      detected: "desktop",
      override: null,
      setOverride: () => {},
    }}>
    <Routes>
      <Route
        path="/"
        element={
          <Navigate to={ROUTES.USER_MANAGEMENT_PENDING_APPROVALS} replace />
        }
      />
      <Route element={<AppLayout />}>
        <Route path="*" element={<PendingApprovalsPage />} />
      </Route>
    </Routes>
  </UiModeContext.Provider>
);

const Mobile = () => (
  <MobileShell
    auth={mockAdminAuth}
    path={ROUTES.USER_MANAGEMENT_PENDING_APPROVALS}
    page={<MobilePendingApprovalsPage />}
  />
);

export const DesktopWithPending: Story = {
  tags: ["visual-desktop"],
  render: () => <Desktop />,
};

export const DesktopNoPending: Story = {
  tags: ["visual-desktop"],
  parameters: { fetchApprovals: async () => [] },
  render: () => <Desktop />,
};

export const MobileWithPending: Story = {
  tags: ["visual-mobile"],
  parameters: { viewport: { defaultViewport: "mobile2" } },
  render: () => <Mobile />,
};

export const MobileNoPending: Story = {
  tags: ["visual-mobile"],
  parameters: {
    viewport: { defaultViewport: "mobile2" },
    fetchApprovals: async () => [],
  },
  render: () => <Mobile />,
};

// The list failed to load: the error alert under the refresh button.
export const MobileLoadError: Story = {
  tags: ["visual-mobile"],
  parameters: {
    viewport: { defaultViewport: "mobile2" },
    fetchApprovals: async () => {
      throw new Error("Failed to fetch");
    },
  },
  render: () => <Mobile />,
};
