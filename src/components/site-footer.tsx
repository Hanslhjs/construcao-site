import Link from "next/link";
import Image from "next/image";
import { AtSign, ExternalLink, Mail, Music, Guitar } from "lucide-react";

const links = [
  { href: "/#como-funciona", label: "Como funciona" },
  { href: "/#categorias", label: "O que enviar" },
  { href: "/noticias", label: "Notícias" },
  { href: "/acompanhar", label: "Acompanhar protocolo" },
  { href: "/enviar", label: "Enviar manifestação" },
  { href: "/admin", label: "Área do Grêmio" },
];

const socialLinks = [
  { href: "https://www.instagram.com/construcaoeteot/", label: "Instagram", icon: AtSign, aria: "Instagram do Grêmio" },
  { href: "mailto:construcaogremio@gmail.com", label: "E-mail", icon: Mail, aria: "E-mail do Grêmio" },
];

// Atualize anualmente (o prerender do Next 16 não permite new Date()).
const YEAR = 2026;

export function SiteFooter() {
  return (
    <footer className="footer-collage relative" role="contentinfo">
      {/* Elemento decorativo topo — linha de "costura" */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[200px] h-px bg-gradient-to-r from-transparent via-mustard/40 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-4 bg-footer-bg border-2 border-mustard/50 rounded-full flex items-center justify-center"
        aria-hidden="true"
        style={{ transform: 'translate(-50%, -50%)' }}
      >
        <Music className="h-2 w-2 text-mustard" />
      </div>

      <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr]">
        <div className="max-w-sm relative">
          {/* Tape decoration */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 rotate-[-3deg]" aria-hidden="true">
            <svg
              width="80"
              height="20"
              viewBox="0 0 80 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="opacity-30"
            >
              <rect
                x="2"
                y="2"
                width="76"
                height="16"
                rx="2"
                fill="white"
                fillOpacity="0.15"
              />
              <path
                d="M10 10 Q20 5 30 10 Q40 15 50 10 Q60 5 70 10"
                stroke="white"
                strokeOpacity="0.1"
                strokeWidth="0.5"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <Link href="/" className="block" aria-label="Grêmio Construção — Página inicial">
            <Image
              src="/wordmark-white.svg"
              alt="Grêmio Construção"
              width={180}
              height={60}
              className="h-14 w-auto transition-opacity hover:opacity-80"
            />
          </Link>
          <p className="mt-5 text-sm leading-relaxed text-white/60 font-body">
            A voz dos estudantes, tijolo por tijolo. Este é o canal oficial do
            Grêmio Estudantil para ouvir, organizar e responder à comunidade
            escolar.
          </p>
          <div className="mt-6 flex items-center gap-3">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/60 transition-all hover:border-mustard/50 hover:text-mustard hover:bg-white/5"
                aria-label={social.aria}
              >
                <social.icon className="h-5 w-5" aria-hidden="true" />
              </a>
            ))}
          </div>

          {/* Pequeno detalhe musical no rodapé */}
          <div className="mt-8 flex items-center gap-2 text-micro font-condensed text-white/30" aria-hidden="true">
            <Guitar className="h-3.5 w-3.5" />
            <span>Feito com ritmo e poesia</span>
          </div>
        </div>

        <div>
          <p className="text-micro font-condensed uppercase tracking-[0.2em] text-white/40 mb-4">
            Navegação
          </p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-3">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-white/65 transition-colors hover:text-mustard font-body"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <p className="mb-3 text-micro font-condensed uppercase tracking-[0.2em] text-white/40">
              Escola
            </p>
            <a
              href="https://www.eteot.rio.br/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-condensed uppercase tracking-[0.14em] text-white/65 transition-colors hover:border-mustard/50 hover:bg-white/5 hover:text-mustard"
              aria-label="Site ETEOT (abre em nova aba)"
            >
              Site ETEOT
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div className="relative border-t border-footer-border">
        {/* Elementos decorativos nas laterais da linha divisória */}
        <div className="absolute top-0 left-4 -translate-y-1/2 flex items-center gap-1 text-micro font-handwritten text-white/20" aria-hidden="true">
          <span>♪</span>
          <span>♫</span>
          <span>♪</span>
        </div>
        <div className="absolute top-0 right-4 -translate-y-1/2 flex items-center gap-1 text-micro font-handwritten text-white/20" aria-hidden="true">
          <span>♪</span>
          <span>♫</span>
          <span>♪</span>
        </div>

        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-white/45 sm:flex-row sm:px-8">
          <p className="font-body">© {YEAR} Grêmio Estudantil Construção. Todos os direitos reservados.</p>
          <p className="font-handwritten text-white/40">Feito por estudantes, para estudantes.</p>
        </div>
      </div>

      {/* Assinatura visual final — pequena */}
      <div className="absolute bottom-2 right-4 opacity-10 pointer-events-none" aria-hidden="true">
        <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="30" cy="30" r="28" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 4" />
          <circle cx="30" cy="30" r="18" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 6" />
          <circle cx="30" cy="30" r="8" fill="currentColor" fillOpacity="0.1" />
        </svg>
      </div>
    </footer>
  );
}