import type { Metadata } from "next";
import "./globals.css";

const GOOGLE_FONTS_STYLESHEET =
  "https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+JP:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Shippori+Mincho:wght@500;700&display=swap";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://abyan-portofolio.cloud.run";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Abyan Nandana Zachary — Software Engineer",
    template: "%s | Abyan Nandana Zachary",
  },
  description:
    "Personal engineering portfolio of Abyan Nandana Zachary — CelenganKita, Arisu AI, 1st Place National PeDaS 2026, and cross-cultural engineering experience across Indonesia and Japan.",
  openGraph: {
    type: "website",
    siteName: "Abyan Nandana Zachary",
    images: [
      {
        url: "/brand/og-cover.png",
        width: 1200,
        height: 630,
        alt: "Abyan Nandana Zachary — Software Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/brand/og-cover.png"],
  },
};

const THEME_INIT_SCRIPT = `
(function(){
  try {
    var stored = localStorage.getItem('abyan-theme');
    if (stored === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={GOOGLE_FONTS_STYLESHEET} />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-canvas text-ink antialiased selection:bg-rail selection:text-matcha">
        {children}
      </body>
    </html>
  );
}
