import { jwtVerify, SignJWT } from 'jose';
import { cookies } from 'next/headers';

export const AUTH_COOKIE_NAME = 'auth-token';

// Expiração curta: 8 horas. Depois disso o admin precisa entrar novamente.
export const AUTH_TOKEN_TTL_SECONDS = 60 * 60 * 8;

const JWT_ISSUER = 'gremio-construcao';
const JWT_AUDIENCE = 'gremio-admin';

/**
 * Lê e valida o segredo JWT apenas quando a autenticação é usada (em runtime).
 * A validação não acontece no carregamento do módulo para não quebrar o
 * `next build` (que importa as rotas para coletar configuração) quando as
 * variáveis de ambiente ainda não estão disponíveis no momento do build.
 */
function getJwtSecret(): Uint8Array {
  const isProduction = process.env.NODE_ENV === 'production';
  const rawJwtSecret =
    process.env.JWT_SECRET ||
    (isProduction ? '' : 'dev-secret-change-in-production');

  if (!rawJwtSecret) {
    throw new Error(
      'JWT_SECRET não configurado. Defina uma variável de ambiente forte (32+ caracteres).'
    );
  }

  if (isProduction && rawJwtSecret.length < 32) {
    throw new Error(
      'JWT_SECRET fraco. Em produção use um segredo com pelo menos 32 caracteres.'
    );
  }

  return new TextEncoder().encode(rawJwtSecret);
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export async function signAuthToken(payload: JWTPayload): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    email: payload.email,
    role: payload.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setExpirationTime(`${AUTH_TOKEN_TTL_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifyAuth(): Promise<JWTPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    return payload as unknown as JWTPayload;
  } catch {
    return null;
  }
}

export async function requireAuth(): Promise<JWTPayload> {
  const payload = await verifyAuth();
  if (!payload) {
    throw new Error('Não autenticado');
  }
  return payload;
}

export async function requireAdmin(): Promise<JWTPayload> {
  const payload = await requireAuth();
  if (payload.role !== 'ADMIN') {
    throw new Error('Acesso negado: apenas administradores');
  }
  return payload;
}
