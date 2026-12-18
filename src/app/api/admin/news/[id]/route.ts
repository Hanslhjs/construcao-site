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

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();

    const { id } = await params;
    const newsId = parseInt(id);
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

    const current = await prisma.news.findUnique({ where: { id: newsId } });
    if (!current) {
      return NextResponse.json(
        { error: 'Notícia não encontrada' },
        { status: 404 }
      );
    }

    // Mantém o slug estável; só regenera se o título mudar e o slug livre estiver disponível.
    const baseSlug = buildSlug(String(title)) || 'noticia';
    const currentBase = buildSlug(current.title) || 'noticia';
    let slug = current.slug;

    if (baseSlug !== currentBase) {
      slug = baseSlug;
      let counter = 1;
      while (true) {
        const existing = await prisma.news.findUnique({ where: { slug } });
        if (!existing || existing.id === newsId) break;
        counter += 1;
        slug = `${baseSlug}-${counter}`;
      }
    }

    const willPublish = published ?? false;

    const news = await prisma.news.update({
      where: { id: newsId },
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
        slug,
        published: willPublish,
        publishedAt: willPublish
          ? current.publishedAt ?? new Date()
          : null,
      },
    });

    return NextResponse.json(news);
  } catch (error) {
    if (error instanceof Error && error.message === 'Não autenticado') {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }
    if (error instanceof Error && error.message.includes('Acesso negado')) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }
    console.error('Erro ao atualizar notícia:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();

    const { id } = await params;

    await prisma.news.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'Não autenticado') {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }
    if (error instanceof Error && error.message.includes('Acesso negado')) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }
    console.error('Erro ao deletar notícia:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
