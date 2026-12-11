import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { borrar, guardarAvance, guardarEtapa, guardarPago } from "../../../acciones";
import { Confirmar, Enviar } from "@/components/portal/cliente";
import { FormDocumento, FormInversion, FormNota } from "@/components/portal/formularios";
import { Anillo, Chip, Seccion } from "@/components/portal/piezas";
import { CATEGORIA_DOC, ESTADO_ETAPA, TIPO, TIPO_NOTA } from "@/lib/portal/copy";
import { requerirAdmin } from "@/lib/portal/dal";
import { avanceGeneral, dinero, etapasOrdenadas, fecha, hace, nombreCompleto, pagosConEstado, resumenPagos } from "@/lib/portal/format";

export const metadata: Metadata = { title: "Editar expediente" };

function Borrar({ tabla, id, mensaje, volver }: { tabla: string; id: string; mensaje: string; volver?: string }) {
  return (
    <form action={borrar} className="pt-inline">
      <input type="hidden" name="tabla" value={tabla} />
      <input type="hidden" name="id" value={id} />
      {volver && <input type="hidden" name="volver" value={volver} />}
      <Confirmar mensaje={mensaje}>Borrar</Confirmar>
    </form>
  );
}

export default async function EditarExpediente({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ nuevo?: string }> }) {
  const { id } = await params;
  const { nuevo } = await searchParams;
  const { store, yo } = await requerirAdmin();
  const inv = await store.inversion(id);
  if (!inv) notFound();
  const m = await store.miembro(inv.miembroId);
  const etapas = etapasOrdenadas(inv.etapas);
  const pagos = pagosConEstado(inv.pagos);
  const r = resumenPagos(inv);
  const notas = [...inv.notas].sort((a, b) => b.creadoEn.localeCompare(a.creadoEn));

  return (
    <>
      <nav className="pt-migas" aria-label="Ruta">
        <a href="/portal/admin/miembros">Miembros</a>
        <span aria-hidden="true">/</span>
        <a href={`/portal/admin/miembros/${inv.miembroId}`}>{m ? nombreCompleto(m.titulo, m.nombre) : "Miembro"}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{inv.nombre}</span>
      </nav>

      <header className="pt-exp-cab pt-exp-cab--admin">
        <div>
          <div className="pt-exp-cab__chips">
            <Chip tono={inv.tipo === "remate" ? "azul" : "oro"}>{TIPO[inv.tipo].label}</Chip>
            {r.vencidos.length > 0 && <Chip tono="alerta">{r.vencidos.length} pago vencido</Chip>}
          </div>
          <h1 className="pt-h1">{inv.nombre}</h1>
          <p className="pt-exp-cab__ubic">
            {inv.ubicacion}. {dinero(r.pagado, inv.moneda)} pagado de {dinero(inv.montoTotal, inv.moneda)}.
          </p>
          <div className="pt-fila">
            <a className="pt-btn pt-btn--ghost pt-btn--sm" href={`/portal/inversion/${inv.id}`}>
              Ver como lo ve el miembro
            </a>
            <a className="pt-btn pt-btn--oro pt-btn--sm" href="#nota">
              Publicar nota de evolución
            </a>
          </div>
        </div>
        <Anillo pct={avanceGeneral(inv)} size={120} sub="avance" />
      </header>

      {nuevo && <p className="pt-msg pt-msg--ok" role="status">Expediente abierto con sus etapas{inv.pagos.length ? " y su plan de pagos" : ""}. Marca las etapas que ya se cumplieron y publica la primera nota.</p>}

      <div className="pt-dos pt-dos--admin">
        <div className="pt-col">
          <Seccion titulo="Etapas" sub="Marca cada etapa como en curso o completada. El miembro la ve encenderse en su expediente." id="etapas">
            <ol className="pt-editor">
              {etapas.map((e) => (
                <li key={e.id} className={`is-${e.estado}`}>
                  <form action={guardarEtapa} className="pt-editor__fila">
                    <input type="hidden" name="id" value={e.id} />
                    <input type="hidden" name="inversionId" value={inv.id} />
                    <input type="hidden" name="orden" value={e.orden} />
                    <label className="pt-campo pt-campo--largo">
                      <span>Etapa {e.orden}</span>
                      <input name="titulo" defaultValue={e.titulo} required />
                    </label>
                    <label className="pt-campo">
                      <span>Estado</span>
                      <select name="estado" defaultValue={e.estado}>
                        {Object.entries(ESTADO_ETAPA).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="pt-campo">
                      <span>Fecha</span>
                      <input name="fecha" type="date" defaultValue={e.fecha ?? ""} />
                    </label>
                    <label className="pt-campo pt-campo--todo">
                      <span>Qué significa para el miembro</span>
                      <textarea name="descripcion" rows={2} defaultValue={e.descripcion} />
                    </label>
                    <div className="pt-editor__acc">
                      <Enviar className="pt-btn pt-btn--ghost pt-btn--sm">Guardar etapa</Enviar>
                    </div>
                  </form>
                  <Borrar tabla="etapa" id={e.id} mensaje={`¿Borrar la etapa "${e.titulo}"?`} />
                </li>
              ))}
            </ol>
            <details className="pt-detalles pt-detalles--form">
              <summary>Agregar una etapa</summary>
              <form action={guardarEtapa} className="pt-form">
                <input type="hidden" name="inversionId" value={inv.id} />
                <input type="hidden" name="orden" value={etapas.length + 1} />
                <div className="pt-rejilla">
                  <label className="pt-campo pt-campo--largo">
                    <span>Título</span>
                    <input name="titulo" required />
                  </label>
                  <label className="pt-campo">
                    <span>Estado</span>
                    <select name="estado" defaultValue="pendiente">
                      {Object.entries(ESTADO_ETAPA).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="pt-campo">
                  <span>Descripción</span>
                  <textarea name="descripcion" rows={2} />
                </label>
                <Enviar>Agregar etapa</Enviar>
              </form>
            </details>
          </Seccion>

          {inv.tipo !== "remate" && (
            <Seccion titulo="Avance de obra" sub="Actualiza el porcentaje cuando el desarrollador reporte avance. Se refleja en el dibujo de la casa." id="obra">
              <form action={guardarAvance} className="pt-avance">
                <input type="hidden" name="inversionId" value={inv.id} />
                <label className="pt-campo">
                  <span>Porcentaje de obra</span>
                  <input name="avanceObra" type="number" min={0} max={100} step={1} defaultValue={inv.avanceObra} />
                </label>
                <Enviar className="pt-btn pt-btn--ghost">Actualizar avance</Enviar>
              </form>
            </Seccion>
          )}

          <Seccion titulo="Publicar nota de evolución" sub="Cuenta qué pasó y qué sigue, en lenguaje claro. Es lo que más tranquilidad da." id="nota">
            <FormNota inversionId={inv.id} autor={yo.nombre} />
            {notas.length > 0 && (
              <ol className="pt-mini-lista pt-mini-lista--grande">
                {notas.map((n) => (
                  <li key={n.id}>
                    <b>{n.titulo}</b>
                    <span>
                      {TIPO_NOTA[n.tipo]}, {hace(n.creadoEn)}, por {n.autor}
                    </span>
                    <Borrar tabla="nota" id={n.id} mensaje={`¿Borrar la nota "${n.titulo}"? El miembro dejará de verla.`} />
                  </li>
                ))}
              </ol>
            )}
          </Seccion>

          <Seccion titulo="Datos del expediente" id="datos">
            <FormInversion inv={inv} miembroId={inv.miembroId} />
          </Seccion>
        </div>

        <aside className="pt-lado">
          <Seccion titulo="Pagos" sub={`${dinero(r.pagado, inv.moneda)} de ${dinero(inv.montoTotal, inv.moneda)} (${r.pct}%)`} id="pagos">
            <ul className="pt-editor pt-editor--pagos">
              {pagos.map((p) => (
                <li key={p.id} className={`is-${p.estado}`}>
                  <form action={guardarPago} className="pt-editor__fila pt-editor__fila--pago">
                    <input type="hidden" name="id" value={p.id} />
                    <input type="hidden" name="inversionId" value={inv.id} />
                    <input type="hidden" name="concepto" value={p.concepto} />
                    <input type="hidden" name="monto" value={p.monto} />
                    <input type="hidden" name="fechaProgramada" value={p.fechaProgramada ?? ""} />
                    <div className="pt-editor__pago">
                      <b>{p.concepto}</b>
                      <span>
                        {dinero(p.monto, inv.moneda)}, {p.fechaProgramada ? fecha(p.fechaProgramada) : "sin fecha"}
                        {p.estado === "vencido" && <Chip tono="alerta">Vencido</Chip>}
                      </span>
                    </div>
                    <select name="estado" defaultValue={p.estado === "pagado" ? "pagado" : "pendiente"} aria-label={`Estado de ${p.concepto}`}>
                      <option value="pendiente">Pendiente</option>
                      <option value="pagado">Pagado</option>
                    </select>
                    <input name="fechaPagado" type="date" defaultValue={p.fechaPagado ?? ""} aria-label="Fecha en que se pagó" />
                    <Enviar className="pt-btn pt-btn--ghost pt-btn--sm">Guardar</Enviar>
                  </form>
                  <Borrar tabla="pago" id={p.id} mensaje={`¿Borrar el pago "${p.concepto}"?`} />
                </li>
              ))}
            </ul>
            <details className="pt-detalles pt-detalles--form">
              <summary>Agregar un pago</summary>
              <form action={guardarPago} className="pt-form">
                <input type="hidden" name="inversionId" value={inv.id} />
                <label className="pt-campo">
                  <span>Concepto</span>
                  <input name="concepto" required placeholder="Mensualidad 13" />
                </label>
                <div className="pt-rejilla">
                  <label className="pt-campo">
                    <span>Monto</span>
                    <input name="monto" inputMode="decimal" required />
                  </label>
                  <label className="pt-campo">
                    <span>Fecha programada</span>
                    <input name="fechaProgramada" type="date" />
                  </label>
                  <label className="pt-campo">
                    <span>Estado</span>
                    <select name="estado" defaultValue="pendiente">
                      <option value="pendiente">Pendiente</option>
                      <option value="pagado">Pagado</option>
                    </select>
                  </label>
                </div>
                <Enviar>Agregar pago</Enviar>
              </form>
            </details>
          </Seccion>

          <Seccion titulo="Documentos" id="documentos">
            {inv.documentos.length > 0 && (
              <ul className="pt-mini-lista">
                {inv.documentos.map((d) => (
                  <li key={d.id}>
                    {d.url ? (
                      <a href={d.url} target="_blank" rel="noopener noreferrer">
                        {d.nombre}
                      </a>
                    ) : (
                      <b>{d.nombre}</b>
                    )}
                    <span>
                      {CATEGORIA_DOC[d.categoria]}, {fecha(d.creadoEn)}
                      {d.verificado ? ", revisado por abogado" : ""}
                    </span>
                    <Borrar tabla="documento" id={d.id} mensaje={`¿Borrar "${d.nombre}"?`} />
                  </li>
                ))}
              </ul>
            )}
            <details className="pt-detalles pt-detalles--form" open={!inv.documentos.length}>
              <summary>Agregar documento</summary>
              <FormDocumento inversionId={inv.id} />
            </details>
          </Seccion>

          <form action={borrar} className="pt-peligro">
            <input type="hidden" name="tabla" value="inversion" />
            <input type="hidden" name="id" value={inv.id} />
            <input type="hidden" name="volver" value={`/portal/admin/miembros/${inv.miembroId}`} />
            <Confirmar mensaje={`¿Borrar el expediente "${inv.nombre}" con sus etapas, notas, pagos y documentos?`}>Borrar expediente</Confirmar>
          </form>
        </aside>
      </div>
    </>
  );
}
