import { AccountHeader } from "@/components/AccountHeader/AccountHeader";
import { WelcomePanel } from "@/components/WelcomePage/WelcomePanel";

export default function WelcomePage() {
  return (
    <div className="bg-bg-base-primary">
      <div className="flex min-h-screen flex-col">
        <AccountHeader />
        <div className="flex flex-1 items-start justify-center px-5 py-16">
          <WelcomePanel />
        </div>
      </div>
    </div>
  );
}
