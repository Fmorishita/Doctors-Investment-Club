// Formatos en español de México y cálculos de lectura (sin acceso a datos).
import type { Etapa, Inversion, Moneda, Pago } from "./types";

const TZ = "America/Tijuana";

export function dinero(n: number | null | undefined, moneda: Moneda = "MXN", compacto = false) {
  if (n == null || Number.isNaN(n)) return "—";
  if (compacto && Math.abs(n) >= 1_000_000) {
    const v = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 2 }).format(n / 1_000_000);
    return `${moneda === "USD" ? "US$" : "$"}${v} M`;
  }
  const s = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 }).format(n);
  return `${moneda === "USD" ? "US$" : "$"}${s}`;
}

/** "11 dic 2026" */
export function fecha(iso: string | null | undefined, conAnio = true) {
  if (!iso) return "—";
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
    ...(conAnio ? { year: "numeric" } : {}),
    timeZone: TZ,
  })
    .format(d)
    .replace(/\./g, "");
}

/** "junio de 2027" */
export function mesAnio(iso: string | null | undefined) {
  if (!iso) return "—";
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  return new Intl.DateTimeFormat("es-MX", { month: "long", year: "numeric", timeZone: TZ }).format(d);
}

export function hoyISO() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
}

export function hace(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso).getTime();
  const dias = Math.floor((Date.now() - d) / 86_400_000);
  if (dias <= 0) return "hoy";
  if (dias === 1) return "ayer";
  if (dias < 30) return `hace ${dias} días`;
  const meses = Math.floor(dias / 30);
  if (meses < 12) return meses === 1 ? "hace 1 mes" : `hace ${meses} meses`;
  const anios = Math.floor(meses / 12);
  return anios === 1 ? "hace 1 año" : `hace ${anios} años`;
}

export function diasDesde(iso: string | null | undefined) {
  if (!iso) return Infinity;
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso).getTime();
  return Math.floor((Date.now() - d) / 86_400_000);
}

export function saludo() {
  const h = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone: TZ }).format(new Date()));
  if (h < 12) return "Buenos días";
  if (h < 19) return "Buenas tardes";
  return "Buenas noches";
}

export function iniciales(nombre: string) {
  const p = nombre.replace(/^(dra?\.?)\s+/i, "").trim().split(/\s+/);
  return ((p[0]?.[0] || "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
}

/** "Dra. Ana" para saludar (evita adivinar cuál es el apellido paterno). */
export function trato(titulo: string, nombre: string) {
  const primero = nombre.trim().split(/\s+/)[0] || "";
  return titulo ? `${titulo} ${primero}` : primero;
}

export function nombreCompleto(titulo: string, nombre: string) {
  return titulo ? `${titulo} ${nombre}` : nombre;
}

/** Para la red: "Dr. Ernesto P." (protege a quien no invitaste tú directamente). */
export function nombreDiscreto(titulo: string, nombre: string) {
  const p = nombre.trim().split(/\s+/);
  const corto = p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : p[0];
  return titulo ? `${titulo} ${corto}` : corto;
}

/** Normaliza estados: un pago pendiente con fecha pasada se muestra como vencido. */
export function pagosConEstado(pagos: Pago[]): Pago[] {
  const hoy = hoyISO();
  return pagos
    .map((p) => ({
      ...p,
      estado: p.estado === "pagado" ? "pagado" : p.fechaProgramada && p.fechaProgramada < hoy ? "vencido" : "pendiente",
    }) as Pago)
    .sort((a, b) => (a.fechaProgramada || "9999").localeCompare(b.fechaProgramada || "9999"));
}

export function resumenPagos(inv: Inversion) {
  const pagos = pagosConEstado(inv.pagos);
  const pagado = pagos.filter((p) => p.estado === "pagado").reduce((s, p) => s + p.monto, 0);
  const proximo = pagos.find((p) => p.estado !== "pagado") || null;
  const vencidos = pagos.filter((p) => p.estado === "vencido");
  const pct = inv.montoTotal > 0 ? Math.min(100, Math.round((pagado / inv.montoTotal) * 100)) : 0;
  return { pagos, pagado, proximo, vencidos, pct, saldo: Math.max(0, inv.montoTotal - pagado) };
}

export function etapasOrdenadas(etapas: Etapa[]) {
  return [...etapas].sort((a, b) => a.orden - b.orden);
}

/** Avance general del expediente: etapas completadas, y la etapa en curso cuenta en proporción. */
export function avanceGeneral(inv: Inversion) {
  const etapas = etapasOrdenadas(inv.etapas);
  if (!etapas.length) return 0;
  let puntos = 0;
  etapas.forEach((e) => {
    if (e.estado === "completada") puntos += 1;
    else if (e.estado === "en_curso") {
      const esObra = /construcci|urbaniz/i.test(e.titulo);
      puntos += esObra ? Math.max(0.1, inv.avanceObra / 100) : 0.5;
    }
  });
  return Math.round((puntos / etapas.length) * 100);
}

export function etapaActual(inv: Inversion) {
  const etapas = etapasOrdenadas(inv.etapas);
  const enCurso = etapas.find((e) => e.estado === "en_curso");
  if (enCurso) return enCurso;
  const pendiente = etapas.find((e) => e.estado === "pendiente");
  return pendiente || etapas[etapas.length - 1] || null;
}

export function ultimaNota(inv: Inversion) {
  return [...inv.notas].sort((a, b) => b.creadoEn.localeCompare(a.creadoEn))[0] || null;
}

export function telWa(numero: string) {
  return numero.replace(/\D/g, "");
}
