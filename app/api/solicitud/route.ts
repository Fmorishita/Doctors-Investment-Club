import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { leadEmailHtml, leadEmailText, parseLead, type Lead } from "@/lib/lead";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Destino de los avisos: se configura en Vercel (variable LEADS_NOTIFY_EMAIL).
const NOTIFY_TO = process.env.LEADS_NOTIFY_EMAIL || "";

// Límite simple por IP (por instancia) para frenar abusos.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 6;
}

type Saved = { ok: boolean; reason?: string; emailedByDb?: boolean };

async function saveToSupabase(lead: Lead, meta: Record<string, string>): Promise<Saved> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  const secret = process.env.DIC_RPC_SECRET;
  if (!url || !key || !secret) return { ok: false, reason: "supabase-no-config" };
  const res = await fetch(`${url}/rest/v1/rpc/dic_registrar_solicitud`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_secret: secret, p_data: { ...lead, ...meta } }),
    signal: AbortSignal.timeout(12_000),
  });
  if (!res.ok) return { ok: false, reason: `supabase-${res.status}: ${(await res.text()).slice(0, 200)}` };
  const json = (await res.json().catch(() => null)) as { email_enviado?: boolean } | null;
  return { ok: true, emailedByDb: Boolean(json?.email_enviado) };
}

type Emailed = { ok: boolean; via: string; message?: string };

async function sendEmail(lead: Lead): Promise<Emailed> {
  if (!NOTIFY_TO && !process.env.FORMSUBMIT_ID) return { ok: false, via: "sin-destino" };
  const subject = `Nueva solicitud · ${lead.nombre} · ${lead.perfilLabel || "Doctors Investing Club"}`;

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey && NOTIFY_TO) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.LEADS_FROM_EMAIL || "Doctors Investing Club <onboarding@resend.dev>",
        to: [NOTIFY_TO],
        reply_to: lead.correo || undefined,
        subject,
        html: leadEmailHtml(lead),
        text: leadEmailText(lead),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return { ok: true, via: "resend" };
    console.error("resend", res.status, await res.text());
  }

  // Respaldo sin llave de API: FormSubmit reenvía la solicitud al correo configurado
  // (el primer envío llega con un botón de activación que hay que confirmar una sola vez).
  if (process.env.FORMSUBMIT_DISABLED !== "1") {
    const target = process.env.FORMSUBMIT_ID || NOTIFY_TO;
    const site = process.env.NEXT_PUBLIC_SITE_URL || "https://docinvestmentclub.vercel.app";
    const fields: Record<string, string> = {
      _subject: subject,
      _template: "table",
      _captcha: "false",
      Nombre: lead.nombre,
      Perfil: lead.perfilLabel || lead.perfil,
      Especialidad: lead.especialidad || "—",
      Ciudad: lead.ciudad || "—",
      WhatsApp: lead.whatsapp,
      "Responder por WhatsApp": `https://wa.me/${lead.whatsapp.replace(/\D/g, "")}`,
      Correo: lead.correo || "—",
      Interés: lead.interes,
      Cédula: lead.cedula || "—",
      "Lo invitó": lead.invito || "—",
      Horario: lead.horario || "—",
    };
    if (lead.correo) fields._replyto = lead.correo;
    const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(target)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Origin: site, Referer: `${site}/` },
      body: JSON.stringify(fields),
      signal: AbortSignal.timeout(10_000),
    });
    const json = (await res.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
    if (res.ok && String(json.success) === "true") return { ok: true, via: "formsubmit" };
    console.error("formsubmit", res.status, JSON.stringify(json));
    return { ok: false, via: "formsubmit", message: json.message };
  }
  return { ok: false, via: "ninguno" };
}

const sha = (v: string) => createHash("sha256").update(v.trim().toLowerCase()).digest("hex");

async function sendCapi(lead: Lead, eventId: string, ip: string, ua: string, fbp?: string, fbc?: string) {
  const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_TOKEN;
  if (!pixel || !token) return;
  const [fn, ...rest] = lead.nombre.replace(/^(dra?\.?)\s+/i, "").split(/\s+/);
  const body: Record<string, unknown> = {
    data: [
      {
        event_name: "Lead",
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId,
        action_source: "website",
        event_source_url: lead.page || undefined,
        user_data: {
          ph: [sha(lead.whatsapp.replace(/\D/g, ""))],
          em: lead.correo ? [sha(lead.correo)] : undefined,
          fn: fn ? [sha(fn)] : undefined,
          ln: rest.length ? [sha(rest.join(" "))] : undefined,
          country: [sha(lead.whatsapp.startsWith("+1") ? "us" : "mx")],
          client_ip_address: ip || undefined,
          client_user_agent: ua || undefined,
          fbp,
          fbc,
        },
        custom_data: { content_name: "consulta_admision", perfil: lead.perfil, interes: lead.interes },
      },
    ],
  };
  if (process.env.META_CAPI_TEST_CODE) body.test_event_code = process.env.META_CAPI_TEST_CODE;
  await fetch(`https://graph.facebook.com/v21.0/${pixel}/events?access_token=${token}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8_000),
  }).catch((e) => console.error("capi", e));
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Solicitud inválida." }, { status: 400 });
  }

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  const ua = req.headers.get("user-agent") || "";

  // Trampas para bots: campo oculto lleno o envío demasiado rápido.
  if (body.website || (typeof body.elapsed === "number" && body.elapsed < 2500)) {
    return NextResponse.json({ ok: true });
  }
  if (ip && limited(ip)) {
    return NextResponse.json({ ok: false, error: "Demasiados intentos. Escríbenos por WhatsApp." }, { status: 429 });
  }

  const { lead, error } = parseLead(body);
  if (!lead) return NextResponse.json({ ok: false, error }, { status: 422 });

  const eventId = typeof body.eventId === "string" ? body.eventId.slice(0, 80) : `dic-${Date.now()}`;
  const cookies = req.headers.get("cookie") || "";
  const fbp = /(?:^|;\s*)_fbp=([^;]+)/.exec(cookies)?.[1];
  const fbc = /(?:^|;\s*)_fbc=([^;]+)/.exec(cookies)?.[1];

  const saved = await saveToSupabase(lead, { event_id: eventId, ip, user_agent: ua.slice(0, 300) }).catch(
    (e): Saved => ({ ok: false, reason: String(e) }),
  );
  if (!saved.ok) console.error("supabase", saved.reason);

  const emailed: Emailed = saved.emailedByDb
    ? { ok: true, via: "db" }
    : await sendEmail(lead).catch((e): Emailed => ({ ok: false, via: "error", message: String(e) }));
  if (!emailed.ok) console.error("email", emailed.via, emailed.message || "");

  await sendCapi(lead, eventId, ip, ua, fbp, fbc);

  if (!saved.ok && !emailed.ok) {
    return NextResponse.json({ ok: false, error: "No pudimos registrar tu solicitud en este momento." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
