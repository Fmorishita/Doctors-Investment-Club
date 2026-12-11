// Vocabulario del portal: lenguaje claro, con el marco de un expediente médico.
import type { CategoriaDocumento, EstadoEtapa, EstadoMiembro, EstadoInversion, TipoInversion, TipoNota } from "./types";

export const TIPO: Record<TipoInversion, { label: string; corto: string; contraparte: string; fechaFin: string }> = {
  casa: { label: "Casa en preventa", corto: "Casa", contraparte: "Desarrollador", fechaFin: "Entrega estimada" },
  departamento: { label: "Departamento en preventa", corto: "Departamento", contraparte: "Desarrollador", fechaFin: "Entrega estimada" },
  terreno: { label: "Terreno", corto: "Terreno", contraparte: "Desarrollador", fechaFin: "Entrega estimada" },
  remate: { label: "Remate hipotecario", corto: "Remate", contraparte: "Despacho legal", fechaFin: "Cierre estimado" },
};

export const ESTADO_INVERSION: Record<EstadoInversion, string> = {
  activa: "En curso",
  entregada: "Entregada",
  liquidada: "Concluida",
  pausada: "En pausa",
};

export const ESTADO_ETAPA: Record<EstadoEtapa, string> = {
  pendiente: "Pendiente",
  en_curso: "En curso",
  completada: "Completada",
};

export const ESTADO_MIEMBRO: Record<EstadoMiembro, { label: string; detalle: string }> = {
  invitado: { label: "Invitado", detalle: "Recibió la invitación" },
  consulta: { label: "En consulta", detalle: "Tiene su consulta de admisión" },
  miembro: { label: "Miembro", detalle: "Ya invirtió con el club" },
  pausado: { label: "En pausa", detalle: "Sin actividad por ahora" },
};

export const TIPO_NOTA: Record<TipoNota, string> = {
  avance: "Avance",
  pago: "Pago",
  legal: "Legal",
  documento: "Documento",
  general: "Aviso",
};

export const CATEGORIA_DOC: Record<CategoriaDocumento, string> = {
  contrato: "Contrato",
  recibo: "Recibo",
  legal: "Legal",
  avaluo: "Avalúo",
  escritura: "Escritura",
  foto: "Fotos",
  otro: "Otro",
};

type Plantilla = { titulo: string; descripcion: string }[];

