// Normaliza y valida la solicitud de admisión que llega del formulario.

export type Lead = {
  perfil: string;
  perfilLabel: string;
  interes: string;
  nombre: string;
  especialidad: string;
  ciudad: string;
  whatsapp: string; // con lada, solo dígitos y "+"
  correo: string;
  cedula: string;
  invito: string;
  horario: string;
  page: string;
  referrer: string;
};

const clip = (v: unknown, n = 200) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, n) : "");

export function parseLead(body: Record<string, unknown>): { lead?: Lead; error?: string } {
  const nombre = clip(body.nombre, 120);
  const lada = clip(body.lada, 4) === "+1" ? "+1" : "+52";
  const digits = clip(body.whatsapp, 30).replace(/\D/g, "");
  const correo = clip(body.correo, 160).toLowerCase();

  if (nombre.length < 3) return { error: "Escribe tu nombre completo." };
  if (digits.length < 10 || digits.length > 12) return { error: "Revisa tu número de WhatsApp." };
  if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return { error: "Revisa tu correo." };
  if (body.acepta !== true) return { error: "Necesitamos tu autorización para contactarte." };

  const national = digits.length > 10 ? digits.slice(-10) : digits;
  return {
    lead: {
      perfil: clip(body.perfil, 40),
      perfilLabel: clip(body.perfilLabel, 60),
      interes: clip(body.interes, 40),
      nombre,
      especialidad: clip(body.especialidad, 120),
      ciudad: clip(body.ciudad, 60),
      whatsapp: `${lada}${national}`,
      correo,
      cedula: clip(body.cedula, 20).replace(/[^\w-]/g, ""),
      invito: clip(body.invito, 120),
      horario: clip(body.horario, 20),
      page: clip(body.page, 300),
      referrer: clip(body.referrer, 300),
    },
  };
}

const INTERES: Record<string, string> = {
  consulta: "Consulta de admisión",
  conferencia: "Ir a la conferencia",
  ambas: "Consulta y conferencia",
};

export function interesLabel(id: string) {
  return INTERES[id] || id;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function leadRows(l: Lead): [string, string][] {
  return [
    ["Nombre", l.nombre],
    ["Perfil", l.perfilLabel || l.perfil],
    ["Especialidad", l.especialidad || "—"],
    ["Ciudad", l.ciudad || "—"],
    ["WhatsApp", l.whatsapp],
    ["Correo", l.correo || "—"],
    ["Interés", interesLabel(l.interes)],
    ["Cédula", l.cedula || "—"],
    ["Lo invitó", l.invito || "—"],
    ["Horario preferido", l.horario || "—"],
  ];
}

export function leadEmailHtml(l: Lead) {
  const wa = `https://wa.me/${l.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Hola ${l.nombre.split(" ").slice(0, 2).join(" ")}, soy Fran Morishita de Doctors Investing Club. Recibí tu solicitud de consulta de admisión. ¿Qué día te queda bien para platicar 20 minutos?`,
  )}`;
  const rows = leadRows(l)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #D9E0E3;color:#4A6070;font-size:13px;white-space:nowrap">${esc(k)}</td><td style="padding:8px 12px;border-bottom:1px solid #D9E0E3;color:#0F2A3D;font-size:15px;font-weight:600">${esc(v)}</td></tr>`,
    )
    .join("");
  return `<!doctype html><html><body style="margin:0;background:#F7F7F5;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:560px;margin:0 auto;padding:24px">
<div style="background:#0F2A3D;color:#F7F7F5;padding:20px 24px;border-radius:4px 4px 0 0">
<div style="font-family:Georgia,serif;font-size:22px">Doctors Investing Club</div>
<div style="color:#B8975A;font-size:12px;margin-top:4px">Nueva solicitud de consulta de admisión</div>
</div>
<div style="background:#fff;border:1px solid #D9E0E3;border-top:0;padding:8px 12px 20px;border-radius:0 0 4px 4px">
<table style="width:100%;border-collapse:collapse">${rows}</table>
<div style="padding:20px 12px 4px"><a href="${wa}" style="display:inline-block;background:#2E7D6B;color:#fff;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:3px">Responder por WhatsApp</a></div>
<p style="padding:8px 12px 0;color:#4A6070;font-size:12px">Página: ${esc(l.page || "—")}</p>
</div></div></body></html>`;
}

export function leadEmailText(l: Lead) {
  return ["Nueva solicitud de consulta de admisión · Doctors Investing Club", "", ...leadRows(l).map(([k, v]) => `${k}: ${v}`), "", `Página: ${l.page}`].join("\n");
}
