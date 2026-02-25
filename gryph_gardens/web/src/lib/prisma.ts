import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: new PrismaMariaDb({
      host: "localhost",
      port: 3306,
      user: "app",
      password: "app",
      database: "gryph_gardens",
      connectionLimit: 5,
    }),
  });

  
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;