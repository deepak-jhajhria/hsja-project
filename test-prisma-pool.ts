import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";

async function main() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured");
  }

  const adapter1 = new PrismaPg({ connectionString });
  const prisma1 = new PrismaClient({ adapter: adapter1 });

  try {
    await prisma1.$queryRaw`SELECT 1`;
    await prisma1.$disconnect();

    const adapter2 = new PrismaPg({ connectionString });
    const prisma2 = new PrismaClient({ adapter: adapter2 });

    try {
      const result = await prisma2.$queryRaw<
        { value: number }[]
      >`SELECT 200::int AS value`;

      console.log({
        firstConnection: "PASS",
        secondConnection: result[0]?.value === 200 ? "PASS" : "FAIL",
        status: result[0]?.value === 200 ? "PASS" : "FAIL",
      });
    } finally {
      await prisma2.$disconnect();
    }
  } catch (error) {
    console.error("Connection recovery test failed:", error);
    process.exitCode = 1;
  }
}

main();
