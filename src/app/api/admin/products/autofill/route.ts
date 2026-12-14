import { NextResponse } from "next/server";
import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { requireAdminSession } from "@/lib/admin-auth";
import { slugifyText } from "@/lib/admin-products";

export type AutofillScope = "identification" | "attributes" | "advanced" | "all";

interface AutofillRequest {
  scope?: AutofillScope;
  id?: string;
  title?: string;
  slug?: string;
  availability?: string;
  team?: string;
  season?: string;
  brand?: string;
  category?: string;
  collection?: string;
  product_type?: string;
  player_number?: string;
  kit_version?: string;
  style?: string;
  color?: string;
  material?: string;
  size?: string;
  delivery_mode?: string;
  description?: string;
}

const COLLECTIONS = [
  "selecciones",
  "clubes-uy",
  "clubes-int",
  "retro",
  "actual",
] as const;

const PRODUCT_TYPES = [
  "camiseta",
  "short",
  "conjunto",
  "campera",
  "accesorio",
] as const;

const KIT_VERSIONS = [
  "Jugador",
  "Fan",
  "Retro",
  "Golero",
  "A confirmar",
] as const;

const AVAILABILITIES = ["in stock", "out of stock", "preorder"] as const;
const DELIVERY_MODES = ["entrega_inmediata", "pendiente_verificacion"] as const;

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

function normalizeScope(raw: unknown): AutofillScope {
  if (
    raw === "identification" ||
    raw === "attributes" ||
    raw === "advanced" ||
    raw === "all"
  ) {
    return raw;
  }
  return "advanced";
}

function buildSkuPrefix(productType: string): string {
  switch (productType) {
    case "conjunto":
      return "CONJ";
    case "short":
      return "SH";
    case "campera":
      return "CMP";
    case "accesorio":
      return "ACC";
    default:
      return "CAM";
  }
}

