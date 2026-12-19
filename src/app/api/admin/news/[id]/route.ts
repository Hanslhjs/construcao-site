import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { parseNewsInput } from '@/lib/news';
import { deleteNewsCover } from '@/lib/storage';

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

    const parsed = parseNewsInput(await request.json());
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    const { data } = parsed;

    const current = await prisma.news.findUnique({ where: { id: newsId } });
    if (!current) {
      return NextResponse.json(
        { error: 'Notícia não encontrada' },
        { status: 404 }
      );
    }

    // Mantém o slug estável; só regenera se o título mudar e o slug livre estiver disponível.
    const baseSlug = buildSlug(data.title) || 'noticia';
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

    const news = await prisma.news.update({
      where: { id: newsId },
      data: {
        title: data.title,
        content: data.content,
        excerpt: data.excerpt,
        coverImage: data.coverImage,
        category: data.category,
        linkUrl: data.linkUrl,
        slug,
        published: data.published,
        publishedAt: data.published
          ? current.publishedAt ?? new Date()
          : null,
      },
    });

    // A capa antiga deixou de ser usada? Remove do Blob (melhor esforço).
    if (current.coverImage && current.coverImage !== news.coverImage) {
      await deleteNewsCover(current.coverImage);
    }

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
    const newsId = parseInt(id);

    const current = await prisma.news.findUnique({ where: { id: newsId } });
    if (!current) {
      return NextResponse.json(
        { error: 'Notícia não encontrada' },
        { status: 404 }
      );
    }

    await prisma.news.delete({
      where: { id: newsId },
    });

    await deleteNewsCover(current.coverImage);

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
