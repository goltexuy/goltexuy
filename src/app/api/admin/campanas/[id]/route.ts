import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { deleteCampaignPrompt } from "@/lib/campaign-prompts";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdminSession();
  if (denied) return denied;

  try {
    const { id } = await context.params;
    if (!id.trim()) {
      return NextResponse.json(
        { error: "ID de prompt inválido." },
        { status: 400 }
      );
    }

    await deleteCampaignPrompt(id.trim());
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "No se pudo eliminar el prompt." },
      { status: 500 }
    );
  }
}
