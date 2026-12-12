"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { modoPortal, urlSitio } from "@/lib/portal/config";
import { PLANTILLAS } from "@/lib/portal/copy";
import { hashPassword, huella, nuevoToken, verifyPassword } from "@/lib/portal/crypto";
import { requerirAdmin } from "@/lib/portal/dal";
import { DEMO_CUENTAS } from "@/lib/portal/demo-data";
import { crearSesion, borrarSesion } from "@/lib/portal/session";
import { getStore, type TablaBorrable } from "@/lib/portal/store";
import type { CategoriaDocumento, EstadoEtapa, EstadoInversion, EstadoMiembro, Pago, ResultadoAccion, TipoInversion, TipoNota } from "@/lib/portal/types";

/** Link privado del portal de obra (Legacy Capital), el único destino permitido para el botón de obra. */
const ENLACE_OBRA = /^https:\/\/(www\.)?legacycapitalmx\.com\/mi-inversion\/[a-f0-9]{16,64}$/;

// ---------- utilidades de validación ----------
const txt = (fd: FormData, k: string, max = 300) => String(fd.get(k) ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
const largo = (fd: FormData, k: string, max = 4000) => String(fd.get(k) ?? "").replace(/\r/g, "").trim().slice(0, max);
const num = (fd: FormData, k: string) => {
  const v = String(fd.get(k) ?? "").replace(/[^\d.-]/g, "");
  const n = Number(v);
  return v === "" || Number.isNaN(n) ? null : n;
};
const fecha = (fd: FormData, k: string) => {
  const v = String(fd.get(k) ?? "").trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
};
const url = (fd: FormData, k: string) => {
  const v = txt(fd, k, 800);
  return /^https?:\/\//i.test(v) ? v : "";
};
const uno = <T extends string>(v: string, opciones: readonly T[], porDefecto: T): T => ((opciones as readonly string[]).includes(v) ? (v as T) : porDefecto);
const ok = (msg?: string, extra: Partial<ResultadoAccion> = {}): ResultadoAccion => ({ ok: true, msg, ts: Date.now(), ...extra });
const error = (msg: string): ResultadoAccion => ({ ok: false, msg, ts: Date.now() });
const refrescar = () => revalidatePath("/portal", "layout");

function portalEncendido() {
  if (modoPortal() === "off") throw new Error("Portal no disponible");
}

// Límite de intentos por IP (por instancia): frena adivinar contraseñas.
const intentos = new Map<string, number[]>();
function demasiados(clave: string, max = 8, ventanaMin = 15) {
  const ahora = Date.now();
  const lista = (intentos.get(clave) || []).filter((t) => ahora - t < ventanaMin * 60_000);
  lista.push(ahora);
  intentos.set(clave, lista);
  return lista.length > max;
}

// ---------- acceso ----------
export async function entrar(_prev: ResultadoAccion | undefined, fd: FormData): Promise<ResultadoAccion> {
  portalEncendido();
  const correo = txt(fd, "correo", 160).toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!correo || !password) return error("Escribe tu correo y tu contraseña.");
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (demasiados(`${ip}:${correo}`)) return error("Demasiados intentos. Espera 15 minutos o escríbele a Fran para que te genere un nuevo enlace de acceso.");

  const store = await getStore();
  const cuenta = await store.cuentaPorCorreo(correo);
  const valida = await verifyPassword(password, cuenta?.passwordHash);
  if (!cuenta || !valida) return error("El correo o la contraseña no coinciden. Si es tu primera vez, usa el enlace de acceso que te envió Fran.");

  await crearSesion(cuenta.id, cuenta.rol);
  await store.registrarAcceso(cuenta.id).catch(() => {});
  redirect(cuenta.rol === "admin" ? "/portal/admin" : "/portal/inicio");
}

