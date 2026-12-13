import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { requireAdminSession } from "@/lib/admin-auth";
import { slugifyText } from "@/lib/admin-products";

interface AutofillRequest {
  title?: string;
  slug?: string;
  team?: string;
  season?: string;
  brand?: string;
  category?: string;
  collection?: string;
  kit_version?: string;
  style?: string;
  color?: string;
  material?: string;
  size?: string;
  delivery_mode?: string;
  description?: string;
}

const GOOGLE_CATEGORIES = [
  "Apparel & Accessories > Clothing > Activewear",
  "Apparel & Accessories > Clothing > Shirts & Tops",
  "Apparel & Accessories > Clothing > Shorts",
] as const;

const FB_CATEGORIES = [
  "Sports & Outdoors > Team Sports > Soccer",
  "Clothing & Accessories > Men's Clothing > Activewear",
  "Clothing & Accessories > Unisex Clothing > Activewear",
] as const;

const GENDERS = ["unisex", "male", "female"] as const;
const AGE_GROUPS = ["adult", "kids"] as const;
const PATTERNS = [
  "Liso",
  "Rayado",
  "Bastones",
  "Franja",
  "Sublimado",
  "Retro",
  "Estampado",
] as const;

function pickEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T
): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

function buildDeterministicFields(body: AutofillRequest) {
  const teamOrTitle = (body.team ?? "").trim() || (body.title ?? "").trim();
  const groupSlug = slugifyText(teamOrTitle).toUpperCase();
  const seasonPart =
    (body.collection ?? body.category) === "retro" || body.category === "retros"
      ? "RETRO"
      : slugifyText(body.season ?? "").toUpperCase();

  const item_group_id = groupSlug
    ? seasonPart
      ? `GRP-${groupSlug}-${seasonPart}`
      : `GRP-${groupSlug}`
    : "";

  const cleanSlug = (body.slug ?? "").trim() || slugifyText(body.title ?? "");
  const link = cleanSlug ? `https://goltex.uy/producto/${cleanSlug}` : "";
  const shipping =
    body.delivery_mode === "entrega_inmediata" ? "UY:::220 UYU" : "";

  return {
    item_group_id: item_group_id.slice(0, 100),
    link,
    condition: "new",
    sport: "futbol",
    shipping_weight: "250 g",
    shipping,
  };
}

/**
 * Sanitizes a string for safe inclusion in AI prompts.
 * Removes control characters, limits length, and escapes special sequences.
 */
