"use client";

import { generarAcceso } from "@/app/portal/acciones";
import { Copiar, Enviar, ProveedorPendiente, useAccion } from "./cliente";

/** Genera el enlace de acceso de un miembro y lo deja listo para mandarlo por WhatsApp. */
export function AccesoForm({ id, nombre, whatsapp, tieneCuenta }: { id: string; nombre: string; whatsapp: string; tieneCuenta: boolean }) {
  const { estado, enviar, pendiente } = useAccion(generarAcceso);
  const primero = nombre.split(" ")[0];
  const texto = estado?.link
    ? `Hola ${primero}, ya está listo tu expediente en el portal de Doctors Investing Club. Ahí verás el avance de tu inversión, tus pagos y tus documentos. Crea tu contraseña aquí (el enlace vence en 7 días): ${estado.link}`
    : "";
  const tel = whatsapp.replace(/\D/g, "");
  return (
    <form onSubmit={enviar} className="pt-acceso">
      <ProveedorPendiente valor={pendiente}>
      <input type="hidden" name="id" value={id} />
      <p className="pt-acceso__estado">
        {tieneCuenta ? "Ya tiene contraseña. Si la olvidó, genera un enlace nuevo para que cree otra." : "Aún no entra al portal. Genera su enlace de acceso y mándaselo por WhatsApp."}
      </p>
      <Enviar pendiente="Generando…" className="pt-btn pt-btn--ghost">
        {tieneCuenta ? "Generar enlace para nueva contraseña" : "Generar enlace de acceso"}
      </Enviar>
      </ProveedorPendiente>
      {estado?.msg && !estado.link && <p className="pt-msg pt-msg--err" role="alert">{estado.msg}</p>}
      {estado?.link && (
        <div className="pt-acceso__listo" role="status">
          <p>{estado.msg}</p>
          <code>{estado.link}</code>
          <div className="pt-fila">
            {tel && (
              <a className="pt-btn pt-btn--oro pt-btn--sm" href={`https://wa.me/${tel}?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener noreferrer">
                Enviar por WhatsApp
              </a>
            )}
            <Copiar texto={texto}>Copiar mensaje</Copiar>
          </div>
        </div>
      )}
    </form>
  );
}
