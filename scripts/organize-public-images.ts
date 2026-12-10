import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const IMAGE_EXTENSIONS = new Set([".webp", ".png", ".jpg", ".jpeg", ".avif"]);

function getGroupKey(fileName: string): string {
  const stem = path.basename(fileName, path.extname(fileName));
  return stem.replace(/_\d+$/, "");
}

async function updateDatabaseUrls(urlMap: Map<string, string>): Promise<void> {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString || urlMap.size === 0) {
    console.log("Skipping DB URL update (no DATABASE_URL or no moved files).");
    return;
  }

  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  try {
    let updatedImages = 0;
    let updatedProducts = 0;

    const images = await prisma.productImage.findMany({
      where: { url: { startsWith: "/nuevas/" } },
      select: { id: true, url: true },
    });

    for (const img of images) {
      const nextUrl = urlMap.get(img.url);
      if (nextUrl && nextUrl !== img.url) {
        await prisma.productImage.update({
          where: { id: img.id },
          data: { url: nextUrl },
        });
        updatedImages += 1;
      }
    }

    const products = await prisma.product.findMany({
      where: { image_link: { startsWith: "/nuevas/" } },
      select: { uid: true, image_link: true },
    });

    for (const prod of products) {
      const nextUrl = urlMap.get(prod.image_link);
      if (nextUrl && nextUrl !== prod.image_link) {
        await prisma.product.update({
          where: { uid: prod.uid },
          data: { image_link: nextUrl },
        });
        updatedProducts += 1;
      }
    }

    console.log(
      `DB updated: ${updatedImages} product_images, ${updatedProducts} products.image_link.`
    );
  } finally {
    await prisma.$disconnect();
  }
}

function updateRedirectsFile(urlMap: Map<string, string>): void {
  const redirectsPath = path.join(process.cwd(), "src", "lib", "nuevas-redirects.ts");
  if (!fs.existsSync(redirectsPath)) return;

  let content = fs.readFileSync(redirectsPath, "utf8");
  let replacements = 0;

  for (const [oldUrl, newUrl] of urlMap.entries()) {
    const target = `destination: "${oldUrl}"`;
    if (content.includes(target)) {
      content = content.replaceAll(target, `destination: "${newUrl}"`);
      replacements += 1;
    }
  }

  if (replacements > 0) {
    fs.writeFileSync(redirectsPath, content, "utf8");
  }
  console.log(`Updated ${replacements} redirect destination(s) in src/lib/nuevas-redirects.ts.`);
}

async function main() {
  const nuevasDir = path.join(process.cwd(), "public", "nuevas");
  const entries = fs.readdirSync(nuevasDir, { withFileTypes: true });

  const rootFiles = entries
    .filter((entry) => {
      if (!entry.isFile()) return false;
      return IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase());
    })
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, "en"));

  const existingSubdirs = entries
    .filter((e) => e.isDirectory())
    .map((e) => e.name);

  const urlMap = new Map<string, string>();
  let movedCount = 0;

  // Include already-organized subfolders in urlMap so DB/redirects sync is idempotent
  for (const subdir of existingSubdirs) {
    const subdirPath = path.join(nuevasDir, subdir);
    const subFiles = fs.readdirSync(subdirPath, { withFileTypes: true });
    for (const subFile of subFiles) {
      if (!subFile.isFile()) continue;
      if (!IMAGE_EXTENSIONS.has(path.extname(subFile.name).toLowerCase())) continue;
      urlMap.set(`/nuevas/${subFile.name}`, `/nuevas/${subdir}/${subFile.name}`);
    }
  }

  if (rootFiles.length > 0) {
    const groups = new Map<string, string[]>();
    for (const file of rootFiles) {
      const key = getGroupKey(file);
      const list = groups.get(key) ?? [];
      list.push(file);
      groups.set(key, list);
    }

    let nextIndex = existingSubdirs.length + 1;
    const sortedGroupKeys = [...groups.keys()].sort((a, b) =>
      a.localeCompare(b, "en")
    );

    for (const key of sortedGroupKeys) {
      const files = groups.get(key)!;
      files.sort((a, b) => a.localeCompare(b, "en"));

      const firstStem = path.basename(files[0], path.extname(files[0]));
      const prefix = String(nextIndex).padStart(3, "0");
      const folderName = `${prefix}_${firstStem}`;
      const targetDir = path.join(nuevasDir, folderName);

      fs.mkdirSync(targetDir, { recursive: true });

      for (const file of files) {
        const srcPath = path.join(nuevasDir, file);
        const destPath = path.join(targetDir, file);
        fs.renameSync(srcPath, destPath);
        urlMap.set(`/nuevas/${file}`, `/nuevas/${folderName}/${file}`);
        movedCount += 1;
      }

      nextIndex += 1;
    }

    console.log(
      `Organized ${movedCount} image(s) into ${sortedGroupKeys.length} subfolder(s) under public/nuevas.`
    );
  } else {
    console.log(
      `No top-level images to move in public/nuevas; syncing ${urlMap.size} existing subfolder image(s).`
    );
  }

  updateRedirectsFile(urlMap);
  await updateDatabaseUrls(urlMap);
}

main().catch((err) => {
  console.error("Failed to organize images:", err);
  process.exit(1);
});
