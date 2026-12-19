import { lazy } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import LoginPage from "../pages/LoginPage";
import SignupPage from "../pages/SignupPage";
import SignupVerifyEmailPage from "../pages/SignupVerifyEmailPage";
import ProfileSetupPage from "../pages/ProfileSetupPage";
import PendingApprovalPage from "../pages/PendingApprovalPage";
import SchedulePage from "../pages/schedule/SchedulePage";
import ClassManagementPage from "../pages/ClassManagementPage";
import StudentsPage from "../pages/students/StudentsPage";
import UserListPage from "../pages/UserListPage";
import PendingApprovalsPage from "../pages/pendingApprovals/PendingApprovalsPage";
import ProfileSettingsPage from "../pages/ProfileSettingsPage";
import {
  AuthGate,
  PublicOnlyGate,
  ProfileSetupGate,
  PendingApprovalGate,
  SignupVerifyEmailGate,
  RequireAdmin,
  RequireClassManager,
  RequireRosterManager,
  NotFoundGate,
} from "./guards";
import { ROUTES } from "./paths";
import { RouteErrorFallback } from "../components/ErrorBoundary";
import { ByUiMode } from "./ByUiMode";

// Mobile-only components load on demand, so desktop never downloads them.
const MobileAppLayout = lazy(() => import("../layouts/MobileAppLayout"));
const MobileSchedulePage = lazy(
  () => import("../pages/schedule/MobileSchedulePage")
);
const MobilePendingApprovalsPage = lazy(
  () => import("../pages/pendingApprovals/MobilePendingApprovalsPage")
);

export const router = createBrowserRouter([
  {
    element: <Outlet />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        element: <PublicOnlyGate />,
        children: [
          { path: ROUTES.LOGIN, element: <LoginPage /> },
          { path: ROUTES.SIGNUP, element: <SignupPage /> },
        ],
      },
      {
        element: <SignupVerifyEmailGate />,
        children: [
          {
            path: ROUTES.SIGNUP_VERIFY_EMAIL,
            element: <SignupVerifyEmailPage />,
          },
        ],
      },
      {
        element: <ProfileSetupGate />,
        children: [
          { path: ROUTES.PROFILE_SETUP, element: <ProfileSetupPage /> },
        ],
      },
      {
        element: <PendingApprovalGate />,
        children: [
          { path: ROUTES.PENDING_APPROVAL, element: <PendingApprovalPage /> },
        ],
      },
      {
        element: <AuthGate />,
        children: [
          {
            element: (
              <ByUiMode
                desktop={<AppLayout />}
                mobile={<MobileAppLayout />}
                fullScreen
              />
            ),
            children: [
              {
                index: true,
                element: <Navigate to={ROUTES.SCHEDULE} replace />,
              },
              {
                path: ROUTES.SCHEDULE,
                element: (
                  <ByUiMode
                    desktop={<SchedulePage />}
                    mobile={<MobileSchedulePage />}
                  />
                ),
              },
              {
                element: <RequireClassManager />,
                children: [
                  {
                    path: ROUTES.CLASS_MANAGEMENT,
                    element: <ClassManagementPage />,
                  },
                ],
              },
              {
                element: <RequireRosterManager />,
                children: [
                  { path: ROUTES.STUDENTS, element: <StudentsPage /> },
                ],
              },
              {
                path: ROUTES.USER_MANAGEMENT,
                element: <RequireAdmin />,
                // "list"/"pending-approvals" here must match the trailing segment of
                // ROUTES.USER_MANAGEMENT_LIST / ROUTES.USER_MANAGEMENT_PENDING_APPROVALS in ./paths.ts
                children: [
                  {
                    index: true,
                    element: (
                      <Navigate to={ROUTES.USER_MANAGEMENT_LIST} replace />
                    ),
                  },
                  { path: "list", element: <UserListPage /> },
                  {
                    path: "pending-approvals",
                    element: (
                      <ByUiMode
                        desktop={<PendingApprovalsPage />}
                        mobile={<MobilePendingApprovalsPage />}
                      />
                    ),
                  },
                ],
              },
              {
                path: ROUTES.PROFILE_SETTINGS,
                element: <ProfileSettingsPage />,
              },
            ],
          },
        ],
      },
      { path: "*", element: <NotFoundGate /> },
    ],
  },
]);
