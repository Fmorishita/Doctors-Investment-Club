// Datos de ejemplo del modo demostración. Todo es ficticio y las fechas se calculan
// respecto a hoy, para que la demostración siempre se vea al día.
import { PLANTILLAS } from "./copy";
import type { Documento, EstadoEtapa, EstadoMiembro, Inversion, Miembro, Nota, Pago, TipoInversion } from "./types";

const DIA = 86_400_000;

function iso(d: Date) {
  return d.toISOString().slice(0, 10);
}
function diasAtras(n: number) {
  return iso(new Date(Date.now() - n * DIA));
}
function momentoAtras(n: number, hora = 17) {
  const d = new Date(Date.now() - n * DIA);
  d.setUTCHours(hora, 20, 0, 0);
  return d.toISOString();
}
/** Día fijo del mes, desplazado `offset` meses respecto al mes actual. */
function diaDelMes(offset: number, dia = 15) {
  const now = new Date();
  return iso(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, dia, 12)));
}

type M = [id: string, titulo: string, nombre: string, especialidad: string, ciudad: string, estado: EstadoMiembro, invitadoPor: string | null, diasAntes: number];

const PERSONAS: M[] = [
  ["m-ana", "Dra.", "Ana Lucía Ruiz", "Ginecología y obstetricia", "Tijuana", "miembro", null, 272],
  ["m-rafael", "Dr.", "Rafael Ortega", "Cirugía plástica", "Tijuana", "miembro", null, 300],
  ["m-lucia", "Dra.", "Lucía Navarro", "Odontología", "Mexicali", "miembro", null, 290],
  ["m-hector", "Dr.", "Héctor Salgado", "Ortopedia", "Ensenada", "miembro", null, 260],
  ["m-mariana", "Dra.", "Mariana Quiroz", "Dermatología", "Tijuana", "consulta", null, 20],
  ["m-carlos", "Dr.", "Carlos Mendoza", "Cardiología", "Tijuana", "miembro", "m-ana", 210],
  ["m-sofia", "Dra.", "Sofía Valdez", "Pediatría", "Rosarito", "miembro", "m-ana", 160],
  ["m-jorge", "Dr.", "Jorge Ibarra", "Anestesiología", "Tijuana", "consulta", "m-ana", 12],
  ["m-paola", "Dra.", "Paola Esquivel", "Cirugía bariátrica", "Tijuana", "miembro", "m-rafael", 240],
  ["m-ivan", "Dr.", "Iván Robles", "Otorrinolaringología", "Tijuana", "miembro", "m-rafael", 200],
  ["m-daniela", "Dra.", "Daniela Fuentes", "Oftalmología", "San Diego", "invitado", "m-rafael", 9],
  ["m-tomas", "Dr.", "Tomás Beltrán", "Urología", "Tijuana", "miembro", "m-rafael", 150],
  ["m-gabriel", "Dr.", "Gabriel Soto", "Endodoncia", "Mexicali", "miembro", "m-lucia", 220],
  ["m-renata", "Dra.", "Renata Lugo", "Ortodoncia", "Mexicali", "consulta", "m-lucia", 15],
  ["m-emilio", "Dr.", "Emilio Cárdenas", "Medicina del deporte", "Ensenada", "miembro", "m-hector", 130],
  ["m-ernesto", "Dr.", "Ernesto Pineda", "Cardiología intervencionista", "Tijuana", "miembro", "m-carlos", 110],
  ["m-valeria", "Dra.", "Valeria Montes", "Medicina interna", "Tijuana", "invitado", "m-carlos", 6],
  ["m-andrea", "Dra.", "Andrea Cisneros", "Neonatología", "Tijuana", "consulta", "m-sofia", 25],
  ["m-luis", "Dr.", "Luis Arce", "Cirugía general", "Tijuana", "miembro", "m-paola", 120],
  ["m-fernanda", "Dra.", "Fernanda Ríos", "Nutriología clínica", "Tijuana", "miembro", "m-paola", 95],
  ["m-ricardo", "Dr.", "Ricardo Vela", "Neurología", "Tijuana", "invitado", "m-ivan", 4],
  ["m-monica", "Dra.", "Mónica Treviño", "Periodoncia", "Mexicali", "miembro", "m-gabriel", 140],
  ["m-alberto", "Dr.", "Alberto Garza", "Nefrología", "Tijuana", "consulta", "m-tomas", 18],
  ["m-diego", "Dr.", "Diego Lara", "Electrofisiología", "Tijuana", "consulta", "m-ernesto", 10],
  ["m-camila", "Dra.", "Camila Duarte", "Cirugía vascular", "Tijuana", "invitado", "m-luis", 3],
  ["m-sergio", "Dr.", "Sergio Hidalgo", "Gastroenterología", "Ensenada", "miembro", "m-emilio", 80],
];

