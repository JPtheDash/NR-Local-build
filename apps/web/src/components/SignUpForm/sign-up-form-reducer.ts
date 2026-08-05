export type OAuthStrategy = "oauth_google" | "oauth_apple";

// Which screen of the sign-up flow is currently visible.
export type FormStep = "credentials" | "emailVerification";

// The submission state machine: a single `status` ensures the
// email/password sign-up, the email-verification step, and the SSO flow can
// never be active at the same time. Mirrors the sign-in form's reducer.
type FormStatus =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "sso-resetting"; strategy: OAuthStrategy; errorMessage: string }
  | { kind: "sso-ready"; strategy: OAuthStrategy; errorMessage: string };

export type FormState = {
  step: FormStep;
  status: FormStatus;
  submitError: string | null;
};

export type FormAction =
  | { type: "submitStart" }
  | { type: "submitEnd" }
  | { type: "goToStep"; step: FormStep }
  | { type: "ssoResetStart"; strategy: OAuthStrategy; errorMessage: string }
  | { type: "ssoReady"; strategy: OAuthStrategy; errorMessage: string }
  | { type: "ssoEnd" }
  | { type: "fail"; message: string };

export const initialFormState: FormState = {
  step: "credentials",
  status: { kind: "idle" },
  submitError: null,
};

export function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case "submitStart":
      return { ...state, status: { kind: "submitting" }, submitError: null };
    case "submitEnd":
      return { ...state, status: { kind: "idle" } };
    case "goToStep":
      return {
        step: action.step,
        status: { kind: "idle" },
        submitError: null,
      };
    case "ssoResetStart":
      return {
        ...state,
        status: {
          kind: "sso-resetting",
          strategy: action.strategy,
          errorMessage: action.errorMessage,
        },
        submitError: null,
      };
    case "ssoReady":
      return {
        ...state,
        status: {
          kind: "sso-ready",
          strategy: action.strategy,
          errorMessage: action.errorMessage,
        },
      };
    case "ssoEnd":
      return { ...state, status: { kind: "idle" } };
    case "fail":
      return {
        ...state,
        status: { kind: "idle" },
        submitError: action.message,
      };
    default:
      return state;
  }
}
