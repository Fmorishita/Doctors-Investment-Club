import "../globals.css";
import type { Metadata } from "next";
import { SITE, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso de privacidad · Doctors Investing Club",
  description: "Aviso de privacidad de Doctors Investing Club by Legacy Capital.",
  alternates: { canonical: "/aviso-de-privacidad" },
};

export default function Aviso() {
  return (
    <main className="legal">
      <p style={{ marginBottom: 24 }}>
        <a href="/" className="link-arrow">
          ← Volver a Doctors Investing Club
        </a>
      </p>
      <h1 className="display h2">Aviso de privacidad</h1>
      <p>Última actualización: diciembre de 2026.</p>

      <h2>Responsable</h2>
      <p>
        Legacy Capital, con domicilio en Baja California, México, opera la marca Doctors Investing Club y es responsable del tratamiento de
        tus datos personales conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.
      </p>

      <h2>Datos que recabamos</h2>
      <ul>
        <li>Nombre, especialidad y ciudad donde ejerces.</li>
        <li>Número de WhatsApp y, si lo compartes, correo electrónico.</li>
        <li>Cédula profesional (dato público) y el nombre de quien te invitó, si lo compartes.</li>
        <li>Tu perfil e intereses de inversión que nos compartas en la consulta de admisión.</li>
      </ul>
      <p>No recabamos datos personales sensibles.</p>

      <h2>Para qué usamos tus datos</h2>
      <ul>
        <li>Contactarte para agendar tu consulta de admisión y darte seguimiento.</li>
        <li>Invitarte a conferencias, cenas y sesiones del club.</li>
        <li>Verificar que eres médico titulado.</li>
        <li>Enviarte información de proyectos inmobiliarios seleccionados, si así lo solicitas.</li>
      </ul>

      <h2>Transferencias</h2>
      <p>
        No compartimos tus datos con desarrolladores ni con terceros sin tu consentimiento expreso, salvo las excepciones previstas en la
        ley. Usamos proveedores tecnológicos (alojamiento, base de datos y correo) que tratan los datos solo por cuenta nuestra.
      </p>

      <h2>Tus derechos ARCO</h2>
      <p>
        Puedes acceder, rectificar, cancelar u oponerte al uso de tus datos, o revocar tu consentimiento, escribiéndonos por WhatsApp al{" "}
        <a href={waLink("Hola, quiero ejercer mis derechos ARCO sobre mis datos en Doctors Investing Club.")} target="_blank" rel="noopener">
          {SITE.whatsappDisplay}
        </a>
        . Te responderemos en un plazo máximo de 20 días hábiles.
      </p>

      <h2>Cambios a este aviso</h2>
      <p>Cualquier cambio se publicará en esta misma página.</p>
    </main>
  );
}
