import type { CartCustomization } from "@/context/StoreContext";
import type { JerseySize, Product } from "@/lib/catalog";

export const DEFAULT_JERSEY_SIZES: readonly JerseySize[] = [
  "S",
  "M",
  "L",
  "XL",
  "XXL",
];

export function getProductBadgeClass(
  variant?: "celeste" | "gold" | "sale" | "dark",
): string {
  switch (variant) {
    case "gold":
      return "bg-gold-edition text-pitch-deep";
    case "sale":
      return "bg-sale-badge-strong text-white";
    case "celeste":
      return "bg-primary-container text-pitch-deep";
    default:
      return "bg-surface-container-high text-text-primary border border-border-subtle/60";
  }
}

export function buildQuickAddCustomization(
  product: Product,
): CartCustomization | undefined {
  if (!product.playerPreset) return undefined;
  return {
    dorsalEnabled: true,
    playerName: product.playerPreset.name,
    playerNumber: product.playerPreset.number,
    copaPatch: false,
  };
}
