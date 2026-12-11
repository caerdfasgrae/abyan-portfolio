import type { Metadata } from "next";
import { Archivo, JetBrains_Mono, Noto_Sans_JP, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-archivo",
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
    default: "Abyan Nandana Zachary — Software Engineer & Applied ML",
    template: "%s | Abyan Nandana Zachary",
  },
  description:
    "Evidence-backed engineering portfolio covering Java/Spring Boot enterprise systems, Next.js/TypeScript full-stack apps, and national-winning applied machine learning.",
  openGraph: {
    type: "website",
    siteName: "Abyan Nandana Zachary",
    images: [
      {
        url: "/brand/og-cover.png",
        width: 1200,
        height: 630,
        alt: "Abyan Nandana Zachary — Software Engineering & Applied ML",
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
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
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
      className={`${archivo.variable} ${jakarta.variable} ${notoJp.variable} ${jetbrains.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-canvas text-ink antialiased selection:bg-accent-surface selection:text-accent">
        {children}
      </body>
    </html>
  );
}
