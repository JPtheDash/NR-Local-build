"use client";

import { useDaisyChain } from "@/hooks/use-daisy-chain";
import dynamic from "next/dynamic";

const UpsellPage = dynamic(
  () =>
    import("@/components/UpsellPage/UpsellPage").then((mod) => mod.UpsellPage),
  {
    ssr: false,
  },
);

const InviteFriends = dynamic(
  () =>
    import("@/components/InviteFriends/InviteFriends").then(
      (mod) => mod.InviteFriends,
    ),
  {
    ssr: false,
  },
);

export function DaisyChainStepRouter() {
  const { currentStep, stepData } = useDaisyChain();

  switch (currentStep) {
    case "upsell":
      if (stepData.upsell == null) {
        return null;
      }
      return <UpsellPage {...stepData.upsell} />;
    case "share":
      return <InviteFriends />;
    // Gift/donate/newsletter views aren't built yet — stepData is
    // already pre-loaded for them (see DaisyChainPage's loader) so wiring
    // in a view here is just adding a case, no new data plumbing.
    case "gift":
    case "donate":
    case "newsletter":
    case "done":
      return null;
  }
}

DaisyChainStepRouter.displayName = "DaisyChainStepRouter";
