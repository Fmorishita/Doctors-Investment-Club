import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { configurarAdmin } from "../acciones";
import { Enviar, FormAccion } from "@/components/portal/cliente";
import { Marca } from "@/components/portal/piezas";
import { modoPortal } from "@/lib/portal/config";
import { getStore } from "@/lib/portal/store";

export const metadata: Metadata = { title: "Configuración inicial" };
export const dynamic = "force-dynamic";

/** Crea la cuenta del primer administrador. Solo existe en modo real, con PORTAL_SETUP_TOKEN y mientras no haya administrador. */
export default async function Configurar() {
  if (modoPortal() !== "real" || !process.env.PORTAL_SETUP_TOKEN) notFound();
  if (await (await getStore()).hayAdmin()) notFound();
  return (
    <main className="pt-acceso-pag" id="contenido">
      <div className="pt-acceso-pag__fondo" aria-hidden="true" />
      <div className="pt-acceso-pag__in">
        <a className="pt-brand pt-brand--grande" href="/">
          <Marca />
          <span>
            Doctors Investing Club<small>Configuración inicial</small>
          </span>
        </a>
        <h1 className="pt-acceso-pag__h">Crea la cuenta del anfitrión.</h1>
        <p className="pt-acceso-pag__lead">Este paso se hace una sola vez. Después, desde el panel, darás acceso a cada miembro.</p>
        <div className="pt-tarjeta pt-login">
          <FormAccion action={configurarAdmin} className="pt-form">
            <label className="pt-campo"><span>Código de configuración</span><input name="setup" type="password" required /></label>
            <label className="pt-campo"><span>Tu nombre</span><input name="nombre" defaultValue="Fran Morishita" required /></label>
            <label className="pt-campo"><span>Correo</span><input name="correo" type="email" autoComplete="email" required /></label>
            <label className="pt-campo"><span>Contraseña</span><input name="password" type="password" autoComplete="new-password" required /></label>
            <Enviar pendiente="Creando…" className="pt-btn pt-btn--oro pt-btn--ancho">Crear cuenta de anfitrión</Enviar>
          </FormAccion>
        </div>
      </div>
    </main>
  );
}
