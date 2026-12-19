import { NextResponse } from 'next/server';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import sharp from 'sharp';
import { requireAdmin } from '@/lib/auth';
import { getClientIp, rateLimit, rateLimitResponse } from '@/lib/rate-limit';
import { hasBlobStorage, uploadNewsCover } from '@/lib/storage';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_WIDTH = 1600;
const WEBP_QUALITY = 80;

const ALLOWED_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

interface DetectedImage {
  mime: string;
  ext: string;
}

/**
 * Detects the real image type from the file's magic bytes, ignoring
 * the client-supplied filename and Content-Type.
 */
function detectImageType(buffer: Buffer): DetectedImage | null {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }

  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    return { mime: 'image/png', ext: 'png' };
  }

  if (buffer.length >= 6) {
    const gif = buffer.subarray(0, 6).toString('ascii');
    if (gif === 'GIF87a' || gif === 'GIF89a') {
      return { mime: 'image/gif', ext: 'gif' };
    }
  }

  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }

  if (
    buffer.length >= 12 &&
    buffer.subarray(4, 8).toString('ascii') === 'ftyp'
  ) {
    const brand = buffer.subarray(8, 12).toString('ascii');
    if (brand === 'avif' || brand === 'avis') {
      return { mime: 'image/avif', ext: 'avif' };
    }
  }

  return null;
}

/** Reencoda a imagem para WebP (largura máxima 1600px) para economizar storage. */
async function toOptimizedWebp(bytes: Buffer): Promise<Buffer> {
  return sharp(bytes, { animated: true })
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer();
}

export async function POST(request: Request) {
  try {
    await requireAdmin();

    const ip = getClientIp(request);
    const limit = rateLimit(`upload:${ip}`, 20, 60_000);
    if (!limit.ok) {
      return rateLimitResponse(limit);
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { error: 'Requisição inválida. Envie a imagem como formulário multipart.' },
        { status: 400 }
      );
    }

    const file = formData.get('file');

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: 'Envie um arquivo de imagem.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'A imagem deve ter no máximo 5 MB.' },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME[file.type]) {
      return NextResponse.json(
        { error: 'Formato inválido. Use JPG, PNG, WebP, GIF ou AVIF.' },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());

    // Valida o conteúdo real do arquivo (magic bytes), não só o MIME declarado.
    const detected = detectImageType(bytes);
    if (!detected || detected.mime !== file.type) {
      return NextResponse.json(
        { error: 'Arquivo não é uma imagem válida do tipo informado.' },
        { status: 400 }
      );
    }

    let optimized: Buffer;
    try {
      optimized = await toOptimizedWebp(bytes);
    } catch {
      return NextResponse.json(
        { error: 'Não foi possível processar a imagem enviada.' },
        { status: 400 }
      );
    }

    const filename = `${Date.now()}-${randomUUID().slice(0, 8)}.webp`;

    // Produção: Vercel Blob (filesystem serverless é efêmero).
    if (hasBlobStorage()) {
      const url = await uploadNewsCover(optimized, filename);
      return NextResponse.json({ url }, { status: 201 });
    }

    if (process.env.NODE_ENV === 'production') {
      console.error('BLOB_READ_WRITE_TOKEN não configurado em produção.');
      return NextResponse.json(
        { error: 'Armazenamento de imagens não configurado.' },
        { status: 500 }
      );
    }

    // Desenvolvimento sem token do Blob: salva localmente fora de public/.
    const uploadDir = path.join(process.cwd(), 'storage', 'uploads', 'news');
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), optimized);

    return NextResponse.json(
      { url: `/uploads/news/${filename}` },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.message === 'Não autenticado') {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }
    if (error instanceof Error && error.message.includes('Acesso negado')) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }
    console.error('Erro ao enviar imagem:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
