import type { Meta, StoryObj } from "@storybook/react";
import { userEvent, within } from "@storybook/testing-library";
import LoginPage from "../pages/LoginPage";
import SignupPage from "../pages/SignupPage";
import ProfileSetupPage from "../pages/ProfileSetupPage";
import SignupVerifyEmailPage from "../pages/SignupVerifyEmailPage";
import PendingApprovalPage from "../pages/PendingApprovalPage";
import {
  AuthContext,
  type AuthContextType,
} from "../contexts/AuthContextObject";
import i18n from "../utils/i18n";

const t = i18n.t.bind(i18n);

const mockAuthValue: AuthContextType = {
  user: null,
  userRoles: [],
  currentRole: null,
  loading: false,
  error: null,
  signIn: async () => {},
  signInWithGoogle: async () => {},
  signUp: async () => {},
  signOut: async () => {},
  refreshProfile: async () => {},
  switchRole: () => {},
  hasRole: () => false,
  permissions: {
    canManageClasses: false,
    canCreateClasses: false,
    canDeleteClasses: false,
    canViewAllSchedules: false,
    canManageRoster: false,
    canApproveSignups: false,
    canAdjustRoles: false,
    canPickSchedule: false,
    canManageChildren: false,
  },
  roleFlags: {
    isAdmin: false,
    isStaff: false,
    isModerator: false,
    isParent: false,
    isChild: false,
  },
};

function MockAuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <AuthContext.Provider value={mockAuthValue}>
      {children}
    </AuthContext.Provider>
  );
}

// Login Page Stories
const loginMeta: Meta<typeof LoginPage> = {
  title: "Pages/LoginPage",
  component: LoginPage,
  decorators: [
    Story => (
      <MockAuthProvider>
        <Story />
      </MockAuthProvider>
    ),
  ],
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
};

export default loginMeta;
type LoginStory = StoryObj<typeof loginMeta>;

// The signup entry point is a full-width button under the Google button.
export const LoginDefault: LoginStory = {
  render: () => <LoginPage />,
};

// A failed sign-in: the error alert above the form (closable).
export const LoginError: LoginStory = {
  decorators: [
    Story => (
      <AuthContext.Provider
        value={{
          ...mockAuthValue,
          signIn: async () => {
            throw new Error("כתובת האימייל או הסיסמה שגויים");
          },
        }}>
        <Story />
      </AuthContext.Provider>
    ),
  ],
  render: () => <LoginPage />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      canvasElement.querySelector<HTMLInputElement>("#login_email")!,
      "parent@example.com"
    );
    await userEvent.type(
      canvasElement.querySelector<HTMLInputElement>("#login_password")!,
      "wrong-password"
    );
    await userEvent.click(
      canvas.getByRole("button", { name: t("auth.login.loginButton") })
    );
    await canvas.findByRole("alert");
  },
};

// Signup Page Stories
const signupMeta: Meta<typeof SignupPage> = {
  title: "Pages/SignupPage",
  component: SignupPage,
  decorators: [
    Story => (
      <MockAuthProvider>
        <Story />
      </MockAuthProvider>
    ),
  ],
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
};

type SignupStory = StoryObj<typeof signupMeta>;

// No role chosen yet: both signup buttons disabled, "choose your role" hint.
export const SignupDefault: SignupStory = {
  render: () => <SignupPage />,
};

// A role chosen: the hint goes away and both buttons are enabled.
export const SignupRoleChosen: SignupStory = {
  render: () => <SignupPage />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("radio", { name: t("roles.parent") })
    );
  },
};

// Profile setup (after signup, before approval): first and last name.
export const ProfileSetupDefault: LoginStory = {
  render: () => <ProfileSetupPage />,
};

// After email signup: the success alert, then the "back to login" button.
export const SignupVerifyEmail: SignupStory = {
  render: () => <SignupVerifyEmailPage />,
};

// Signed up and waiting for an admin: the warning alert, then sign-out.
export const PendingApprovalDefault: LoginStory = {
  render: () => <PendingApprovalPage />,
};
