'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { buttonVariants } from '@/components/ui/button';

interface FormData {
  tipo: string;
  title: string;
  content: string;
  authorName: string;
  authorEmail: string;
}

const tipoLabels: Record<string, string> = {
  SUGESTAO: 'Sugestão',
  RECLAMACAO: 'Reclamação',
  IDEIA: 'Ideia',
  RELATO: 'Relato',
  DEMANDA: 'Demanda',
  OUTRO: 'Não sei onde encaixar',
};

const emptyForm: FormData = {
  tipo: '',
  title: '',
  content: '',
  authorName: '',
  authorEmail: '',
};

export function EnviarForm() {
  const searchParams = useSearchParams();
  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [protocol, setProtocol] = useState('');

  // Pré-seleciona o tipo vindo da URL (?tipo=SUGESTAO)
  useEffect(() => {
    const tipoUrl = searchParams.get('tipo')?.toUpperCase();
    if (tipoUrl && tipoLabels[tipoUrl]) {
      setFormData((prev) => ({ ...prev, tipo: tipoUrl }));
    }
  }, [searchParams]);

  const handleChange = (
    e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const payload = {
        type: formData.tipo,
        title: formData.title,
        content: formData.content,
        authorName: formData.authorName,
        authorEmail: formData.authorEmail,
      };

      const response = await fetch('/api/manifestations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setProtocol(data.protocol);
      setFormData({ ...emptyForm, tipo: formData.tipo });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setProtocol('');
    setFormData(emptyForm);
    setError('');
  };

  return (
    <section className="py-12 sm:py-16">
      <Container size="narrow">
        <div className="max-w-2xl">
          <span className="eyebrow">Canal de manifestações</span>
          <h1 className="page-title mt-3">Envie sua manifestação</h1>
          <p className="mt-4 text-ink-soft">
            Escreva com calma. Você pode se identificar ou permanecer anônimo — e
            recebe um protocolo para acompanhar cada passo e a resposta do Grêmio.
          </p>
        </div>

        {protocol ? (
          <div className="panel mt-8 p-8 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-terracotta" aria-hidden="true" />
            <h2 className="mt-4 font-display text-2xl">Manifestação enviada</h2>
            <p className="mt-2 text-ink-soft">
              Guarde seu protocolo. É por ele que você acompanha o andamento e a resposta.
            </p>
            <div className="mx-auto mt-5 inline-flex items-center rounded-lg border-2 border-dashed border-terracotta/40 bg-paper-dark px-6 py-3">
              <span className="font-mono text-xl font-semibold tracking-[0.12em] text-ink">
                {protocol}
              </span>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href={`/acompanhar?protocolo=${encodeURIComponent(protocol)}`}
                className={buttonVariants({ variant: 'primary', size: 'md' })}
              >
                Acompanhar agora
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={reset}
                className={buttonVariants({ variant: 'poster-outline', size: 'md' })}
              >
                Enviar outra
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="panel mt-8 space-y-6 p-6 sm:p-8">
            <div>
              <label htmlFor="tipo" className="field-label">
                Tipo de manifestação
              </label>
              <select
                id="tipo"
                name="tipo"
                value={formData.tipo}
                onChange={handleChange}
                className="input-collage select-collage"
                required
              >
                <option value="">Selecione o tipo</option>
                {Object.entries(tipoLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="title" className="field-label">
                Título
              </label>
              <input
                id="title"
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="input-collage"
                placeholder="Resumo breve da sua manifestação"
              />
            </div>

            <div>
              <label htmlFor="content" className="field-label">
                Descrição
              </label>
              <textarea
                id="content"
                name="content"
                value={formData.content}
                onChange={handleChange}
                required
                rows={6}
                className="input-collage resize-y"
                placeholder="Descreva com detalhes o que você quer dizer..."
              />
            </div>

            <div className="rounded-2xl border border-line bg-paper-dark/60 p-4 sm:p-5">
              <p className="field-label">Identificação (opcional)</p>
              <p className="field-hint mb-4">
                Deixe em branco para enviar de forma anônima.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="authorName" className="field-label">
                    Seu nome
                  </label>
                  <input
                    id="authorName"
                    type="text"
                    name="authorName"
                    value={formData.authorName}
                    onChange={handleChange}
                    className="input-collage"
                    placeholder="Como gostaria de ser identificado"
                  />
                </div>
                <div>
                  <label htmlFor="authorEmail" className="field-label">
                    E-mail ou telefone
                  </label>
                  <input
                    id="authorEmail"
                    type="text"
                    name="authorEmail"
                    value={formData.authorEmail}
                    onChange={handleChange}
                    className="input-collage"
                    placeholder="Para contato se necessário"
                  />
                </div>
              </div>
            </div>

            {error && (
              <p className="rounded-lg border border-terracotta/40 bg-terracotta/5 px-4 py-3 text-sm text-terracotta-deep">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={buttonVariants({
                variant: 'primary',
                size: 'lg',
                className: 'w-full',
              })}
            >
              {submitting ? 'Enviando...' : 'Enviar manifestação'}
              {!submitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>
          </form>
        )}

        <div className="panel-muted mt-8 p-5 sm:p-6">
          <p className="field-label">Como funciona</p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-ink-soft">
            <li>Preencha o formulário acima.</li>
            <li>Receba um código de protocolo único.</li>
            <li>
              Consulte o andamento e a resposta em{' '}
              <Link href="/acompanhar" className="text-terracotta underline underline-offset-2">
                /acompanhar
              </Link>
              .
            </li>
          </ol>
        </div>
      </Container>
    </section>
  );
}
