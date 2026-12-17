import type { Metadata, Viewport } from "next";
import { Host_Grotesk } from "next/font/google";
import "./globals.css";
import { Provider as ThemeProvider } from "./theme/provider";
import { SoundProvider } from "./components/sound";
import { Smooth } from "./components/smooth";
import { Header } from "./components/header";
import { Gl } from "./components/gl";
import { Preloader } from "./components/preloader";
import { Scope } from "./components/sound";
import { GL_GATE } from "./gl/gate";

// the only typeface, in the only weight
const grotesk = Host_Grotesk({
  weight: "600",
  subsets: ["latin"],
  variable: "--font-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Fazal Singh, full stack engineer", template: "%s — Fazal Singh" },
  description:
    "Fazal Singh, full stack engineer in Delhi, India. I own the tech for three brands at House of Dotone, and build my own tools on the side.",
  verification: { google: "rYAhM4Kz23Ftq3oT7T9ru0na2ZA7k50ZJ903nYpzVAE" },
};

export const viewport: Viewport = {
  themeColor: "#000",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // next-themes sets the theme class before first paint
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: GL_GATE }} />
      </head>
      <body className={`${grotesk.variable} font-sans font-semibold antialiased`}>
        <ThemeProvider>
          <SoundProvider>
            <a
              href="#main"
              className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-2.5 focus-visible:top-2.5 focus-visible:z-50 focus-visible:bg-fg focus-visible:px-4 focus-visible:py-3 focus-visible:text-bg"
            >
              Skip to main content
            </a>
            <Gl />
            <Smooth />
            <Header />
            <Scope />
            <Preloader />
            {children}
          </SoundProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
