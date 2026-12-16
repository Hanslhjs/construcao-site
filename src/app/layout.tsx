import type { Metadata } from "next";
import {
  Abril_Fatface,
  Archivo_Black,
  Bebas_Neue,
  Caveat,
  DM_Sans,
  Inter_Tight,
} from "next/font/google";
import "./globals.css";
import "../components/hero/hero-collage.css";

const abrilFatface = Abril_Fatface({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
  weight: "400",
});

const bebasNeue = Bebas_Neue({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-condensed",
  weight: "400",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
});

const caveat = Caveat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-handwritten",
  weight: ["400", "500", "600", "700"],
});

// Archivo Black — headline pesada do hero (desktop)
const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-heavy",
  weight: "400",
});

// Inter Tight — headline do hero mobile (arte 700x633: 600, 71.5px)
const interTight = Inter_Tight({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-tight",
  weight: ["600"],
});

export const metadata: Metadata = {
  title: {
    default: "Grêmio Construção — Sua voz constrói",
    template: "%s · Grêmio Construção",
  },
  description:
    "Envie sugestões, reclamações, ideias e perguntas ao Grêmio Estudantil Construção. Acompanhe cada manifestação por um protocolo, de forma anônima ou identificada.",
  metadataBase: new URL("http://localhost:3000"),
  openGraph: {
    title: "Grêmio Construção — Sua voz constrói",
    description:
      "Sua voz constrói a escola. Envie manifestações e acompanhe as respostas do Grêmio por protocolo.",
    locale: "pt_BR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={`${abrilFatface.variable} ${bebasNeue.variable} ${dmSans.variable} ${caveat.variable} ${archivoBlack.variable} ${interTight.variable}`}
    >
      <body className="min-h-dvh bg-paper font-body text-ink antialiased">
        {children}
      </body>
    </html>
  );
}