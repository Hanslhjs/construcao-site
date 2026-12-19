/**
 * Normaliza o link do botão "Saiba mais" de uma notícia.
 * Aceita URLs http(s), caminhos internos ("/enviar") e domínios sem protocolo.
 * Bloqueia esquemas perigosos (javascript:, data:, etc.).
 */
export function normalizeNewsLink(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  // Qualquer outro esquema (javascript:, data:, vbscript:, etc.) é rejeitado.
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return null;
  return `https://${trimmed}`;
}

/** Retorna o link apenas se for seguro para renderizar (http(s) ou interno). */
export function safeNewsLink(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return null;
}

export function isExternalNewsLink(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/** Limites de tamanho dos campos de notícia (compartilhados entre API e formulário). */
export const NEWS_LIMITS = {
  title: 160,
  excerpt: 300,
  content: 30000,
  category: 40,
  linkUrl: 500,
  coverImage: 500,
} as const;

export interface NewsFields {
  title: string;
  content: string;
  excerpt: string;
  category: string | null;
  linkUrl: string | null;
  coverImage: string | null;
  published: boolean;
}

export type NewsFieldsResult =
  | { ok: true; data: NewsFields }
  | { ok: false; error: string };

/** Valida e normaliza os campos de notícia recebidos pela API. */
export function parseNewsInput(input: unknown): NewsFieldsResult {
  const raw =
    typeof input === 'object' && input !== null
      ? (input as Record<string, unknown>)
      : {};

  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  const content = typeof raw.content === 'string' ? raw.content.trim() : '';

  if (!title || !content) {
    return { ok: false, error: 'Título e conteúdo são obrigatórios' };
  }
  if (title.length > NEWS_LIMITS.title) {
    return {
      ok: false,
      error: `O título deve ter no máximo ${NEWS_LIMITS.title} caracteres`,
    };
  }
  if (content.length > NEWS_LIMITS.content) {
    return {
      ok: false,
      error: `O conteúdo deve ter no máximo ${NEWS_LIMITS.content.toLocaleString('pt-BR')} caracteres`,
    };
  }

  const excerptRaw = typeof raw.excerpt === 'string' ? raw.excerpt.trim() : '';
  if (excerptRaw.length > NEWS_LIMITS.excerpt) {
    return {
      ok: false,
      error: `O resumo deve ter no máximo ${NEWS_LIMITS.excerpt} caracteres`,
    };
  }

  const categoryRaw = typeof raw.category === 'string' ? raw.category.trim() : '';
  if (categoryRaw.length > NEWS_LIMITS.category) {
    return {
      ok: false,
      error: `A categoria deve ter no máximo ${NEWS_LIMITS.category} caracteres`,
    };
  }

  const linkUrl = normalizeNewsLink(raw.linkUrl);
  if (linkUrl && linkUrl.length > NEWS_LIMITS.linkUrl) {
    return {
      ok: false,
      error: `O link deve ter no máximo ${NEWS_LIMITS.linkUrl} caracteres`,
    };
  }

  const coverRaw = typeof raw.coverImage === 'string' ? raw.coverImage.trim() : '';
  if (coverRaw.length > NEWS_LIMITS.coverImage) {
    return { ok: false, error: 'Endereço de imagem inválido' };
  }

  return {
    ok: true,
    data: {
      title,
      content,
      excerpt: excerptRaw || content.substring(0, 160),
      category: categoryRaw || null,
      linkUrl,
      coverImage: coverRaw || null,
      published: Boolean(raw.published),
    },
  };
}
