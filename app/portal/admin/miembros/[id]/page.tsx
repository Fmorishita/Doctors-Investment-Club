import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { borrar } from "../../../acciones";
import { AccesoForm } from "@/components/portal/AccesoForm";
import { Confirmar } from "@/components/portal/cliente";
import { FormInversion, FormMiembro } from "@/components/portal/formularios";
import { Chip, Icono, Seccion } from "@/components/portal/piezas";
import { ESTADO_INVERSION, ESTADO_MIEMBRO, TIPO } from "@/lib/portal/copy";
import { requerirAdmin } from "@/lib/portal/dal";
import { avanceGeneral, dinero, fecha, hace, nombreCompleto, resumenPagos, telWa, ultimaNota } from "@/lib/portal/format";
import { estadisticaRed, hijosPorPadre, linaje } from "@/lib/portal/red";

export const metadata: Metadata = { title: "Ficha del miembro" };

export default async function FichaMiembro({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ nuevo?: string }> }) {
  const { id } = await params;
  const { nuevo } = await searchParams;
  const { store } = await requerirAdmin();
  const m = await store.miembro(id);
  if (!m) notFound();
  const [todos, inversiones, red] = await Promise.all([store.miembros(), store.inversionesDe(id), store.red()]);
  const est = estadisticaRed(red, id);
  const cadena = linaje(red, id);
  const directos = hijosPorPadre(red).get(id) || [];

  return (
    <>
      <nav className="pt-migas" aria-label="Ruta">
        <a href="/portal/admin/miembros">Miembros</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{nombreCompleto(m.titulo, m.nombre)}</span>
      </nav>

      <header className="pt-exp-cab">
        <div className="pt-exp-cab__chips">
          <Chip tono={m.estado === "miembro" ? "oro" : m.estado === "consulta" ? "azul" : "tenue"}>{ESTADO_MIEMBRO[m.estado].label}</Chip>
          {m.rol !== "admin" && <Chip tono="tenue">Rango {est.rango.actual.nombre}</Chip>}
          {m.rol === "admin" && <Chip tono="azul">Administrador</Chip>}
        </div>
        <h1 className="pt-h1">{nombreCompleto(m.titulo, m.nombre)}</h1>
        <p className="pt-exp-cab__ubic">{[m.especialidad, m.ciudad].filter(Boolean).join(", ")}</p>
        <div className="pt-fila">
          {m.rol !== "admin" && (
            <a className="pt-btn pt-btn--ghost pt-btn--sm" href={`/portal/inicio?como=${m.id}`}>
              Ver su portal como lo ve
            </a>
          )}
          {m.whatsapp && (
            <a className="pt-btn pt-btn--ghost pt-btn--sm" href={`https://wa.me/${telWa(m.whatsapp)}`} target="_blank" rel="noopener noreferrer">
              <Icono nombre="wa" />
              WhatsApp
            </a>
          )}
        </div>
      </header>

      {nuevo && <p className="pt-msg pt-msg--ok" role="status">Miembro agregado. Ahora puedes abrir su expediente o darle acceso al portal.</p>}

      <div className="pt-dos pt-dos--admin">
        <div className="pt-col">
          <Seccion titulo="Expedientes" sub="Cada inversión tiene su propio expediente, con etapas, notas, pagos y documentos." id="expedientes">
            {inversiones.length ? (
              <ul className="pt-mini-lista pt-mini-lista--grande">
                {inversiones.map((i) => {
                  const r = resumenPagos(i);
                  return (
                    <li key={i.id}>
                      <a href={`/portal/admin/inversiones/${i.id}`}>{i.nombre}</a>
                      <span>
                        {TIPO[i.tipo].label}, {ESTADO_INVERSION[i.estado].toLowerCase()}. {avanceGeneral(i)}% de avance, {r.pct}% pagado de {dinero(i.montoTotal, i.moneda)}.
                        {ultimaNota(i) ? ` Última nota ${hace(ultimaNota(i)!.creadoEn)}.` : " Sin notas todavía."}
                        {r.vencidos.length ? ` ${r.vencidos.length} pago vencido.` : ""}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="pt-vacio">Sin expedientes todavía.</p>
            )}
            <details className="pt-detalles pt-detalles--form" open={!inversiones.length}>
              <summary>Abrir un expediente nuevo</summary>
              <FormInversion miembroId={m.id} />
            </details>
          </Seccion>

          <Seccion titulo="Datos del miembro" id="datos">
            <FormMiembro m={m} todos={todos} />
          </Seccion>
        </div>

        <aside className="pt-lado">
          <section className="pt-tarjeta" id="acceso" aria-labelledby="acc-h">
            <p className="pt-mini">Acceso al portal</p>
            <h2 id="acc-h" className="pt-h3">{m.tieneCuenta ? "Ya tiene cuenta" : "Sin cuenta todavía"}</h2>
            {m.ultimoAcceso && <p className="pt-ayuda">Última vez que entró: {hace(m.ultimoAcceso)} ({fecha(m.ultimoAcceso)}).</p>}
            <AccesoForm id={m.id} nombre={m.nombre} whatsapp={m.whatsapp} tieneCuenta={m.tieneCuenta} />
          </section>

          {m.rol !== "admin" && (
            <section className="pt-tarjeta" aria-labelledby="red-h">
              <p className="pt-mini">Red de referidos</p>
              <h2 id="red-h" className="pt-h3">Rango {est.rango.actual.nombre}</h2>
              <dl className="pt-datos">
                <div>
                  <dt>Lo invitó</dt>
                  <dd>
                    {cadena.length ? (
                      <a className="pt-link" href={`/portal/admin/miembros/${cadena[0].id}`}>{nombreCompleto(cadena[0].titulo, cadena[0].nombre)}</a>
                    ) : (
                      "El club"
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Invitó directamente</dt>
                  <dd>{est.directos} ({est.directosMiembros} ya miembros)</dd>
                </div>
                <div>
                  <dt>Su red completa</dt>
                  <dd>{est.total} colegas en {est.niveles} {est.niveles === 1 ? "nivel" : "niveles"}</dd>
                </div>
                <div>
                  <dt>Código de invitación</dt>
                  <dd><code>{m.codigo}</code></dd>
                </div>
              </dl>
              {directos.length > 0 && (
                <ul className="pt-personas pt-personas--mini">
                  {directos.map((d) => (
                    <li key={d.id}>
                      <span className={`pt-punto is-${d.estado}`} aria-hidden="true" />
                      <a className="pt-link" href={`/portal/admin/miembros/${d.id}`}>{nombreCompleto(d.titulo, d.nombre)}</a>
                      <span className="pt-personas__det">{ESTADO_MIEMBRO[d.estado].label}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {m.rol !== "admin" && (
            <form action={borrar} className="pt-peligro">
              <input type="hidden" name="tabla" value="miembro" />
              <input type="hidden" name="id" value={m.id} />
              <input type="hidden" name="volver" value="/portal/admin/miembros" />
              <Confirmar mensaje={`¿Borrar a ${m.nombre} y todos sus expedientes? Esto no se puede deshacer.`}>Borrar miembro</Confirmar>
            </form>
          )}
        </aside>
      </div>
    </>
  );
}