export async function entrarDemo(fd: FormData) {
  if (modoPortal() !== "demo") redirect("/portal/entrar");
  const rol = fd.get("rol") === "admin" ? "admin" : "miembro";
  const id = rol === "admin" ? DEMO_CUENTAS.admin.id : DEMO_CUENTAS.miembro.id;
  await crearSesion(id, rol);
  redirect(rol === "admin" ? "/portal/admin" : "/portal/inicio");
}

export async function salir() {
  await borrarSesion();
  redirect("/portal/entrar");
}

function contrasenaDebil(pw: string) {
  if (pw.length < 8) return "Usa al menos 8 caracteres.";
  if (!/[a-zA-ZáéíóúñÁÉÍÓÚÑ]/.test(pw) || !/\d/.test(pw)) return "Combina letras y números.";
  return null;
}

export async function activar(_prev: ResultadoAccion | undefined, fd: FormData): Promise<ResultadoAccion> {
  portalEncendido();
  const token = txt(fd, "token", 200);
  const password = String(fd.get("password") ?? "");
  const confirma = String(fd.get("confirma") ?? "");
  const debil = contrasenaDebil(password);
  if (debil) return error(debil);
  if (password !== confirma) return error("Las dos contraseñas no coinciden.");

  const store = await getStore();
  const hash = huella(token);
  const cuenta = await store.cuentaPorActivacion(hash);
  if (!cuenta) return error("Este enlace ya se usó o venció. Pídele a Fran uno nuevo.");
  const listo = await store.activarCuenta(cuenta.id, hash, await hashPassword(password));
  if (!listo) return error("Este enlace ya se usó o venció. Pídele a Fran uno nuevo.");
  const m = await store.miembro(cuenta.id);
  await crearSesion(cuenta.id, m?.rol || "miembro");
  redirect(m?.rol === "admin" ? "/portal/admin" : "/portal/inicio");
}

