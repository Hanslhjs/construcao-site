/**
 * Lista de temas disponíveis para uma manifestação.
 *
 * Guardamos o próprio rótulo (texto) no banco — assim a exibição no
 * acompanhamento, painel e e-mails é direta, sem mapa de tradução.
 * A API valida que o valor enviado pertence a esta lista.
 */
export const MANIFESTATION_TEMAS = [
  'Ensino',
  'Estrutura',
  'Eventos',
  'Esportes',
  'Cultura',
  'Convivência',
  'Alimentação',
  'Tecnologia',
  'Outro',
] as const;

export type ManifestationTema = (typeof MANIFESTATION_TEMAS)[number];

/**
 * Limites de tamanho dos campos de manifestação (compartilhados entre
 * validação da API e formulários). Protegem o banco contra payloads gigantes.
 */
export const MANIFESTATION_LIMITS = {
  title: 140,
  content: 2000,
  authorName: 100,
  authorEmail: 254,
  response: 5000,
} as const;

export function isValidTema(value: unknown): value is ManifestationTema {
  return (
    typeof value === 'string' &&
    (MANIFESTATION_TEMAS as readonly string[]).includes(value)
  );
}
