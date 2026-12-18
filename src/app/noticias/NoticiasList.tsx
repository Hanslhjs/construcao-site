'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Clock, FileText, X } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { Badge } from '@/components/ui/badge';
import { isExternalNewsLink, safeNewsLink } from '@/lib/news';

interface NewsItem {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  category: string | null;
  linkUrl: string | null;
  published: boolean;
  publishedAt: string | null;
  createdAt: string;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function badgeVariant(category: string | null) {
  if (category === 'Escola') return 'mustard' as const;
  if (category === 'Avisos') return 'blue' as const;
  return 'terracotta' as const;
}

export function NoticiasList() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [active, setActive] = useState<NewsItem | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch('/api/news');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Erro ao carregar notícias');
        if (!cancelled) setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar notícias');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [active]);

  return (
    <section className="py-12 sm:py-16">
      <Container>
        <div className="max-w-2xl">
          <span className="eyebrow">Notícias</span>
          <h1 className="page-title mt-3">O que está sendo construído.</h1>
          <p className="mt-4 text-ink-soft">
            Avisos, pautas e conquistas do Grêmio Estudantil.
          </p>
        </div>

        {loading ? (
          <div className="panel-muted mt-10 p-10 text-center text-sm text-ink-muted">
            Carregando notícias...
          </div>
        ) : error ? (
          <div className="mt-10 rounded-lg border border-terracotta/40 bg-terracotta/5 px-4 py-3 text-sm text-terracotta-deep">
            {error}
          </div>
        ) : items.length === 0 ? (
          <div className="panel-muted mt-10 p-10 text-center text-sm text-ink-muted">
            Nenhuma notícia publicada ainda.
          </div>
        ) : (
          <div className="news-grid">
            {items.map((item, index) => {
              const tag = item.category?.trim() || 'Notícia';
              const link = safeNewsLink(item.linkUrl);
              const external = link ? isExternalNewsLink(link) : false;

              return (
                <article key={item.id} className="news-card">
                  <div className="news-card__thumb bg-halftone">
                    <Badge
                      variant={badgeVariant(item.category)}
                      size="sm"
                      className="news-card__tag"
                    >
                      {tag}
                    </Badge>
                    {item.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.coverImage}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    ) : (
                      <FileText className="news-card__icon" aria-hidden="true" />
                    )}
                    <span className="news-card__index" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="news-card__body">
                    <p className="news-card__meta">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDate(item.publishedAt ?? item.createdAt)}
                    </p>
                    <h2 className="news-card__title">{item.title}</h2>
                    <p className="news-card__excerpt">{item.excerpt}</p>
                    {link ? (
                      <a
                        href={link}
                        target={external ? '_blank' : undefined}
                        rel={external ? 'noopener noreferrer' : undefined}
                        className="news-card__more"
                        aria-label={`Saiba mais: ${item.title}`}
                      >
                        Saiba mais
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        className="news-card__more"
                        onClick={() => setActive(item)}
                        aria-label={`Saiba mais: ${item.title}`}
                      >
                        Saiba mais
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Container>

      {active && (
        <div
          className="news-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="noticia-modal-title"
          onClick={() => setActive(null)}
        >
          <div
            className="news-modal__panel"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="news-modal__close"
              onClick={() => setActive(null)}
              aria-label="Fechar notícia"
              autoFocus
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <Badge variant={badgeVariant(active.category)} size="sm">
              {active.category?.trim() || 'Notícia'}
            </Badge>
            <h2 id="noticia-modal-title" className="news-modal__title">
              {active.title}
            </h2>
            <p className="news-modal__meta">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {formatDate(active.publishedAt ?? active.createdAt)}
            </p>
            <div className="news-modal__rule" aria-hidden="true" />
            <p className="news-modal__text whitespace-pre-wrap">
              {active.content}
            </p>

            <button
              type="button"
              className="news-modal__action"
              onClick={() => setActive(null)}
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
