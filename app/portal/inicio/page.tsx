import type { Metadata } from "next";
import { CascaronMiembro } from "@/components/portal/Cascaron";
import { Anillo, Chip, Escalera, Icono, NotasLista, Seccion, SignosVitales } from "@/components/portal/piezas";
import { ESTADO_INVERSION, TIPO } from "@/lib/portal/copy";
import { miembroObjetivo } from "@/lib/portal/dal";
import { avanceGeneral, dinero, etapaActual, fecha, hace, mesAnio, resumenPagos, saludo, trato, ultimaNota } from "@/lib/portal/format";
import { estadisticaRed } from "@/lib/portal/red";
import { getStore } from "@/lib/portal/store";
import type { Inversion } from "@/lib/portal/types";
import { waLink } from "@/lib/site";

export const metadata: Metadata = { title: "Tu expediente" };

function suma(lista: Inversion[], f: (i: Inversion) => number) {
  return lista.reduce((s, i) => s + f(i), 0);
}

export default async function Inicio({ searchParams }: { searchParams: Promise<{ como?: string }> }) {
  const { como } = await searchParams;
  const { yo, objetivo, vistaAdmin } = await miembroObjetivo(como);
  const store = await getStore();
  const [inversiones, red] = await Promise.all([store.inversionesDe(objetivo.id), store.red()]);
  const q = vistaAdmin ? `?como=${objetivo.id}` : "";

  const mxn = inversiones.filter((i) => i.moneda === "MXN");
  const usd = inversiones.filter((i) => i.moneda === "USD");
  const activas = inversiones.filter((i) => i.estado === "activa").length;
  const pagadoMXN = suma(mxn, (i) => resumenPagos(i).pagado);
  const pagadoUSD = suma(usd, (i) => resumenPagos(i).pagado);
  const comprometidoMXN = suma(mxn, (i) => i.montoTotal);
  const comprometidoUSD = suma(usd, (i) => i.montoTotal);
  const proximos = inversiones
    .flatMap((i) => {
      const r = resumenPagos(i);
      return r.proximo ? [{ ...r.proximo, inv: i }] : [];
    })
    .sort((a, b) => (a.fechaProgramada || "9999").localeCompare(b.fechaProgramada || "9999"));
  const proximo = proximos[0];
  const vencidos = inversiones.flatMap((i) => resumenPagos(i).vencidos);
  const notas = inversiones
    .flatMap((i) => i.notas.map((n) => ({ ...n, inversion: i.nombre, inversionId: i.id })))
    .sort((a, b) => b.creadoEn.localeCompare(a.creadoEn));
  const est = estadisticaRed(red, objetivo.id);
  const hoy = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Tijuana" }).format(new Date());

  const dosMonedas = (a: number, b: number, ma: boolean, mb: boolean) => (
    <>
      {ma && <span className="pt-linea">{dinero(a, "MXN")}</span>}
      {mb && <span className="pt-linea">{dinero(b, "USD")}</span>}
      {!ma && !mb && "—"}
    </>
  );

  return (
    <CascaronMiembro yo={yo} objetivo={objetivo} vistaAdmin={vistaAdmin}>
      <section className="pt-hola">
        <p className="pt-hola__fecha">{hoy}</p>
        <h1 className="pt-h1">
          {saludo()}, {trato(objetivo.titulo, objetivo.nombre)}.
        </h1>
        <p className="pt-lead">
          Este es tu expediente patrimonial.
          {notas[0] ? ` La nota de evolución más reciente es de ${hace(notas[0].creadoEn)}.` : " Aquí verás cada avance de tus inversiones."}
        </p>
      </section>

      <SignosVitales
        titulo="Signos vitales de tu patrimonio"
        sub="Tus números de hoy, en un vistazo."
        signos={[
          { label: "Capital comprometido", valor: dosMonedas(comprometidoMXN, comprometidoUSD, mxn.length > 0, usd.length > 0), detalle: `${inversiones.length} ${inversiones.length === 1 ? "inversión" : "inversiones"}` },
          {
            label: "Pagado a la fecha",
            valor: dosMonedas(pagadoMXN, pagadoUSD, mxn.length > 0, usd.length > 0),
            detalle: comprometidoMXN > 0 ? `${Math.round((pagadoMXN / comprometidoMXN) * 100)}% de lo comprometido` : undefined,
            tono: "oro",
          },
          { label: "Expedientes en curso", valor: activas, detalle: activas ? "Con seguimiento de Fran" : "Sin pendientes" },
          proximo
            ? {
                label: vencidos.length ? "Pago vencido" : "Próximo pago",
                valor: dinero(proximo.monto, proximo.inv.moneda),
                detalle: `${proximo.fechaProgramada ? fecha(proximo.fechaProgramada) : "Fecha por definir"}, ${proximo.concepto.toLowerCase()}`,
                tono: vencidos.length ? "alerta" : "azul",
              }
            : { label: "Próximo pago", valor: "Sin pagos pendientes", tono: "azul" },
        ]}
      />

      <Seccion titulo="Tus expedientes" sub="Toca uno para ver su evolución completa, pagos y documentos." id="expedientes">
        {inversiones.length ? (
          <ul className="pt-exps">
            {inversiones.map((inv) => {
              const r = resumenPagos(inv);
              const actual = etapaActual(inv);
              const nota = ultimaNota(inv);
              const esObra = actual && /construcci|urbaniz/i.test(actual.titulo);
              return (
                <li key={inv.id}>
                  <a className="pt-exp" href={`/portal/inversion/${inv.id}${q}`}>
                    <div className="pt-exp__top">
                      <Chip tono={inv.tipo === "remate" ? "azul" : "oro"}>{TIPO[inv.tipo].label}</Chip>
                      <span className="pt-exp__estado">{ESTADO_INVERSION[inv.estado]}</span>
                    </div>
                    <h3>{inv.nombre}</h3>
                    <p className="pt-exp__ubic">{inv.ubicacion}</p>
                    <div className="pt-exp__mid">
                      <Anillo pct={avanceGeneral(inv)} size={104} grosor={6} sub="avance" />
                      <dl>
                        <div>
                          <dt>Etapa actual</dt>
                          <dd>{actual ? `${actual.titulo}${esObra ? `, ${inv.avanceObra}%` : ""}` : "—"}</dd>
                        </div>
                        <div>
                          <dt>Pagado</dt>
                          <dd>{r.pct}%</dd>
                        </div>
                        <div>
                          <dt>{TIPO[inv.tipo].fechaFin}</dt>
                          <dd>{inv.entregaEstimada ? mesAnio(inv.entregaEstimada) : "Por definir"}</dd>
                        </div>
                      </dl>
                    </div>
                    {nota && (
                      <p className="pt-exp__nota">
                        <span>{hace(nota.creadoEn)}</span>
                        {nota.titulo}
                      </p>
                    )}
                    <span className="pt-exp__ir">
                      Abrir expediente <Icono nombre="flecha" />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="pt-vacio">Tu primer expediente aparecerá aquí en cuanto firmes tu inversión. Mientras, Fran está a un mensaje de distancia.</p>
        )}
      </Seccion>

      <div className="pt-dos">
        <Seccion titulo="Notas de evolución" sub="Lo último que pasó con tus inversiones." id="notas">
          <NotasLista notas={notas.slice(0, 4)} conInversion />
        </Seccion>

        <aside className="pt-lado">
          <section className="pt-tarjeta pt-rango-mini" aria-labelledby="rango-h">
            <p className="pt-mini">Tu rango en el club</p>
            <h2 id="rango-h" className="pt-h3">{est.rango.actual.nombre}</h2>
            <p>
              {est.directosMiembros} {est.directosMiembros === 1 ? "colega que invitaste ya es miembro" : "colegas que invitaste ya son miembros"}.
              {est.rango.siguiente ? ` Te faltan ${est.rango.faltan} para ${est.rango.siguiente.nombre}.` : " Llegaste al rango más alto."}
            </p>
            <Escalera idx={est.rango.idx} colegas={est.directosMiembros} compacta />
            <a className="pt-btn pt-btn--ghost pt-btn--sm" href={`/portal/red${q}`}>
              Ver mi red
            </a>
          </section>

          <section className="pt-tarjeta pt-interconsulta" aria-labelledby="ic-h">
            <p className="pt-mini">Interconsulta</p>
            <h2 id="ic-h" className="pt-h3">¿Una duda sobre tu inversión?</h2>
            <p>Escríbele a Fran. Responde el mismo día, y si hace falta te conecta con el abogado o el contador.</p>
            <a className="pt-btn pt-btn--oro" href={waLink(`Hola Fran, soy ${objetivo.titulo} ${objetivo.nombre}. Tengo una duda sobre mi expediente.`)} target="_blank" rel="noopener noreferrer">
              <Icono nombre="wa" />
              Escribirle a Fran
            </a>
          </section>

          <ul className="pt-confianza pt-confianza--col">
            <li><Icono nombre="escudo" />Tu dinero va directo al desarrollador, nunca al club.</li>
            <li><Icono nombre="doc" />Contratos a tu nombre, revisados por abogado.</li>
            <li><Icono nombre="reloj" />Cada avance queda registrado con fecha.</li>
          </ul>
        </aside>
      </div>
    </CascaronMiembro>
  );
}
