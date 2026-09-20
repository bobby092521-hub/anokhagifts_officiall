import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { HeaderWithCounts } from "@/components/layout/HeaderWithCounts";
import { Footer } from "@/components/layout/Footer";
import { Newsletter } from "@/components/layout/Newsletter";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";

export async function SiteShell({
  children,
  showNewsletter = true,
}: {
  children: React.ReactNode;
  showNewsletter?: boolean;
}) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-brand-md focus:bg-white focus:px-4 focus:py-2 focus:shadow-brand-md"
      >
        Skip to main content
      </a>
      <AnnouncementBar />
      <HeaderWithCounts />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {showNewsletter ? <Newsletter /> : null}
      <Footer />
      <WhatsAppButton />
    </>
  );
}
