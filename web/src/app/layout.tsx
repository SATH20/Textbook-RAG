import type { Metadata, Viewport } from "next";
import { Google_Sans_Flex } from "next/font/google";
import "./globals.css";
import "katex/dist/katex.min.css";

const flex = Google_Sans_Flex({
  subsets: ["latin"],
  axes: ["ROND", "opsz"],
  variable: "--font-flex",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://dumroo-rag.vercel.app"),
  title: {
    default: "Pagewise · NCERT Textbook Tutor",
    template: "%s",
  },
  applicationName: "Pagewise",
  description: "Accurate, citation-backed NCERT learning for high school students and teachers.",
  openGraph: {
    title: "Pagewise",
    siteName: "Pagewise",
    description: "Accurate, citation-backed NCERT learning for high school students and teachers.",
  },
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f7fe" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1222" },
  ],
};

// Runs before first paint so a saved or system dark theme never flashes light.
const themeScript = `(function(){try{var t=localStorage.getItem("dumroo_theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={flex.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
