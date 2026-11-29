"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Clock,
  FileText,
  Lightbulb,
  Megaphone,
  MessageCircle,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import HeroCollage from "@/components/hero/HeroCollage";

const steps = [
  {
    icon: ShieldCheck,
    title: "Escolha como falar",
    text: "Anônimo ou identificado. Você decide se quer deixar seu nome e e-mail — e pode mudar de ideia antes de enviar.",
  },
  {
    icon: Send,
    title: "Envie sua manifestação",
    text: "Sugestão, reclamação, ideia, relato ou demanda. Escreva com calma e envie em poucos cliques.",
  },
  {
    icon: Search,
    title: "Acompanhe por protocolo",
    text: "Você recebe um código único e pode ver o andamento e a resposta do Grêmio a qualquer momento.",
  },
];

const categories = [
  {
    icon: Lightbulb,
    title: "Sugestão",
    text: "Uma melhoria para a escola ou para o Grêmio.",
    color: "mustard",
  },
  {
    icon: AlertCircle,
    title: "Reclamação",
    text: "Algo que precisa ser resolvido ou revisto.",
    color: "magenta",
  },
  {
    icon: Sparkles,
    title: "Ideia",
    text: "Uma proposta nova para movimentar a escola.",
    color: "lime",
  },
  {
    icon: MessageCircle,
    title: "Relato",
    text: "Um acontecimento que o Grêmio precisa saber.",
    color: "blue",
  },
  {
    icon: Megaphone,
    title: "Demanda",
    text: "Uma necessidade coletiva da comunidade escolar.",
    color: "terracotta",
  },
];

const newsPlaceholders = [
  {
    tag: "Grêmio",
    title: "Assembleia geral: o que ficou decidido",
    date: "Em breve",
  },
  {
    tag: "Escola",
    title: "Mutirão de melhorias nos espaços comuns",
    date: "Em breve",
  },
  {
    tag: "Avisos",
    title: "Calendário de eventos do próximo bimestre",
    date: "Em breve",
  },
];

// Elementos decoratórios flutuantes para o hero — removidos (substituídos por HeroCollage)

