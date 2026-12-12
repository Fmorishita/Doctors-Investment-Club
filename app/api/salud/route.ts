import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Revisión de salud: confirma que la base de datos responde (y la despierta si estaba en pausa).
export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  let db = "sin-config";
  if (url && key) {
    try {
      const res = await fetch(`${url}/rest/v1/`, { headers: { apikey: key }, signal: AbortSignal.timeout(20_000), cache: "no-store" });
      db = String(res.status);
    } catch (e) {
      db = `error: ${String(e).slice(0, 80)}`;
    }
  }
  return NextResponse.json({
    ok: true,
    db,
    correo: Boolean(process.env.LEADS_NOTIFY_EMAIL || process.env.FORMSUBMIT_ID),
    resend: Boolean(process.env.RESEND_API_KEY),
    pixel: Boolean(process.env.NEXT_PUBLIC_META_PIXEL_ID),
  });
}