/** Etapas que se crean al abrir un expediente nuevo, según el tipo de inversión. */
export const PLANTILLAS: Record<TipoInversion, Plantilla> = {
  casa: [
    { titulo: "Apartado", descripcion: "Reservaste tu casa con el pago de apartado. El precio queda congelado." },
    { titulo: "Firma de contrato", descripcion: "Firmaste la compraventa directo con el desarrollador. El contrato está a tu nombre." },
    { titulo: "Enganche", descripcion: "Pagaste el enganche acordado. A partir de aquí corren tus mensualidades." },
    { titulo: "Construcción", descripcion: "El desarrollador construye tu casa. Te compartimos el avance con notas, fotos y visitas a obra." },
    { titulo: "Entrega de llaves", descripcion: "Revisamos contigo la casa terminada antes de que la recibas." },
    { titulo: "Escrituración", descripcion: "El notario inscribe la propiedad a tu nombre y recibes tus escrituras." },
  ],
  departamento: [
    { titulo: "Apartado", descripcion: "Reservaste tu departamento con el pago de apartado. El precio queda congelado." },
    { titulo: "Firma de contrato", descripcion: "Firmaste la compraventa directo con el desarrollador. El contrato está a tu nombre." },
    { titulo: "Enganche", descripcion: "Pagaste el enganche acordado. A partir de aquí corren tus mensualidades." },
    { titulo: "Construcción", descripcion: "El desarrollador construye la torre. Te compartimos el avance piso por piso." },
    { titulo: "Entrega de llaves", descripcion: "Revisamos contigo el departamento terminado antes de que lo recibas." },
    { titulo: "Escrituración", descripcion: "El notario inscribe la propiedad a tu nombre y recibes tus escrituras." },
  ],
  terreno: [
    { titulo: "Apartado", descripcion: "Reservaste tu lote con el pago de apartado." },
    { titulo: "Firma de contrato", descripcion: "Firmaste la compraventa directo con el desarrollador." },
    { titulo: "Pagos", descripcion: "Cubres el plan de pagos acordado. Cada pago queda registrado aquí." },
    { titulo: "Urbanización", descripcion: "El desarrollador introduce calles, agua y luz al fraccionamiento." },
    { titulo: "Entrega del lote", descripcion: "Recorremos contigo el lote ya urbanizado y te lo entregan." },
    { titulo: "Escrituración", descripcion: "El notario inscribe el terreno a tu nombre." },
  ],
  remate: [
    { titulo: "Selección del activo", descripcion: "Revisamos el crédito vencido, el inmueble y su zona antes de presentártelo." },
    { titulo: "Diagnóstico legal", descripcion: "Un abogado revisa el juicio, los gravámenes y el avalúo. Te entregamos el dictamen por escrito." },
    { titulo: "Cesión de derechos", descripcion: "Firmas ante notario la compra de los derechos del crédito, a tu nombre." },
    { titulo: "Juicio en curso", descripcion: "El abogado da seguimiento al juicio hasta la sentencia. Es la etapa más larga y la más vigilada." },
    { titulo: "Adjudicación", descripcion: "El juzgado adjudica el inmueble a tu favor." },
    { titulo: "Escrituración", descripcion: "Se inscribe la escritura en el Registro Público a tu nombre." },
    { titulo: "Posesión", descripcion: "Recibes físicamente el inmueble y lo preparamos para venta o renta." },
    { titulo: "Venta o renta", descripcion: "Se vende o se renta el inmueble y se liquida tu rendimiento." },
  ],
};

/** Riesgos explicados sin rodeos: la transparencia es lo que da confianza. */
export const RIESGOS: Record<TipoInversion, { riesgo: string; cuidado: string }[]> = {
  casa: [
    { riesgo: "Retraso en la obra", cuidado: "Elegimos desarrolladores con entregas comprobadas y te avisamos de cualquier cambio de calendario." },
    { riesgo: "Que el desarrollador no cumpla", cuidado: "Licencias revisadas por abogado antes de presentarte el proyecto, y contrato a tu nombre." },
    { riesgo: "Que la plusvalía sea menor", cuidado: "Comparamos precios de la zona y te mostramos escenarios conservadores, no solo optimistas." },
  ],
  departamento: [
    { riesgo: "Retraso en la obra", cuidado: "Elegimos desarrolladores con entregas comprobadas y te avisamos de cualquier cambio de calendario." },
    { riesgo: "Que el desarrollador no cumpla", cuidado: "Licencias revisadas por abogado antes de presentarte el proyecto, y contrato a tu nombre." },
    { riesgo: "Que la plusvalía sea menor", cuidado: "Comparamos precios de la zona y te mostramos escenarios conservadores, no solo optimistas." },
  ],
  terreno: [
    { riesgo: "Retraso en la urbanización", cuidado: "Revisamos permisos y calendario del desarrollador, y te informamos cada avance." },
    { riesgo: "Problemas de propiedad", cuidado: "El abogado revisa el título y la libertad de gravámenes antes de que firmes." },
  ],
  remate: [
    { riesgo: "Que el juicio tarde más", cuidado: "Trabajamos con plazos conservadores y el abogado reporta el estado del expediente cada mes." },
    { riesgo: "Que el inmueble esté ocupado", cuidado: "La posesión se gestiona por vía judicial y el presupuesto ya contempla esos gastos." },
    { riesgo: "Que el valor de venta sea menor", cuidado: "Avalúo comercial independiente y precio de compra muy por debajo del valor estimado." },
  ],
};

