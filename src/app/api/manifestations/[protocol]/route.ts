import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ protocol: string }> }
) {
  try {
    const { protocol } = await params;
    const protocolUpper = protocol.toUpperCase().trim();

    const manifestation = await prisma.manifestation.findUnique({
      where: { protocol: protocolUpper },
    });

    if (!manifestation) {
      return NextResponse.json(
        { error: 'Protocolo não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json(manifestation);
  } catch (error) {
    console.error('Erro ao buscar manifestação:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}