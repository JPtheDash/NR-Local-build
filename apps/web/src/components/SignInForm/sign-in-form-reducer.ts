export type OAuthStrategy = "oauth_google" | "oauth_apple";

// Which screen of the sign-in flow is currently visible.
export type FormStep =
  | "email"
  | "password"
  | "register"
  | "otherMethods"
  | "resetCode"
  | "resetPassword"
  | "emailCode"
  | "clientTrust";

// The submission state machine: keeps the email, password, SSO, password
// reset, and email-code flows from ever running concurrently — only one can
// hold a non-idle status at a time.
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
  step: "email",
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
