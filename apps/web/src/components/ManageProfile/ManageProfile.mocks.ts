import type {
  ManageProfileMailing,
  ManageProfilePassword,
  ManageProfilePersonal,
} from "@/components/ManageProfile/ManageProfile.types";

export type ManageProfileMockData = Readonly<{
  personal: Omit<
    ManageProfilePersonal,
    | "onFirstNameChange"
    | "onLastNameChange"
    | "onEmailChange"
    | "onCommunityHandleChange"
    | "onUploadPhoto"
    | "onSave"
  >;
  mailing: Omit<
    ManageProfileMailing,
    | "onFirstNameChange"
    | "onLastNameChange"
    | "onCompanyChange"
    | "onAddressLine1Change"
    | "onAddressLine2Change"
    | "onCityChange"
    | "onStateChange"
    | "onZipCodeChange"
    | "onSave"
  >;
  password: Omit<
    ManageProfilePassword,
    | "onCurrentPasswordChange"
    | "onNewPasswordChange"
    | "onConfirmNewPasswordChange"
    | "onUpdate"
  >;
}>;

export const mockManageProfile = {
  personal: {
    photo: "",
    firstName: "Margaret",
    lastName: "Chen",
    email: "margaret.chen@email.com",
    communityHandle: "anonymousrabbit35",
  },
  mailing: {
    firstName: "",
    lastName: "",
    company: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    zipCode: "",
  },
  password: {
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  },
} as const satisfies ManageProfileMockData;
