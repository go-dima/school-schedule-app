// @vitest-environment jsdom
import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeAll, describe, expect, it, vi } from "vitest";
import "../utils/i18n";
import type { AuthContextType } from "../contexts/AuthContextObject";

vi.mock("../services/supabase", () => ({ supabase: {} }));
vi.mock("../utils/env", () => ({
  isTestScopeEnabled: () => true,
  getAllowedScopes: () => ["prod", "test"],
  env: {},
}));

const { AuthContext } = await import("../contexts/AuthContextObject");
const { default: LoginPage } = await import("./LoginPage");
const { default: SignupPage } = await import("./SignupPage");

const authValue = {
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
} as unknown as AuthContextType;

beforeAll(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
});

const renderPage = (page: ReactElement) =>
  render(
    <MemoryRouter>
      <AuthContext.Provider value={authValue}>{page}</AuthContext.Provider>
    </MemoryRouter>
  );

// antd gives each field the id "<form name>_<field name>"; the id lands on the
// native <input>, so reading it proves the props reach the inner input and not
// a wrapper span.
const nativeInput = (container: HTMLElement, id: string) => {
  const el = container.querySelector(`#${id}`);
  expect(el, `#${id}`).not.toBeNull();
  expect(el!.tagName).toBe("INPUT");
  return el as HTMLInputElement;
};

describe("LoginPage autofill attributes", () => {
  it("email is type=email with autocomplete=username", () => {
    const { container } = renderPage(<LoginPage />);
    const email = nativeInput(container, "login_email");
    expect(email.getAttribute("type")).toBe("email");
    expect(email.getAttribute("autocomplete")).toBe("username");
  });

  it("password has autocomplete=current-password", () => {
    const { container } = renderPage(<LoginPage />);
    const password = nativeInput(container, "login_password");
    expect(password.getAttribute("type")).toBe("password");
    expect(password.getAttribute("autocomplete")).toBe("current-password");
  });

  it("form has noValidate so antd keeps the Hebrew messages", () => {
    const { container } = renderPage(<LoginPage />);
    expect(container.querySelector("form")!.noValidate).toBe(true);
  });
});

describe("SignupPage autofill attributes", () => {
  it("email is type=email with autocomplete=username", () => {
    const { container } = renderPage(<SignupPage />);
    const email = nativeInput(container, "signup_email");
    expect(email.getAttribute("type")).toBe("email");
    expect(email.getAttribute("autocomplete")).toBe("username");
  });

  it("password and confirm password have autocomplete=new-password", () => {
    const { container } = renderPage(<SignupPage />);
    for (const id of ["signup_password", "signup_confirmPassword"]) {
      const input = nativeInput(container, id);
      expect(input.getAttribute("type")).toBe("password");
      expect(input.getAttribute("autocomplete")).toBe("new-password");
    }
  });

  it("form has noValidate so antd keeps the Hebrew messages", () => {
    const { container } = renderPage(<SignupPage />);
    expect(container.querySelector("form")!.noValidate).toBe(true);
  });
});
