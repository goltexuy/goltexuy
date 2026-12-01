import fs from "node:fs";
import path from "node:path";

export interface NuevasImageAsset {
  fileName: string;
  url: string;
}

const IMAGE_EXTENSIONS = new Set([".webp", ".png", ".jpg", ".jpeg", ".avif"]);

export function getPublicNuevasImages(): NuevasImageAsset[] {
  const dir = path.join(process.cwd(), "public", "nuevas");
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    return entries
      .filter((entry) => {
        if (!entry.isFile()) return false;
        const ext = path.extname(entry.name).toLowerCase();
        return IMAGE_EXTENSIONS.has(ext);
      })
      .map((entry) => ({
        fileName: entry.name,
        url: `/nuevas/${entry.name}`,
      }))
      .sort((a, b) => a.fileName.localeCompare(b.fileName, "es"));
  } catch {
    return [];
  }
}
