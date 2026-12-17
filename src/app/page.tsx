"use client";

import { useEffect, useState, type CSSProperties } from "react";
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
  Sparkles,
  X,
} from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import HeroCollage from "@/components/hero/HeroCollage";

const steps = [
  {
    title: "Escolha como falar",
    text: "Anônimo ou identificado. Você decide se quer deixar seu nome e e-mail — e pode mudar de ideia antes de enviar.",
  },
  {
    title: "Envie sua manifestação",
    text: "Sugestão, reclamação, ideia, relato ou demanda. Escreva com calma e envie em poucos cliques.",
  },
  {
    title: "Acompanhe por protocolo",
    text: "Você recebe um código único e pode ver o andamento e a resposta do Grêmio a qualquer momento.",
  },
];

// Tipos de manifestação alinhados ao enum `Manifestation.type`
// (prisma/schema.prisma). O formulário em /enviar deve ler ?tipo= para
// pré-selecionar a opção correspondente.
const sendTypes = [
  {
    type: "SUGESTAO",
    icon: Lightbulb,
    title: "Sugestão",
    text: "Uma melhoria para a escola ou para o Grêmio.",
    color: "mustard",
    cta: "Enviar sugestão",
  },
  {
    type: "RECLAMACAO",
    icon: AlertCircle,
    title: "Reclamação",
    text: "Algo que precisa ser resolvido ou revisto.",
    color: "magenta",
    cta: "Enviar reclamação",
  },
  {
    type: "IDEIA",
    icon: Sparkles,
    title: "Ideia",
    text: "Uma proposta nova para movimentar a escola.",
    color: "lime",
    cta: "Enviar ideia",
  },
  {
    type: "RELATO",
    icon: MessageCircle,
    title: "Relato",
    text: "Um acontecimento que o Grêmio precisa saber.",
    color: "blue",
    cta: "Enviar relato",
  },
  {
    type: "DEMANDA",
    icon: Megaphone,
    title: "Demanda",
    text: "Uma necessidade coletiva da comunidade escolar.",
    color: "terracotta",
    cta: "Enviar demanda",
  },
] as const;

const newsPlaceholders = [
  {
    tag: "Grêmio",
    icon: Megaphone,
    title: "Assembleia geral: o que ficou decidido",
    date: "Em breve",
    excerpt:
      "Resumo das pautas aprovadas, dos encaminhamentos e do que muda na prática.",
    body: "A assembleia reuniu representantes de todas as turmas para votar as pautas do bimestre. Entre os pontos aprovados estão o calendário de eventos, a criação de um canal fixo de escuta e a formação de comissões para acompanhar as demandas mais recorrentes. O Grêmio publica em breve o registro completo da reunião, com prazos e responsáveis por cada encaminhamento.",
  },
  {
    tag: "Escola",
    icon: MessageCircle,
    title: "Mutirão de melhorias nos espaços comuns",
    date: "Em breve",
    excerpt:
      "Uma força-tarefa para recuperar pátios, murais e cantos esquecidos da escola.",
    body: "A ideia do mutirão nasceu das manifestações enviadas por estudantes que pediam mais cuidado com os espaços de convivência. O plano prevê pintura dos murais, reparos nos bancos do pátio e um novo cantinho de leitura. As datas serão divulgadas aqui e nos avisos da escola, e qualquer turma pode se inscrever para participar.",
  },
  {
    tag: "Avisos",
    icon: FileText,
    title: "Calendário de eventos do próximo bimestre",
    date: "Em breve",
    excerpt:
      "Datas, inscrições e prazos reunidos em um só lugar para você não perder nada.",
    body: "O calendário reúne as atividades culturais, esportivas e os encontros do Grêmio previstos para o próximo bimestre. Cada evento traz informações sobre inscrição, local e horário. O documento será atualizado sempre que houver mudança, e você também pode acompanhar os avisos pelo mural principal da escola.",
  },
];

