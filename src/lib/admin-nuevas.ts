import fs from "node:fs";
import path from "node:path";
import {
  getBlobReadWriteToken,
  listNuevasBlobsFromVercel,
} from "@/lib/blob-storage";

export interface NuevasImageAsset {
  fileName: string;
  url: string;
}

const IMAGE_EXTENSIONS = new Set([".webp", ".png", ".jpg", ".jpeg", ".avif"]);

function collectNuevasImages(
  baseDir: string,
  currentDir: string,
  relPrefix: string,
  acc: NuevasImageAsset[]
): void {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      collectNuevasImages(baseDir, fullPath, relPath, acc);
      continue;
    }
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (!IMAGE_EXTENSIONS.has(ext)) continue;
    acc.push({
      fileName: relPath,
      url: `/nuevas/${relPath}`,
    });
  }
}

export async function getPublicNuevasImages(): Promise<NuevasImageAsset[]> {
  if (getBlobReadWriteToken()) {
    try {
      const blobAssets = await listNuevasBlobsFromVercel();
      if (blobAssets.length > 0) {
        return blobAssets;
      }
    } catch (err) {
      console.error("[admin-nuevas] Error listando Vercel Blob:", err);
    }
  }

  const dir = path.join(process.cwd(), "public", "nuevas");
  try {
    const assets: NuevasImageAsset[] = [];
    collectNuevasImages(dir, dir, "", assets);
    return assets.sort((a, b) => a.fileName.localeCompare(b.fileName, "es"));
  } catch {
    return [];
  }
}