// Card de passo (Como funciona)
function StepCard({ step, index }: { step: typeof steps[0]; index: number }) {
  const colors = ["mustard", "magenta", "terracotta"];
  const color = colors[index % colors.length];

  return (
    <Card
      variant="taped"
      className="group relative p-6 overflow-hidden"
    >
      {/* Número decorativo grande */}
      <span className="font-condensed text-6xl font-normal text-ink/[0.04] transition-colors group-hover:text-[var(--color-mustard)]/20">
        0{index + 1}
      </span>

      {/* Ícone com fundo colorido */}
      <div className="mt-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-paper-darker">
        <step.icon className="h-6 w-6" style={{ color: `var(--color-${color})` }} />
      </div>

      <h3 className="mt-5 font-display text-lg font-normal text-ink">
        {step.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-ink/55">
        {step.text}
      </p>

      {/* Detalhe decorativo no canto */}
      <div className="absolute bottom-4 right-4 text-2xl opacity-10 font-handwritten" aria-hidden="true">
        {index === 0 ? "♪" : index === 1 ? "♫" : "♬"}
      </div>
    </Card>
  );
}

// Card de categoria
function CategoryCard({ category }: { category: typeof categories[0] }) {
  const colorVar = `--color-${category.color}`;

  return (
    <Card
      variant="default"
      className="flex items-start gap-4 p-5 group"
      style={{ '--accent-color': `var(${colorVar})` } as React.CSSProperties}
    >
      <div
        className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line bg-paper-darker"
        style={{ color: `var(${colorVar})`, borderColor: `var(${colorVar})` }}
      >
        <category.icon className="h-6 w-6" />
      </div>
      <div>
        <h3 className="font-display text-base font-normal text-ink group-hover:text-[var(--accent-color)] transition-colors">
          {category.title}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-ink/55">
          {category.text}
        </p>
      </div>
    </Card>
  );
}

// Card "Não sabe onde encaixar"
function OtherCard() {
  return (
    <Card variant="outlined" className="flex flex-col justify-between gap-4 p-5">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-paper-darker text-ink/40">
        <FileText className="h-6 w-6" />
      </div>
      <div>
        <h3 className="font-display text-base font-normal text-ink">
          Não sabe onde encaixar?
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-ink/55">
          Envie mesmo assim. O Grêmio direciona sua mensagem.
        </p>
      </div>
    </Card>
  );
}

// News card
function NewsCard({ item }: { item: typeof newsPlaceholders[0] }) {
  return (
    <Card variant="taped" className="group overflow-hidden">
      <div className="relative aspect-[16/10] bg-gradient-to-br from-paper-dark to-paper">
        <div className="absolute inset-0 bg-halftone opacity-20" />
        {/* Elemento decorativo no canto da imagem */}
        <div className="absolute top-4 left-4 rotate-[-5deg]" aria-hidden="true">
          <Badge variant={item.tag === "Grêmio" ? "terracotta" : item.tag === "Escola" ? "mustard" : "blue"} size="sm">
            {item.tag}
          </Badge>
        </div>
        {/* Vinil decorativo pequeno no fundo do card */}
        <div className="absolute bottom-4 right-4 w-16 h-16 opacity-5" aria-hidden="true">
          <svg className="w-full h-full text-mustard" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="12" cy="12" r="1.5" fill="currentColor" />
          </svg>
        </div>
      </div>
      <div className="p-5">
        <p className="flex items-center gap-1.5 text-caption text-ink/40 font-body">
          <Clock className="h-3.5 w-3.5" />
          {item.date}
        </p>
        <h3 className="mt-2 font-display text-base font-normal leading-snug text-ink transition-colors group-hover:text-magenta">
          {item.title}
        </h3>
      </div>
    </Card>
  );
}

// CTA final section
function FinalCTA() {
  return (
    <section className="relative border-t border-line py-20 lg:py-24" aria-labelledby="cta-heading">
      <Container>
        <div className="relative overflow-hidden rounded-3xl border border-terracotta/30 bg-gradient-to-br from-terracotta/15 via-paper-dark to-paper p-8 sm:p-12 lg:p-16">
          {/* Elementos decorativos de fundo */}
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-gradient-to-br from-mustard/30 to-magenta/20 blur-[90px]" />
          <div className="pointer-events-none absolute -left-20 -bottom-24 h-56 w-56 rounded-full bg-gradient-to-br from-lime/20 to-blue/20 blur-[90px]" />

          {/* Rabiscos decorativos */}
          <svg className="pointer-events-none absolute top-0 left-0 w-full h-full opacity-10" viewBox="0 0 800 400" preserveAspectRatio="none" aria-hidden="true">
            <path d="M50 350 Q200 100 400 300 Q600 500 750 350" stroke="#d6336c" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M50 100 Q200 300 400 100 Q600 -100 750 100" stroke="#c9a227" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeDasharray="10 5" />
          </svg>

          <div className="relative max-w-2xl">
            <Badge variant="terracotta" className="animate-fade-up">
              Tem algo a dizer?
            </Badge>
            <h2 id="cta-heading" className="mt-5 font-display text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-ink animate-fade-up delay-1">
              A gente escuta. E responde.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink/60 animate-fade-up delay-2">
              Não deixe sua ideia só na cabeça. Envie agora e receba um protocolo para acompanhar cada passo.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row animate-fade-up delay-3">
              <Link
                href="/enviar"
                className={buttonVariants({ size: "lg" })}
              >
                Enviar manifestação
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/acompanhar"
                className={buttonVariants({ variant: "secondary", size: "lg" })}
              >
                <Search className="h-4 w-4" />
                Já tenho um protocolo
              </Link>
            </div>

            {/* Assinatura visual final */}
            <div className="mt-12 flex items-center gap-4 text-sm text-ink/40 animate-fade-up delay-4">
              <div className="h-px w-24 bg-gradient-to-r from-transparent via-ink/30 to-transparent" />
              <span className="font-handwritten">— Grêmio Construção</span>
              <div className="h-px w-24 bg-gradient-to-r from-transparent via-ink/30 to-transparent" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main id="main-content">
        {/* ================= HERO ================= */}
        <HeroCollage />

        {/* ================= STATS BAR ================= */}
        <section className="bg-orange border-y border-line py-8" aria-labelledby="stats-heading">
          <Container>
            <dl className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
              <div className="text-center">
                <dt className="font-display text-3xl sm:text-4xl font-normal text-paper">Anônimo</dt>
                <dd className="mt-1 text-sm leading-snug text-paper/70 font-body">ou identificado, você escolhe</dd>
              </div>
              <div className="text-center border-x border-line">
                <dt className="font-display text-3xl sm:text-4xl font-normal text-paper">5 tipos</dt>
                <dd className="mt-1 text-sm leading-snug text-paper/70 font-body">de manifestação</dd>
              </div>
              <div className="text-center">
                <dt className="font-display text-3xl sm:text-4xl font-normal text-paper">Protocolo</dt>
                <dd className="mt-1 text-sm leading-snug text-paper/70 font-body">para acompanhar tudo</dd>
              </div>
            </dl>
          </Container>
        </section>

        {/* ================= COMO FUNCIONA ================= */}
        <section
          id="como-funciona"
          className="section-collage"
          aria-labelledby="como-funciona-heading"
        >
          <Container>
            <div className="max-w-2xl">
              <Badge variant="mustard" className="scroll-fade-up">
                Como funciona
              </Badge>
              <h2
                id="como-funciona-heading"
                className="mt-5 font-display text-3xl sm:text-4xl font-normal tracking-tight text-ink scroll-fade-up delay-1"
              >
                Simples como empilhar tijolos.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ink/55 scroll-fade-up delay-2">
                Você fala, o Grêmio escuta, organiza e responde. Todo o processo
                fica registrado e pode ser acompanhado por você.
              </p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {steps.map((step, index) => (
                <StepCard key={step.title} step={step} index={index} />
              ))}
            </div>

            {/* Divisória decorativa */}
            <hr className="divider-collage mt-12 scroll-fade-up" />

            <div className="mt-8 text-center scroll-fade-up">
              <Link
                href="/enviar"
                className="inline-flex items-center gap-2 text-sm font-condensed uppercase tracking-[0.1em] text-terracotta transition-colors hover:text-orange"
              >
                Começar agora
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </Container>
        </section>

        {/* ================= CATEGORIAS ================= */}
        <section
          id="categorias"
          className="section-collage section-collage--alt"
          aria-labelledby="categorias-heading"
        >
          <Container>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl scroll-slide-left">
                <Badge variant="magenta">
                  O que você pode enviar
                </Badge>
                <h2
                  id="categorias-heading"
                  className="mt-5 font-display text-3xl sm:text-4xl font-normal tracking-tight text-ink"
                >
                  Todo tipo de voz tem espaço.
                </h2>
              </div>
              <Link
                href="/enviar"
                className="inline-flex items-center gap-2 text-sm font-condensed uppercase tracking-[0.1em] text-terracotta transition-colors hover:text-orange scroll-slide-right"
              >
                Começar agora
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <CategoryCard key={category.title} category={category} />
              ))}

              <OtherCard />
            </div>

            {/* Elementos decorativos flutuantes na seção */}
            <div className="pointer-events-none absolute top-0 right-0 w-64 h-64 opacity-5" aria-hidden="true">
              <svg className="w-full h-full text-mustard float-gentle" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="12" cy="12" r="1.5" fill="currentColor" />
              </svg>
            </div>
            <div className="pointer-events-none absolute bottom-0 left-0 w-48 h-48 opacity-5" aria-hidden="true">
              <svg className="w-full h-full text-magenta float-gentle" style={{ animationDelay: '2s' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="12" cy="12" r="1.5" fill="currentColor" />
              </svg>
            </div>
          </Container>
        </section>

        {/* ================= NOTÍCIAS ================= */}
        <section className="section-collage" aria-labelledby="noticias-heading">
          <Container>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl scroll-slide-left">
                <Badge variant="blue">
                  Últimas do Grêmio
                </Badge>
                <h2
                  id="noticias-heading"
                  className="mt-5 font-display text-3xl sm:text-4xl font-normal tracking-tight text-ink"
                >
                  O que está sendo construído.
                </h2>
              </div>
              <Link
                href="/noticias"
                className="inline-flex items-center gap-2 text-sm font-condensed uppercase tracking-[0.1em] text-terracotta transition-colors hover:text-orange scroll-slide-right"
              >
                Ver todas as notícias
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {newsPlaceholders.map((item) => (
                <NewsCard key={item.title} item={item} />
              ))}
            </div>
          </Container>
        </section>

        {/* ================= CTA FINAL ================= */}
        <FinalCTA />
      </main>

      <SiteFooter />
    </>
  );
}