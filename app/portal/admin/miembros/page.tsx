import type { Metadata } from "next";
import { FormMiembro } from "@/components/portal/formularios";
import { FiltroLista } from "@/components/portal/navegacion";
import { Chip, Seccion } from "@/components/portal/piezas";
import { ESTADO_MIEMBRO } from "@/lib/portal/copy";
import { requerirAdmin } from "@/lib/portal/dal";
import { hace, nombreCompleto } from "@/lib/portal/format";
import { estadisticaRed } from "@/lib/portal/red";

export const metadata: Metadata = { title: "Miembros" };

const ORDEN = { miembro: 0, consulta: 1, invitado: 2, pausado: 3 } as const;

export default async function Miembros() {
  const { store } = await requerirAdmin();
  const [miembros, inversiones, red] = await Promise.all([store.miembros(), store.todasLasInversiones(), store.red()]);
  const porId = new Map(miembros.map((m) => [m.id, m]));
  const gente = miembros
    .filter((m) => m.rol !== "admin")
    .sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado] || a.nombre.localeCompare(b.nombre));
  const expedientes = (id: string) => inversiones.filter((i) => i.miembroId === id).length;

  return (
    <>
      <section className="pt-hola">
        <h1 className="pt-h1">Miembros</h1>
        <p className="pt-lead">Médicos del club, quién los invitó y su acceso al portal. Agrega aquí a cada colega desde que recibe la invitación.</p>
      </section>

      <div className="pt-dos pt-dos--admin">
        <Seccion titulo={`${gente.length} personas`} id="lista" accion={<FiltroLista />}>
          <ul className="pt-tabla">
            {gente.map((m) => {
              const e = estadisticaRed(red, m.id);
              const quien = m.invitadoPor ? porId.get(m.invitadoPor) : null;
              return (
                <li key={m.id} data-buscable={`${m.nombre} ${m.especialidad} ${m.ciudad} ${m.correo}`}>
                  <a className="pt-tabla__fila" href={`/portal/admin/miembros/${m.id}`}>
                    <span className={`pt-punto is-${m.estado}`} aria-hidden="true" />
                    <span className="pt-tabla__nombre">
                      <b>{nombreCompleto(m.titulo, m.nombre)}</b>
                      <span>{[m.especialidad, m.ciudad].filter(Boolean).join(", ")}</span>
                    </span>
                    <span className="pt-tabla__col">
                      <Chip tono={m.estado === "miembro" ? "oro" : m.estado === "consulta" ? "azul" : "tenue"}>{ESTADO_MIEMBRO[m.estado].label}</Chip>
                    </span>
                    <span className="pt-tabla__col pt-tabla__txt">{quien ? `Lo invitó ${nombreCompleto(quien.titulo, quien.nombre)}` : "Invitado por el club"}</span>
                    <span className="pt-tabla__col pt-tabla__txt">
                      {expedientes(m.id)} {expedientes(m.id) === 1 ? "expediente" : "expedientes"}
                      {e.directos ? `, invitó a ${e.directos}` : ""}
                    </span>
                    <span className="pt-tabla__col pt-tabla__txt">{m.tieneCuenta ? `Entró ${hace(m.ultimoAcceso) || "al portal"}` : m.estado === "miembro" ? "Sin acceso aún" : ""}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </Seccion>

        <aside className="pt-lado">
          <section className="pt-tarjeta" aria-labelledby="nuevo-h">
            <p className="pt-mini">Nuevo</p>
            <h2 id="nuevo-h" className="pt-h3">Agregar a un colega</h2>
            <p className="pt-ayuda">Puede entrar como invitado y subir a miembro cuando invierta. Si lo trajo alguien del club, indícalo para que cuente en su rango.</p>
            <FormMiembro todos={miembros} />
          </section>
        </aside>
      </div>
    </>
  );
}