/** Primer administrador (solo modo real, solo si aún no existe ninguno y con el token de configuración). */
export async function configurarAdmin(_prev: ResultadoAccion | undefined, fd: FormData): Promise<ResultadoAccion> {
  if (modoPortal() !== "real") return error("La configuración inicial solo aplica al modo real.");
  const esperado = process.env.PORTAL_SETUP_TOKEN || "";
  if (esperado.length < 16 || txt(fd, "setup", 200) !== esperado) return error("El código de configuración no es válido.");
  const store = await getStore();
  if (await store.hayAdmin()) return error("El portal ya tiene administrador.");
  const nombre = txt(fd, "nombre", 120);
  const correo = txt(fd, "correo", 160).toLowerCase();
  const password = String(fd.get("password") ?? "");
  const debil = contrasenaDebil(password);
  if (nombre.length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return error("Escribe tu nombre y un correo válido.");
  if (debil) return error(debil);
  const id = await store.guardarMiembro({ nombre, titulo: "", especialidad: "Anfitrión del club", ciudad: "Baja California", correo, whatsapp: "", rol: "admin", estado: "miembro", invitadoPor: null, notasAdmin: "", codigo: "FRAN-DIC" });
  const { hash } = nuevoToken();
  await store.guardarActivacion(id, hash, new Date(Date.now() + 3600_000).toISOString());
  await store.activarCuenta(id, hash, await hashPassword(password));
  await crearSesion(id, "admin");
  redirect("/portal/admin");
}

// ---------- administración: miembros ----------
export async function guardarMiembro(_prev: ResultadoAccion | undefined, fd: FormData): Promise<ResultadoAccion> {
  const { store, yo } = await requerirAdmin();
  const id = txt(fd, "id", 60) || undefined;
  const nombre = txt(fd, "nombre", 120);
  const correo = txt(fd, "correo", 160).toLowerCase();
  if (nombre.length < 3) return error("Escribe el nombre completo.");
  if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return error("Revisa el correo.");
  const actual = id ? await store.miembro(id) : null;
  let nuevoId = id;
  try {
    nuevoId = await store.guardarMiembro({
      id,
      nombre,
      titulo: uno(txt(fd, "titulo", 4), ["", "Dr.", "Dra."] as const, ""),
      especialidad: txt(fd, "especialidad", 120),
      ciudad: txt(fd, "ciudad", 80),
      correo,
      whatsapp: txt(fd, "whatsapp", 30).replace(/[^\d+]/g, ""),
      rol: actual?.rol === "admin" || id === yo.id ? "admin" : "miembro",
      estado: uno(txt(fd, "estado", 12), ["invitado", "consulta", "miembro", "pausado"] as const, "invitado") as EstadoMiembro,
      invitadoPor: txt(fd, "invitadoPor", 60) || null,
      notasAdmin: largo(fd, "notasAdmin", 2000),
    });
  } catch (e) {
    return error(e instanceof Error ? e.message : "No pude guardar.");
  }
  refrescar();
  if (!id) redirect(`/portal/admin/miembros/${nuevoId}?nuevo=1`);
  return ok("Guardado.");
}

export async function generarAcceso(_prev: ResultadoAccion | undefined, fd: FormData): Promise<ResultadoAccion> {
  const { store } = await requerirAdmin();
  const id = txt(fd, "id", 60);
  const m = await store.miembro(id);
  if (!m) return error("No encontré a ese miembro.");
  if (!m.correo) return error("Primero agrega su correo: con él entrará al portal.");
  const { token, hash } = nuevoToken();
  await store.guardarActivacion(id, hash, new Date(Date.now() + 7 * 86_400_000).toISOString());
  const base = modoPortal() === "demo" ? (await origen()) : urlSitio();
  return ok("Enlace listo. Vence en 7 días y sirve una sola vez.", { link: `${base}/portal/activar?t=${token}` });
}

async function origen() {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

// ---------- administración: inversiones ----------
export async function guardarInversion(_prev: ResultadoAccion | undefined, fd: FormData): Promise<ResultadoAccion> {
  const { store } = await requerirAdmin();
  const id = txt(fd, "id", 60) || undefined;
  const miembroId = txt(fd, "miembroId", 60);
  const tipo = uno(txt(fd, "tipo", 20), ["casa", "departamento", "terreno", "remate"] as const, "casa") as TipoInversion;
  const nombre = txt(fd, "nombre", 140);
  const montoTotal = num(fd, "montoTotal") ?? 0;
  if (!miembroId || !(await store.miembro(miembroId))) return error("Falta el miembro.");
  if (nombre.length < 3) return error("Escribe el nombre del inmueble.");
  if (montoTotal < 0) return error("Revisa el monto.");
  const enlaceObra = txt(fd, "enlaceObra", 200);
  if (enlaceObra && !ENLACE_OBRA.test(enlaceObra)) return error("El link de obra debe ser el de legacycapitalmx.com/mi-inversion/ que da el panel de obra.");

  const datos = {
    miembroId,
    tipo,
    nombre,
    proyecto: txt(fd, "proyecto", 140),
    ubicacion: txt(fd, "ubicacion", 140),
    contraparte: txt(fd, "contraparte", 140),
    moneda: uno(txt(fd, "moneda", 3), ["MXN", "USD"] as const, "MXN"),
    montoTotal,
    avanceObra: Math.max(0, Math.min(100, Math.round(num(fd, "avanceObra") ?? 0))),
    fechaInicio: fecha(fd, "fechaInicio"),
    entregaEstimada: fecha(fd, "entregaEstimada"),
    valorEstimado: num(fd, "valorEstimado"),
    rendimientoEstimado: txt(fd, "rendimientoEstimado", 300),
    enlaceObra,
    estado: uno(txt(fd, "estado", 12), ["activa", "entregada", "liquidada", "pausada"] as const, "activa") as EstadoInversion,
    resumen: largo(fd, "resumen", 1500),
  };

  let nuevoId = id;
  try {
    if (id) {
      await store.guardarInversion({ ...datos, id });
    } else {
      nuevoId = await store.guardarInversion({ ...datos, etapas: PLANTILLAS[tipo], pagos: planDePagos(fd, montoTotal, datos.fechaInicio, datos.entregaEstimada) });
    }
  } catch (e) {
    return error(e instanceof Error ? e.message : "No pude guardar.");
  }
  refrescar();
  if (!id) redirect(`/portal/admin/inversiones/${nuevoId}?nuevo=1`);
  return ok("Expediente guardado.");
}

/** Plan de pagos opcional al abrir el expediente: pago inicial, mensualidades y saldo a la entrega. */
function planDePagos(fd: FormData, total: number, inicio: string | null, entrega: string | null): Omit<Pago, "id">[] {
  if (fd.get("plan") !== "on" || total <= 0) return [];
  const inicialPct = Math.max(0, Math.min(100, num(fd, "planInicialPct") ?? 30));
  const n = Math.max(0, Math.min(120, Math.round(num(fd, "planMensualidades") ?? 0)));
  const mensPct = n > 0 ? Math.max(0, Math.min(100 - inicialPct, num(fd, "planMensualidadesPct") ?? 30)) : 0;
  const primera = fecha(fd, "planPrimera");
  const marcarPasados = fd.get("planPagados") === "on";
  const hoy = new Date().toISOString().slice(0, 10);
  const estado = (f: string | null) => (marcarPasados && f && f < hoy ? "pagado" : "pendiente") as Pago["estado"];
  const pagos: Omit<Pago, "id">[] = [];
  const redondear = (v: number) => Math.round(v * 100) / 100;
  if (inicialPct > 0) {
    const f = inicio || hoy;
    pagos.push({ concepto: "Enganche", monto: redondear((total * inicialPct) / 100), fechaProgramada: f, fechaPagado: estado(f) === "pagado" ? f : null, estado: estado(f) });
  }
  if (n > 0 && mensPct > 0) {
    const monto = redondear((total * mensPct) / 100 / n);
    const base = primera ? new Date(`${primera}T12:00:00Z`) : new Date();
    for (let i = 0; i < n; i++) {
      const d = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + i, base.getUTCDate(), 12));
      const f = d.toISOString().slice(0, 10);
      pagos.push({ concepto: `Mensualidad ${i + 1} de ${n}`, monto, fechaProgramada: f, fechaPagado: estado(f) === "pagado" ? f : null, estado: estado(f) });
    }
  }
  const resto = redondear(total - pagos.reduce((s, p) => s + p.monto, 0));
  if (resto > 0.5) pagos.push({ concepto: "Saldo contra entrega", monto: resto, fechaProgramada: entrega, fechaPagado: null, estado: "pendiente" });
  return pagos;
}

