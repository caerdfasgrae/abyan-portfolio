import type { Metadata } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Noto_Sans_JP,
  Plus_Jakarta_Sans,
  Shippori_Mincho,
} from "next/font/google";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const shipporiMincho = Shippori_Mincho({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-shippori",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const notoJp = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-jp",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://abyan-portfolio.vercel.app";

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
    <html
      lang="en"
      suppressHydrationWarning
      className={`${instrumentSerif.variable} ${shipporiMincho.variable} ${jakarta.variable} ${notoJp.variable} ${jetbrains.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-canvas text-ink antialiased selection:bg-rail selection:text-matcha">
        {children}
      </body>
    </html>
  );
}
