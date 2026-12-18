import bcrypt from 'bcryptjs';

// Custo do bcrypt: 12 rounds (~250-400ms por verificação em hardware comum).
export const BCRYPT_ROUNDS = 12;

/** Gera o hash bcrypt de uma senha em texto plano. */
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}

/**
 * Confere uma senha contra um hash bcrypt.
 * Retorna false para valores que não sejam hashes bcrypt válidos,
 * nunca aceitando senha em texto plano armazenada.
 */
export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  if (!isBcryptHash(hash)) return false;
  try {
    return await bcrypt.compare(plain, hash);
  } catch {
    return false;
  }
}

export function isBcryptHash(value: string): boolean {
  return /^\$2[aby]\$\d{2}\$/.test(value);
}
