import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: "swap",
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
    <html lang="pt-BR" className={`${inter.variable} ${sora.variable}`}>
      <body className="min-h-dvh bg-ink font-sans text-cream antialiased">
        {children}
      </body>
    </html>
  );
}