export async function guardarEtapa(fd: FormData) {
  const { store } = await requerirAdmin();
  const inversionId = txt(fd, "inversionId", 60);
  const titulo = txt(fd, "titulo", 120);
  if (!inversionId || !titulo) return;
  await store.guardarEtapa({
    id: txt(fd, "id", 60) || undefined,
    inversionId,
    orden: Math.round(num(fd, "orden") ?? 1),
    titulo,
    descripcion: largo(fd, "descripcion", 600),
    estado: uno(txt(fd, "estado", 12), ["pendiente", "en_curso", "completada"] as const, "pendiente") as EstadoEtapa,
    fecha: fecha(fd, "fecha"),
  });
  refrescar();
}

export async function guardarAvance(fd: FormData) {
  const { store } = await requerirAdmin();
  const inv = await store.inversion(txt(fd, "inversionId", 60));
  if (!inv) return;
  await store.guardarInversion({
    id: inv.id,
    miembroId: inv.miembroId,
    tipo: inv.tipo,
    nombre: inv.nombre,
    proyecto: inv.proyecto,
    ubicacion: inv.ubicacion,
    contraparte: inv.contraparte,
    moneda: inv.moneda,
    montoTotal: inv.montoTotal,
    avanceObra: Math.max(0, Math.min(100, Math.round(num(fd, "avanceObra") ?? inv.avanceObra))),
    fechaInicio: inv.fechaInicio,
    entregaEstimada: inv.entregaEstimada,
    valorEstimado: inv.valorEstimado,
    rendimientoEstimado: inv.rendimientoEstimado,
    enlaceObra: inv.enlaceObra,
    estado: inv.estado,
    resumen: inv.resumen,
  });
  refrescar();
}

