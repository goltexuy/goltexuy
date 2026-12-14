import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const BASE_URL = (process.env.APP_URL || "https://goltexuy.vercel.app").replace(
  /\/+$/,
  ""
);

const CLUBES_UY_SLUGS = [
  "penarol-curcc-2026-aniversario-1891",
  "nacional-2026",
  "penarol-2026",
  "nacional-2026-golero",
] as const;

const RETRO_SLUGS = ["penarol-1998-10"] as const;

const SELECCIONES_SLUGS = [
  "noruega-2026-braut-haaland-9",
  "noruega-2026-odegaard-10",
  "alemania-2024-kroos-8",
  "alemania-2026",
  "argentina-2026-messi-10",
  "espana-2026-lamine-yamal-19",
  "espana-2026-pedro-porro-12",
  "cabo-verde-2026-lopes-cabral-13",
  "escocia-2026",
  "marruecos-2026-hakimi-2",
  "portugal-2026-ronaldo-7",
] as const;

const INACTIVE_DRAFT_SLUGS = [
  "boca-v2",
  "noruega-2026-braut-haaland-9-v2",
  "manchester-united-1988-v2",
  "liverpool-edicion-especial-v2",
  "noruega-2026-braut-haaland-9-v3",
] as const;

function createClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is not set");
  }
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const prisma = createClient();

  try {
    const summary = await prisma.$transaction(
      async (tx) => {
        const now = new Date();

        if (dryRun) {
          const drafts = await tx.product.findMany({
            where: { slug: { in: [...INACTIVE_DRAFT_SLUGS] }, active: false },
            select: { slug: true },
          });
          const emptyLinks = await tx.product.count({
            where: { slug: { not: null }, link: "" },
          });
          return {
            dryRun: true,
            draftsToDelete: drafts.map((d) => d.slug),
            emptyLinksToFill: emptyLinks,
          };
        }

        const clubesUyRes = await tx.product.updateMany({
          where: { slug: { in: [...CLUBES_UY_SLUGS] } },
          data: { collection: "clubes-uy", updatedAt: now },
        });

        const retroRes = await tx.product.updateMany({
          where: { slug: { in: [...RETRO_SLUGS] } },
          data: { collection: "retro", updatedAt: now },
        });

        const seleccionesRes = await tx.product.updateMany({
          where: { slug: { in: [...SELECCIONES_SLUGS] } },
          data: { collection: "selecciones", updatedAt: now },
        });

        await tx.product.updateMany({
          where: { slug: "conjunto-entrenamiento-aston-villa-salmon" },
          data: {
            collection: "clubes-int",
            product_type: "conjunto",
            team: "Aston Villa",
            brand: "Adidas",
            product_tags: [
              "Aston Villa",
              "Conjunto",
              "Entrenamiento",
              "Salmón",
              "Clubes",
            ],
            updatedAt: now,
          },
        });

        await tx.product.updateMany({
          where: { slug: "liverpool-2026-araujo-33", brand: "" },
          data: { brand: "Adidas", updatedAt: now },
        });

        const deletedDrafts = await tx.product.deleteMany({
          where: {
            slug: { in: [...INACTIVE_DRAFT_SLUGS] },
            active: false,
          },
        });

        const productsWithEmptyLink = await tx.product.findMany({
          where: { slug: { not: null }, link: "" },
          select: { uid: true, slug: true },
        });

        let linksUpdated = 0;
        for (const item of productsWithEmptyLink) {
          if (!item.slug) continue;
          await tx.product.update({
            where: { uid: item.uid },
            data: { link: `${BASE_URL}/producto/${item.slug}` },
          });
          linksUpdated += 1;
        }

        return {
          dryRun: false,
          clubesUyUpdated: clubesUyRes.count,
          retroUpdated: retroRes.count,
          seleccionesUpdated: seleccionesRes.count,
          draftsDeleted: deletedDrafts.count,
          linksUpdated,
        };
      },
      { timeout: 30_000 }
    );

    process.stdout.write(`Normalization result: ${JSON.stringify(summary)}\n`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  process.stderr.write(
    `Normalization failed: ${err instanceof Error ? err.message : String(err)}\n`
  );
  process.exit(1);
});
