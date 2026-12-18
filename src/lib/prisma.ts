import { PrismaClient } from "@prisma/client";

/**
 * Em desenvolvimento, o Next.js recarrega os módulos a cada alteração.
 * Sem o cache global, cada recarga criaria uma nova conexão com o banco.
 * Este singleton evita esse problema.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["warn", "error"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
