import type { Metadata } from "next";
import { Mona_Sans, Oswald, Red_Hat_Mono } from "next/font/google";
import { AppHeader } from "@/components/AppHeader";
import { RadarBackground } from "@/components/RadarBackground";
import "./globals.css";

const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin"], preload: false, weight: ["600", "700"] });
const monaSans = Mona_Sans({ variable: "--font-mona-sans", subsets: ["latin"], preload: false });
const redHatMono = Red_Hat_Mono({ variable: "--font-red-hat-mono", subsets: ["latin"], preload: false, weight: ["500"] });

export const metadata: Metadata = {
  title: { default: "Radar", template: "%s · Radar" },
  description: "Suivi d'entreprises françaises à partir de données publiques.",
  robots: { index: false, follow: false }, // démo publique : pas d'indexation par les moteurs
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${oswald.variable} ${monaSans.variable} ${redHatMono.variable}`}>
      <body className="bg-surface font-body text-on-surface antialiased">
        <RadarBackground />
        <div className="relative z-10 flex min-h-screen flex-col border-t-4 border-primary">
          <AppHeader />
          <main className="mx-auto my-6 flex w-full max-w-5xl flex-1 flex-col gap-6 rounded-md border border-primary bg-surface/85 px-4 py-8 backdrop-blur-sm sm:px-6">
            {children}
          </main>
          <footer className="mx-auto flex w-full max-w-5xl gap-4 px-6 pb-6 text-label-sm text-on-surface-variant">
            <a href="/api-docs" className="underline underline-offset-2 hover:text-primary">API</a>
            <a href="https://github.com/Atazzit55/Radar" className="underline underline-offset-2 hover:text-primary">Code source</a>
          </footer>
        </div>
      </body>
    </html>
  );
}
