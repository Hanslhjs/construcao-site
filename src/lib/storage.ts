import { del, put } from '@vercel/blob';

const BLOB_HOST_SUFFIX = '.blob.vercel-storage.com';

/** Indica se o Vercel Blob está configurado (token presente no ambiente). */
export function hasBlobStorage(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

/** Envia a capa da notícia (já convertida para WebP) para o Vercel Blob. */
export async function uploadNewsCover(bytes: Buffer, filename: string): Promise<string> {
  const blob = await put(`news/${filename}`, bytes, {
    access: 'public',
    contentType: 'image/webp',
    addRandomSuffix: false,
  });
  return blob.url;
}

/**
 * Remove do Vercel Blob uma capa que deixou de ser usada (melhor esforço).
 * Ignora URLs que não sejam do Blob (ex.: arquivos locais ou links externos).
 */
export async function deleteNewsCover(url: string | null | undefined): Promise<void> {
  if (!url || !hasBlobStorage()) return;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith(BLOB_HOST_SUFFIX)) return;
    await del(url);
  } catch (error) {
    console.error('Erro ao remover imagem do Blob:', error);
  }
}
