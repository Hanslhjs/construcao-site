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
