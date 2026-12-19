"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Lock, Menu, X } from "lucide-react";

const getInitialReduceMotion = (): boolean => {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

const navItems = [
  { href: "/#como-funciona", label: "Como funciona" },
  { href: "/#categorias", label: "O que enviar" },
  { href: "/noticias", label: "Notícias" },
  { href: "/acompanhar", label: "Acompanhar" },
];

// Cada camada é uma imagem já recortada exatamente como no SVG.
// O posicionamento fica no CSS (.hero-collage__layer--<key>), para
// que as media queries consigam reposicionar sem brigar com inline styles.
const layers = [
  {
    key: "ribbon",
    src: "/hero/v2/image1.webp",
    w: 246,
    h: 599,
    sizes: "(max-width: 700px) 20vw, 18vw",
    priority: false,
  },
  {
    key: "megaphone",
    src: "/hero/v2/image0.webp",
    w: 647,
    h: 585,
    sizes: "(max-width: 700px) 40vw, 22vw",
    priority: true,
  },
  {
    key: "sheet",
    src: "/hero/v2/image3.webp",
    w: 322,
    h: 285,
    sizes: "(max-width: 700px) 45vw, 28vw",
    priority: false,
  },
  {
    key: "sepia",
    src: "/hero/v2/image4.webp",
    w: 493,
    h: 485,
    sizes: "(max-width: 1024px) 30vw, 34vw",
    priority: false,
  },
  {
    key: "vinyl",
    src: "/hero/v2/image5.webp",
    w: 617,
    h: 343,
    sizes: "(max-width: 700px) 55vw, 35vw",
    priority: false,
  },
  {
    key: "portrait",
    src: "/hero/v2/image6.webp",
    w: 804,
    h: 757,
    sizes: "(max-width: 700px) 75vw, 43vw",
    priority: true,
  },
  {
    key: "paper",
    src: "/hero/v2/image7.webp",
    w: 756,
    h: 575,
    sizes: "(max-width: 700px) 110vw, 54vw",
    priority: false,
  },
] as const;

export default function HeroCollage() {
  const containerRef = useRef<HTMLElement>(null);
  const [reduceMotion, setReduceMotion] = useState(getInitialReduceMotion);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Parallax: atualiza --scroll-y no container. As camadas leem essa
  // variável no transform definido no CSS.
  useEffect(() => {
    if (reduceMotion) return;
    const container = containerRef.current;
    if (!container) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = container.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const progress = Math.max(
        0,
        Math.min(1, 1 - rect.top / (rect.height + viewportHeight)),
      );
      container.style.setProperty("--scroll-y", progress.toString());
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduceMotion]);

  // Trava o scroll do body enquanto o menu mobile está aberto e fecha
  // o menu se a tela voltar para o desktop. Garante acessibilidade:
  // foco no botão fechar, ESC fecha, Trap de foco.
  useEffect(() => {
    if (!menuOpen) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Focus the close button on open
    closeButtonRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      // Trap focus dentro do diálogo
      if (e.key === "Tab" && menuRef.current) {
        const focusables = menuRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    const mediaQuery = window.matchMedia("(min-width: 1025px)");
    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMenuOpen(false);
    };
    mediaQuery.addEventListener("change", handleChange);

    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", handleKeyDown);
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, [menuOpen]);

  return (
    <>
      <section
        ref={containerRef}
        className="hero-collage"
        aria-labelledby="hero-title"
      >
        {/* Header: sobreposto ao hero no desktop/tablet, separado acima
            do hero no mobile. */}
        <header className="hero-collage__header">
          <Link
            href="/"
            className="hero-collage__logo"
            aria-label="Grêmio Construção — Página inicial"
          >
            <Image
              src="/hero/v2/logo.svg"
              alt="Grêmio Construção"
              width={271}
              height={112}
              className="hero-collage__logo-img"
              priority
            />
          </Link>

          <nav className="hero-collage__nav" aria-label="Navegação principal">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hero-collage__nav-link"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hero-collage__actions">
            <Link href="/enviar" className="hero-collage__header-cta">
              Começar agora
            </Link>
            <Link
              href="/admin"
              className="hero-collage__header-login"
              aria-label="Área do Grêmio"
            >
              <Lock className="hero-collage__lock" aria-hidden="true" />
            </Link>
          </div>

          <button
            type="button"
            className="hero-collage__menu-btn"
            onClick={() => setMenuOpen(true)}
            aria-label="Abrir menu"
            aria-expanded={menuOpen}
            aria-controls="hero-mobile-menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <div className="hero-collage__stage">
          {/* Parte visual: fundo + camadas da colagem. Fica num wrapper
              próprio para que no tablet a colagem mantenha sua proporção
              enquanto o texto desce abaixo dela. */}
          <div className="hero-collage__visual">
            <div className="hero-collage__bg" aria-hidden="true" />

            <div className="hero-collage__art" aria-hidden="true">
              {layers.map((layer) => (
                <div
                  key={layer.key}
                  className={`hero-collage__layer hero-collage__layer--${layer.key}`}
                >
                  <Image
                    src={layer.src}
                    alt=""
                    width={layer.w}
                    height={layer.h}
                    className="hero-collage__img"
                    sizes={layer.sizes}
                    priority={layer.priority}
                    quality={90}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Conteúdo textual — dentro do stage para que no celular
              título, subtítulo e CTA permaneçam dentro do hero. */}
          <div className="hero-collage__content">
            <h1 id="hero-title" className="hero-collage__headline">
              Sua voz <span className="hero-collage__highlight">Constrói</span>
              <br />a escola
            </h1>

            <p className="hero-collage__subheadline">
              Envie sugestões, reclamações, ideias e perguntas ao Grêmio. Escolha
              se quer se identificar ou falar anonimamente.
            </p>

            <div className="hero-collage__cta">
              <Link
                href="/enviar"
                className="hero-collage__btn hero-collage__btn--primary"
              >
                Começar agora
              </Link>
              <Link
                href="/#como-funciona"
                className="hero-collage__btn hero-collage__btn--secondary"
              >
                Saiba mais
              </Link>
            </div>

            <div className="hero-collage__signature">
              <span className="hero-collage__sig-text">Grêmio Construção</span>
            </div>
          </div>
        </div>
      </section>

      {/* Menu mobile — renderizado fora do hero para o fixed não ser
          contido pelo container-type do hero. */}
      {menuOpen && (
        <div
          id="hero-mobile-menu"
          className="hero-mobile-menu"
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <Image
            src="/hero/v2/image0.webp"
            alt=""
            width={647}
            height={585}
            className="hero-mobile-menu__megaphone"
            aria-hidden="true"
            sizes="(max-width: 700px) 40vw"
            priority={false}
            quality={90}
          />
          <div className="hero-mobile-menu__top">
            <Link
              href="/"
              className="hero-mobile-menu__logo"
              onClick={() => setMenuOpen(false)}
              aria-label="Grêmio Construção — Página inicial"
            >
              <Image
                src="/hero/v2/logo.svg"
                alt="Grêmio Construção"
                width={271}
                height={112}
              />
            </Link>
            <button
              type="button"
              className="hero-mobile-menu__close"
              onClick={() => setMenuOpen(false)}
              aria-label="Fechar menu"
              ref={closeButtonRef}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav className="hero-mobile-menu__nav" aria-label="Menu mobile">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hero-mobile-menu__link"
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Mini Hero no rodapé do menu mobile */}
          <div className="hero-mobile-menu__mini-hero">
            <h2 className="hero-mobile-menu__mini-headline">
              Sua voz <span className="hero-mobile-menu__mini-highlight">Constrói</span>
            </h2>
            <p className="hero-mobile-menu__mini-subheadline">
              Um canal direto, seguro e bonito para você fazer parte das decisões do Grêmio.
            </p>
            <div className="hero-mobile-menu__mini-cta">
              <Link
                href="/enviar"
                className="hero-collage__btn hero-collage__btn--primary"
                onClick={() => setMenuOpen(false)}
              >
                Começar agora
              </Link>
              <Link
                href="/admin"
                className="hero-collage__btn hero-collage__btn--secondary"
                onClick={() => setMenuOpen(false)}
              >
                Área do Grêmio
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}