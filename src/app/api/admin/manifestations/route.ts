import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  try {
    await requireAdmin();

    const manifestations = await prisma.manifestation.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        history: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return NextResponse.json(manifestations);
  } catch (error) {
    if (error instanceof Error && error.message === 'Não autenticado') {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }
    if (error instanceof Error && error.message.includes('Acesso negado')) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }
    console.error('Erro ao buscar manifestações:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}