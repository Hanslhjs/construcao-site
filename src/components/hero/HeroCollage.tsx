"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./HeroCollage.module.css";

const getInitialReduceMotion = (): boolean => {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

export default function HeroCollage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [reduceMotion, setReduceMotion] = useState(getInitialReduceMotion);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Scroll-driven parallax: update --scroll-y CSS custom property
  useEffect(() => {
    if (reduceMotion) return;
    const container = containerRef.current;
    if (!container) return;

    const onScroll = () => {
      const rect = container.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      // Progress: 0 when bottom of hero at top of viewport, 1 when top of hero at bottom of viewport
      const progress = Math.max(0, Math.min(1, 1 - rect.top / (rect.height + viewportHeight)));
      container.style.setProperty("--scroll-y", progress.toString());
    };

    // Initial set
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduceMotion]);

  const parallaxStyle = (depth: number): React.CSSProperties => {
    if (reduceMotion) return {};
    return {
      transform: `translate3d(0, calc(var(--scroll-y, 0) * ${depth}px), 0)`,
      willChange: "transform",
    };
  };

  return (
    <section
      ref={containerRef}
      className={styles.hero}
      aria-labelledby="hero-title"
    >
      {/* Bloco-pôster laranja com rasgo SVG */}
      <div className={styles.posterBlock} aria-hidden="true">
        <Image
          src="/hero/torn-bg.svg"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.tornBg}
          style={{ objectFit: "cover" }}
        />
      </div>

      {/* Camadas de colagem (direita) */}
      <div className={styles.collageWrapper} aria-hidden="true">
        {/* Megafone - topo esquerda da colagem */}
        <div className={`${styles.layer} ${styles.megaphone}`} style={parallaxStyle(15)}>
          <Image
            src="/hero/image0.webp"
            alt=""
            width={647}
            height={585}
            className={styles.collageImg}
            sizes="(max-width: 1024px) 25vw, 20vw"
          />
        </div>

        {/* Fita musical vertical - esquerda */}
        <div className={`${styles.layer} ${styles.ribbon}`} style={parallaxStyle(10)}>
          <Image
            src="/hero/image1.webp"
            alt=""
            width={246}
            height={599}
            className={styles.collageImg}
            sizes="(max-width: 1024px) 15vw, 12vw"
          />
        </div>

        {/* Partitura - topo direita */}
        <div className={`${styles.layer} ${styles.sheet}`} style={parallaxStyle(8)}>
          <Image
            src="/hero/image3.webp"
            alt=""
            width={322}
            height={285}
            className={styles.collageImg}
            sizes="(max-width: 1024px) 20vw, 15vw"
          />
        </div>

        {/* Retrato sépia - fundo direita */}
        <div className={`${styles.layer} ${styles.sepia}`} style={parallaxStyle(20)}>
          <Image
            src="/hero/image4.webp"
            alt=""
            width={493}
            height={713}
            className={styles.collageImg}
            sizes="(max-width: 1024px) 30vw, 25vw"
          />
        </div>

        {/* Vinil - centro direita */}
        <div className={`${styles.layer} ${styles.vinyl}`} style={parallaxStyle(5)}>
          <Image
            src="/hero/image5.webp"
            alt=""
            width={617}
            height={616}
            className={styles.collageImg}
            sizes="(max-width: 1024px) 30vw, 25vw"
          />
        </div>

        {/* Retrato principal - centro */}
        <div className={`${styles.layer} ${styles.portrait}`} style={parallaxStyle(12)}>
          <Image
            src="/hero/image6.webp"
            alt=""
            width={796}
            height={750}
            priority
            className={styles.collageImg}
            sizes="(max-width: 1024px) 45vw, 40vw"
          />
        </div>

        {/* Papel branco rasgado - topo direita */}
        <div className={`${styles.layer} ${styles.paper}`} style={parallaxStyle(18)}>
          <Image
            src="/hero/image7.webp"
            alt=""
            width={1200}
            height={765}
            className={styles.collageImg}
            sizes="(max-width: 1024px) 50vw, 45vw"
          />
        </div>
      </div>

      {/* Conteúdo textual (esquerda) */}
      <div className={styles.content}>
        <div className={styles.eyebrow}>Grêmio Estudantil · Construção</div>

        <h1 id="hero-title" className={styles.headline}>
          Sua voz <span className={styles.highlight}>constrói</span> a escola.
        </h1>

        <p className={styles.subheadline}>
          Envie sugestões, reclamações ou elogios de forma anônima ou identificada.
          Acompanhe cada resposta por um protocolo único.
        </p>

        <div className={styles.ctaGroup}>
          <a href="/enviar" className={`${styles.btn} ${styles.btnPrimary}`}>
            Enviar manifestação
          </a>
          <a href="/acompanhar" className={`${styles.btn} ${styles.btnSecondary}`}>
            Acompanhar protocolo
          </a>
        </div>

        <div className={styles.signature}>
          <span className={styles.dash} aria-hidden="true" />
          <span className={styles.sigText}>— Grêmio Construção</span>
          <span className={styles.dash} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}