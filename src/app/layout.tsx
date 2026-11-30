import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { HideNetlifyBadge } from "@/components/layout/HideNetlifyBadge";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  title: {
    default: "Personalized Gifts & Photo Frames Online | Anokha Gifts",
    template: "%s | Anokha Gifts",
  },
  description:
    "Create thoughtful personalized gifts, photo frames and memorable keepsakes for birthdays, anniversaries, weddings and every special occasion.",
  applicationName: BRAND.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: BRAND.siteUrl,
    siteName: BRAND.name,
    title: "Personalized Gifts & Photo Frames Online | Anokha Gifts",
    description:
      "Create thoughtful personalized gifts, photo frames and memorable keepsakes for birthdays, anniversaries, weddings and every special occasion.",
    images: [
      {
        url: "/anokhagift-logo.jpeg",
        width: 1200,
        height: 630,
        alt: "Anokha Gifts logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Personalized Gifts & Photo Frames Online | Anokha Gifts",
    description:
      "Create thoughtful personalized gifts, photo frames and memorable keepsakes for every special occasion.",
    images: ["/anokhagift-logo.jpeg"],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/anokhagift-icon.png", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/anokhagift-icon.png", type: "image/png" }],
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: BRAND.name,
  url: BRAND.siteUrl,
  logo: `${BRAND.siteUrl}/anokhagift-logo.jpeg`,
  description: BRAND.tagline,
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: BRAND.name,
  url: BRAND.siteUrl,
  potentialAction: {
    "@type": "SearchAction",
    target: `${BRAND.siteUrl}/search?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col antialiased" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([organizationSchema, websiteSchema]),
          }}
        />
        <HideNetlifyBadge />
        {children}
      </body>
    </html>
  );
}
