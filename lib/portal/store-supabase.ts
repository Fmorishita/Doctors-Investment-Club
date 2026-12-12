import "server-only";
import { codigoInvitacion } from "./crypto";
import type { PortalStore } from "./store";
import type { Documento, Etapa, Inversion, Miembro, NodoRed, Nota, Pago } from "./types";

type Fila = Record<string, unknown>;

const s = (v: unknown) => (v == null ? "" : String(v));
const n = (v: unknown) => (v == null || v === "" ? 0 : Number(v));
const nn = (v: unknown) => (v == null || v === "" ? null : Number(v));
const d = (v: unknown) => (v == null || v === "" ? null : String(v).slice(0, 10));

async function rpc<T>(op: string, args: Record<string, unknown> = {}): Promise<T> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  const secret = process.env.DIC_RPC_SECRET;
  if (!url || !key || !secret) throw new Error("Faltan las variables de Supabase para el portal.");
  const res = await fetch(`${url}/rest/v1/rpc/portal_rpc`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_secret: secret, p_op: op, p_args: args }),
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  });
  if (!res.ok) {
    const txt = await res.text();
    let msg = txt;
    try {
      msg = (JSON.parse(txt) as { message?: string }).message || txt;
    } catch {}
    const err = new Error(msg.slice(0, 300));
    (err as Error & { status?: number }).status = res.status;
    throw err;
  }
  return (await res.json()) as T;
}

function miembro(f: Fila): Miembro {
  return {
    id: s(f.id),
    creadoEn: s(f.creado_en),
    nombre: s(f.nombre),
    titulo: s(f.titulo),
    especialidad: s(f.especialidad),
    ciudad: s(f.ciudad),
    correo: s(f.correo),
    whatsapp: s(f.whatsapp),
    rol: f.rol === "admin" ? "admin" : "miembro",
    estado: (s(f.estado) || "invitado") as Miembro["estado"],
    invitadoPor: f.invitado_por ? s(f.invitado_por) : null,
    codigo: s(f.codigo),
    notasAdmin: s(f.notas_admin),
    tieneCuenta: Boolean(f.tiene_cuenta),
    ultimoAcceso: f.ultimo_acceso ? s(f.ultimo_acceso) : null,
  };
}

function inversion(f: Fila): Inversion {
  return {
    id: s(f.id),
    miembroId: s(f.miembro_id),
    creadoEn: s(f.creado_en),
    tipo: s(f.tipo) as Inversion["tipo"],
    nombre: s(f.nombre),
    proyecto: s(f.proyecto),
    ubicacion: s(f.ubicacion),
    contraparte: s(f.contraparte),
    moneda: f.moneda === "USD" ? "USD" : "MXN",
    montoTotal: n(f.monto_total),
    avanceObra: n(f.avance_obra),
    fechaInicio: d(f.fecha_inicio),
    entregaEstimada: d(f.entrega_estimada),
    valorEstimado: nn(f.valor_estimado),
    rendimientoEstimado: s(f.rendimiento_estimado),
    enlaceObra: s(f.enlace_obra),
    estado: (s(f.estado) || "activa") as Inversion["estado"],
    resumen: s(f.resumen),
    etapas: ((f.etapas as Fila[]) || []).map(
      (e): Etapa => ({ id: s(e.id), orden: n(e.orden), titulo: s(e.titulo), descripcion: s(e.descripcion), estado: s(e.estado) as Etapa["estado"], fecha: d(e.fecha) }),
    ),
    notas: ((f.notas as Fila[]) || []).map(
      (x): Nota => ({ id: s(x.id), creadoEn: s(x.creado_en), autor: s(x.autor), titulo: s(x.titulo), cuerpo: s(x.cuerpo), tipo: s(x.tipo) as Nota["tipo"], fotoUrl: x.foto_url ? s(x.foto_url) : null }),
    ),
    documentos: ((f.documentos as Fila[]) || []).map(
      (x): Documento => ({ id: s(x.id), creadoEn: s(x.creado_en), nombre: s(x.nombre), categoria: s(x.categoria) as Documento["categoria"], url: s(x.url), verificado: Boolean(x.verificado) }),
    ),
    pagos: ((f.pagos as Fila[]) || []).map(
      (x): Pago => ({ id: s(x.id), concepto: s(x.concepto), monto: n(x.monto), fechaProgramada: d(x.fecha_programada), fechaPagado: d(x.fecha_pagado), estado: x.estado === "pagado" ? "pagado" : "pendiente" }),
    ),
  };
}

