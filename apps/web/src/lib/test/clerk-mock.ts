/* eslint-disable @eslint-react/no-unnecessary-use-prefix --
 * The exported hooks (useUser, useClerk, etc.) mirror Clerk's real hook names
 * so callers in components resolve them correctly when this module is loaded
 * as the `@clerk/nextjs` mock.
 */
import { createElement } from "react";
import type { ReactNode } from "react";
import { vi } from "vitest";

type ClerkMockUser = {
  firstName?: string;
  lastName?: string;
  primaryEmailAddress: { emailAddress: string } | null;
} | null;

type ClerkMockState = {
  isLoaded: boolean;
  isSignedIn: boolean;
  user: ClerkMockUser;
  signInStatus: string;
  signInIsTransferable: boolean;
  signUpStatus: string;
  signUpIsTransferable: boolean;
  signUpUnverifiedFields: string[];
};

function defaultState(): ClerkMockState {
  return {
    isLoaded: true,
    isSignedIn: false,
    user: null,
    signInStatus: "needs_identifier",
    signInIsTransferable: false,
    signUpStatus: "missing_requirements",
    signUpIsTransferable: false,
    signUpUnverifiedFields: ["email_address"],
  };
}

export const clerkMockState: ClerkMockState = defaultState();

export const clerkMocks = {
  signOut: vi.fn(),
  redirectToSignIn: vi.fn(),
  getToken: vi.fn(),
  signIn: {
    create: vi.fn(),
    sso: vi.fn(),
    reset: vi.fn(),
    finalize: vi.fn(),
    password: vi.fn(),
    resetPasswordEmailCode: {
      sendCode: vi.fn(),
      verifyCode: vi.fn(),
      submitPassword: vi.fn(),
    },
    emailCode: {
      sendCode: vi.fn(),
      verifyCode: vi.fn(),
    },
    mfa: {
      sendEmailCode: vi.fn(),
      verifyEmailCode: vi.fn(),
    },
  },
  signUp: {
    create: vi.fn(),
    password: vi.fn(),
    sso: vi.fn(),
    reset: vi.fn(),
    finalize: vi.fn(),
    verifications: {
      sendEmailCode: vi.fn(),
      verifyEmailCode: vi.fn(),
    },
  },
};

export function resetClerkMockState() {
  Object.assign(clerkMockState, defaultState());
}

export function buildClerkMock() {
  return {
    ClerkProvider: ({ children }: { children: ReactNode }) =>
      createElement("div", { "data-testid": "clerk-provider" }, children),
    useUser: () => ({
      isLoaded: clerkMockState.isLoaded,
      isSignedIn: clerkMockState.isSignedIn,
      user: clerkMockState.user,
    }),
    useAuth: () => ({
      isLoaded: clerkMockState.isLoaded,
      isSignedIn: clerkMockState.isSignedIn,
      getToken: clerkMocks.getToken,
    }),
    useClerk: () => ({
      loaded: clerkMockState.isLoaded,
      signOut: clerkMocks.signOut,
      redirectToSignIn: clerkMocks.redirectToSignIn,
    }),
    useSignIn: () => ({
      signIn: {
        ...clerkMocks.signIn,
        get status() {
          return clerkMockState.signInStatus;
        },
        get isTransferable() {
          return clerkMockState.signInIsTransferable;
        },
      },
      fetchStatus: "idle" as const,
    }),
    useSignUp: () => ({
      signUp: {
        ...clerkMocks.signUp,
        get status() {
          return clerkMockState.signUpStatus;
        },
        get isTransferable() {
          return clerkMockState.signUpIsTransferable;
        },
        get unverifiedFields() {
          return clerkMockState.signUpUnverifiedFields;
        },
      },
      fetchStatus: "idle" as const,
    }),
  };
}