/** Fases de obra para el dibujo "tu casa, piso por piso". */
export const FASES_OBRA = [
  { nombre: "Cimentación", hasta: 15 },
  { nombre: "Estructura", hasta: 40 },
  { nombre: "Muros", hasta: 60 },
  { nombre: "Instalaciones", hasta: 80 },
  { nombre: "Acabados", hasta: 100 },
];

export const RANGOS = [
  { id: "member", nombre: "Member", min: 0, req: "Al invertir", premio: "Todos los beneficios del club." },
  { id: "fellow", nombre: "Fellow", min: 2, req: "2 colegas", premio: "Cena de maridaje en Valle de Guadalupe." },
  { id: "attending", nombre: "Attending", min: 5, req: "5 colegas", premio: "Proyectos exclusivos y un fin de semana en un desarrollo." },
  { id: "embajador", nombre: "Embajador", min: 10, req: "10 colegas", premio: "Asiento en el consejo y anfitrión de cenas en tu ciudad." },
  { id: "chief", nombre: "Chief", min: 20, req: "20 colegas o más", premio: "Viaje anual del club y tu nombre en el muro de fundadores." },
] as const;

export function rangoPara(colegasMiembros: number) {
  let idx = 0;
  RANGOS.forEach((r, i) => {
    if (colegasMiembros >= r.min) idx = i;
  });
  const actual = RANGOS[idx];
  const siguiente = RANGOS[idx + 1] || null;
  return { idx, actual, siguiente, faltan: siguiente ? siguiente.min - colegasMiembros : 0 };
}

export const GLOSARIO: { termino: string; definicion: string }[] = [
  { termino: "Apartado", definicion: "Pago inicial que reserva el inmueble a tu nombre y congela su precio mientras se firma el contrato." },
  { termino: "Enganche", definicion: "La parte del precio que se paga al inicio. El resto se cubre en mensualidades o a la entrega." },
  { termino: "Preventa", definicion: "Comprar antes de que el inmueble esté terminado. Suele tener el mejor precio porque el desarrollador aún construye." },
  { termino: "Plusvalía", definicion: "Cuánto sube el valor de un inmueble con el tiempo. Es la evolución favorable de tu inversión, nunca una promesa." },
  { termino: "Avalúo", definicion: "El estudio de laboratorio del inmueble: un perito certificado mide su valor real con un método formal." },
  { termino: "Diagnóstico legal", definicion: "Como los estudios preoperatorios: revisamos juicio, deudas y gravámenes antes de que inviertas un peso." },
  { termino: "Gravamen", definicion: "Una carga sobre el inmueble, como una hipoteca o un embargo. Antes de comprar debe estar liberado o resuelto." },
  { termino: "Remate hipotecario", definicion: "Comprar a descuento los derechos de un crédito hipotecario vencido. Al terminar el juicio, el inmueble se adjudica a tu favor." },
  { termino: "Cesión de derechos", definicion: "El contrato, firmado ante notario, con el que el banco o el fondo te transfiere los derechos del crédito." },
  { termino: "Adjudicación", definicion: "La resolución del juzgado que reconoce que el inmueble ahora es tuyo." },
  { termino: "Escrituración", definicion: "El trámite ante notario que inscribe la propiedad a tu nombre en el Registro Público." },
  { termino: "Fideicomiso", definicion: "Figura bancaria con la que un extranjero puede comprar en zona costera de México con plena seguridad jurídica." },
  { termino: "Rendimiento estimado", definicion: "Un cálculo de lo que podría ganar tu inversión con supuestos conservadores. Es un pronóstico, no una garantía." },
];

export const AVISO_LEGAL =
  "Doctors Investing Club es una comunidad educativa y de networking. No administra dinero ni garantiza rendimientos: cada compra es directa entre tú y el desarrollador o la contraparte, con contrato a tu nombre. Las cifras estimadas son pronósticos, no promesas.";
