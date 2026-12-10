import "dotenv/config";
import { listNuevasBlobsFromVercel } from "../src/lib/blob-storage";
import { prisma } from "../src/lib/prisma";

const NOISE_TOKENS = new Set([
  "entrega",
  "inmediata",
  "version",
  "ultima",
  "talle",
  "post1",
  "post2",
  "post3",
]);

function normalizeTokens(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !NOISE_TOKENS.has(t));
}

function getFolderBaseSlug(folderName: string): string {
  return folderName
    .replace(/^\d+_/, "")
    .replace(/_post\d+_\d+$/i, "")
    .replace(/_post\d+$/i, "");
}

function extractYears(tokens: Set<string>): string[] {
  return [...tokens].filter((t) => /^(19\d{2}|20\d{2})$/.test(t));
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const blobs = await listNuevasBlobsFromVercel();

  const folderMap = new Map<string, Array<{ fileName: string; url: string }>>();
  for (const blob of blobs) {
    const folder = blob.fileName.split("/")[0];
    if (!folder) continue;
    const list = folderMap.get(folder) ?? [];
    list.push(blob);
    folderMap.set(folder, list);
  }

  for (const list of folderMap.values()) {
    list.sort((a, b) => a.fileName.localeCompare(b.fileName, "en"));
  }

  const products = await prisma.product.findMany({
    select: {
      uid: true,
      id: true,
      slug: true,
      title: true,
      team: true,
      season: true,
      player_number: true,
      kit_version: true,
      image_link: true,
      images: {
        select: { id: true, url: true, position: true, isCover: true },
        orderBy: { position: "asc" },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  console.log(
    `Found ${products.length} products in DB and ${folderMap.size} folders (${blobs.length} blobs) in Vercel Blob.`
  );

  const folderEntries = [...folderMap.entries()].map(([folder, items]) => {
    const baseSlug = getFolderBaseSlug(folder);
    const tokens = new Set(normalizeTokens(baseSlug));
    return {
      folder,
      baseSlug,
      tokens,
      years: extractYears(tokens),
      items,
    };
  });

  let matchedCount = 0;
  let updatedCount = 0;

  for (const p of products) {
    // 1. Match by normalized tokens with strict year check
    const pTokens = new Set([
      ...normalizeTokens(p.team),
      ...normalizeTokens(p.season),
      ...normalizeTokens(p.player_number),
      ...normalizeTokens(p.title),
      ...normalizeTokens(p.slug ?? ""),
    ]);
    const pYears = new Set(extractYears(pTokens));

    let bestScore = 0;
    let matched: (typeof folderEntries)[number] | undefined;

    for (const f of folderEntries) {
      if (f.years.length > 0 && pYears.size > 0) {
        const yearMatches = f.years.every((y) => pYears.has(y));
        if (!yearMatches) continue;
      }

      let overlap = 0;
      for (const tok of f.tokens) {
        if (pTokens.has(tok)) overlap += 1;
      }
      const ratio = f.tokens.size > 0 ? overlap / f.tokens.size : 0;
      if (ratio >= 0.8 && overlap >= Math.min(2, f.tokens.size)) {
        const score = ratio * 100 + overlap - Math.abs(pTokens.size - f.tokens.size) * 0.1;
        if (score > bestScore) {
          bestScore = score;
          matched = f;
        }
      }
    }

    // 2. Fallback to existing URLs if token matching found nothing
    if (!matched) {
      const existingUrls = [p.image_link, ...p.images.map((i) => i.url)].filter(Boolean);
      matched = folderEntries.find((f) =>
        existingUrls.some(
          (u) =>
            u.includes(`/${f.folder}/`) ||
            f.items.some((it) => u.endsWith("/" + it.fileName.split("/").pop()!))
        )
      );
    }

    if (!matched) {
      console.log(`[UNMATCHED] ${p.id} | ${p.title} (existing imgs: ${p.images.length})`);
      continue;
    }

    matchedCount += 1;
    const existingSet = new Set(p.images.map((i) => i.url));
    const missingItems = matched.items.filter((it) => !existingSet.has(it.url));

    console.log(
      `[MATCH] ${p.id} ("${p.title}") -> ${matched.folder} (${matched.items.length} blobs, ${missingItems.length} new to add, existing: ${p.images.length})`
    );

    if (!dryRun && (missingItems.length > 0 || !p.image_link || !p.image_link.startsWith("/api/blob/"))) {
      await prisma.$transaction(async (tx) => {
        let nextPos = p.images.length;
        const hasCover = p.images.some((i) => i.isCover);

        for (let idx = 0; idx < missingItems.length; idx += 1) {
          const item = missingItems[idx];
          const isCover = !hasCover && idx === 0;
          await tx.productImage.upsert({
            where: {
              productId_url: { productId: p.uid, url: item.url },
            },
            create: {
              productId: p.uid,
              url: item.url,
              fileName: item.fileName.split("/").pop() ?? item.fileName,
              mimeType: "image/webp",
              position: nextPos,
              isCover,
            },
            update: {
              fileName: item.fileName.split("/").pop() ?? item.fileName,
            },
          });
          nextPos += 1;
        }

        const coverUrl =
          p.images.find((i) => i.isCover)?.url ??
          matched!.items[0]?.url ??
          p.image_link;

        if (
          coverUrl &&
          (!p.image_link ||
            p.image_link.includes("placeholder") ||
            p.image_link.startsWith("/nuevas/"))
        ) {
          await tx.product.update({
            where: { uid: p.uid },
            data: { image_link: matched!.items[0]?.url ?? coverUrl },
          });
        }
      });
      updatedCount += 1;
    }
  }

  console.log(
    `Summary: matched=${matchedCount}/${products.length}, updated=${updatedCount} (dryRun=${dryRun})`
  );
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
