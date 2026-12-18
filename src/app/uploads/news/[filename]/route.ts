import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
};

// Apenas caracteres seguros no nome do arquivo (sem barras, sem "..").
const FILENAME_PATTERN = /^[A-Za-z0-9._-]+$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;

  if (!FILENAME_PATTERN.test(filename) || filename.includes('..')) {
    return NextResponse.json(
      { error: 'Arquivo não encontrado' },
      { status: 404 }
    );
  }

  const extension = filename.split('.').pop()?.toLowerCase() ?? '';
  const mime = MIME_BY_EXTENSION[extension];
  if (!mime) {
    return NextResponse.json(
      { error: 'Arquivo não encontrado' },
      { status: 404 }
    );
  }

  const filePath = path.join(
    process.cwd(),
    'storage',
    'uploads',
    'news',
    filename
  );

  try {
    const bytes = await readFile(filePath);
    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        'Content-Type': mime,
        'Content-Length': String(bytes.length),
        // Nomes são únicos (timestamp + UUID): podem ser cacheados para sempre.
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'",
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Arquivo não encontrado' },
      { status: 404 }
    );
  }
}
