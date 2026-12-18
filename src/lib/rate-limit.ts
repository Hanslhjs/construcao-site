import { NextResponse } from 'next/server';

/**
 * Rate limit em memória (janela fixa por chave).
 * Suficiente para deploy em um único processo Node (ex.: `next start`).
 * Em ambientes serverless/múltiplas instâncias, trocar por Redis/Upstash.
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export interface RateLimitResult {
  ok: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

const store = new Map<string, RateLimitEntry>();
const MAX_ENTRIES = 10_000;
let lastCleanup = Date.now();

function cleanup(now: number) {
  for (const [key, entry] of store) {
    if (entry.resetAt <= now) store.delete(key);
  }
  lastCleanup = now;
}

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();

  if (now - lastCleanup > 60_000 || store.size > MAX_ENTRIES) {
    cleanup(now);
  }

  // Se ainda estourar o teto, remove as entradas mais antigas.
  if (store.size >= MAX_ENTRIES) {
    const excess = store.size - MAX_ENTRIES + 1;
    let removed = 0;
    for (const keyToRemove of store.keys()) {
      store.delete(keyToRemove);
      if (++removed >= excess) break;
    }
  }

  let entry = store.get(key);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + windowMs };
    store.set(key, entry);
  }

  entry.count += 1;

  if (entry.count > limit) {
    return {
      ok: false,
      limit,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  return {
    ok: true,
    limit,
    remaining: Math.max(0, limit - entry.count),
    retryAfterSeconds: 0,
  };
}

/** Extrai o IP do cliente respeitando proxies reversos (Vercel/Nginx). */
export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const first = forwardedFor.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip');
  if (realIp?.trim()) return realIp.trim();
  return 'local';
}

export function rateLimitResponse(
  result: RateLimitResult,
  message = 'Muitas requisições. Aguarde um pouco e tente novamente.'
): NextResponse {
  return NextResponse.json(
    { error: message },
    {
      status: 429,
      headers: {
        'Retry-After': String(result.retryAfterSeconds),
        'X-RateLimit-Limit': String(result.limit),
        'X-RateLimit-Remaining': '0',
      },
    }
  );
}
