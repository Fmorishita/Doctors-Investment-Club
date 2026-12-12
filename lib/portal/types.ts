// Modelo de datos del portal de miembros.

export type Rol = "miembro" | "admin";

/** Momento de la persona dentro del club (no es lo mismo que tener cuenta en el portal). */
export type EstadoMiembro = "invitado" | "consulta" | "miembro" | "pausado";

export type TipoInversion = "casa" | "departamento" | "terreno" | "remate";
export type EstadoInversion = "activa" | "entregada" | "liquidada" | "pausada";
export type EstadoEtapa = "pendiente" | "en_curso" | "completada";
export type Moneda = "MXN" | "USD";
export type TipoNota = "avance" | "pago" | "legal" | "documento" | "general";
export type CategoriaDocumento = "contrato" | "recibo" | "legal" | "avaluo" | "escritura" | "foto" | "otro";
export type EstadoPago = "pendiente" | "pagado" | "vencido";

export interface Miembro {
  id: string;
  creadoEn: string;
  nombre: string;
  titulo: string; // "Dr.", "Dra." o vacío
  especialidad: string;
  ciudad: string;
  correo: string;
  whatsapp: string;
  rol: Rol;
  estado: EstadoMiembro;
  invitadoPor: string | null;
  codigo: string;
  notasAdmin: string;
  tieneCuenta: boolean;
  ultimoAcceso: string | null;
}

export interface Etapa {
  id: string;
  orden: number;
  titulo: string;
  descripcion: string;
  estado: EstadoEtapa;
  fecha: string | null;
}

export interface Nota {
  id: string;
  creadoEn: string;
  autor: string;
  titulo: string;
  cuerpo: string;
  tipo: TipoNota;
  fotoUrl: string | null;
}

export interface Documento {
  id: string;
  creadoEn: string;
  nombre: string;
  categoria: CategoriaDocumento;
  url: string;
  verificado: boolean;
}

export interface Pago {
  id: string;
  concepto: string;
  monto: number;
  fechaProgramada: string | null;
  fechaPagado: string | null;
  /** "vencido" se calcula al leer: pendiente con fecha pasada. */
  estado: EstadoPago;
}

export interface Inversion {
  id: string;
  miembroId: string;
  creadoEn: string;
  tipo: TipoInversion;
  nombre: string;
  proyecto: string;
  ubicacion: string;
  contraparte: string; // desarrollador o despacho legal
  moneda: Moneda;
  montoTotal: number;
  avanceObra: number;
  fechaInicio: string | null;
  entregaEstimada: string | null;
  valorEstimado: number | null;
  rendimientoEstimado: string;
  /** Link privado al portal de obra en legacycapitalmx.com/mi-inversion/<código>, si lo hay. */
  enlaceObra?: string;
  estado: EstadoInversion;
  resumen: string;
  etapas: Etapa[];
  notas: Nota[];
  documentos: Documento[];
  pagos: Pago[];
}

/** Nodo mínimo para dibujar la red de referidos. */
export interface NodoRed {
  id: string;
  nombre: string;
  titulo: string;
  especialidad: string;
  ciudad: string;
  estado: EstadoMiembro;
  invitadoPor: string | null;
  creadoEn: string;
}

export interface Sesion {
  uid: string;
  rol: Rol;
  modo: "demo" | "real";
  exp: number;
}

export type ResultadoAccion = { ok: boolean; msg?: string; link?: string; ts?: number };
