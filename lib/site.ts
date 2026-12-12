// Datos generales del sitio. Cambia aquí teléfono, URL y textos de contacto.

export const SITE = {
  name: "Doctors Investing Club",
  short: "Doc Investing Club",
  by: "by Legacy Capital",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://docinvestmentclub.vercel.app",
  whatsappNumber: "5216462563006",
  whatsappDisplay: "+52 646 256 3006",
  founders: 30,
  region: "Baja California",
};

export function waLink(text = "Hola Fran, soy médico y me interesa Doctors Investing Club. ¿Me cuentas cómo funciona la consulta de admisión?") {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export const PROFILES = [
  {
    id: "cirujano",
    label: "Cirujano de turismo médico",
    chip: "Cirujano",
    who: "Bariátrico, plástico u ortopedista que cobra en dólares.",
    pain: "Mucho flujo, a veces en dólares, y efectivo acumulado sin un destino claro.",
    message: "Tu flujo en dólares merece un destino que crezca.",
    rx: "Patrimonio en bienes raíces de Baja California, orden fiscal con especialistas y diversificación fuera del quirófano.",
    image: "persona-cirujano.jpg",
  },
  {
    id: "dentista",
    label: "Dentista con clínica propia",
    chip: "Dentista",
    who: "Dueño de clínica en Tijuana o Mexicali con paciente de Estados Unidos.",
    pain: "Todo tu capital está metido en un solo negocio: tu clínica.",
    message: "Tu clínica no debería ser tu única inversión.",
    rx: "Un segundo motor de patrimonio, y el bonus de marketing e IA para llenar tu agenda.",
    image: "persona-dentista.jpg",
  },
  {
    id: "especialista",
    label: "Especialista de hospital privado",
    chip: "Especialista",
    who: "Cardiólogo, anestesiólogo, ginecólogo. Gana bien, cero tiempo.",
    pain: "No tienes horas para investigar, comparar ni vigilar proyectos.",
    message: "Nosotros seleccionamos. Tú decides en una cena.",
    rx: "Proyectos ya filtrados, números claros y reporte trimestral. Tu única tarea es decidir.",
    image: "persona-especialista.jpg",
  },
  {
    id: "joven",
    label: "Médico joven en ascenso",
    chip: "Médico joven",
    who: "30 a 40 años, recién terminaste la especialidad.",
    pain: "Empiezas a ganar bien y no sabes por dónde empezar.",
    message: "Empieza tu patrimonio al mismo tiempo que tu práctica.",
    rx: "Educación fiscal y patrimonial desde el inicio, y colegas que ya recorrieron el camino.",
    image: "persona-joven.jpg",
  },
  {
    id: "senior",
    label: "Médico senior cerca del retiro",
    chip: "Médico senior",
    who: "Más de 55 años, capital acumulado y familia en mente.",
    pain: "Tu retiro depende de que sigas operando.",
    message: "Que operar sea una elección, no una obligación.",
    rx: "Activos reales pensados para renta, retiro y legado para tus hijos.",
    image: "persona-senior.jpg",
  },
] as const;

export type ProfileId = (typeof PROFILES)[number]["id"] | "otra";
