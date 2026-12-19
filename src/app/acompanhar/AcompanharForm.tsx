'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';

interface Manifestation {
  id: string;
  protocol: string;
  type: string;
  tema: string | null;
  title: string;
  content: string;
  status: string;
  responseText: string | null;
  createdAt: string;
  authorName: string | null;
  authorEmail: string | null;
}

const STATUS_META: Record<
  string,
  { label: string; variant: 'blue' | 'mustard' | 'lime' | 'default' }
> = {
  RECEBIDA: { label: 'Recebida', variant: 'blue' },
  EM_ANALISE: { label: 'Em análise', variant: 'mustard' },
  RESPONDIDA: { label: 'Respondida', variant: 'lime' },
  ARQUIVADA: { label: 'Arquivada', variant: 'default' },
};

const tipoLabels: Record<string, string> = {
  SUGESTAO: 'Sugestão',
  RECLAMACAO: 'Reclamação',
  IDEIA: 'Ideia',
  RELATO: 'Relato',
  DEMANDA: 'Demanda',
  OUTRO: 'Não sei onde encaixar',
};

export function AcompanharForm() {
  const searchParams = useSearchParams();
  const [protocol, setProtocol] = useState('');
  const [manifestation, setManifestation] = useState<Manifestation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const lookup = async (code: string) => {
    setLoading(true);
    setError('');
    setManifestation(null);

    try {
      const response = await fetch(
        `/api/manifestations/${encodeURIComponent(code.trim().toUpperCase())}`
      );
      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || 'Protocolo não encontrado');
      }

      setManifestation(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar manifestação');
    } finally {
      setLoading(false);
    }
  };

  // Consulta automática quando vem do envio (?protocolo=GC-2026-XXXX)
  useEffect(() => {
    const fromUrl = searchParams.get('protocolo');
    if (fromUrl) {
      const code = fromUrl.toUpperCase();
      setProtocol(code);
      lookup(code);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookup(protocol);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const statusMeta = manifestation
    ? STATUS_META[manifestation.status] ?? {
        label: manifestation.status,
        variant: 'default' as const,
      }
    : null;

  return (
    <section className="py-12 sm:py-16">
      <Container size="narrow">
        <div className="max-w-2xl">
          <span className="eyebrow">Acompanhamento</span>
          <h1 className="page-title mt-3">Consulte seu protocolo</h1>
          <p className="mt-4 text-ink-soft">
            Digite o código que você recebeu ao enviar a manifestação (exemplo:
            GC-2026-X7K9) para ver o andamento e a resposta do Grêmio.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={protocol}
              onChange={(e) => setProtocol(e.target.value.toUpperCase())}
              placeholder="GC-2026-X7K9"
              className="input-collage flex-1 font-mono text-lg tracking-[0.12em] uppercase"
              required
              disabled={loading}
              aria-label="Código do protocolo"
            />
            <button
              type="submit"
              disabled={loading}
              className={buttonVariants({
                variant: 'primary',
                size: 'lg',
                className: 'shrink-0',
              })}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {loading ? 'Buscando...' : 'Consultar'}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-6 rounded-lg border border-terracotta/40 bg-terracotta/5 px-4 py-3 text-sm text-terracotta-deep">
            {error}
          </div>
        )}

        {manifestation && statusMeta && (
          <div className="mt-8 space-y-5">
            {/* Cabeçalho do protocolo */}
            <div className="panel flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <p className="field-label">Protocolo</p>
                <p className="font-mono text-lg font-semibold tracking-[0.1em]">
                  {manifestation.protocol}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                <span className="text-xs text-ink-muted">
                  {formatDate(manifestation.createdAt)}
                </span>
              </div>
            </div>

            {/* Conteúdo enviado */}
            <div className="panel p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="eyebrow">
                  {tipoLabels[manifestation.type] ?? manifestation.type}
                </span>
                {manifestation.tema && (
                  <>
                    <span className="text-ink-muted" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-condensed text-xs uppercase tracking-[0.1em] text-ink-muted">
                      {manifestation.tema}
                    </span>
                  </>
                )}
              </div>
              <h2 className="mt-2 font-display text-2xl leading-snug">
                {manifestation.title}
              </h2>
              <p className="mt-3 whitespace-pre-wrap text-ink-soft">
                {manifestation.content}
              </p>
            </div>

            {/* Resposta do Grêmio — sempre visível e em destaque */}
            <div className="rounded-2xl border border-line border-l-4 border-l-terracotta bg-paper-dark p-5 sm:p-6">
              <span className="eyebrow">Resposta do Grêmio</span>
              {manifestation.responseText ? (
                <p className="mt-3 whitespace-pre-wrap text-ink">
                  {manifestation.responseText}
                </p>
              ) : manifestation.status === 'RESPONDIDA' ? (
                <p className="mt-3 text-ink-soft">
                  Esta manifestação foi marcada como respondida pelo Grêmio.
                </p>
              ) : (
                <p className="mt-3 text-ink-muted">
                  A resposta aparecerá aqui assim que o Grêmio analisar sua
                  manifestação.
                </p>
              )}
            </div>

            {/* Dados do autor, se houver */}
            {(manifestation.authorName || manifestation.authorEmail) && (
              <div className="panel p-5">
                <p className="field-label">Identificação</p>
                <p className="text-sm text-ink-soft">
                  {manifestation.authorName || 'Anônimo'}
                  {manifestation.authorEmail && (
                    <>
                      {' '}
                      ·{' '}
                      <span className="text-terracotta">
                        {manifestation.authorEmail}
                      </span>
                    </>
                  )}
                </p>
              </div>
            )}

            <div className="pt-1">
              <Link
                href="/enviar"
                className="inline-flex items-center gap-2 text-sm font-condensed uppercase tracking-[0.1em] text-terracotta hover:text-orange"
              >
                Enviar nova manifestação
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        {!manifestation && !error && !loading && (
          <div className="panel-muted mt-8 p-8 text-center">
            <p className="text-ink-muted">
              Nenhuma consulta realizada ainda. Digite seu protocolo acima.
            </p>
          </div>
        )}
      </Container>
    </section>
  );
}
