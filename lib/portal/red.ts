// Cálculos de la red de referidos (sin dependencias de servidor; se usan también en el cliente).
import { rangoPara } from "./copy";
import { nombreCompleto, nombreDiscreto } from "./format";
import type { EstadoMiembro, NodoRed } from "./types";

export type NodoVista = {
  id: string;
  etiqueta: string;
  detalle: string;
  estado: EstadoMiembro | "raiz";
  padre: string | null;
  nivel: number;
  enlace?: string;
};

export function hijosPorPadre(nodos: NodoRed[]) {
  const mapa = new Map<string, NodoRed[]>();
  nodos.forEach((x) => {
    const k = x.invitadoPor || "__raiz";
    mapa.set(k, [...(mapa.get(k) || []), x]);
  });
  mapa.forEach((lista) => lista.sort((a, b) => a.creadoEn.localeCompare(b.creadoEn)));
  return mapa;
}

/** Estadística de la red de una persona. */
export function estadisticaRed(nodos: NodoRed[], id: string) {
  const hijos = hijosPorPadre(nodos);
  const directos = hijos.get(id) || [];
  const directosMiembros = directos.filter((x) => x.estado === "miembro").length;
  let total = 0;
  let maxNivel = 0;
  const pila = directos.map((x) => ({ x, nivel: 1 }));
  while (pila.length) {
    const { x, nivel } = pila.pop()!;
    total++;
    maxNivel = Math.max(maxNivel, nivel);
    (hijos.get(x.id) || []).forEach((h) => pila.push({ x: h, nivel: nivel + 1 }));
  }
  return { directos: directos.length, directosMiembros, total, niveles: maxNivel, rango: rangoPara(directosMiembros) };
}

/** Cadena hacia arriba: quién invitó a esta persona, y quién invitó a esa, etc. */
export function linaje(nodos: NodoRed[], id: string) {
  const porId = new Map(nodos.map((x) => [x.id, x]));
  const cadena: NodoRed[] = [];
  let actual = porId.get(id)?.invitadoPor || null;
  const vistos = new Set<string>();
  while (actual && !vistos.has(actual)) {
    vistos.add(actual);
    const p = porId.get(actual);
    if (!p) break;
    cadena.push(p);
    actual = p.invitadoPor;
  }
  return cadena;
}

/** Red de un miembro para su propio portal: él al centro y hasta 3 niveles hacia abajo. */
export function vistaDeMiembro(nodos: NodoRed[], id: string, profundidad = 3): NodoVista[] {
  const hijos = hijosPorPadre(nodos);
  const yo = nodos.find((x) => x.id === id);
  if (!yo) return [];
  const out: NodoVista[] = [{ id: yo.id, etiqueta: "Tú", detalle: yo.especialidad, estado: yo.estado, padre: null, nivel: 0 }];
  const pila = (hijos.get(id) || []).map((x) => ({ x, nivel: 1 }));
  while (pila.length) {
    const { x, nivel } = pila.shift()!;
    out.push({
      id: x.id,
      // A tus invitados directos los conoces; de los siguientes niveles solo mostramos nombre e inicial.
      etiqueta: nivel === 1 ? nombreCompleto(x.titulo, x.nombre) : nombreDiscreto(x.titulo, x.nombre),
      detalle: x.especialidad,
      estado: x.estado,
      padre: x.invitadoPor,
      nivel,
    });
    if (nivel < profundidad) (hijos.get(x.id) || []).forEach((h) => pila.push({ x: h, nivel: nivel + 1 }));
  }
  return out;
}

/** Red completa para el panel: el club al centro. */
export function vistaCompleta(nodos: NodoRed[]): NodoVista[] {
  const hijos = hijosPorPadre(nodos);
  const out: NodoVista[] = [{ id: "__raiz", etiqueta: "Doctors Investing Club", detalle: "Fran Morishita", estado: "raiz", padre: null, nivel: 0 }];
  const pila = (hijos.get("__raiz") || []).map((x) => ({ x, nivel: 1 }));
  while (pila.length) {
    const { x, nivel } = pila.shift()!;
    out.push({
      id: x.id,
      etiqueta: nombreCompleto(x.titulo, x.nombre),
      detalle: [x.especialidad, x.ciudad].filter(Boolean).join(", "),
      estado: x.estado,
      padre: x.invitadoPor || "__raiz",
      nivel,
      enlace: `/portal/admin/miembros/${x.id}`,
    });
    (hijos.get(x.id) || []).forEach((h) => pila.push({ x: h, nivel: nivel + 1 }));
  }
  return out;
}