function slug(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z]+/g, ".").replace(/^\.|\.$/g, "");
}

export const DEMO_CUENTAS = {
  miembro: { id: "m-ana", correo: "ana.ruiz@demo.mx" },
  admin: { id: "m-fran", correo: "fran@demo.mx" },
  password: "demo2026",
};

function miembros(): Miembro[] {
  const lista: Miembro[] = PERSONAS.map(([id, titulo, nombre, especialidad, ciudad, estado, invitadoPor, dias]) => ({
    id,
    creadoEn: momentoAtras(dias, 15),
    nombre,
    titulo,
    especialidad,
    ciudad,
    correo: id === "m-ana" ? DEMO_CUENTAS.miembro.correo : `${slug(nombre.split(" ")[0])}.${slug(nombre.split(" ").slice(-1)[0])}@demo.mx`,
    whatsapp: `52664${String(1000000 + Math.abs(hash(id)) % 8999999).padStart(7, "0")}`,
    rol: "miembro",
    estado,
    invitadoPor,
    codigo: `${slug(nombre.split(" ")[0]).toUpperCase().slice(0, 6)}-${(Math.abs(hash(id)) % 46656).toString(36).toUpperCase().padStart(3, "7")}`,
    notasAdmin: "",
    tieneCuenta: estado === "miembro",
    ultimoAcceso: estado === "miembro" ? momentoAtras(Math.abs(hash(id)) % 9, 3) : null,
  }));
  lista.unshift({
    id: "m-fran",
    creadoEn: momentoAtras(320),
    nombre: "Fran Morishita",
    titulo: "",
    especialidad: "Anfitrión del club",
    ciudad: "Baja California",
    correo: DEMO_CUENTAS.admin.correo,
    whatsapp: "5216462563006",
    rol: "admin",
    estado: "miembro",
    invitadoPor: null,
    codigo: "FRAN-DIC",
    notasAdmin: "",
    tieneCuenta: true,
    ultimoAcceso: momentoAtras(0, 2),
  });
  return lista;
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

let seq = 0;
const nid = (p: string) => `${p}-${++seq}`;

function etapasDe(tipo: TipoInversion, completadas: number, enCurso: boolean, fechas: (string | null)[] = []) {
  return PLANTILLAS[tipo].map((e, i) => ({
    id: nid("et"),
    orden: i + 1,
    titulo: e.titulo,
    descripcion: e.descripcion,
    estado: (i < completadas ? "completada" : i === completadas && enCurso ? "en_curso" : "pendiente") as EstadoEtapa,
    fecha: fechas[i] ?? null,
  }));
}

function nota(diasAntes: number, tipo: Nota["tipo"], titulo: string, cuerpo: string, autor = "Fran Morishita"): Nota {
  return { id: nid("nt"), creadoEn: momentoAtras(diasAntes), autor, titulo, cuerpo, tipo, fotoUrl: null };
}

function doc(diasAntes: number, nombre: string, categoria: Documento["categoria"], verificado = false): Documento {
  return { id: nid("dc"), creadoEn: momentoAtras(diasAntes, 18), nombre, categoria, url: "", verificado };
}

function pago(concepto: string, monto: number, fechaProgramada: string | null, pagado: boolean): Pago {
  return { id: nid("pg"), concepto, monto, fechaProgramada, fechaPagado: pagado ? fechaProgramada : null, estado: pagado ? "pagado" : "pendiente" };
}

/** Mensualidades el día 15: `desde` meses relativos al actual; las pasadas quedan pagadas. */
function mensualidades(n: number, desde: number, monto: number, pagarHastaHoy = true, saltar: number[] = []) {
  const hoy = iso(new Date());
  return Array.from({ length: n }, (_, i) => {
    const f = diaDelMes(desde + i);
    const pagado = pagarHastaHoy && f < hoy && !saltar.includes(i + 1);
    return pago(`Mensualidad ${i + 1} de ${n}`, monto, f, pagado);
  });
}

function inversiones(): Inversion[] {
  const lista: Inversion[] = [];

  // ---- Expediente principal de la demostración: Dra. Ana Lucía Ruiz ----
  lista.push({
    id: "inv-ana-casa",
    miembroId: "m-ana",
    creadoEn: momentoAtras(272),
    tipo: "casa",
    nombre: "Casa 12 · Bosques del Pacífico",
    proyecto: "Bosques del Pacífico",
    ubicacion: "El Sauzal, Ensenada, B.C.",
    contraparte: "Desarrolladora Cañada Azul",
    moneda: "MXN",
    montoTotal: 4_800_000,
    avanceObra: 62,
    fechaInicio: diasAtras(266),
    entregaEstimada: diaDelMes(6, 30),
    valorEstimado: 5_380_000,
    rendimientoEstimado: "Plusvalía estimada de 10 a 16% al momento de la entrega, según precios actuales de la zona.",
    estado: "activa",
    resumen:
      "Casa de 3 recámaras y 186 m² con vista al mar. Enganche de 30%, 12 mensualidades durante la obra y 40% a la entrega, con recursos propios o crédito.",
    etapas: etapasDe("casa", 3, true, [diasAtras(272), diasAtras(266), diasAtras(250), null, diaDelMes(6, 30), null]),
    notas: [
      nota(3, "avance", "Se coló la losa de azotea de tu casa", "La estructura de la casa 12 quedó completa esta semana. Siguen muros interiores e instalaciones eléctricas. La obra va dentro del calendario y la entrega se mantiene para el próximo verano."),
      nota(26, "pago", "Recibimos tu mensualidad de noviembre", "El desarrollador confirmó tu pago. Ya aparece en tus pagos y el recibo está en Estudios y documentos."),
      nota(46, "avance", "Visita a obra con el grupo", "Fuimos nueve miembros a recorrer Bosques del Pacífico con el arquitecto del desarrollo. Revisamos tu casa por dentro: muros de planta baja terminados y cimbra lista para la losa."),
      nota(100, "documento", "Licencia de construcción revisada", "Nuestro abogado revisó la licencia vigente del desarrollo. La subimos a tus documentos para que la tengas a la mano."),
      nota(250, "general", "Bienvenida al club", "Quedó firmado tu contrato y recibido tu enganche. Desde hoy verás aquí cada avance de tu casa. Cualquier duda, escríbeme directo."),
    ],
    documentos: [
      doc(266, "Contrato de compraventa · Casa 12", "contrato", true),
      doc(272, "Recibo de apartado", "recibo"),
      doc(250, "Recibo de enganche", "recibo"),
      doc(100, "Licencia de construcción del desarrollo", "legal", true),
      doc(240, "Plano arquitectónico de la casa 12", "otro"),
      doc(26, "Recibo de mensualidad de noviembre", "recibo"),
    ],
    pagos: [
      pago("Apartado", 50_000, diasAtras(272), true),
      pago("Enganche", 1_390_000, diasAtras(250), true),
      ...mensualidades(12, -7, 120_000),
      pago("Saldo contra entrega (40%)", 1_920_000, diaDelMes(6, 30), false),
    ],
  });

  lista.push({
    id: "inv-ana-remate",
    miembroId: "m-ana",
    creadoEn: momentoAtras(160),
    tipo: "remate",
    nombre: "Casa en Playas de Tijuana",
    proyecto: "Cesión de derechos de crédito hipotecario",
    ubicacion: "Playas de Tijuana, B.C.",
    contraparte: "Arriaga y Asociados, abogados",
    moneda: "MXN",
    montoTotal: 1_450_000,
    avanceObra: 0,
    fechaInicio: diasAtras(152),
    entregaEstimada: diaDelMes(14, 28),
    valorEstimado: 2_650_000,
    rendimientoEstimado: "Rendimiento bruto estimado de 45 a 60% en 18 a 30 meses, según la duración del juicio.",
    estado: "activa",
    resumen:
      "Compraste con descuento los derechos de un crédito hipotecario vencido. Al terminar el juicio, la casa se adjudica a tu nombre para venderla o rentarla. Precio de compra: 47% del valor comercial estimado.",
    etapas: etapasDe("remate", 3, true, [diasAtras(170), diasAtras(158), diasAtras(152), null, null, null, null, null]),
    notas: [
      nota(8, "legal", "El juzgado admitió la promoción para sentencia", "El despacho presentó la promoción y el juzgado la admitió. Lo siguiente es la audiencia, estimada para dentro de dos meses. Esta es la etapa más larga del proceso y va dentro de lo previsto.", "Lic. Marta Arriaga, despacho legal"),
      nota(58, "legal", "Se notificó al deudor", "El actuario confirmó la notificación. Con esto el juicio avanza a su siguiente fase. No hay nada que debas hacer por ahora."),
      nota(152, "documento", "Firmaste la cesión de derechos ante notario", "La escritura de cesión ya está en tus documentos. Desde hoy el crédito está a tu nombre y el despacho lleva el juicio."),
    ],
    documentos: [
      doc(158, "Dictamen legal del crédito", "legal", true),
      doc(152, "Escritura de cesión de derechos", "contrato", true),
      doc(160, "Avalúo comercial independiente", "avaluo", true),
      doc(152, "Recibo de pago de la cesión", "recibo"),
      doc(58, "Acuerdo de notificación del juzgado", "legal"),
    ],
    pagos: [
      pago("Precio de la cesión", 1_250_000, diasAtras(152), true),
      pago("Gastos notariales", 85_000, diasAtras(152), true),
      pago("Honorarios legales (anticipo)", 60_000, diasAtras(150), true),
      pago("Honorarios legales (sentencia)", 55_000, null, false),
    ],
  });

  // ---- Expedientes del resto de la red (para el panel de Fran) ----
  type Gen = [miembro: string, tipo: TipoInversion, nombre: string, proyecto: string, ubic: string, monto: number, completadas: number, obra: number, diasNota: number, moneda?: "MXN" | "USD", vencido?: boolean];
  const gen: Gen[] = [
    ["m-rafael", "departamento", "Depto. 804 · Torre Marea", "Torre Marea", "Rosarito, B.C.", 245_000, 3, 48, 5, "USD"],
    ["m-rafael", "remate", "Departamento en Zona Río", "Cesión de derechos", "Zona Río, Tijuana", 980_000, 4, 0, 12],
    ["m-lucia", "casa", "Casa 3 · Bosques del Pacífico", "Bosques del Pacífico", "El Sauzal, Ensenada", 4_650_000, 3, 62, 3],
    ["m-hector", "terreno", "Lote 21 · Viñedos del Valle", "Viñedos del Valle", "Valle de Guadalupe, B.C.", 1_250_000, 3, 35, 41],
    ["m-carlos", "departamento", "Depto. 1102 · Torre Marea", "Torre Marea", "Rosarito, B.C.", 268_000, 3, 48, 5, "USD"],
    ["m-sofia", "casa", "Casa 7 · Bosques del Pacífico", "Bosques del Pacífico", "El Sauzal, Ensenada", 4_700_000, 3, 62, 3, "MXN", true],
    ["m-paola", "remate", "Casa en Chapultepec", "Cesión de derechos", "Chapultepec, Tijuana", 1_620_000, 5, 0, 19],
    ["m-ivan", "departamento", "Depto. 605 · Torre Marea", "Torre Marea", "Rosarito, B.C.", 231_000, 3, 48, 5, "USD"],
    ["m-tomas", "terreno", "Lote 9 · Viñedos del Valle", "Viñedos del Valle", "Valle de Guadalupe, B.C.", 1_180_000, 2, 0, 33],
    ["m-gabriel", "casa", "Casa 15 · Bosques del Pacífico", "Bosques del Pacífico", "El Sauzal, Ensenada", 4_900_000, 2, 0, 15],
    ["m-emilio", "remate", "Casa en Valle Dorado", "Cesión de derechos", "Ensenada, B.C.", 1_050_000, 3, 0, 52],
    ["m-ernesto", "departamento", "Depto. 1405 · Torre Marea", "Torre Marea", "Rosarito, B.C.", 289_000, 2, 0, 9, "USD"],
    ["m-luis", "casa", "Casa 18 · Bosques del Pacífico", "Bosques del Pacífico", "El Sauzal, Ensenada", 4_850_000, 2, 0, 22],
    ["m-fernanda", "terreno", "Lote 4 · Viñedos del Valle", "Viñedos del Valle", "Valle de Guadalupe, B.C.", 1_090_000, 2, 0, 28],
    ["m-monica", "remate", "Casa en Cachanilla", "Cesión de derechos", "Mexicali, B.C.", 870_000, 6, 0, 7],
    ["m-sergio", "casa", "Casa 21 · Bosques del Pacífico", "Bosques del Pacífico", "El Sauzal, Ensenada", 4_950_000, 1, 0, 30],
  ];

  gen.forEach(([miembroId, tipo, nombre, proyecto, ubic, monto, completadas, obra, diasNota, moneda = "MXN", vencido = false], k) => {
    const esObra = tipo !== "remate";
    const enganche = Math.round(monto * 0.3);
    const mens = Math.round((monto * 0.3) / 12);
    const pagos: Pago[] =
      tipo === "remate"
        ? [pago("Precio de la cesión", Math.round(monto * 0.86), diasAtras(120 + k * 5), true), pago("Gastos notariales y legales", Math.round(monto * 0.14), diasAtras(118 + k * 5), true)]
        : completadas >= 3
          ? [pago("Enganche", enganche, diasAtras(200 + k * 3), true), ...mensualidades(12, -6, mens, true, vencido ? [6] : []), pago("Saldo contra entrega", monto - enganche - mens * 12, diaDelMes(7, 30), false)]
          : [pago("Apartado", Math.round(monto * 0.02), diasAtras(40 + k), true), pago("Enganche", enganche - Math.round(monto * 0.02), diaDelMes(1), false)];
    lista.push({
      id: `inv-${miembroId.slice(2)}-${k}`,
      miembroId,
      creadoEn: momentoAtras(150 + k * 4),
      tipo,
      nombre,
      proyecto,
      ubicacion: ubic,
      contraparte: tipo === "remate" ? "Arriaga y Asociados, abogados" : proyecto === "Torre Marea" ? "Grupo Litoral" : proyecto === "Viñedos del Valle" ? "Tierra de Valle Desarrollos" : "Desarrolladora Cañada Azul",
      moneda,
      montoTotal: monto,
      avanceObra: esObra ? obra : 0,
      fechaInicio: diasAtras(150 + k * 4),
      entregaEstimada: diaDelMes(tipo === "remate" ? 12 : 7, 28),
      valorEstimado: Math.round(monto * (tipo === "remate" ? 1.8 : 1.12)),
      rendimientoEstimado: tipo === "remate" ? "Rendimiento bruto estimado de 40 a 60% al concluir." : "Plusvalía estimada de 10 a 15% a la entrega.",
      estado: "activa",
      resumen: "",
      etapas: etapasDe(tipo, completadas, true),
      notas: [nota(diasNota, tipo === "remate" ? "legal" : "avance", tipo === "remate" ? "Actualización del juicio" : "Avance de obra del mes", tipo === "remate" ? "El despacho reporta que el expediente avanza según lo previsto." : `La obra va en ${obra}% y dentro del calendario.`)],
      documentos: [doc(140, tipo === "remate" ? "Escritura de cesión de derechos" : "Contrato de compraventa", "contrato", true)],
      pagos,
    });
  });

  return lista;
}

export function sembrarDemo() {
  seq = 0;
  return { miembros: miembros(), inversiones: inversiones() };
}
