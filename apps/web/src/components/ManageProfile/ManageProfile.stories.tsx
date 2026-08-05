import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { fn } from "storybook/test";

import { ManageProfile } from "@/components/ManageProfile/ManageProfile";
import { mockManageProfile } from "@/components/ManageProfile/ManageProfile.mocks";
import type { ManageProfileProps } from "@/components/ManageProfile/ManageProfile.types";

function bindField<T extends Record<string, string>>(
  setState: Dispatch<SetStateAction<T>>,
  key: keyof T & string,
  onChange: (value: string) => void,
) {
  return (value: string) => {
    setState((current) => ({ ...current, [key]: value }));
    onChange(value);
  };
}

const meta = {
  title: "Custom Components/Manage Profile",
  component: ManageProfile,
  parameters: {
    docs: {
      description: {
        component:
          "Account Management Manage Profile section: personal information, mailing address, and change password.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="bg-bg-base-primary py-6">
        <Story />
      </div>
    ),
  ],
  args: {
    personal: {
      ...mockManageProfile.personal,
      onFirstNameChange: fn(),
      onLastNameChange: fn(),
      onEmailChange: fn(),
      onCommunityHandleChange: fn(),
      onUploadPhoto: fn(),
      onSave: fn(),
    },
    mailing: {
      ...mockManageProfile.mailing,
      onFirstNameChange: fn(),
      onLastNameChange: fn(),
      onCompanyChange: fn(),
      onAddressLine1Change: fn(),
      onAddressLine2Change: fn(),
      onCityChange: fn(),
      onStateChange: fn(),
      onZipCodeChange: fn(),
      onSave: fn(),
    },
    password: {
      ...mockManageProfile.password,
      onCurrentPasswordChange: fn(),
      onNewPasswordChange: fn(),
      onConfirmNewPasswordChange: fn(),
      onUpdate: fn(),
    },
  },
} satisfies Meta<typeof ManageProfile>;

export default meta;

type Story = StoryObj<typeof meta>;

const ManageProfileInteractive = ({
  personal: personalArgs,
  mailing: mailingArgs,
  password: passwordArgs,
  className,
}: ManageProfileProps) => {
  const [personal, setPersonal] = useState({
    photo: personalArgs.photo,
    firstName: personalArgs.firstName,
    lastName: personalArgs.lastName,
    email: personalArgs.email,
    communityHandle: personalArgs.communityHandle,
  });
  const [mailing, setMailing] = useState({
    firstName: mailingArgs.firstName,
    lastName: mailingArgs.lastName,
    company: mailingArgs.company,
    addressLine1: mailingArgs.addressLine1,
    addressLine2: mailingArgs.addressLine2,
    city: mailingArgs.city,
    state: mailingArgs.state,
    zipCode: mailingArgs.zipCode,
  });
  const [password, setPassword] = useState({
    currentPassword: passwordArgs.currentPassword,
    newPassword: passwordArgs.newPassword,
    confirmNewPassword: passwordArgs.confirmNewPassword,
  });

  return (
    <ManageProfile
      className={className}
      mailing={{
        ...mailing,
        onFirstNameChange: bindField(
          setMailing,
          "firstName",
          mailingArgs.onFirstNameChange,
        ),
        onLastNameChange: bindField(
          setMailing,
          "lastName",
          mailingArgs.onLastNameChange,
        ),
        onCompanyChange: bindField(
          setMailing,
          "company",
          mailingArgs.onCompanyChange,
        ),
        onAddressLine1Change: bindField(
          setMailing,
          "addressLine1",
          mailingArgs.onAddressLine1Change,
        ),
        onAddressLine2Change: bindField(
          setMailing,
          "addressLine2",
          mailingArgs.onAddressLine2Change,
        ),
        onCityChange: bindField(setMailing, "city", mailingArgs.onCityChange),
        onStateChange: bindField(
          setMailing,
          "state",
          mailingArgs.onStateChange,
        ),
        onZipCodeChange: bindField(
          setMailing,
          "zipCode",
          mailingArgs.onZipCodeChange,
        ),
        onSave: mailingArgs.onSave,
      }}
      password={{
        ...password,
        onCurrentPasswordChange: bindField(
          setPassword,
          "currentPassword",
          passwordArgs.onCurrentPasswordChange,
        ),
        onNewPasswordChange: bindField(
          setPassword,
          "newPassword",
          passwordArgs.onNewPasswordChange,
        ),
        onConfirmNewPasswordChange: bindField(
          setPassword,
          "confirmNewPassword",
          passwordArgs.onConfirmNewPasswordChange,
        ),
        onUpdate: passwordArgs.onUpdate,
      }}
      personal={{
        ...personal,
        onFirstNameChange: bindField(
          setPersonal,
          "firstName",
          personalArgs.onFirstNameChange,
        ),
        onLastNameChange: bindField(
          setPersonal,
          "lastName",
          personalArgs.onLastNameChange,
        ),
        onEmailChange: bindField(
          setPersonal,
          "email",
          personalArgs.onEmailChange,
        ),
        onCommunityHandleChange: bindField(
          setPersonal,
          "communityHandle",
          personalArgs.onCommunityHandleChange,
        ),
        onUploadPhoto: (file) => {
          setPersonal((current) => ({
            ...current,
            photo: URL.createObjectURL(file),
          }));
          personalArgs.onUploadPhoto(file);
        },
        onSave: personalArgs.onSave,
      }}
    />
  );
};

export const Default: Story = {
  render: (args) => <ManageProfileInteractive {...args} />,
};
