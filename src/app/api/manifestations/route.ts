import { NextResponse, after } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getClientIp, rateLimit, rateLimitResponse } from '@/lib/rate-limit';
import { sendManifestationEmails } from '@/lib/emails';
import { isValidTema, MANIFESTATION_LIMITS } from '@/lib/manifestation';

export async function POST(request: Request) {
  try {
    const limit = rateLimit(
      `manifestations:${getClientIp(request)}`,
      10,
      60_000
    );
    if (!limit.ok) {
      return rateLimitResponse(
        limit,
        'Muitas manifestações enviadas em pouco tempo. Aguarde um minuto e tente novamente.'
      );
    }

    const body = await request.json();
    const { type, tema } = body ?? {};
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const content = typeof body?.content === 'string' ? body.content.trim() : '';
    const authorName =
      typeof body?.authorName === 'string' ? body.authorName.trim() : '';
    const authorEmail =
      typeof body?.authorEmail === 'string' ? body.authorEmail.trim() : '';

    // Validação básica
    if (!type || !title || !content) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: tipo, título e conteúdo são obrigatórios' },
        { status: 400 }
      );
    }

    // Limites de tamanho (proteção do banco contra payloads gigantes)
    if (title.length > MANIFESTATION_LIMITS.title) {
      return NextResponse.json(
        {
          error: `O título deve ter no máximo ${MANIFESTATION_LIMITS.title} caracteres`,
        },
        { status: 400 }
      );
    }
    if (content.length > MANIFESTATION_LIMITS.content) {
      return NextResponse.json(
        {
          error: `A mensagem deve ter no máximo ${MANIFESTATION_LIMITS.content} caracteres`,
        },
        { status: 400 }
      );
    }
    if (authorName.length > MANIFESTATION_LIMITS.authorName) {
      return NextResponse.json(
        {
          error: `O nome deve ter no máximo ${MANIFESTATION_LIMITS.authorName} caracteres`,
        },
        { status: 400 }
      );
    }
    if (authorEmail.length > MANIFESTATION_LIMITS.authorEmail) {
      return NextResponse.json(
        {
          error: `O contato deve ter no máximo ${MANIFESTATION_LIMITS.authorEmail} caracteres`,
        },
        { status: 400 }
      );
    }

    // Validação do tipo
    const validTypes = ['SUGESTAO', 'RECLAMACAO', 'IDEIA', 'RELATO', 'DEMANDA', 'OUTRO'];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { error: `Tipo inválido. Tipos válidos: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }

    // Validação do tema (opcional, mas se vier precisa ser da lista)
    if (tema != null && tema !== '' && !isValidTema(tema)) {
      return NextResponse.json(
        { error: 'Tema inválido. Selecione uma opção da lista.' },
        { status: 400 }
      );
    }
    const cleanTema = typeof tema === 'string' && tema ? tema : null;

    // Gera protocolo seguro: GC-2026-X7K9 (aleatório, não sequencial)
    const year = new Date().getFullYear();
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Remove chars confusos (O,0,I,1)
    let protocol: string;
    let attempts = 0;
    
    do {
      const randomPart = Array.from({ length: 6 }, () => 
        chars[Math.floor(Math.random() * chars.length)]
      ).join('');
      protocol = `GC-${year}-${randomPart}`;
      
      // Verifica se já existe (muito improvável com 36^6 combinações)
      const existing = await prisma.manifestation.findUnique({
        where: { protocol },
      });
      
      if (!existing) break;
      attempts++;
    } while (attempts < 10);
    
    if (attempts >= 10) {
      // Fallback extremamente raro: usa timestamp + random
      const fallback = Date.now().toString(36).toUpperCase().slice(-6);
      protocol = `GC-${year}-${fallback}`;
    }

    // Cria a manifestação
    const manifestation = await prisma.manifestation.create({
      data: {
        protocol,
        type,
        tema: cleanTema,
        title,
        content,
        authorName: authorName || null,
        authorEmail: authorEmail || null,
        status: 'RECEBIDA',
      },
    });

    // Envia e-mails de forma assíncrona, após responder ao aluno.
    // Falhas de e-mail nunca quebram a criação da manifestação.
    after(async () => {
      try {
        await sendManifestationEmails({
          protocol,
          type,
          tema: manifestation.tema,
          title,
          authorName: manifestation.authorName,
          authorEmail: manifestation.authorEmail,
        });
      } catch (error) {
        console.error('Erro inesperado no envio de e-mails:', error);
      }
    });

    return NextResponse.json({
      id: manifestation.id,
      protocol,
      status: manifestation.status,
      createdAt: manifestation.createdAt,
    }, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar manifestação:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}