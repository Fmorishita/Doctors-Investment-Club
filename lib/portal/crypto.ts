import "server-only";
import { createHash, createHmac, randomBytes, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { Sesion } from "./types";

const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, keylen: number, opts: object) => Promise<Buffer>;

const N = 16384, R = 8, P = 1, LEN = 64;

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const key = await scrypt(pw.normalize("NFKC"), salt, LEN, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 });
  return `scrypt$${N}$${R}$${P}$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

export async function verifyPassword(pw: string, stored: string | null | undefined) {
  if (!stored) return false;
  const [alg, n, r, p, saltB64, keyB64] = stored.split("$");
  if (alg !== "scrypt" || !saltB64 || !keyB64) return false;
  const expected = Buffer.from(keyB64, "base64url");
  const key = await scrypt(pw.normalize("NFKC"), Buffer.from(saltB64, "base64url"), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: 64 * 1024 * 1024,
  });
  return key.length === expected.length && timingSafeEqual(key, expected);
}

/** Token de un solo uso (se muestra una vez); en la base solo se guarda su huella. */
export function nuevoToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: huella(token) };
}

export function huella(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function codigoInvitacion(nombre: string) {
  const base = nombre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/^(dra?\.?)\s+/i, "")
    .split(/\s+/)[0]
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 6);
  const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(4);
  const suf = Array.from(bytes, (b) => abc[b % abc.length]).join("");
  return `${base || "DIC"}-${suf}`;
}

function firmar(datos: string, secreto: string) {
  return createHmac("sha256", secreto).update(datos).digest("base64url");
}

export function sellarSesion(s: Sesion, secreto: string) {
  const datos = Buffer.from(JSON.stringify(s)).toString("base64url");
  return `${datos}.${firmar(datos, secreto)}`;
}

export function abrirSesion(valor: string | undefined, secreto: string): Sesion | null {
  if (!valor) return null;
  const [datos, firma] = valor.split(".");
  if (!datos || !firma) return null;
  const esperada = Buffer.from(firmar(datos, secreto));
  const recibida = Buffer.from(firma);
  if (esperada.length !== recibida.length || !timingSafeEqual(esperada, recibida)) return null;
  try {
    const s = JSON.parse(Buffer.from(datos, "base64url").toString()) as Sesion;
    if (!s.uid || !s.exp || s.exp < Date.now()) return null;
    return s;
  } catch {
    return null;
  }
}
