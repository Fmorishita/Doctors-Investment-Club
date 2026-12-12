import type { Metadata } from "next";
import { ActivarForm } from "./ActivarForm";
import { Marca } from "@/components/portal/piezas";
import { huella } from "@/lib/portal/crypto";
import { exigirPortal } from "@/lib/portal/dal";
import { getStore } from "@/lib/portal/store";
import { trato } from "@/lib/portal/format";
import { waLink } from "@/lib/site";

export const metadata: Metadata = { title: "Crear contraseña" };

export default async function Activar({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  exigirPortal();
  const { t } = await searchParams;
  const token = (t || "").slice(0, 200);
  const cuenta = token ? await (await getStore()).cuentaPorActivacion(huella(token)) : null;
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
        {cuenta ? (
          <>
            <h1 className="pt-acceso-pag__h">Tu expediente te espera, {trato(cuenta.titulo, cuenta.nombre)}.</h1>
            <p className="pt-acceso-pag__lead">
              Crea tu contraseña. Entrarás con tu correo <b>{cuenta.correo}</b>.
            </p>
            <div className="pt-tarjeta pt-login">
              <ActivarForm token={token} />
            </div>
          </>
        ) : (
          <>
            <h1 className="pt-acceso-pag__h">Este enlace ya no es válido.</h1>
            <p className="pt-acceso-pag__lead">Los enlaces de acceso sirven una sola vez y vencen a los 7 días. Pídele a Fran uno nuevo y entra en un minuto.</p>
            <div className="pt-fila">
              <a className="pt-btn pt-btn--oro" href={waLink("Hola Fran, mi enlace del portal de miembros venció. ¿Me mandas uno nuevo?")} target="_blank" rel="noopener noreferrer">
                Pedir un enlace nuevo
              </a>
              <a className="pt-btn pt-btn--ghost" href="/portal/entrar">
                Ya tengo contraseña
              </a>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
