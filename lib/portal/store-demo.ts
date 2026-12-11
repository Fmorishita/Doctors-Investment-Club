import "server-only";
import { randomUUID } from "node:crypto";
import { codigoInvitacion, hashPassword } from "./crypto";
import { DEMO_CUENTAS, sembrarDemo } from "./demo-data";
import { aNodo, type PortalStore } from "./store";
import type { Inversion, Miembro } from "./types";

type Estado = {
  miembros: Miembro[];
  inversiones: Inversion[];
  passwords: Map<string, string>;
  activaciones: Map<string, { id: string; expira: string }>;
};

const g = globalThis as unknown as { __dicPortalDemo?: Promise<Estado> };

async function estado(): Promise<Estado> {
  if (!g.__dicPortalDemo) {
    g.__dicPortalDemo = (async () => {
      const { miembros, inversiones } = sembrarDemo();
      const hash = await hashPassword(DEMO_CUENTAS.password);
      const passwords = new Map<string, string>();
      miembros.filter((m) => m.tieneCuenta).forEach((m) => passwords.set(m.id, hash));
      return { miembros, inversiones, passwords, activaciones: new Map() };
    })();
  }
  return g.__dicPortalDemo;
}

const copia = <T,>(v: T): T => structuredClone(v);

export function crearStoreDemo(): PortalStore {
  return {
    modo: "demo",

    async cuentaPorCorreo(correo) {
      const s = await estado();
      const m = s.miembros.find((x) => x.correo.toLowerCase() === correo.trim().toLowerCase());
      if (!m) return null;
      return { id: m.id, nombre: m.nombre, rol: m.rol, passwordHash: s.passwords.get(m.id) || null };
    },

    async cuentaPorActivacion(hash) {
      const s = await estado();
      const a = s.activaciones.get(hash);
      if (!a || a.expira < new Date().toISOString()) return null;
      const m = s.miembros.find((x) => x.id === a.id);
      return m ? { id: m.id, nombre: m.nombre, titulo: m.titulo, correo: m.correo } : null;
    },

    async activarCuenta(id, hash, passwordHash) {
      const s = await estado();
      const a = s.activaciones.get(hash);
      if (!a || a.id !== id || a.expira < new Date().toISOString()) return false;
      s.passwords.set(id, passwordHash);
      s.activaciones.delete(hash);
      const m = s.miembros.find((x) => x.id === id);
      if (m) m.tieneCuenta = true;
      return true;
    },

    async registrarAcceso(id) {
      const s = await estado();
      const m = s.miembros.find((x) => x.id === id);
      if (m) m.ultimoAcceso = new Date().toISOString();
    },

    async hayAdmin() {
      const s = await estado();
      return s.miembros.some((m) => m.rol === "admin" && s.passwords.has(m.id));
    },

    async miembro(id) {
      const s = await estado();
      const m = s.miembros.find((x) => x.id === id);
      return m ? copia(m) : null;
    },

    async miembros() {
      return copia((await estado()).miembros);
    },

    async red() {
      return (await estado()).miembros.filter((m) => m.rol !== "admin").map(aNodo);
    },

    async inversionesDe(miembroId) {
      return copia((await estado()).inversiones.filter((i) => i.miembroId === miembroId));
    },

    async inversion(id) {
      const i = (await estado()).inversiones.find((x) => x.id === id);
      return i ? copia(i) : null;
    },

    async todasLasInversiones() {
      return copia((await estado()).inversiones);
    },

    async guardarMiembro(input) {
      const s = await estado();
      if (input.correo && s.miembros.some((m) => m.id !== input.id && m.correo.toLowerCase() === input.correo.toLowerCase())) {
        throw new Error("Ya existe un miembro con ese correo.");
      }
      if (input.id) {
        const m = s.miembros.find((x) => x.id === input.id);
        if (!m) throw new Error("No encontré a ese miembro.");
        if (input.invitadoPor && desciendeDe(s.miembros, input.invitadoPor, input.id)) {
          throw new Error("No se puede: esa persona está en la red de este miembro.");
        }
        Object.assign(m, { ...input, codigo: m.codigo });
        return m.id;
      }
      const id = randomUUID();
      s.miembros.push({
        ...input,
        id,
        creadoEn: new Date().toISOString(),
        codigo: input.codigo || codigoInvitacion(input.nombre),
        tieneCuenta: false,
        ultimoAcceso: null,
      });
      return id;
    },

    async guardarActivacion(id, hash, expira) {
      const s = await estado();
      for (const [k, v] of s.activaciones) if (v.id === id) s.activaciones.delete(k);
      s.activaciones.set(hash, { id, expira });
    },

    async guardarInversion(input) {
      const s = await estado();
      const { etapas, pagos, ...datos } = input;
      if (input.id) {
        const inv = s.inversiones.find((x) => x.id === input.id);
        if (!inv) throw new Error("No encontré ese expediente.");
        Object.assign(inv, datos);
        return inv.id;
      }
      const id = randomUUID();
      s.inversiones.push({
        ...datos,
        id,
        creadoEn: new Date().toISOString(),
        etapas: (etapas || []).map((e, i) => ({ id: randomUUID(), orden: i + 1, titulo: e.titulo, descripcion: e.descripcion, estado: "pendiente", fecha: null })),
        notas: [],
        documentos: [],
        pagos: (pagos || []).map((p) => ({ ...p, id: randomUUID() })),
      });
      return id;
    },

    async guardarEtapa(e) {
      const inv = (await estado()).inversiones.find((x) => x.id === e.inversionId);
      if (!inv) throw new Error("No encontré ese expediente.");
      const actual = e.id ? inv.etapas.find((x) => x.id === e.id) : null;
      const datos = { orden: e.orden, titulo: e.titulo, descripcion: e.descripcion, estado: e.estado, fecha: e.fecha };
      if (actual) Object.assign(actual, datos);
      else inv.etapas.push({ id: randomUUID(), ...datos });
    },

    async agregarNota(n) {
      const inv = (await estado()).inversiones.find((x) => x.id === n.inversionId);
      if (!inv) throw new Error("No encontré ese expediente.");
      inv.notas.push({ id: randomUUID(), creadoEn: new Date().toISOString(), autor: n.autor, titulo: n.titulo, cuerpo: n.cuerpo, tipo: n.tipo, fotoUrl: n.fotoUrl });
    },

    async agregarDocumento(d) {
      const inv = (await estado()).inversiones.find((x) => x.id === d.inversionId);
      if (!inv) throw new Error("No encontré ese expediente.");
      inv.documentos.push({ id: randomUUID(), creadoEn: new Date().toISOString(), nombre: d.nombre, categoria: d.categoria, url: d.url, verificado: d.verificado });
    },

    async guardarPago(p) {
      const inv = (await estado()).inversiones.find((x) => x.id === p.inversionId);
      if (!inv) throw new Error("No encontré ese expediente.");
      const datos = { concepto: p.concepto, monto: p.monto, fechaProgramada: p.fechaProgramada, fechaPagado: p.fechaPagado, estado: p.estado };
      const actual = p.id ? inv.pagos.find((x) => x.id === p.id) : null;
      if (actual) Object.assign(actual, datos);
      else inv.pagos.push({ id: randomUUID(), ...datos });
    },

    async borrar(tabla, id) {
      const s = await estado();
      if (tabla === "miembro") {
        s.miembros.forEach((m) => {
          if (m.invitadoPor === id) m.invitadoPor = null;
        });
        s.miembros = s.miembros.filter((m) => m.id !== id);
        s.inversiones = s.inversiones.filter((i) => i.miembroId !== id);
        return;
      }
      if (tabla === "inversion") {
        s.inversiones = s.inversiones.filter((i) => i.id !== id);
        return;
      }
      for (const inv of s.inversiones) {
        if (tabla === "etapa") inv.etapas = inv.etapas.filter((x) => x.id !== id);
        if (tabla === "nota") inv.notas = inv.notas.filter((x) => x.id !== id);
        if (tabla === "documento") inv.documentos = inv.documentos.filter((x) => x.id !== id);
        if (tabla === "pago") inv.pagos = inv.pagos.filter((x) => x.id !== id);
      }
    },
  };
}

/** ¿`posible` está dentro de la red (descendientes) de `raiz`? Evita ciclos al asignar quién invitó a quién. */
function desciendeDe(miembros: Miembro[], posible: string, raiz: string) {
  if (posible === raiz) return true;
  const hijos = new Map<string, string[]>();
  miembros.forEach((m) => {
    if (m.invitadoPor) hijos.set(m.invitadoPor, [...(hijos.get(m.invitadoPor) || []), m.id]);
  });
  const pila = [...(hijos.get(raiz) || [])];
  while (pila.length) {
    const x = pila.pop()!;
    if (x === posible) return true;
    pila.push(...(hijos.get(x) || []));
  }
  return false;
}
