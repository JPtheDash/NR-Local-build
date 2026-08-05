import { AppProviders } from "@/app/providers";
import { Footer } from "@/components/Footer/Footer";
import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import { NotFoundPage } from "@/components/NotFoundPage/NotFoundPage";

export default function NotFound() {
  return (
    <AppProviders>
      <GlobalNavigation />
      <main className="pt-global-nav">
        <NotFoundPage />
      </main>
      <Footer />
    </AppProviders>
  );
}
