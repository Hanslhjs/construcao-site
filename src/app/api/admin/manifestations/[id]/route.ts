import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { MANIFESTATION_LIMITS } from '@/lib/manifestation';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();

    const { id } = await params;
    const { status, adminNote } = await request.json();

    const validStatuses = ['RECEBIDA', 'EM_ANALISE', 'RESPONDIDA', 'ARQUIVADA'];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Status inválido' }, { status: 400 });
    }

    const manifestation = await prisma.manifestation.findUnique({
      where: { id: parseInt(id) },
    });

    if (!manifestation) {
      return NextResponse.json({ error: 'Manifestação não encontrada' }, { status: 404 });
    }

    const noteText = typeof adminNote === 'string' ? adminNote : undefined;
    if (noteText && noteText.length > MANIFESTATION_LIMITS.response) {
      return NextResponse.json(
        {
          error: `A resposta deve ter no máximo ${MANIFESTATION_LIMITS.response} caracteres`,
        },
        { status: 400 }
      );
    }
    const hasResponse = !!noteText && noteText.trim().length > 0;

    // Regra: registrar uma resposta em manifestação pendente marca como Respondida
    const effectiveStatus =
      status ||
      (hasResponse &&
      ['RECEBIDA', 'EM_ANALISE'].includes(manifestation.status)
        ? 'RESPONDIDA'
        : undefined);

    const adminId = Number(auth.userId);

    // Atualiza a manifestação e cria histórico
    const updated = await prisma.$transaction(async (tx) => {
      const updatedManifestation = await tx.manifestation.update({
        where: { id: parseInt(id) },
        data: {
          ...(effectiveStatus && { status: effectiveStatus }),
          ...(noteText !== undefined && {
            responseText: noteText,
            ...(hasResponse
              ? {
                  respondedAt: new Date(),
                  ...(Number.isFinite(adminId) ? { respondedBy: adminId } : {}),
                }
              : {}),
          }),
        },
      });

      if (effectiveStatus && effectiveStatus !== manifestation.status) {
        await tx.manifestationHistory.create({
          data: {
            manifestationId: parseInt(id),
            statusFrom: manifestation.status,
            statusTo: effectiveStatus,
            note: noteText || null,
          },
        });
      }

      return updatedManifestation;
    });

    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof Error && error.message === 'Não autenticado') {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }
    if (error instanceof Error && error.message.includes('Acesso negado')) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }
    console.error('Erro ao atualizar manifestação:', error);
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
    const manifestationId = parseInt(id);

    const manifestation = await prisma.manifestation.findUnique({
      where: { id: manifestationId },
    });

    if (!manifestation) {
      return NextResponse.json({ error: 'Manifestação não encontrada' }, { status: 404 });
    }

    // Deleta histórico e a manifestação em transação
    await prisma.$transaction(async (tx) => {
      await tx.manifestationHistory.deleteMany({
        where: { manifestationId },
      });
      await tx.manifestation.delete({
        where: { id: manifestationId },
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'Não autenticado') {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }
    if (error instanceof Error && error.message.includes('Acesso negado')) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }
    console.error('Erro ao excluir manifestação:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}