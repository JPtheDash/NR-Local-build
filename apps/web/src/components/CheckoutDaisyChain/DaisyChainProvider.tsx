"use client";

import type { ReactNode } from "react";
import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import type {
  AvailableDaisyChainStep,
  DaisyChainContextValue,
  DaisyChainStep,
  DaisyChainStepData,
} from "@/hooks/use-daisy-chain";
import { DaisyChainContext } from "@/hooks/use-daisy-chain";

type DaisyChainProviderProps = Readonly<{
  steps: readonly AvailableDaisyChainStep[];
  stepData: DaisyChainStepData;
  children: ReactNode;
}>;

export function DaisyChainProvider({
  steps,
  stepData,
  children,
}: DaisyChainProviderProps) {
  const router = useRouter();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const advanceStep = useCallback(() => {
    if (currentStepIndex + 1 < steps.length) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      router.push("/");
    }
  }, [currentStepIndex, steps.length, router]);

  const currentStep: DaisyChainStep = steps[currentStepIndex] ?? "done";

  const value = useMemo<DaisyChainContextValue>(
    () => ({ currentStep, advanceStep, stepData }),
    [currentStep, advanceStep, stepData],
  );

  return <DaisyChainContext value={value}>{children}</DaisyChainContext>;
}

DaisyChainProvider.displayName = "DaisyChainProvider";
