import Link from "next/link";
import { AtSign, Mail } from "lucide-react";

const links = [
  { href: "/#como-funciona", label: "Como funciona" },
  { href: "/#categorias", label: "O que enviar" },
  { href: "/noticias", label: "Notícias" },
  { href: "/acompanhar", label: "Acompanhar protocolo" },
  { href: "/enviar", label: "Enviar manifestação" },
  { href: "/login", label: "Área do Grêmio" },
];

// Atualize anualmente (o prerender do Next 16 não permite new Date()).
const YEAR = 2026;

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-ink">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr]">
        <div className="max-w-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assinatura-horizontal.svg"
            alt="Grêmio Construção"
            className="h-16 w-auto"
          />
          <p className="mt-5 text-sm leading-relaxed text-cream/55">
            A voz dos estudantes, tijolo por tijolo. Este é o canal oficial do
            Grêmio Estudantil para ouvir, organizar e responder à comunidade
            escolar.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <a
              href="#"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-cream/60 transition-colors hover:border-cream/30 hover:text-cream"
              aria-label="Instagram do Grêmio"
            >
              <AtSign className="h-4 w-4" />
            </a>
            <a
              href="#"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-cream/60 transition-colors hover:border-cream/30 hover:text-cream"
              aria-label="E-mail do Grêmio"
            >
              <Mail className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-cream/40">
            Navegação
          </p>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-cream/60 transition-colors hover:text-cream"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-cream/40 sm:flex-row sm:px-8">
          <p>© {YEAR} Grêmio Estudantil Construção. Todos os direitos reservados.</p>
          <p>Feito por estudantes, para estudantes.</p>
        </div>
      </div>
    </footer>
  );
}
