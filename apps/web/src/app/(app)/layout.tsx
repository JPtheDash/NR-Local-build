import { draftMode } from "next/headers";
import { VisualEditing } from "next-sanity/visual-editing";

import { AppProviders } from "@/app/providers";
import { DisableDraftMode } from "@/components/disable-draft-mode";
import { Footer } from "@/components/Footer/Footer";
import { SanityLive } from "@/sanity/live";

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { isEnabled: isDraftMode } = await draftMode();
  return (
    <AppProviders>
      {children}
      <Footer />
      {isDraftMode && (
        <>
          <SanityLive includeDrafts />
          <VisualEditing />
          <DisableDraftMode />
        </>
      )}
    </AppProviders>
  );
}
