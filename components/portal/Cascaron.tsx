import type { ReactNode } from "react";
import { salir } from "@/app/portal/acciones";
import { AVISO_LEGAL, GLOSARIO } from "@/lib/portal/copy";
import { iniciales, nombreCompleto } from "@/lib/portal/format";
import type { Miembro } from "@/lib/portal/types";
import { waLink } from "@/lib/site";
import { Glosario } from "./cliente";
import { NavAdmin, NavMiembro, TabsMiembro } from "./navegacion";
import { Marca } from "./piezas";

export function CascaronMiembro({ yo, objetivo, vistaAdmin, children }: { yo: Miembro; objetivo: Miembro; vistaAdmin: boolean; children: ReactNode }) {
  const como = vistaAdmin ? objetivo.id : null;
  const wa = waLink(`Hola Fran, soy ${nombreCompleto(objetivo.titulo, objetivo.nombre)}. Tengo una pregunta sobre mi expediente en el portal.`);
  return (
    <>
      <header className="pt-top">
        <div className="pt-wrap pt-top__in">
          <a className="pt-brand" href={como ? `/portal/inicio?como=${como}` : "/portal/inicio"}>
            <Marca />
            <span>
              Doctors Investing Club<small>Portal de miembros</small>
            </span>
          </a>
          <NavMiembro como={como} />
          <div className="pt-top__yo">
            <Glosario terminos={GLOSARIO} />
            {vistaAdmin ? (
              <a className="pt-btn pt-btn--ghost pt-btn--sm" href={`/portal/admin/miembros/${objetivo.id}`}>
                Volver al panel
              </a>
            ) : (
              <form action={salir}>
                <button className="pt-yo" type="submit">
                  <span className="pt-av" aria-hidden="true">{iniciales(yo.nombre)}</span>
                  <span className="pt-yo__salir">Salir</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </header>
      <TabsMiembro como={como} waFran={wa} />
      {vistaAdmin && (
        <p className="pt-como">
          Estás viendo el portal tal como lo ve {nombreCompleto(objetivo.titulo, objetivo.nombre)}.
        </p>
      )}
      <main className="pt-main pt-wrap" id="contenido">
        {children}
      </main>
      <footer className="pt-pie pt-wrap">
        <p>{AVISO_LEGAL}</p>
      </footer>
    </>
  );
}

export function CascaronAdmin({ yo, children }: { yo: Miembro; children: ReactNode }) {
  return (
    <>
      <header className="pt-top pt-top--admin">
        <div className="pt-wrap pt-top__in">
          <a className="pt-brand" href="/portal/admin">
            <Marca />
            <span>
              Doctors Investing Club<small>Panel del anfitrión</small>
            </span>
          </a>
          <NavAdmin />
          <div className="pt-top__yo">
            <form action={salir}>
              <button className="pt-yo" type="submit">
                <span className="pt-av" aria-hidden="true">{iniciales(yo.nombre)}</span>
                <span className="pt-yo__salir">Salir</span>
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="pt-main pt-wrap" id="contenido">
        {children}
      </main>
    </>
  );
}
