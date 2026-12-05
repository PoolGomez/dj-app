import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NEXUS DJ PRO — Consola DJ & Botonera de Audios Profesional",
  description:
    "Estación profesional de DJ en Next.js con doble Deck, mixer de 3 bandas, filtros, efectos Beat FX, waveforms RGB, loops, hot cues y botonera de 64 audios en vivo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[#07080c] text-zinc-100">
        {children}
      </body>
    </html>
  );
}
