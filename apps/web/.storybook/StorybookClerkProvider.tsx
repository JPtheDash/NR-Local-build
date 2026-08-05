import { ClerkProvider } from "@clerk/nextjs";
import type { ReactNode } from "react";

type StorybookClerkProviderProps = Readonly<{
  children: ReactNode;
}>;

export function StorybookClerkProvider({
  children,
}: StorybookClerkProviderProps) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  if (publishableKey == null || publishableKey.length === 0) {
    return <>{children}</>;
  }

  return (
    <ClerkProvider publishableKey={publishableKey}>{children}</ClerkProvider>
  );
}
