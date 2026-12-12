import "server-only";
import { cookies } from "next/headers";
import { modoPortal, secretoSesion } from "./config";
import { abrirSesion, sellarSesion } from "./crypto";
import type { Rol, Sesion } from "./types";

export const COOKIE = "dic_portal";
const DURACION_DIAS = 30;

export async function crearSesion(uid: string, rol: Rol) {
  const modo = modoPortal();
  if (modo === "off") throw new Error("Portal apagado");
  const exp = Date.now() + DURACION_DIAS * 86_400_000;
  const valor = sellarSesion({ uid, rol, modo, exp }, secretoSesion(modo));
  const jar = await cookies();
  jar.set(COOKIE, valor, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/portal",
    expires: new Date(exp),
  });
}

export async function leerSesion(): Promise<Sesion | null> {
  const modo = modoPortal();
  if (modo === "off") return null;
  const jar = await cookies();
  const s = abrirSesion(jar.get(COOKIE)?.value, secretoSesion(modo));
  return s && s.modo === modo ? s : null;
}

export async function borrarSesion() {
  const jar = await cookies();
  jar.delete({ name: COOKIE, path: "/portal" });
}
