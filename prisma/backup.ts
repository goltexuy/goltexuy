import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "../src/generated/prisma/client";

function createBackupClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is not set");
  }

  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

function serializeProductImage(
  image: Prisma.ProductImageGetPayload<Record<string, never>>
) {
  return {
    ...image,
    data: image.data ? Buffer.from(image.data).toString("base64") : null,
  };
}

async function main() {
  const prisma = createBackupClient();

  try {
    const snapshot = await prisma.$transaction(
      async (tx) => {
        const [
          products,
          productImages,
          orders,
          users,
          accounts,
          sessions,
          verificationTokens,
          passwordResetTokens,
          subscribers,
          giveawayEntries,
        ] = await Promise.all([
          tx.product.findMany({ orderBy: { createdAt: "asc" } }),
          tx.productImage.findMany({
            orderBy: [{ productId: "asc" }, { position: "asc" }],
          }),
          tx.order.findMany({ orderBy: { createdAt: "asc" } }),
          tx.user.findMany({ orderBy: { createdAt: "asc" } }),
          tx.account.findMany({ orderBy: { createdAt: "asc" } }),
          tx.session.findMany({ orderBy: { createdAt: "asc" } }),
          tx.verificationToken.findMany({
            orderBy: [{ identifier: "asc" }, { token: "asc" }],
          }),
          tx.passwordResetToken.findMany({ orderBy: { createdAt: "asc" } }),
          tx.subscriber.findMany({ orderBy: { createdAt: "asc" } }),
          tx.giveawayEntry.findMany({ orderBy: { createdAt: "asc" } }),
        ]);

        return {
          products,
          productImages: productImages.map(serializeProductImage),
          orders,
          users,
          accounts,
          sessions,
          verificationTokens,
          passwordResetTokens,
          subscribers,
          giveawayEntries,
        };
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead,
        timeout: 30_000,
      }
    );

    const exportedAt = new Date().toISOString();
    const safeTimestamp = exportedAt.replace(/[:.]/g, "-");
    const backupsDir = path.resolve(process.cwd(), "prisma", "backups");
    fs.mkdirSync(backupsDir, { recursive: true });

    const outPath = path.join(backupsDir, `backup-${safeTimestamp}.json`);

    const counts = {
      products: snapshot.products.length,
      productImages: snapshot.productImages.length,
      orders: snapshot.orders.length,
      users: snapshot.users.length,
      accounts: snapshot.accounts.length,
      sessions: snapshot.sessions.length,
      verificationTokens: snapshot.verificationTokens.length,
      passwordResetTokens: snapshot.passwordResetTokens.length,
      subscribers: snapshot.subscribers.length,
      giveawayEntries: snapshot.giveawayEntries.length,
    };

    const payload = {
      exportedAt,
      schemaVersion: "prisma/schema.prisma",
      counts,
      tables: snapshot,
    };

    fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), "utf8");

    process.stdout.write(`Backup saved to ${outPath}\n`);
    process.stdout.write(`Counts: ${JSON.stringify(counts)}\n`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  process.stderr.write(`Backup failed: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
