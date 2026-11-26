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
  },
  {
    icon: AlertCircle,
    title: "Reclamação",
    text: "Algo que precisa ser resolvido ou revisto.",
  },
  {
    icon: Sparkles,
    title: "Ideia",
    text: "Uma proposta nova para movimentar a escola.",
  },
  {
    icon: MessageCircle,
    title: "Relato",
    text: "Um acontecimento que o Grêmio precisa saber.",
  },
  {
    icon: Megaphone,
    title: "Demanda",
    text: "Uma necessidade coletiva da comunidade escolar.",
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

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="font-display text-lg font-semibold text-cream">{value}</dt>
      <dd className="mt-1 text-xs leading-snug text-cream/50">{label}</dd>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main>
        {/* ================= HERO ================= */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-grid mask-fade opacity-70" />
          <div className="pointer-events-none absolute -top-48 right-[-12%] h-[560px] w-[560px] rounded-full bg-glow" />

          <Container className="relative grid items-center gap-14 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
            <div>
              <Badge>
                <span className="h-1.5 w-1.5 rounded-full bg-orange" />
                Grêmio Estudantil · Construção
              </Badge>

              <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.02] tracking-tight text-cream sm:text-6xl lg:text-7xl">
                Sua voz <span className="text-terracotta">constrói</span> a
                escola.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/60 sm:text-lg">
                Envie sugestões, reclamações, ideias e perguntas ao Grêmio.
                Escolha se quer se identificar ou falar anonimamente — e
                acompanhe cada resposta por um protocolo.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href="/enviar" className={buttonVariants({ size: "lg" })}>
                  Enviar manifestação
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/acompanhar"
                  className={buttonVariants({ variant: "secondary", size: "lg" })}
                >
                  <Search className="h-4 w-4" />
                  Acompanhar protocolo
                </Link>
              </div>

              <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-line pt-6">
                <Stat value="Anônimo" label="ou identificado, você escolhe" />
                <Stat value="5 tipos" label="de manifestação" />
                <Stat value="Protocolo" label="para acompanhar tudo" />
              </dl>
            </div>

            <div className="relative flex items-center justify-center">
              <div className="absolute h-72 w-72 rounded-full bg-orange/25 blur-[90px]" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/disco-tijolo.svg"
                alt="Símbolo do Grêmio Construção: ondas de voz e tijolos"
                className="relative w-60 drop-shadow-[0_30px_60px_rgba(0,0,0,0.55)] sm:w-80 lg:w-[420px]"
              />
            </div>
          </Container>
        </section>

        {/* ================= COMO FUNCIONA ================= */}
        <section
          id="como-funciona"
          className="scroll-mt-20 border-t border-line py-20 lg:py-24"
        >
          <Container>
            <div className="max-w-2xl">
              <Badge>Como funciona</Badge>
              <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight text-cream sm:text-4xl">
                Simples como empilhar tijolos.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-cream/55">
                Você fala, o Grêmio escuta, organiza e responde. Todo o processo
                fica registrado e pode ser acompanhado por você.
              </p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {steps.map((step, index) => (
                <Card
                  key={step.title}
                  className="group relative overflow-hidden p-6 transition-colors hover:border-cream/20 hover:bg-surface-2/60"
                >
                  <span className="font-display text-5xl font-semibold text-cream/[0.06] transition-colors group-hover:text-terracotta/20">
                    0{index + 1}
                  </span>
                  <div className="mt-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-ink-soft text-terracotta">
                    <step.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-cream">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream/55">
                    {step.text}
                  </p>
                </Card>
              ))}
            </div>
          </Container>
        </section>

        {/* ================= CATEGORIAS ================= */}
        <section
          id="categorias"
          className="scroll-mt-20 border-t border-line bg-ink-soft/40 py-20 lg:py-24"
        >
          <Container>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <Badge>O que você pode enviar</Badge>
                <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight text-cream sm:text-4xl">
                  Todo tipo de voz tem espaço.
                </h2>
              </div>
              <Link
                href="/enviar"
                className="inline-flex items-center gap-2 text-sm font-medium text-terracotta transition-colors hover:text-orange"
              >
                Começar agora
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <Card
                  key={category.title}
                  className="flex items-start gap-4 p-5 transition-colors hover:border-cream/20 hover:bg-surface-2/60"
                >
                  <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-ink-soft text-orange">
                    <category.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-cream">
                      {category.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-cream/55">
                      {category.text}
                    </p>
                  </div>
                </Card>
              ))}

              <Card className="flex flex-col justify-between gap-4 border-dashed p-5">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-ink-soft text-cream/40">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-cream">
                    Não sabe onde encaixar?
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-cream/55">
                    Envie mesmo assim. O Grêmio direciona sua mensagem.
                  </p>
                </div>
              </Card>
            </div>
          </Container>
        </section>

        {/* ================= NOTÍCIAS ================= */}
        <section className="border-t border-line py-20 lg:py-24">
          <Container>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <Badge>Últimas do Grêmio</Badge>
                <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight text-cream sm:text-4xl">
                  O que está sendo construído.
                </h2>
              </div>
              <Link
                href="/noticias"
                className="inline-flex items-center gap-2 text-sm font-medium text-terracotta transition-colors hover:text-orange"
              >
                Ver todas as notícias
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {newsPlaceholders.map((item) => (
                <Card
                  key={item.title}
                  className="group overflow-hidden transition-colors hover:border-cream/20"
                >
                  <div className="relative aspect-[16/10] bg-gradient-to-br from-surface to-ink-soft">
                    <div className="absolute inset-0 bg-grid opacity-40" />
                    <span className="absolute left-4 top-4 rounded-full bg-ink/70 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-cream/70 backdrop-blur">
                      {item.tag}
                    </span>
                  </div>
                  <div className="p-5">
                    <p className="flex items-center gap-1.5 text-xs text-cream/40">
                      <Clock className="h-3.5 w-3.5" />
                      {item.date}
                    </p>
                    <h3 className="mt-2 font-display text-base font-semibold leading-snug text-cream transition-colors group-hover:text-orange">
                      {item.title}
                    </h3>
                  </div>
                </Card>
              ))}
            </div>
          </Container>
        </section>

        {/* ================= CTA FINAL ================= */}
        <section className="border-t border-line py-20 lg:py-24">
          <Container>
            <div className="relative overflow-hidden rounded-3xl border border-terracotta/30 bg-gradient-to-br from-terracotta/25 via-ink-soft to-ink p-8 sm:p-12 lg:p-16">
              <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-orange/25 blur-[90px]" />
              <div className="relative max-w-2xl">
                <Badge>Tem algo a dizer?</Badge>
                <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight text-cream sm:text-4xl">
                  A gente escuta. E responde.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-cream/60">
                  Não deixe sua ideia só na cabeça. Envie agora e receba um
                  protocolo para acompanhar cada passo.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/enviar"
                    className={buttonVariants({ size: "lg" })}
                  >
                    Enviar manifestação
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/acompanhar"
                    className={buttonVariants({
                      variant: "secondary",
                      size: "lg",
                    })}
                  >
                    Já tenho um protocolo
                  </Link>
                </div>
              </div>
            </div>
          </Container>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