function buildDeterministicFields(
  body: AutofillRequest,
  resolvedSlug: string,
  resolvedProductType: string,
  resolvedCollection: string,
  resolvedDeliveryMode: string
) {
  const baseUrl = (process.env.APP_URL || "https://goltexuy.vercel.app").replace(
    /\/+$/,
    ""
  );
  const teamOrTitle = (body.team ?? "").trim() || (body.title ?? "").trim();
  const groupSlug = slugifyText(teamOrTitle).toUpperCase();
  const seasonPart =
    resolvedCollection === "retro" || body.category === "retros"
      ? "RETRO"
      : slugifyText(body.season ?? "").toUpperCase();

  const item_group_id = groupSlug
    ? seasonPart
      ? `GRP-${groupSlug}-${seasonPart}`
      : `GRP-${groupSlug}`
    : "";

  const link = resolvedSlug ? `${baseUrl}/producto/${resolvedSlug}` : "";
  const shipping =
    resolvedDeliveryMode === "entrega_inmediata" ? "UY:::220 UYU" : "";

  const skuBase = slugifyText(
    [body.team, body.season, body.player_number]
      .filter((part) => Boolean(part && part.trim()))
      .join(" ") || (body.title ?? "")
  ).toUpperCase();

  const id = skuBase
    ? `${buildSkuPrefix(resolvedProductType)}-${skuBase}`.slice(0, 80)
    : "";

  return {
    id,
    slug: resolvedSlug,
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
    .replace(/[\x00-\x1F\x7F]/g, "")
    .replace(/[\\"']/g, "\\$&")
    .slice(0, maxLen);
}

function validateAndSanitizeInput(body: AutofillRequest): AutofillRequest {
  const sanitized: AutofillRequest = {
    scope: normalizeScope(body.scope),
  };
  const fields: (keyof Omit<AutofillRequest, "scope">)[] = [
    "id",
    "title",
    "slug",
    "availability",
    "team",
    "season",
    "brand",
    "category",
    "collection",
    "product_type",
    "player_number",
    "kit_version",
    "style",
    "color",
    "material",
    "size",
    "delivery_mode",
    "description",
  ];

  for (const field of fields) {
    const value = body[field];
    if (typeof value === "string") {
      const maxLen = field === "description" ? 400 : 160;
      sanitized[field] = sanitizeForPrompt(value.trim(), maxLen);
    }
  }

  return sanitized;
}

function buildResponseSchema(scope: AutofillScope): Schema {
  const properties: Record<string, Schema> = {};
  const required: string[] = [];

  if (scope === "identification" || scope === "all") {
    properties.title = { type: Type.STRING };
    properties.availability = { type: Type.STRING, enum: [...AVAILABILITIES] };
    properties.delivery_mode = { type: Type.STRING, enum: [...DELIVERY_MODES] };
    required.push("title", "availability", "delivery_mode");
  }

  if (scope === "attributes" || scope === "all") {
    properties.collection = { type: Type.STRING, enum: [...COLLECTIONS] };
    properties.product_type = { type: Type.STRING, enum: [...PRODUCT_TYPES] };
    properties.team = { type: Type.STRING };
    properties.season = { type: Type.STRING };
    properties.brand = { type: Type.STRING };
    properties.player_number = { type: Type.STRING };
    properties.kit_version = { type: Type.STRING, enum: [...KIT_VERSIONS] };
    properties.style = { type: Type.STRING };
    properties.color = { type: Type.STRING };
    properties.material = { type: Type.STRING };
    properties.description = { type: Type.STRING };
    properties.product_tags = { type: Type.STRING };
    required.push(
      "collection",
      "product_type",
      "team",
      "season",
      "brand",
      "player_number",
      "kit_version",
      "style",
      "color",
      "material",
      "description",
      "product_tags"
    );
  }

  if (scope === "advanced" || scope === "all") {
    properties.google_product_category = {
      type: Type.STRING,
      enum: [...GOOGLE_CATEGORIES],
    };
    properties.fb_product_category = {
      type: Type.STRING,
      enum: [...FB_CATEGORIES],
    };
    properties.gender = { type: Type.STRING, enum: [...GENDERS] };
    properties.age_group = { type: Type.STRING, enum: [...AGE_GROUPS] };
    properties.pattern = { type: Type.STRING, enum: [...PATTERNS] };
    properties.offer_disclaimer = { type: Type.STRING };
    required.push(
      "google_product_category",
      "fb_product_category",
      "gender",
      "age_group",
      "pattern",
      "offer_disclaimer"
    );
  }

  return {
    type: Type.OBJECT,
    properties,
    required,
  };
}

export async function POST(request: Request) {
  const denied = await requireAdminSession();
  if (denied) return denied;
  try {
    const rawBody = (await request.json()) as AutofillRequest;
    const body = validateAndSanitizeInput(rawBody);
    const scope = body.scope ?? "advanced";

    const title = body.title ?? "";
    const team = body.team ?? "";

    if (!title && !team) {
      return NextResponse.json(
        { error: "Ingresa al menos el título o equipo antes de autocompletar." },
        { status: 400 }
      );
    }

    const baseCollection = pickEnum(
      body.collection ?? body.category,
      COLLECTIONS,
      "actual"
    );
    const baseProductType = pickEnum(
      body.product_type,
      PRODUCT_TYPES,
      "camiseta"
    );
    const baseAvailability = pickEnum(
      body.availability,
      AVAILABILITIES,
      "in stock"
    );
    const baseDeliveryMode = pickEnum(
      body.delivery_mode,
      DELIVERY_MODES,
      "entrega_inmediata"
    );
    const baseKitVersion = pickEnum(
      body.kit_version,
      KIT_VERSIONS,
      baseCollection === "retro" ? "Retro" : "Jugador"
    );

    const hasKidsSize = (body.size ?? "").toLowerCase().includes("kids");
    const defaultAge: (typeof AGE_GROUPS)[number] = hasKidsSize
      ? "kids"
      : "adult";
    const defaultPattern: (typeof PATTERNS)[number] =
      baseCollection === "retro" ? "Retro" : "Liso";

    const fallbackValues: Record<string, string> = {
      title: title || `Camiseta ${team} ${body.season ?? ""}`.trim(),
      availability: baseAvailability,
      delivery_mode: baseDeliveryMode,
      collection: baseCollection,
      product_type: baseProductType,
      team,
      season: body.season ?? "",
      brand: body.brand ?? "",
      player_number: body.player_number ?? "",
      kit_version: baseKitVersion,
      style: body.style || (baseCollection === "retro" ? "Retro" : "Titular"),
      color: body.color ?? "",
      material: body.material || "Poliéster deportivo",
      description: body.description ?? "",
      product_tags: [team, body.season, baseKitVersion, baseProductType]
        .filter((v) => Boolean(v && v.trim()))
        .join(", "),
      google_product_category: GOOGLE_CATEGORIES[0],
      fb_product_category: FB_CATEGORIES[0],
      gender: GENDERS[0],
      age_group: defaultAge,
      pattern: defaultPattern,
      offer_disclaimer:
        baseDeliveryMode === "entrega_inmediata"
          ? "Stock sujeto a disponibilidad para entrega inmediata en Uruguay."
          : "Disponibilidad y talles sujetos a confirmación.",
    };

    const apiKey = process.env.GEMINI_API_KEY;
    let mode: "ai" | "deterministic-fallback" = apiKey
      ? "ai"
      : "deterministic-fallback";

    const suggestedAi: Record<string, string> = {};
    const sources: Record<string, "ai" | "rule"> = {};

    if (apiKey) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const prompt = [
          "Eres asistente de catálogo de Goltex.uy (tienda de camisetas e indumentaria de fútbol en Uruguay).",
          "Reglas estrictas:",
          "- No inventes precios, talles, URLs ni códigos GTIN.",
          "- Para collection: usa 'clubes-uy' para clubes uruguayos (Peñarol, Nacional, etc.) salvo que sea retro histórica ('retro'); usa 'selecciones' para selecciones nacionales actuales; 'clubes-int' para clubes extranjeros actuales; 'retro' para camisetas históricas.",
          "- Para product_type: usa 'conjunto' si es conjunto de entrenamiento, 'campera' si es campera/buzo, 'short' si es short, 'camiseta' si es camiseta.",
          "- Para description: texto comercial breve y claro en español de Uruguay (máx 420 caracteres), destacando detalles del modelo sin mencionar precios.",
          "- Para product_tags: 4 a 6 etiquetas separadas por coma.",
          "- Para brand: indica la marca deportiva solo si corresponde con certeza al equipo/temporada; si no estás seguro, devuelve cadena vacía.",
          `Alcance solicitado: ${scope}`,
          `Datos actuales del producto: ${JSON.stringify({
            title,
            team,
            season: body.season ?? "",
            brand: body.brand ?? "",
            collection: body.collection ?? "",
            product_type: body.product_type ?? "",
            player_number: body.player_number ?? "",
            kit_version: body.kit_version ?? "",
            style: body.style ?? "",
            color: body.color ?? "",
            material: body.material ?? "",
            size: body.size ?? "",
            availability: body.availability ?? "",
            delivery_mode: body.delivery_mode ?? "",
            description: (body.description ?? "").slice(0, 300),
          })}`,
        ].join("\n");

        const config = {
          temperature: 0.15,
          responseMimeType: "application/json",
          responseSchema: buildResponseSchema(scope),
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

        if (scope === "identification" || scope === "all") {
          suggestedAi.title =
            typeof parsed.title === "string" && parsed.title.trim()
              ? parsed.title.trim().slice(0, 180)
              : fallbackValues.title;
          suggestedAi.availability = pickEnum(
            parsed.availability,
            AVAILABILITIES,
            baseAvailability
          );
          suggestedAi.delivery_mode = pickEnum(
            parsed.delivery_mode,
            DELIVERY_MODES,
            baseDeliveryMode
          );
          sources.title = "ai";
          sources.availability = "ai";
          sources.delivery_mode = "ai";
        }

        if (scope === "attributes" || scope === "all") {
          suggestedAi.collection = pickEnum(
            parsed.collection,
            COLLECTIONS,
            baseCollection
          );
          suggestedAi.product_type = pickEnum(
            parsed.product_type,
            PRODUCT_TYPES,
            baseProductType
          );
          suggestedAi.team =
            typeof parsed.team === "string"
              ? parsed.team.trim().slice(0, 120)
              : fallbackValues.team;
          suggestedAi.season =
            typeof parsed.season === "string"
              ? parsed.season.trim().slice(0, 40)
              : fallbackValues.season;
          suggestedAi.brand =
            typeof parsed.brand === "string"
              ? parsed.brand.trim().slice(0, 100)
              : fallbackValues.brand;
          suggestedAi.player_number =
            typeof parsed.player_number === "string"
              ? parsed.player_number.trim().slice(0, 100)
              : fallbackValues.player_number;
          suggestedAi.kit_version = pickEnum(
            parsed.kit_version,
            KIT_VERSIONS,
            baseKitVersion
          );
          suggestedAi.style =
            typeof parsed.style === "string" && parsed.style.trim()
              ? parsed.style.trim().slice(0, 120)
              : fallbackValues.style;
          suggestedAi.color =
            typeof parsed.color === "string"
              ? parsed.color.trim().slice(0, 200)
              : fallbackValues.color;
          suggestedAi.material =
            typeof parsed.material === "string" && parsed.material.trim()
              ? parsed.material.trim().slice(0, 200)
              : fallbackValues.material;
          suggestedAi.description =
            typeof parsed.description === "string" && parsed.description.trim()
              ? parsed.description.trim().slice(0, 500)
              : fallbackValues.description;
          suggestedAi.product_tags =
            typeof parsed.product_tags === "string" && parsed.product_tags.trim()
              ? parsed.product_tags.trim().slice(0, 240)
              : fallbackValues.product_tags;

          for (const k of [
            "collection",
            "product_type",
            "team",
            "season",
            "brand",
            "player_number",
            "kit_version",
            "style",
            "color",
            "material",
            "description",
            "product_tags",
          ]) {
            sources[k] = "ai";
          }
        }

        if (scope === "advanced" || scope === "all") {
          suggestedAi.google_product_category = pickEnum(
            parsed.google_product_category,
            GOOGLE_CATEGORIES,
            GOOGLE_CATEGORIES[0]
          );
          suggestedAi.fb_product_category = pickEnum(
            parsed.fb_product_category,
            FB_CATEGORIES,
            FB_CATEGORIES[0]
          );
          suggestedAi.gender = pickEnum(parsed.gender, GENDERS, GENDERS[0]);
          suggestedAi.age_group = pickEnum(
            parsed.age_group,
            AGE_GROUPS,
            defaultAge
          );
          suggestedAi.pattern = pickEnum(
            parsed.pattern,
            PATTERNS,
            defaultPattern
          );
          suggestedAi.offer_disclaimer =
            typeof parsed.offer_disclaimer === "string" &&
            parsed.offer_disclaimer.trim()
              ? parsed.offer_disclaimer.trim().slice(0, 160)
              : fallbackValues.offer_disclaimer;

          for (const k of [
            "google_product_category",
            "fb_product_category",
            "gender",
            "age_group",
            "pattern",
            "offer_disclaimer",
          ]) {
            sources[k] = "ai";
          }
        }
      } catch (aiErr) {
        console.warn("Gemini autofill fallback:", aiErr);
        mode = "deterministic-fallback";
      }
    }

    if (mode === "deterministic-fallback") {
      if (scope === "identification" || scope === "all") {
        suggestedAi.title = fallbackValues.title;
        suggestedAi.availability = fallbackValues.availability;
        suggestedAi.delivery_mode = fallbackValues.delivery_mode;
        sources.title = "rule";
        sources.availability = "rule";
        sources.delivery_mode = "rule";
      }
      if (scope === "attributes" || scope === "all") {
        for (const k of [
          "collection",
          "product_type",
          "team",
          "season",
          "brand",
          "player_number",
          "kit_version",
          "style",
          "color",
          "material",
          "description",
          "product_tags",
        ]) {
          suggestedAi[k] = fallbackValues[k] ?? "";
          sources[k] = "rule";
        }
      }
      if (scope === "advanced" || scope === "all") {
        for (const k of [
          "google_product_category",
          "fb_product_category",
          "gender",
          "age_group",
          "pattern",
          "offer_disclaimer",
        ]) {
          suggestedAi[k] = fallbackValues[k] ?? "";
          sources[k] = "rule";
        }
      }
    }

    const resolvedTitle = suggestedAi.title || title;
    const resolvedSlug =
      (body.slug ?? "").trim() || slugifyText(resolvedTitle);
    const resolvedProductType =
      suggestedAi.product_type || baseProductType;
    const resolvedCollection =
      suggestedAi.collection || baseCollection;
    const resolvedDeliveryMode =
      suggestedAi.delivery_mode || baseDeliveryMode;

    const deterministic = buildDeterministicFields(
      {
        ...body,
        title: resolvedTitle,
        team: suggestedAi.team ?? team,
        season: suggestedAi.season ?? body.season,
        player_number: suggestedAi.player_number ?? body.player_number,
      },
      resolvedSlug,
      resolvedProductType,
      resolvedCollection,
      resolvedDeliveryMode
    );

    const fields: Record<string, string> = { ...suggestedAi };

    if (scope === "identification" || scope === "all") {
      fields.id = deterministic.id;
      fields.slug = deterministic.slug;
      sources.id = "rule";
      sources.slug = "rule";
    }

    if (scope === "advanced" || scope === "all") {
      fields.item_group_id = deterministic.item_group_id;
      fields.link = deterministic.link;
      fields.condition = deterministic.condition;
      fields.sport = deterministic.sport;
      fields.shipping_weight = deterministic.shipping_weight;
      fields.shipping = deterministic.shipping;
      sources.item_group_id = "rule";
      sources.link = "rule";
      sources.condition = "rule";
      sources.sport = "rule";
      sources.shipping_weight = "rule";
      sources.shipping = "rule";
    }

    return NextResponse.json({
      scope,
      fields,
      sources,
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
