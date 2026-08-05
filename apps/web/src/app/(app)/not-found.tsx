import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import { NotFoundPage } from "@/components/NotFoundPage/NotFoundPage";

export default function AppNotFound() {
  return (
    <>
      <GlobalNavigation />
      <main className="pt-global-nav">
        <NotFoundPage />
      </main>
    </>
  );
}
