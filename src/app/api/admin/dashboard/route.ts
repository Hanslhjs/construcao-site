import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  try {
    // Verifica autenticação admin
    await requireAdmin();

    // Busca estatísticas em paralelo
    const [
      totalManifestations,
      byStatus,
      byType,
      byTema,
      recentManifestations,
      recentNews,
    ] = await Promise.all([
      // Total
      prisma.manifestation.count(),

      // Por status
      prisma.manifestation.groupBy({
        by: ['status'],
        _count: { status: true },
      }),

      // Por tipo
      prisma.manifestation.groupBy({
        by: ['type'],
        _count: { type: true },
      }),

      // Por tema (opcional — registros antigos podem ter tema nulo).
      // `_all` porque COUNT(tema) ignora NULL e zeraria o grupo sem tema.
      prisma.manifestation.groupBy({
        by: ['tema'],
        _count: { _all: true },
      }),

      // Manifestações recentes (últimas 10)
      prisma.manifestation.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          protocol: true,
          type: true,
          title: true,
          status: true,
          createdAt: true,
          authorName: true,
          authorEmail: true,
        },
      }),

      // Notícias recentes (últimas 5)
      prisma.news.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          content: true,
          coverImage: true,
          published: true,
          createdAt: true,
        },
      }),
    ]);

    // Formata os dados
    const statusMap: Record<string, number> = {};
    byStatus.forEach((item) => {
      statusMap[item.status] = item._count.status;
    });

    const typeMap: Record<string, number> = {};
    byType.forEach((item) => {
      typeMap[item.type] = item._count.type;
    });

    const temaMap: Record<string, number> = {};
    let semTema = 0;
    byTema.forEach((item) => {
      if (item.tema) {
        temaMap[item.tema] = item._count._all;
      } else {
        semTema += item._count._all;
      }
    });

    return NextResponse.json({
      totalManifestations,
      byStatus: statusMap,
      byType: typeMap,
      byTema: temaMap,
      semTema,
      recentManifestations,
      recentNews,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Não autenticado') {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }
    if (error instanceof Error && error.message.includes('Acesso negado')) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }
    console.error('Erro ao buscar dashboard:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}