type NewsItem = (typeof newsPlaceholders)[number];

function StepList({ items }: { items: { title: string; text: string }[] }) {
  return (
    <ol className="step-list">
      {items.map((item, index) => (
        <li key={item.title} className="step-list__item">
          <article className="step-item">
            <span className="step-item__number" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="step-item__body">
              <h3 className="step-item__title">{item.title}</h3>
              <p className="step-item__text">{item.text}</p>
            </div>
          </article>
        </li>
      ))}
    </ol>
  );
}

function NewsCard({
  item,
  index,
  onOpen,
}: {
  item: NewsItem;
  index: number;
  onOpen: (item: NewsItem) => void;
}) {
  const Icon = item.icon;

  return (
    <article className="news-card">
      <div className="news-card__thumb bg-halftone">
        <Badge
          variant={
            item.tag === "Grêmio"
              ? "terracotta"
              : item.tag === "Escola"
                ? "mustard"
                : "blue"
          }
          size="sm"
          className="news-card__tag"
        >
          {item.tag}
        </Badge>
        <Icon className="news-card__icon" aria-hidden="true" />
        <span className="news-card__index" aria-hidden="true">
          0{index + 1}
        </span>
      </div>

      <div className="news-card__body">
        <p className="news-card__meta">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {item.date}
        </p>
        <h3 className="news-card__title">{item.title}</h3>
        <p className="news-card__excerpt">{item.excerpt}</p>
        <button
          type="button"
          className="news-card__more"
          onClick={() => onOpen(item)}
          aria-label={`Ler mais: ${item.title}`}
        >
          Ler mais
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

export default function Home() {
  const [activeNews, setActiveNews] = useState<NewsItem | null>(null);

  useEffect(() => {
    if (!activeNews) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveNews(null);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [activeNews]);

  return (
    <>
      <main id="main-content">
        {/* ================= HERO ================= */}
        <HeroCollage />

        {/* ================= COMO FUNCIONA ================= */}
        <section
          id="como-funciona"
          className="section-collage bg-grain"
          aria-labelledby="como-funciona-heading"
        >
          <Container>
            <div className="max-w-2xl">
              <Badge variant="mustard" className="scroll-fade-up">
                Como funciona
              </Badge>
              <h2
                id="como-funciona-heading"
                className="mt-5 font-display text-3xl font-normal tracking-tight text-ink sm:text-4xl scroll-fade-up delay-1"
              >
                Simples como empilhar tijolos.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ink/55 scroll-fade-up delay-2">
                Você fala, o Grêmio escuta, organiza e responde. Todo o processo
                fica registrado e pode ser acompanhado por você.
              </p>
            </div>

            <StepList items={steps} />

            <div className="mt-12 flex justify-center scroll-fade-up">
              <Link
                href="/enviar"
                className={buttonVariants({ variant: "primary", size: "lg" })}
              >
                Começar agora
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Container>
        </section>

        {/* ================= O QUE ENVIAR ================= */}
        <section
          id="categorias"
          className="section-collage section-collage--alt"
          aria-labelledby="o-enviar-heading"
        >
          <Container>
            <div className="max-w-2xl">
              <Badge variant="terracotta" className="scroll-fade-up">
                O que enviar
              </Badge>
              <h2
                id="o-enviar-heading"
                className="mt-5 font-display text-3xl font-normal tracking-tight text-ink sm:text-4xl scroll-fade-up delay-1"
              >
                Todo tipo de voz tem espaço.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ink/55 scroll-fade-up delay-2">
                Escolha o tipo de manifestação que combina com o que você quer
                dizer. Ao clicar, o formulário abre com essa opção já
                selecionada — e o Grêmio direciona o resto.
              </p>
            </div>

            <div className="type-grid scroll-fade-up">
              {sendTypes.map(({ type, icon: Icon, title, text, color, cta }) => (
                <Link
                  key={type}
                  href={`/enviar?tipo=${type}`}
                  className="type-card group"
                  style={
                    { "--type-color": `var(--color-${color})` } as CSSProperties
                  }
                >
                  <span className="type-card__icon" aria-hidden="true">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="type-card__body">
                    <span className="type-card__title">{title}</span>
                    <span className="type-card__text">{text}</span>
                    <span className="type-card__cta">
                      {cta}
                      <ArrowUpRight
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </span>
                  </span>
                </Link>
              ))}

              <Link
                href="/enviar"
                className="type-card type-card--other group"
              >
                <span className="type-card__icon" aria-hidden="true">
                  <FileText className="h-6 w-6" />
                </span>
                <span className="type-card__body">
                  <span className="type-card__title">
                    Não sabe onde encaixar?
                  </span>
                  <span className="type-card__text">
                    Envie mesmo assim. O Grêmio direciona sua mensagem.
                  </span>
                  <span className="type-card__cta">
                    Abrir formulário
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </div>
          </Container>
        </section>

        {/* ================= NOTÍCIAS ================= */}
        <section
          className="section-collage bg-grain"
          aria-labelledby="noticias-heading"
        >
          <Container>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl scroll-slide-left">
                <Badge variant="blue">Últimas do Grêmio</Badge>
                <h2
                  id="noticias-heading"
                  className="mt-5 font-display text-3xl font-normal tracking-tight text-ink sm:text-4xl"
                >
                  O que está sendo construído.
                </h2>
              </div>
              <Link
                href="/noticias"
                className="inline-flex items-center gap-2 text-sm font-condensed uppercase tracking-[0.1em] text-terracotta transition-colors hover:text-orange scroll-slide-right"
              >
                Ver todas as notícias
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="news-grid">
              {newsPlaceholders.map((item, index) => (
                <NewsCard
                  key={item.title}
                  item={item}
                  index={index}
                  onOpen={setActiveNews}
                />
              ))}
            </div>
          </Container>
        </section>

        {/* ================= CTA FINAL ================= */}
        <section className="cta-section" aria-labelledby="cta-heading">
          <Container>
            <div className="cta-card bg-grain">
              <span className="cta-card__eyebrow">Grêmio Estudantil</span>
              <h2
                id="cta-heading"
                className="cta-card__title font-display"
              >
                A gente escuta. E responde.
              </h2>
              <p className="cta-card__text">
                Não deixe sua ideia só na cabeça. Envie agora e receba um
                protocolo para acompanhar cada passo.
              </p>

              <div className="cta-card__actions">
                <Link
                  href="/enviar"
                  className={buttonVariants({ variant: "primary", size: "lg" })}
                >
                  Enviar manifestação
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/acompanhar"
                  className={buttonVariants({
                    variant: "poster-outline",
                    size: "lg",
                  })}
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  Já tenho um protocolo
                </Link>
              </div>

              <div className="cta-card__signature">
                <span className="cta-card__signature-name font-handwritten">
                  Grêmio Construção
                </span>
                <span className="cta-card__signature-role">
                  Sua voz constrói
                </span>
              </div>
            </div>
          </Container>
        </section>
      </main>

      <SiteFooter />

      {/* ================= MODAL NOTÍCIA ================= */}
      {activeNews && (
        <div
          className="news-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-modal-title"
          onClick={() => setActiveNews(null)}
        >
          <div
            className="news-modal__panel"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="news-modal__close"
              onClick={() => setActiveNews(null)}
              aria-label="Fechar notícia"
              autoFocus
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <Badge variant="terracotta" size="sm">
              {activeNews.tag}
            </Badge>
            <h2 id="news-modal-title" className="news-modal__title">
              {activeNews.title}
            </h2>
            <p className="news-modal__meta">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {activeNews.date}
            </p>
            <div className="news-modal__rule" aria-hidden="true" />
            <p className="news-modal__text">{activeNews.body}</p>

            <button
              type="button"
              className="news-modal__action"
              onClick={() => setActiveNews(null)}
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
