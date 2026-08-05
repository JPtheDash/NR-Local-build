export type ManageProfilePersonal = Readonly<{
  photo: string;
  firstName: string;
  lastName: string;
  email: string;
  communityHandle: string;
  onFirstNameChange: (value: string) => void;
  onLastNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onCommunityHandleChange: (value: string) => void;
  onUploadPhoto: (file: File) => void;
  onSave: () => void;
}>;

export type ManageProfileMailing = Readonly<{
  firstName: string;
  lastName: string;
  company: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  zipCode: string;
  onFirstNameChange: (value: string) => void;
  onLastNameChange: (value: string) => void;
  onCompanyChange: (value: string) => void;
  onAddressLine1Change: (value: string) => void;
  onAddressLine2Change: (value: string) => void;
  onCityChange: (value: string) => void;
  onStateChange: (value: string) => void;
  onZipCodeChange: (value: string) => void;
  onSave: () => void;
}>;

export type ManageProfilePassword = Readonly<{
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
  onCurrentPasswordChange: (value: string) => void;
  onNewPasswordChange: (value: string) => void;
  onConfirmNewPasswordChange: (value: string) => void;
  onUpdate: () => void;
}>;

export type ManageProfileProps = Readonly<{
  personal: ManageProfilePersonal;
  mailing: ManageProfileMailing;
  password: ManageProfilePassword;
  className?: string;
}>;
