"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Lock, Menu, Send, X } from "lucide-react";

const navItems = [
  { href: "/#como-funciona", label: "Como funciona" },
  { href: "/#categorias", label: "O que enviar" },
  { href: "/noticias", label: "Notícias" },
  { href: "/acompanhar", label: "Acompanhar" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`header-collage ${scrolled ? "scrolled" : ""}`}
      role="banner"
    >
      <div className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="flex items-center group"
          onClick={() => setOpen(false)}
          aria-label="Grêmio Construção — Página inicial"
        >
          <Image
            src="/assinatura-horizontal.svg"
            alt="Grêmio Construção"
            width={240}
            height={80}
            className="h-20 w-auto transition-opacity group-hover:opacity-80"
            priority
          />
          {/* Indicador visual sutil de "collage" */}
          <span
            className="ml-2 hidden font-handwritten text-mustard text-sm leading-none items-center lg:inline-flex"
            aria-hidden="true"
          >
            ♪
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegação principal">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="relative whitespace-nowrap px-2 py-1.5 text-sm font-condensed text-ink/60 transition-colors hover:text-ink after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-magenta after:transition-all hover:after:w-full"
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/enviar"
            className="btn-primary text-sm"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Enviar</span>
          </Link>
          <Link
            href="/admin"
            className="btn-secondary text-sm"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>Área do Grêmio</span>
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="border-t border-line bg-paper px-5 pb-5 lg:hidden animate-fade-in"
          role="navigation"
          aria-label="Menu mobile"
        >
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-base font-condensed text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 pt-4 border-t border-line">
            <Link
              href="/enviar"
              onClick={() => setOpen(false)}
              className="btn-primary justify-center"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Enviar manifestação</span>
            </Link>
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="btn-secondary justify-center"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Área do Grêmio</span>
            </Link>
          </div>
        </div>
      )}

      {/* Elemento decorativo de linha fina no bottom do header */}
      <div
        className="hidden h-px bg-gradient-to-r from-transparent via-mustard/30 to-transparent lg:block"
        aria-hidden="true"
      />
    </header>
  );
}