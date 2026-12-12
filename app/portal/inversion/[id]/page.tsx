import type { Metadata } from "next";
import { CascaronMiembro } from "@/components/portal/Cascaron";
import { Imprimir } from "@/components/portal/cliente";
import { Anillo, Chip, DocumentosLista, Evolucion, Icono, NotasLista, Obra, PagosLista, Ruta, Seccion, SignosVitales } from "@/components/portal/piezas";
import { modoPortal } from "@/lib/portal/config";
import { ESTADO_INVERSION, RIESGOS, TIPO } from "@/lib/portal/copy";
import { inversionAutorizada, requerirMiembro } from "@/lib/portal/dal";
import { avanceGeneral, dinero, etapaActual, etapasOrdenadas, fecha, mesAnio, nombreCompleto, resumenPagos } from "@/lib/portal/format";
import { waLink } from "@/lib/site";

export const metadata: Metadata = { title: "Expediente de inversión" };

export default async function Expediente({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { yo } = await requerirMiembro();
  const { inv, vistaAdmin, duenio } = await inversionAutorizada(id);
  const q = vistaAdmin ? `?como=${duenio.id}` : "";
  const r = resumenPagos(inv);
  const etapas = etapasOrdenadas(inv.etapas);
  const actual = etapaActual(inv);
  const idxActual = actual ? etapas.findIndex((e) => e.id === actual.id) : -1;
  const siguiente = idxActual >= 0 ? etapas.slice(idxActual + 1).find((e) => e.estado !== "completada") : null;
  const esObra = inv.tipo !== "remate";
  const notas = [...inv.notas].sort((a, b) => b.creadoEn.localeCompare(a.creadoEn));
  const plusvalia = inv.valorEstimado && inv.montoTotal ? Math.round(((inv.valorEstimado - inv.montoTotal) / inv.montoTotal) * 100) : null;
  const t = TIPO[inv.tipo];

  return (
    <CascaronMiembro yo={yo} objetivo={duenio} vistaAdmin={vistaAdmin}>
      <nav className="pt-migas" aria-label="Ruta">
        <a href={`/portal/inicio${q}`}>Expediente</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{inv.nombre}</span>
      </nav>

      <header className="pt-exp-cab">
        <div className="pt-exp-cab__chips">
          <Chip tono={inv.tipo === "remate" ? "azul" : "oro"}>{t.label}</Chip>
          <Chip tono="tenue">{ESTADO_INVERSION[inv.estado]}</Chip>
        </div>
        <h1 className="pt-h1">{inv.nombre}</h1>
        <p className="pt-exp-cab__ubic">
          {inv.ubicacion}
          {inv.contraparte && (
            <>
              <br />
              {t.contraparte}: {inv.contraparte}
            </>
          )}
        </p>
        {inv.resumen && <p className="pt-lead">{inv.resumen}</p>}
        {inv.enlaceObra && (
          <p>
            <a className="pt-btn pt-btn--oro" href={inv.enlaceObra} target="_blank" rel="noopener noreferrer">
              Ver fotos y videos de la obra
            </a>
          </p>
        )}
      </header>

      <section className={`pt-hero-exp${esObra ? "" : " pt-hero-exp--ruta"}`} aria-label="Avance">
        {esObra && (
          <div className="pt-hero-exp__visual">
            <Obra tipo={inv.tipo} avance={inv.avanceObra} />
          </div>
        )}
        <div className="pt-hero-exp__estado">
          <Anillo pct={avanceGeneral(inv)} size={150} grosor={8} sub="avance general" />
          <div>
            <p className="pt-mini">Etapa actual</p>
            <p className="pt-hero-exp__etapa">{actual?.titulo || "—"}</p>
            {actual?.descripcion && <p className="pt-hero-exp__desc">{actual.descripcion}</p>}
            {siguiente && (
              <p className="pt-hero-exp__sig">
                Siguiente: <b>{siguiente.titulo}</b>
                {siguiente.fecha ? `, estimada para ${mesAnio(siguiente.fecha)}` : ""}
              </p>
            )}
          </div>
        </div>
        {!esObra && (
          <div className="pt-hero-exp__ruta">
            <p className="pt-mini">Ruta legal</p>
            <Ruta etapas={etapas} />
          </div>
        )}
      </section>

      <SignosVitales
        titulo="Signos vitales"
        sub="Los números de esta inversión hoy."
        signos={[
          { label: inv.tipo === "remate" ? "Inversión total" : "Precio total", valor: dinero(inv.montoTotal, inv.moneda) },
          { label: "Pagado", valor: dinero(r.pagado, inv.moneda), detalle: `${r.pct}% del total`, tono: "oro" },
          { label: "Saldo", valor: dinero(r.saldo, inv.moneda), detalle: r.proximo ? `Próximo: ${r.proximo.fechaProgramada ? fecha(r.proximo.fechaProgramada) : "por definir"}` : "Sin pagos pendientes", tono: r.vencidos.length ? "alerta" : undefined },
          { label: t.fechaFin, valor: inv.entregaEstimada ? mesAnio(inv.entregaEstimada) : "Por definir", detalle: inv.fechaInicio ? `Inició el ${fecha(inv.fechaInicio)}` : undefined, tono: "azul" },
          ...(inv.valorEstimado
            ? [{ label: inv.tipo === "remate" ? "Valor comercial estimado" : "Valor estimado hoy", valor: dinero(inv.valorEstimado, inv.moneda), detalle: plusvalia != null ? `${plusvalia >= 0 ? "+" : ""}${plusvalia}% sobre lo invertido (estimado)` : undefined }]
            : []),
        ]}
      />

      <div className="pt-dos">
        <div className="pt-col">
          <Seccion titulo="Evolución" sub="Cada etapa de tu inversión, de principio a fin." id="evolucion">
            <Evolucion etapas={etapas} />
          </Seccion>
          <Seccion titulo="Notas de evolución" sub="Lo que reportan Fran, el desarrollador o el despacho, con fecha." id="notas">
            <NotasLista notas={notas} />
          </Seccion>
        </div>

        <aside className="pt-lado">
          <Seccion titulo="Pagos" id="pagos">
            <PagosLista pagos={inv.pagos} moneda={inv.moneda} total={inv.montoTotal} />
          </Seccion>

          <Seccion titulo="Estudios y documentos" sub="Contrato, recibos, dictámenes y escrituras." id="documentos">
            <DocumentosLista docs={inv.documentos} demo={modoPortal() === "demo"} />
          </Seccion>

          <section className="pt-tarjeta pt-pronostico" aria-labelledby="pron-h">
            <p className="pt-mini">Pronóstico</p>
            <h2 id="pron-h" className="pt-h3">Lo que esperamos, con los pies en la tierra</h2>
            {inv.rendimientoEstimado && <p className="pt-pronostico__dato">{inv.rendimientoEstimado}</p>}
            <p className="pt-pronostico__aviso">Es una estimación con supuestos conservadores, no una garantía.</p>
            <h3 className="pt-pronostico__sub">Riesgos conocidos y cómo los cuidamos</h3>
            <ul className="pt-riesgos">
              {RIESGOS[inv.tipo].map((x) => (
                <li key={x.riesgo}>
                  <b>{x.riesgo}.</b> {x.cuidado}
                </li>
              ))}
            </ul>
          </section>

          <section className="pt-tarjeta pt-segunda" aria-labelledby="seg-h">
            <p className="pt-mini">Segunda opinión</p>
            <h2 id="seg-h" className="pt-h3">Compártelo con tu contador o asesor</h2>
            <p>Guarda este expediente como PDF y envíaselo. Mientras más ojos lo revisen, más tranquilo decides.</p>
            <Imprimir />
          </section>

          <section className="pt-tarjeta pt-interconsulta" aria-labelledby="ic-h">
            <p className="pt-mini">Interconsulta</p>
            <h2 id="ic-h" className="pt-h3">¿Algo no está claro?</h2>
            <p>Pregúntale a Fran sobre este expediente. Responde el mismo día.</p>
            <a
              className="pt-btn pt-btn--oro"
              href={waLink(`Hola Fran, soy ${nombreCompleto(duenio.titulo, duenio.nombre)}. Tengo una pregunta sobre mi expediente "${inv.nombre}".`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icono nombre="wa" />
              Preguntar por WhatsApp
            </a>
          </section>
        </aside>
      </div>
    </CascaronMiembro>
  );
}
