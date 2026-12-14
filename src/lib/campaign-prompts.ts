import { prisma } from "@/lib/prisma";

export const CAMPAIGN_CATEGORIES = [
  { id: "producto-3d", label: "Producto 3D" },
  { id: "reel-video", label: "Reel / Video" },
  { id: "carrusel-ig", label: "Carrusel IG" },
  { id: "hero-banner", label: "Hero / Banner" },
] as const;

export const CAMPAIGN_ASPECT_RATIOS = ["4:5", "9:16", "1:1", "16:9"] as const;

export const CAMPAIGN_PLATFORMS = [
  "Instagram Post",
  "Instagram Reel",
  "Meta Ads",
  "Web Hero",
] as const;

export const DEFAULT_REFERENCE_GALLERY = [
  "/images/campanas/ref-palmeiras-3d.webp",
  "/images/campanas/ref-cccp-roja-3d.webp",
  "/images/campanas/ref-cccp-blanca-3d.webp",
] as const;

export interface CampaignPromptDTO {
  id: string;
  title: string;
  category: string;
  aspectRatio: string;
  platform: string;
  promptText: string;
  negativeNotes: string;
  referenceImages: string[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCampaignPromptInput {
  title: string;
  category?: string;
  aspectRatio?: string;
  platform?: string;
  promptText: string;
  negativeNotes?: string;
  referenceImages?: string[];
}

function toDTO(row: {
  id: string;
  title: string;
  category: string;
  aspectRatio: string;
  platform: string;
  promptText: string;
  negativeNotes: string;
  referenceImages: string[];
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}): CampaignPromptDTO {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    aspectRatio: row.aspectRatio,
    platform: row.platform,
    promptText: row.promptText,
    negativeNotes: row.negativeNotes,
    referenceImages: row.referenceImages,
    active: row.active,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function isValidReferenceImage(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) return true;
  if (trimmed.startsWith("data:image/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function listCampaignPrompts(): Promise<CampaignPromptDTO[]> {
  const rows = await prisma.campaignPrompt.findMany({
    where: { active: true },
    orderBy: { createdAt: "desc" },
  });
  return rows.map(toDTO);
}

export async function createCampaignPrompt(
  input: CreateCampaignPromptInput
): Promise<CampaignPromptDTO> {
  const title = input.title.trim().slice(0, 180);
  const promptText = input.promptText.trim();

  if (!title) {
    throw new Error("El título del prompt es obligatorio.");
  }
  if (!promptText) {
    throw new Error("El texto del prompt es obligatorio.");
  }

  const allowedCats = new Set<string>(CAMPAIGN_CATEGORIES.map((c) => c.id));
  const category =
    input.category && allowedCats.has(input.category)
      ? input.category
      : "producto-3d";

  const allowedRatios = new Set<string>(CAMPAIGN_ASPECT_RATIOS);
  const aspectRatio =
    input.aspectRatio && allowedRatios.has(input.aspectRatio)
      ? input.aspectRatio
      : "4:5";

  const platform =
    input.platform && input.platform.trim()
      ? input.platform.trim().slice(0, 80)
      : "Instagram Post";

  const negativeNotes = (input.negativeNotes ?? "").trim().slice(0, 1500);
  const referenceImages = (input.referenceImages ?? [])
    .map((u) => u.trim())
    .filter(isValidReferenceImage)
    .slice(0, 8);

  const created = await prisma.campaignPrompt.create({
    data: {
      title,
      category,
      aspectRatio,
      platform,
      promptText,
      negativeNotes,
      referenceImages,
      active: true,
    },
  });

  return toDTO(created);
}

export async function deleteCampaignPrompt(id: string): Promise<void> {
  await prisma.campaignPrompt.delete({
    where: { id },
  });
}
