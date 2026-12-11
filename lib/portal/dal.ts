import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { modoPortal } from "./config";
import { leerSesion } from "./session";
import { getStore } from "./store";
import type { Inversion, Miembro } from "./types";

/** Corta el acceso si el portal está apagado (producción antes de aprobarlo). */
export function exigirPortal() {
  if (modoPortal() === "off") notFound();
}

/** Sesión válida y la persona sigue existiendo en la base (verificación segura, no solo la cookie). */
export const sesionVerificada = cache(async () => {
  exigirPortal();
  const sesion = await leerSesion();
  if (!sesion) return null;
  const store = await getStore();
  const yo = await store.miembro(sesion.uid);
  if (!yo) return null;
  return { sesion, yo, store };
});

export const requerirMiembro = cache(async () => {
  const r = await sesionVerificada();
  if (!r) redirect("/portal/entrar");
  return r;
});

export const requerirAdmin = cache(async () => {
  const r = await requerirMiembro();
  if (r.yo.rol !== "admin") redirect("/portal/inicio");
  return r;
});

/**
 * El miembro cuyo expediente se muestra. Un administrador puede ver el portal
 * "como lo ve" un miembro con ?como=<id>; un miembro solo se ve a sí mismo.
 */
export async function miembroObjetivo(como?: string | null): Promise<{ yo: Miembro; objetivo: Miembro; vistaAdmin: boolean }> {
  const { yo, store } = await requerirMiembro();
  if (yo.rol === "admin") {
    if (!como) redirect("/portal/admin");
    const otro = await store.miembro(como);
    if (!otro) notFound();
    return { yo, objetivo: otro, vistaAdmin: true };
  }
  return { yo, objetivo: yo, vistaAdmin: false };
}

/** Una inversión, solo si pertenece al miembro (o si quien pregunta es administrador). */
export async function inversionAutorizada(id: string): Promise<{ inv: Inversion; vistaAdmin: boolean; duenio: Miembro }> {
  const { yo, store } = await requerirMiembro();
  const inv = await store.inversion(id);
  if (!inv) notFound();
  if (yo.rol !== "admin" && inv.miembroId !== yo.id) notFound();
  const duenio = yo.rol === "admin" ? await store.miembro(inv.miembroId) : yo;
  if (!duenio) notFound();
  return { inv, vistaAdmin: yo.rol === "admin", duenio };
}
