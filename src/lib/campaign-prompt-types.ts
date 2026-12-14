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
