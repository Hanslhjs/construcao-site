import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { normalizeNewsLink } from '@/lib/news';

function buildSlug(title: string) {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function uniqueSlug(title: string, ignoreId?: number) {
  const base = buildSlug(title) || 'noticia';
  let slug = base;
  let counter = 1;

  // Garante slug único sem alterar o registro em edição
  while (true) {
    const existing = await prisma.news.findUnique({ where: { slug } });
    if (!existing || existing.id === ignoreId) return slug;
    counter += 1;
    slug = `${base}-${counter}`;
  }
}

export async function GET() {
  try {
    await requireAdmin();

    const news = await prisma.news.findMany({
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json(news);
  } catch (error) {
    if (error instanceof Error && error.message === 'Não autenticado') {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }
    if (error instanceof Error && error.message.includes('Acesso negado')) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }
    console.error('Erro ao buscar notícias:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();

    const {
      title,
      content,
      excerpt,
      coverImage,
      category,
      linkUrl,
      published,
    } = await request.json();

    if (!title || !content) {
      return NextResponse.json(
        { error: 'Título e conteúdo são obrigatórios' },
        { status: 400 }
      );
    }

    const news = await prisma.news.create({
      data: {
        title: String(title).trim(),
        content,
        excerpt:
          (typeof excerpt === 'string' && excerpt.trim()) ||
          String(content).substring(0, 160),
        coverImage:
          typeof coverImage === 'string' && coverImage.trim()
            ? coverImage.trim()
            : null,
        category:
          typeof category === 'string' && category.trim()
            ? category.trim()
            : null,
        linkUrl: normalizeNewsLink(linkUrl),
        published: published ?? false,
        publishedAt: published ? new Date() : null,
        slug: await uniqueSlug(String(title)),
        authorId: 1, // TODO: pegar do usuário logado
      },
    });

    return NextResponse.json(news, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === 'Não autenticado') {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }
    if (error instanceof Error && error.message.includes('Acesso negado')) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }
    console.error('Erro ao criar notícia:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
