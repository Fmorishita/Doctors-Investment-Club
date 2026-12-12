import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { entrarDemo } from "../acciones";
import { LoginForm } from "./LoginForm";
import { Marca, Icono } from "@/components/portal/piezas";
import { modoPortal } from "@/lib/portal/config";
import { sesionVerificada } from "@/lib/portal/dal";
import { waLink } from "@/lib/site";

export const metadata: Metadata = { title: "Entrar" };

export default async function Entrar() {
  const r = await sesionVerificada();
  if (r) redirect(r.yo.rol === "admin" ? "/portal/admin" : "/portal/inicio");
  const demo = modoPortal() === "demo";
  return (
    <main className="pt-acceso-pag" id="contenido">
      <div className="pt-acceso-pag__fondo" aria-hidden="true" />
      <div className="pt-acceso-pag__in">
        <a className="pt-brand pt-brand--grande" href="/">
          <Marca />
          <span>
            Doctors Investing Club<small>by Legacy Capital</small>
          </span>
        </a>
        <h1 className="pt-acceso-pag__h">Tu expediente patrimonial, al día.</h1>
        <p className="pt-acceso-pag__lead">El avance de tu inversión, tus pagos, tus documentos y tu red de colegas, en un solo lugar.</p>

        <div className="pt-tarjeta pt-login">
          <LoginForm />
          <p className="pt-login__ayuda">
            ¿Primera vez? Fran te envía por WhatsApp un enlace para crear tu contraseña.{" "}
            <a className="pt-link" href={waLink("Hola Fran, quiero entrar al portal de miembros de Doctors Investing Club.")} target="_blank" rel="noopener noreferrer">
              Pedir mi enlace
            </a>
          </p>
        </div>

        {demo && (
          <div className="pt-tarjeta pt-demo-acceso">
            <p className="pt-mini">Vista de demostración</p>
            <p>Entra con un solo toque para recorrer el portal con datos de ejemplo.</p>
            <div className="pt-fila">
              <form action={entrarDemo}>
                <input type="hidden" name="rol" value="miembro" />
                <button className="pt-btn pt-btn--oro" type="submit">Ver como Dra. Ana Lucía Ruiz</button>
              </form>
              <form action={entrarDemo}>
                <input type="hidden" name="rol" value="admin" />
                <button className="pt-btn pt-btn--ghost" type="submit">Ver como Fran (panel)</button>
              </form>
            </div>
          </div>
        )}

        <ul className="pt-confianza">
          <li><Icono nombre="candado" />Conexión cifrada y acceso solo con tu contraseña</li>
          <li><Icono nombre="escudo" />Tu dinero va directo al desarrollador, nunca al club</li>
        </ul>
      </div>
    </main>
  );
}
