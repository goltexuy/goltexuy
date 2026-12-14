import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import {
  createCampaignPrompt,
  listCampaignPrompts,
  type CreateCampaignPromptInput,
} from "@/lib/campaign-prompts";

export async function GET() {
  const denied = await requireAdminSession();
  if (denied) return denied;

  try {
    const prompts = await listCampaignPrompts();
    return NextResponse.json({ prompts });
  } catch {
    return NextResponse.json(
      { error: "No se pudieron obtener los prompts de campañas." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const denied = await requireAdminSession();
  if (denied) return denied;

  try {
    const body = (await request.json()) as CreateCampaignPromptInput;
    const prompt = await createCampaignPrompt(body);
    return NextResponse.json({ prompt }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error && err.message.includes("obligatorio")
        ? err.message
        : "No se pudo guardar el prompt de campaña.";
    const status = message.includes("obligatorio") ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
