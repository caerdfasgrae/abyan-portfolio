import type { Metadata } from "next";
import "./globals.css";

const LATIN_FONTS_STYLESHEET =
  "https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://abyan-portofolio.cloud.run";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Abyan Nandana Zachary — IT Student & Junior Developer",
    template: "%s | Abyan Nandana Zachary",
  },
  description:
    "Portfolio of Abyan Nandana Zachary — IT student and junior developer building practical apps (CelenganKita), open-source MCP tools (Arisu AI), Java 21 / Spring Boot systems at PT Softem, and 1st Place National PeDaS 2026.",
  openGraph: {
    type: "website",
    siteName: "Abyan Nandana Zachary",
    images: [
      {
        url: "/brand/og-cover.png",
        width: 1200,
        height: 630,
        alt: "Abyan Nandana Zachary — IT Student & Junior Developer",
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
    if (stored === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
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
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={LATIN_FONTS_STYLESHEET} />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-canvas text-ink antialiased selection:bg-rail selection:text-matcha">
        {children}
      </body>
    </html>
  );
}
