"use client";

import Link from "next/link";
import { useState } from "react";
import { Lock, Menu, Send, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

const navItems = [
  { href: "/#como-funciona", label: "Como funciona" },
  { href: "/#categorias", label: "O que enviar" },
  { href: "/noticias", label: "Notícias" },
  { href: "/acompanhar", label: "Acompanhar" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ink/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-3"
          onClick={() => setOpen(false)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" className="h-10 w-10" />
          <span className="flex flex-col leading-none">
            <span className="font-display text-[15px] font-semibold tracking-tight text-cream">
              Grêmio Construção
            </span>
            <span className="mt-1 text-[10px] uppercase tracking-[0.24em] text-cream/45">
              Grêmio Estudantil
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-sm text-cream/60 transition-colors hover:text-cream"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/enviar"
            className={buttonVariants({ size: "sm" })}
          >
            <Send className="h-4 w-4" />
            Enviar
          </Link>
          <Link
            href="/login"
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            <Lock className="h-4 w-4" />
            Área do Grêmio
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-cream lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-ink px-5 py-5 lg:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm text-cream/70 transition-colors hover:bg-white/5 hover:text-cream"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2">
            <Link
              href="/enviar"
              onClick={() => setOpen(false)}
              className={buttonVariants({ size: "md" })}
            >
              <Send className="h-4 w-4" />
              Enviar manifestação
            </Link>
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className={buttonVariants({ variant: "secondary", size: "md" })}
            >
              <Lock className="h-4 w-4" />
              Área do Grêmio
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