export function crearStoreSupabase(): PortalStore {
  return {
    modo: "real",

    async cuentaPorCorreo(correo) {
      const f = await rpc<Fila | null>("auth.por_correo", { correo });
      return f ? { id: s(f.id), nombre: s(f.nombre), rol: f.rol === "admin" ? "admin" : "miembro", passwordHash: f.password_hash ? s(f.password_hash) : null } : null;
    },
    async cuentaPorActivacion(hash) {
      const f = await rpc<Fila | null>("auth.por_activacion", { hash });
      return f ? { id: s(f.id), nombre: s(f.nombre), titulo: s(f.titulo), correo: s(f.correo) } : null;
    },
    async activarCuenta(id, hash, passwordHash) {
      const r = await rpc<{ ok: boolean }>("auth.activar", { id, hash, password_hash: passwordHash });
      return Boolean(r?.ok);
    },
    async registrarAcceso(id) {
      await rpc("auth.acceso", { id });
    },
    async hayAdmin() {
      const r = await rpc<{ ok: boolean }>("auth.hay_admin");
      return Boolean(r?.ok);
    },

    async miembro(id) {
      const f = await rpc<Fila | null>("miembro.uno", { id });
      return f ? miembro(f) : null;
    },
    async miembros() {
      return (await rpc<Fila[]>("miembros.todos")).map(miembro);
    },
    async red() {
      return (await rpc<Fila[]>("red.todos")).map(
        (f): NodoRed => ({
          id: s(f.id),
          nombre: s(f.nombre),
          titulo: s(f.titulo),
          especialidad: s(f.especialidad),
          ciudad: s(f.ciudad),
          estado: s(f.estado) as NodoRed["estado"],
          invitadoPor: f.invitado_por ? s(f.invitado_por) : null,
          creadoEn: s(f.creado_en),
        }),
      );
    },
    async inversionesDe(miembroId) {
      return (await rpc<Fila[]>("inversiones.de", { miembro_id: miembroId })).map(inversion);
    },
    async inversion(id) {
      const f = await rpc<Fila | null>("inversion.una", { id });
      return f ? inversion(f) : null;
    },
    async todasLasInversiones() {
      return (await rpc<Fila[]>("inversiones.todas")).map(inversion);
    },

    async guardarMiembro(m) {
      const r = await rpc<{ id: string }>("admin.guardar_miembro", {
        id: m.id || "",
        nombre: m.nombre,
        titulo: m.titulo,
        especialidad: m.especialidad,
        ciudad: m.ciudad,
        correo: m.correo,
        whatsapp: m.whatsapp,
        rol: m.rol,
        estado: m.estado,
        invitado_por: m.invitadoPor || "",
        notas_admin: m.notasAdmin,
        codigo: m.codigo || codigoInvitacion(m.nombre),
      });
      return r.id;
    },
    async guardarActivacion(id, hash, expira) {
      await rpc("admin.activacion", { id, hash, expira });
    },
    async guardarInversion(i) {
      const r = await rpc<{ id: string }>("admin.guardar_inversion", {
        id: i.id || "",
        miembro_id: i.miembroId,
        tipo: i.tipo,
        nombre: i.nombre,
        proyecto: i.proyecto,
        ubicacion: i.ubicacion,
        contraparte: i.contraparte,
        moneda: i.moneda,
        monto_total: i.montoTotal,
        avance_obra: i.avanceObra,
        fecha_inicio: i.fechaInicio || "",
        entrega_estimada: i.entregaEstimada || "",
        valor_estimado: i.valorEstimado ?? "",
        rendimiento_estimado: i.rendimientoEstimado,
        ...(i.enlaceObra !== undefined ? { enlace_obra: i.enlaceObra } : {}),
        estado: i.estado,
        resumen: i.resumen,
        etapas: i.etapas || [],
        pagos: (i.pagos || []).map((p) => ({
          concepto: p.concepto,
          monto: p.monto,
          fecha_programada: p.fechaProgramada || "",
          fecha_pagado: p.fechaPagado || "",
          estado: p.estado === "pagado" ? "pagado" : "pendiente",
        })),
      });
      return r.id;
    },
    async guardarEtapa(e) {
      await rpc("admin.guardar_etapa", {
        id: e.id || "",
        inversion_id: e.inversionId,
        orden: e.orden,
        titulo: e.titulo,
        descripcion: e.descripcion,
        estado: e.estado,
        fecha: e.fecha || "",
      });
    },
    async agregarNota(x) {
      await rpc("admin.agregar_nota", { inversion_id: x.inversionId, autor: x.autor, titulo: x.titulo, cuerpo: x.cuerpo, tipo: x.tipo, foto_url: x.fotoUrl || "" });
    },
    async agregarDocumento(x) {
      await rpc("admin.agregar_documento", { inversion_id: x.inversionId, nombre: x.nombre, categoria: x.categoria, url: x.url, verificado: x.verificado });
    },
    async guardarPago(p) {
      await rpc("admin.guardar_pago", {
        id: p.id || "",
        inversion_id: p.inversionId,
        concepto: p.concepto,
        monto: p.monto,
        fecha_programada: p.fechaProgramada || "",
        fecha_pagado: p.fechaPagado || "",
        estado: p.estado,
      });
    },
    async borrar(tabla, id) {
      await rpc("admin.borrar", { tabla, id });
    },
  };
}
