import "server-only";
import type { Etapa, EstadoEtapa, Inversion, Miembro, NodoRed, Pago, Rol } from "./types";

export type CuentaAuth = { id: string; nombre: string; rol: Rol; passwordHash: string | null };

export type MiembroInput = {
  id?: string;
  nombre: string;
  titulo: string;
  especialidad: string;
  ciudad: string;
  correo: string;
  whatsapp: string;
  rol: Rol;
  estado: Miembro["estado"];
  invitadoPor: string | null;
  notasAdmin: string;
  codigo?: string;
};

export type InversionInput = Omit<Inversion, "id" | "creadoEn" | "etapas" | "notas" | "documentos" | "pagos"> & {
  id?: string;
  etapas?: { titulo: string; descripcion: string }[];
  pagos?: Omit<Pago, "id">[];
};

export type EtapaInput = { id?: string; inversionId: string; orden: number; titulo: string; descripcion: string; estado: EstadoEtapa; fecha: string | null };
export type NotaInput = { inversionId: string; autor: string; titulo: string; cuerpo: string; tipo: Inversion["notas"][number]["tipo"]; fotoUrl: string | null };
export type DocumentoInput = { inversionId: string; nombre: string; categoria: Inversion["documentos"][number]["categoria"]; url: string; verificado: boolean };
export type PagoInput = { id?: string; inversionId: string; concepto: string; monto: number; fechaProgramada: string | null; fechaPagado: string | null; estado: "pendiente" | "pagado" };
export type TablaBorrable = "etapa" | "nota" | "documento" | "pago" | "inversion" | "miembro";

/** Acceso a datos del portal. Hay dos implementaciones: demostración (memoria) y Supabase. */
export interface PortalStore {
  readonly modo: "demo" | "real";
  cuentaPorCorreo(correo: string): Promise<CuentaAuth | null>;
  cuentaPorActivacion(hash: string): Promise<{ id: string; nombre: string; titulo: string; correo: string } | null>;
  activarCuenta(id: string, hash: string, passwordHash: string): Promise<boolean>;
  registrarAcceso(id: string): Promise<void>;
  hayAdmin(): Promise<boolean>;

  miembro(id: string): Promise<Miembro | null>;
  miembros(): Promise<Miembro[]>;
  red(): Promise<NodoRed[]>;
  inversionesDe(miembroId: string): Promise<Inversion[]>;
  inversion(id: string): Promise<Inversion | null>;
  todasLasInversiones(): Promise<Inversion[]>;

  guardarMiembro(m: MiembroInput): Promise<string>;
  guardarActivacion(id: string, hash: string, expira: string): Promise<void>;
  guardarInversion(i: InversionInput): Promise<string>;
  guardarEtapa(e: EtapaInput): Promise<void>;
  agregarNota(n: NotaInput): Promise<void>;
  agregarDocumento(d: DocumentoInput): Promise<void>;
  guardarPago(p: PagoInput): Promise<void>;
  borrar(tabla: TablaBorrable, id: string): Promise<void>;
}

export function aNodo(m: Miembro): NodoRed {
  return {
    id: m.id,
    nombre: m.nombre,
    titulo: m.titulo,
    especialidad: m.especialidad,
    ciudad: m.ciudad,
    estado: m.estado,
    invitadoPor: m.invitadoPor,
    creadoEn: m.creadoEn,
  };
}

export function ordenarEtapas(etapas: Etapa[]) {
  return [...etapas].sort((a, b) => a.orden - b.orden);
}

let _store: Promise<PortalStore> | null = null;

export async function getStore(): Promise<PortalStore> {
  const { modoPortal } = await import("./config");
  const modo = modoPortal();
  if (modo === "off") throw new Error("El portal está apagado.");
  if (!_store) {
    _store = modo === "real"
      ? import("./store-supabase").then((m) => m.crearStoreSupabase())
      : import("./store-demo").then((m) => m.crearStoreDemo());
  }
  return _store;
}