export async function agregarNota(_prev: ResultadoAccion | undefined, fd: FormData): Promise<ResultadoAccion> {
  const { store, yo } = await requerirAdmin();
  const titulo = txt(fd, "titulo", 160);
  const cuerpo = largo(fd, "cuerpo", 3000);
  if (titulo.length < 3) return error("Escribe un título para la nota.");
  if (cuerpo.length < 3) return error("Escribe qué pasó: es lo que leerá el miembro.");
  const fotoTxt = txt(fd, "fotoUrl", 800);
  if (fotoTxt && !/^https?:\/\//i.test(fotoTxt)) return error("La foto debe ser un enlace que empiece con https://");
  await store.agregarNota({
    inversionId: txt(fd, "inversionId", 60),
    autor: txt(fd, "autor", 120) || yo.nombre,
    titulo,
    cuerpo,
    tipo: uno(txt(fd, "tipo", 12), ["avance", "pago", "legal", "documento", "general"] as const, "avance") as TipoNota,
    fotoUrl: fotoTxt || null,
  });
  refrescar();
  return ok("Nota publicada. El miembro ya la ve en su expediente.");
}

export async function agregarDocumento(_prev: ResultadoAccion | undefined, fd: FormData): Promise<ResultadoAccion> {
  const { store } = await requerirAdmin();
  const nombre = txt(fd, "nombre", 160);
  const enlace = url(fd, "url");
  if (nombre.length < 3) return error("Escribe el nombre del documento.");
  if (txt(fd, "url", 800) && !enlace) return error("El enlace debe empezar con https://");
  await store.agregarDocumento({
    inversionId: txt(fd, "inversionId", 60),
    nombre,
    categoria: uno(txt(fd, "categoria", 12), ["contrato", "recibo", "legal", "avaluo", "escritura", "foto", "otro"] as const, "otro") as CategoriaDocumento,
    url: enlace,
    verificado: fd.get("verificado") === "on",
  });
  refrescar();
  return ok("Documento agregado.");
}

export async function guardarPago(fd: FormData) {
  const { store } = await requerirAdmin();
  const inversionId = txt(fd, "inversionId", 60);
  const concepto = txt(fd, "concepto", 140);
  if (!inversionId || !concepto) return;
  const pagado = fd.get("estado") === "pagado";
  await store.guardarPago({
    id: txt(fd, "id", 60) || undefined,
    inversionId,
    concepto,
    monto: Math.max(0, num(fd, "monto") ?? 0),
    fechaProgramada: fecha(fd, "fechaProgramada"),
    fechaPagado: pagado ? fecha(fd, "fechaPagado") || new Date().toISOString().slice(0, 10) : null,
    estado: pagado ? "pagado" : "pendiente",
  });
  refrescar();
}

export async function borrar(fd: FormData) {
  const { store } = await requerirAdmin();
  const tabla = uno(txt(fd, "tabla", 12), ["etapa", "nota", "documento", "pago", "inversion", "miembro"] as const, "nota") as TablaBorrable;
  const id = txt(fd, "id", 60);
  const volver = txt(fd, "volver", 200);
  if (!id) return;
  await store.borrar(tabla, id);
  refrescar();
  if (volver.startsWith("/portal/")) redirect(volver);
}