function sanitizeForPrompt(value: string, maxLen: number): string {
  return value
    .replace(/[\x00-\x1F\x7F]/g, '') // Remove control characters
    .replace(/[\\"']/g, '\\$&') // Escape quotes and backslashes
    .slice(0, maxLen);
}

function validateAndSanitizeInput(body: AutofillRequest): AutofillRequest {
  const sanitized: AutofillRequest = {};
  const fields: (keyof AutofillRequest)[] = [
    'title', 'slug', 'team', 'season', 'brand', 'category', 'collection',
    'kit_version', 'style', 'color', 'material', 'size', 'delivery_mode', 'description'
  ];

  for (const field of fields) {
    const value = body[field];
    if (typeof value === 'string') {
      const maxLen = field === 'description' ? 300 : 160;
      sanitized[field] = sanitizeForPrompt(value.trim(), maxLen);
    }
  }

  return sanitized;
}

export async function POST(request: Request) {
  const denied = await requireAdminSession();
  if (denied) return denied;
  try {
    const rawBody = (await request.json()) as AutofillRequest;

    // Validate and sanitize all inputs before use
    const body = validateAndSanitizeInput(rawBody);

    const title = body.title ?? "";
    const team = body.team ?? "";

    if (!title && !team) {
      return NextResponse.json(
        { error: "Ingresa al menos el título o equipo antes de autocompletar." },
        { status: 400 }
      );
    }

    const deterministic = buildDeterministicFields(body);
    const hasKidsSize = (body.size ?? "").toLowerCase().includes("kids");
    const defaultAge: (typeof AGE_GROUPS)[number] = hasKidsSize ? "kids" : "adult";
    const defaultPattern: (typeof PATTERNS)[number] =
      (body.collection ?? body.category) === "retro" || body.category === "retros"
        ? "Retro"
        : "Liso";

    const fallbackAI: {
      google_product_category: (typeof GOOGLE_CATEGORIES)[number];
      fb_product_category: (typeof FB_CATEGORIES)[number];
      gender: (typeof GENDERS)[number];
      age_group: (typeof AGE_GROUPS)[number];
      pattern: (typeof PATTERNS)[number];
      offer_disclaimer: string;
    } = {
      google_product_category: GOOGLE_CATEGORIES[0],
      fb_product_category: FB_CATEGORIES[0],
      gender: GENDERS[0],
      age_group: defaultAge,
      pattern: defaultPattern,
      offer_disclaimer:
        body.delivery_mode === "entrega_inmediata"
          ? "Stock sujeto a disponibilidad para entrega inmediata en Uruguay."
          : "Disponibilidad y talles sujetos a confirmación.",
    };

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        fields: { ...deterministic, ...fallbackAI },
        sources: {
          item_group_id: "rule",
          link: "rule",
          condition: "rule",
          sport: "rule",
          shipping_weight: "rule",
          shipping: "rule",
          google_product_category: "rule",
          fb_product_category: "rule",
          gender: "rule",
          age_group: "rule",
          pattern: "rule",
          offer_disclaimer: "rule",
        },
        mode: "deterministic-fallback",
      });
    }

    let aiFields = fallbackAI;
    let mode: "ai" | "deterministic-fallback" = "ai";

    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = [
        "Clasificá este producto de tienda de camisetas de fútbol en Uruguay para Meta Catalog y Google Merchant Center.",
        "No inventes precios, URLs, marcas ni códigos GTIN.",
        `Datos del producto: ${JSON.stringify({
          title,
          team,
          season: body.season ?? "",
          brand: body.brand ?? "",
          collection: body.collection ?? body.category ?? "",
          kit_version: body.kit_version ?? "",
          style: body.style ?? "",
          color: body.color ?? "",
          material: body.material ?? "",
          size: body.size ?? "",
          delivery_mode: body.delivery_mode ?? "",
          description: (body.description ?? "").slice(0, 300),
        })}`,
      ].join("\n");

      const config = {
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            google_product_category: {
              type: Type.STRING,
              enum: [...GOOGLE_CATEGORIES],
            },
            fb_product_category: {
              type: Type.STRING,
              enum: [...FB_CATEGORIES],
            },
            gender: {
              type: Type.STRING,
              enum: [...GENDERS],
            },
            age_group: {
              type: Type.STRING,
              enum: [...AGE_GROUPS],
            },
            pattern: {
              type: Type.STRING,
              enum: [...PATTERNS],
            },
            offer_disclaimer: {
              type: Type.STRING,
            },
          },
          required: [
            "google_product_category",
            "fb_product_category",
            "gender",
            "age_group",
            "pattern",
            "offer_disclaimer",
          ],
        },
      };

      let responseText: string | undefined;
      let lastErr: unknown;
      for (const model of ["gemini-2.5-flash", "gemini-2.5-flash-lite"]) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config,
          });
          responseText = response.text;
          break;
        } catch (err) {
          lastErr = err;
        }
      }
      if (!responseText) throw lastErr;

      const parsed = JSON.parse(responseText) as Record<string, unknown>;
      const disclaimer =
        typeof parsed.offer_disclaimer === "string" &&
        parsed.offer_disclaimer.trim().length > 0
          ? parsed.offer_disclaimer.trim().slice(0, 160)
          : fallbackAI.offer_disclaimer;

      aiFields = {
        google_product_category: pickEnum(
          parsed.google_product_category,
          GOOGLE_CATEGORIES,
          fallbackAI.google_product_category
        ),
        fb_product_category: pickEnum(
          parsed.fb_product_category,
          FB_CATEGORIES,
          fallbackAI.fb_product_category
        ),
        gender: pickEnum(parsed.gender, GENDERS, fallbackAI.gender),
        age_group: pickEnum(parsed.age_group, AGE_GROUPS, fallbackAI.age_group),
        pattern: pickEnum(parsed.pattern, PATTERNS, fallbackAI.pattern),
        offer_disclaimer: disclaimer,
      };
    } catch (aiErr) {
      console.warn("Gemini autofill fallback:", aiErr);
      mode = "deterministic-fallback";
    }

    return NextResponse.json({
      fields: { ...deterministic, ...aiFields },
      sources: {
        item_group_id: "rule",
        link: "rule",
        condition: "rule",
        sport: "rule",
        shipping_weight: "rule",
        shipping: "rule",
        google_product_category: mode === "ai" ? "ai" : "rule",
        fb_product_category: mode === "ai" ? "ai" : "rule",
        gender: mode === "ai" ? "ai" : "rule",
        age_group: mode === "ai" ? "ai" : "rule",
        pattern: mode === "ai" ? "ai" : "rule",
        offer_disclaimer: mode === "ai" ? "ai" : "rule",
      },
      mode,
    });
  } catch (err) {
    console.error("Autofill endpoint error:", err);
    return NextResponse.json(
      { error: "No se pudo procesar el autocompletado." },
      { status: 500 }
    );
  }
}
