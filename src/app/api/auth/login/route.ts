import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  AUTH_COOKIE_NAME,
  AUTH_TOKEN_TTL_SECONDS,
  signAuthToken,
} from '@/lib/auth';
import { verifyPassword } from '@/lib/password';
import { getClientIp, rateLimit, rateLimitResponse } from '@/lib/rate-limit';

// Hash bcrypt fictício para igualar o tempo de resposta quando o usuário não existe.
const DUMMY_HASH =
  '$2b$12$ckhGVxWEdyEJ377Lnbfez.AbsmYFtGqAP0vlN4HfDnWRT0Lne73yK';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = rateLimit(`login:${ip}`, 5, 60_000);
    if (!limit.ok) {
      return rateLimitResponse(
        limit,
        'Muitas tentativas de login. Aguarde um minuto e tente novamente.'
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Requisição inválida' }, { status: 400 });
    }

    const { email, password } = (body ?? {}) as Record<string, unknown>;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        { error: 'E-mail e senha são obrigatórios' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    // Executa sempre um compare bcrypt para evitar diferença de tempo
    // entre usuário existente e inexistente.
    const passwordOk = await verifyPassword(
      password,
      user && user.role === 'ADMIN' ? user.passwordHash : DUMMY_HASH
    );

    if (!user || user.role !== 'ADMIN' || !passwordOk) {
      return NextResponse.json(
        { error: 'Credenciais inválidas' },
        { status: 401 }
      );
    }

    const token = await signAuthToken({
      userId: String(user.id),
      email: user.email,
      role: user.role,
    });

    const response = NextResponse.json({
      user: {
        id: String(user.id),
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: AUTH_TOKEN_TTL_SECONDS,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Erro no login:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
