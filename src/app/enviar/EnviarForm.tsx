'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  HelpCircle,
  Lightbulb,
  Megaphone,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { Container } from '@/components/ui/container';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { MANIFESTATION_LIMITS, MANIFESTATION_TEMAS } from '@/lib/manifestation';

interface FormData {
  tipo: string;
  tema: string;
  title: string;
  content: string;
  authorName: string;
  authorEmail: string;
}

interface FieldErrors {
  tipo?: string;
  title?: string;
  content?: string;
}

const TYPE_OPTIONS = [
  { value: 'SUGESTAO', label: 'Sugestão', icon: Lightbulb },
  { value: 'IDEIA', label: 'Ideia', icon: Sparkles },
  { value: 'RECLAMACAO', label: 'Reclamação', icon: AlertCircle },
  { value: 'RELATO', label: 'Relato', icon: MessageCircle },
  { value: 'DEMANDA', label: 'Demanda', icon: Megaphone },
] as const;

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
  tema: '',
  title: '',
  content: '',
  authorName: '',
  authorEmail: '',
};

const MAX_TITLE = MANIFESTATION_LIMITS.title;
const MAX_CONTENT = MANIFESTATION_LIMITS.content;

export function EnviarForm() {
  const searchParams = useSearchParams();
  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [anonymous, setAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [protocol, setProtocol] = useState('');
  const [copied, setCopied] = useState(false);

  // Pré-seleciona o tipo vindo da URL (?tipo=SUGESTAO)
  useEffect(() => {
    const tipoUrl = searchParams.get('tipo')?.toUpperCase();
    if (tipoUrl && tipoLabels[tipoUrl]) {
      setFormData((prev) => ({ ...prev, tipo: tipoUrl }));
    }
  }, [searchParams]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'title' || name === 'content') {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleTipo = (value: string) => {
    setFormData((prev) => ({ ...prev, tipo: value }));
    setErrors((prev) => ({ ...prev, tipo: undefined }));
  };

  const toggleAnonymous = (checked: boolean) => {
    setAnonymous(checked);
    if (checked) {
      setFormData((prev) => ({ ...prev, authorName: '', authorEmail: '' }));
    }
  };

  const validate = (): boolean => {
    const next: FieldErrors = {};
    if (!formData.tipo) {
      next.tipo = 'Escolha o tipo da sua manifestação.';
    }
    if (formData.title.trim().length < 5) {
      next.title = 'Escreva um título com pelo menos 5 caracteres.';
    }
    if (formData.content.trim().length < 15) {
      next.content = 'Descreva sua manifestação com pelo menos 15 caracteres.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setSubmitting(true);

    try {
      const payload = {
        type: formData.tipo,
        tema: formData.tema || null,
        title: formData.title.trim(),
        content: formData.content.trim(),
        authorName: anonymous ? null : formData.authorName.trim() || null,
        authorEmail: anonymous ? null : formData.authorEmail.trim() || null,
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
      setAnonymous(false);
      setErrors({});
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao enviar. Tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setProtocol('');
    setFormData(emptyForm);
    setAnonymous(false);
    setError('');
    setErrors({});
    setCopied(false);
  };

  const copyProtocol = async () => {
    try {
      await navigator.clipboard.writeText(protocol);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard indisponível — ignora */
    }
  };

  return (
    <section className="py-12 sm:py-16">
      <Container size="default">
        <div className="mx-auto w-full max-w-5xl">
          <span className="eyebrow">Canal de manifestações</span>
          <h1 className="page-title mt-3">Enviar manifestação</h1>
          <hr className="divider-collage mt-6" />

          {protocol ? (
            <div className="panel mt-8 p-8 text-center">
              <CheckCircle2
                className="mx-auto h-10 w-10 text-terracotta"
                aria-hidden="true"
              />
              <h2 className="mt-4 font-display text-2xl">Manifestação enviada</h2>
              <p className="mt-2 text-ink-soft">
                Guarde seu protocolo. É por ele que você acompanha o andamento e a
                resposta.
              </p>
              <div className="mx-auto mt-5 inline-flex items-center gap-3 rounded-lg border-2 border-dashed border-terracotta/40 bg-paper-dark px-6 py-3">
                <span className="font-mono text-xl font-semibold tracking-[0.12em] text-ink">
                  {protocol}
                </span>
                <button
                  type="button"
                  onClick={copyProtocol}
                  className="inline-flex items-center gap-1 rounded-md border border-line bg-paper px-2 py-1 text-xs text-ink-soft transition-colors hover:border-terracotta hover:text-terracotta"
                  aria-label="Copiar protocolo"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copied ? 'Copiado' : 'Copiar'}
                </button>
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
            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
            >
              {/* Coluna esquerda: tipo, tema e título */}
              <div className="space-y-6">
                <fieldset>
                  <legend className="field-label">Tipo de manifestação</legend>
                  <div className="type-picker">
                    {TYPE_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const selected = formData.tipo === opt.value;
                      return (
                        <label
                          key={opt.value}
                          data-type={opt.value}
                          className={cn(
                            'type-picker__option',
                            selected && 'is-selected'
                          )}
                        >
                          <input
                            type="radio"
                            name="tipo"
                            value={opt.value}
                            checked={selected}
                            onChange={() => handleTipo(opt.value)}
                            className="sr-only"
                          />
                          {selected && (
                            <Check
                              className="type-picker__check h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          )}
                          <Icon
                            className="type-picker__icon h-6 w-6"
                            aria-hidden="true"
                          />
                          <span className="type-picker__label">{opt.label}</span>
                        </label>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleTipo('OUTRO')}
                      aria-pressed={formData.tipo === 'OUTRO'}
                      className={cn(
                        'inline-flex items-center gap-1.5 text-xs font-condensed uppercase tracking-[0.12em] transition-colors',
                        formData.tipo === 'OUTRO'
                          ? 'text-terracotta'
                          : 'text-ink-muted hover:text-terracotta'
                      )}
                    >
                      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Não sei onde encaixar
                    </button>
                  </div>
                  {errors.tipo && (
                    <p className="mt-2 text-sm text-terracotta-deep">{errors.tipo}</p>
                  )}
                </fieldset>

                <div>
                  <label htmlFor="tema" className="field-label">
                    Tema{' '}
                    <span className="font-body text-[0.7rem] normal-case tracking-normal text-ink-muted">
                      (opcional)
                    </span>
                  </label>
                  <select
                    id="tema"
                    name="tema"
                    value={formData.tema}
                    onChange={handleChange}
                    className="input-collage select-collage"
                  >
                    <option value="">Selecione um tema</option>
                    {MANIFESTATION_TEMAS.map((tema) => (
                      <option key={tema} value={tema}>
                        {tema}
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
                    maxLength={MAX_TITLE}
                    className={cn(
                      'input-collage',
                      errors.title && 'border-terracotta focus:border-terracotta'
                    )}
                    placeholder="Digite um título curto"
                    aria-invalid={Boolean(errors.title)}
                  />
                  {errors.title && (
                    <p className="mt-2 text-sm text-terracotta-deep">
                      {errors.title}
                    </p>
                  )}
                </div>
              </div>

              {/* Coluna direita: mensagem, anonimato, identificação e envio */}
              <div className="space-y-5">
                <div>
                  <label htmlFor="content" className="field-label">
                    Mensagem
                  </label>
                  <textarea
                    id="content"
                    name="content"
                    value={formData.content}
                    onChange={handleChange}
                    required
                    rows={8}
                    maxLength={MAX_CONTENT}
                    className={cn(
                      'input-collage resize-y',
                      errors.content && 'border-terracotta focus:border-terracotta'
                    )}
                    placeholder="Escreva sua manifestação aqui..."
                    aria-invalid={Boolean(errors.content)}
                  />
                  <div className="mt-1 flex items-center justify-between gap-3">
                    {errors.content ? (
                      <p className="text-sm text-terracotta-deep">
                        {errors.content}
                      </p>
                    ) : (
                      <span />
                    )}
                    <span className="shrink-0 text-xs text-ink-muted">
                      {formData.content.length}/{MAX_CONTENT}
                    </span>
                  </div>
                </div>

                <label className="flex cursor-pointer select-none items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={anonymous}
                    onChange={(e) => toggleAnonymous(e.target.checked)}
                    className="mt-0.5 h-4 w-4 cursor-pointer accent-[var(--color-terracotta)]"
                  />
                  <span className="text-sm text-ink-soft">
                    Quero enviar anonimamente
                    {anonymous && (
                      <span className="mt-0.5 block text-xs text-ink-muted">
                        Seu nome e contato não serão enviados.
                      </span>
                    )}
                  </span>
                </label>

                <div
                  className={cn(
                    'rounded-2xl border border-line bg-paper-dark/50 p-4 sm:p-5 transition-opacity',
                    anonymous && 'opacity-50'
                  )}
                >
                  <p className="field-label">Identificação (opcional)</p>
                  <p className="field-hint mb-3">
                    Preencha se quiser receber o protocolo por e-mail. Deixe em
                    branco para permanecer anônimo.
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      id="authorName"
                      type="text"
                      name="authorName"
                      value={formData.authorName}
                      onChange={handleChange}
                      disabled={anonymous}
                      maxLength={MANIFESTATION_LIMITS.authorName}
                      className="input-collage"
                      placeholder="Seu nome"
                      aria-label="Seu nome"
                    />
                    <input
                      id="authorEmail"
                      type="text"
                      name="authorEmail"
                      value={formData.authorEmail}
                      onChange={handleChange}
                      disabled={anonymous}
                      maxLength={MANIFESTATION_LIMITS.authorEmail}
                      className="input-collage"
                      placeholder="E-mail ou telefone"
                      aria-label="E-mail ou telefone"
                    />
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
                  aria-busy={submitting}
                  className={buttonVariants({
                    variant: 'primary',
                    size: 'lg',
                    className: 'w-full',
                  })}
                >
                  {submitting ? 'Enviando...' : 'Enviar manifestação'}
                  {!submitting && (
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </form>
          )}

          <div className="panel-muted mt-8 p-5 sm:p-6">
            <p className="field-label">Como funciona</p>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-ink-soft">
              <li>Preencha o formulário acima.</li>
              <li>Receba um código de protocolo único.</li>
              <li>
                Consulte o andamento e a resposta em{' '}
                <Link
                  href="/acompanhar"
                  className="text-terracotta underline underline-offset-2"
                >
                  /acompanhar
                </Link>
                .
              </li>
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}
