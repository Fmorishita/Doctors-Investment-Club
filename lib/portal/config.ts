import "server-only";

export type ModoPortal = "off" | "demo" | "real";

/**
 * Modo del portal:
 * - PORTAL_MODO=real: datos reales en Supabase (requiere PORTAL_SESSION_SECRET y las variables de Supabase).
 * - PORTAL_MODO=demo: datos de ejemplo en memoria, para revisar el diseño.
 * - Sin variable: demo en vistas previas y en local; apagado en producción hasta aprobarlo.
 */
export function modoPortal(): ModoPortal {
  const v = (process.env.PORTAL_MODO || "").toLowerCase();
  if (v === "real" || v === "demo" || v === "off") return v;
  return process.env.VERCEL_ENV === "production" ? "off" : "demo";
}

export function secretoSesion(modo: "demo" | "real") {
  if (modo === "demo") return "dic-portal-demo-solo-datos-de-ejemplo";
  const s = process.env.PORTAL_SESSION_SECRET || "";
  if (s.length < 32) throw new Error("Falta PORTAL_SESSION_SECRET (mínimo 32 caracteres) para el modo real del portal.");
  return s;
}

export function urlSitio() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://docinvestmentclub.vercel.app").replace(/\/$/, "");
}
