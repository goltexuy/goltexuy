import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const INITIAL_PROMPT = {
  title: "Camiseta 3D maniquí invisible sin marca (Instagram 4:5)",
  category: "producto-3d",
  aspectRatio: "4:5",
  platform: "Instagram Post",
  promptText:
    "Convierte la camiseta de la imagen adjunta en un renderizado 3D de alta calidad con efecto de maniquí invisible, caída natural, pliegues dinámicos y postura flotante ligeramente inclinada en ángulo de tres cuartos. Aplica iluminación dramática de estudio que resalte la textura del tejido y las costuras. Conserva el escudo, colores y detalles gráficos originales de la camiseta, pero elimina por completo cualquier logotipo o marca deportiva. Entrega la camiseta aislada sobre un fondo completamente transparente en formato vertical 4:5 para post de Instagram.",
  negativeNotes:
    "Sin maniquí visible, sin percha, sin fondo sólido, sin marcas deportivas ni logotipos de proveedor.",
  referenceImages: [
    "/images/campanas/ref-palmeiras-3d.webp",
    "/images/campanas/ref-cccp-roja-3d.webp",
    "/images/campanas/ref-cccp-blanca-3d.webp",
  ],
};

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is not set");
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });

  try {
    const existing = await prisma.campaignPrompt.count();
    if (existing > 0) {
      process.stdout.write(
        `campaign_prompts already has ${existing} record(s); skipping seed.\n`
      );
      return;
    }

    const created = await prisma.campaignPrompt.create({
      data: INITIAL_PROMPT,
    });
    process.stdout.write(`Seeded CampaignPrompt id=${created.id}\n`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  process.stderr.write(
    `Seed campanas failed: ${err instanceof Error ? err.message : String(err)}\n`
  );
  process.exit(1);
});
