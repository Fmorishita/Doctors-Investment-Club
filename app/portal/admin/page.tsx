import type { Metadata } from "next";
import { Chip, Icono, NotasLista, Seccion, SignosVitales } from "@/components/portal/piezas";
import { TIPO } from "@/lib/portal/copy";
import { requerirAdmin } from "@/lib/portal/dal";
import { diasDesde, dinero, fecha, hace, nombreCompleto, resumenPagos, saludo, ultimaNota } from "@/lib/portal/format";
import { estadisticaRed } from "@/lib/portal/red";

export const metadata: Metadata = { title: "Panel" };

export default async function Panel() {
  const { yo, store } = await requerirAdmin();
  const [miembros, inversiones, red] = await Promise.all([store.miembros(), store.todasLasInversiones(), store.red()]);
  const porId = new Map(miembros.map((m) => [m.id, m]));
  const gente = miembros.filter((m) => m.rol !== "admin");
  const cuenta = (e: string) => gente.filter((m) => m.estado === e).length;
  const activas = inversiones.filter((i) => i.estado === "activa");
  const tot = (moneda: "MXN" | "USD", f: (i: (typeof inversiones)[number]) => number) => inversiones.filter((i) => i.moneda === moneda).reduce((s, i) => s + f(i), 0);

  const vencidos = inversiones.flatMap((i) => resumenPagos(i).vencidos.map((p) => ({ p, i })));
  const sinNota = activas
    .map((i) => ({ i, dias: diasDesde(ultimaNota(i)?.creadoEn) }))
    .filter((x) => x.dias >= 30)
    .sort((a, b) => b.dias - a.dias);
  const sinAcceso = gente.filter((m) => m.estado === "miembro" && !m.tieneCuenta);
  const notas = inversiones
    .flatMap((i) => i.notas.map((n) => ({ ...n, inversion: `${i.nombre}, ${porId.get(i.miembroId)?.nombre || ""}`, inversionId: i.id })))
    .sort((a, b) => b.creadoEn.localeCompare(a.creadoEn))
    .slice(0, 5);
  const lideres = gente
    .map((m) => ({ m, e: estadisticaRed(red, m.id) }))
    .filter((x) => x.e.directos > 0)
    .sort((a, b) => b.e.directosMiembros - a.e.directosMiembros || b.e.total - a.e.total)
    .slice(0, 5);
  const pendientes = vencidos.length + sinNota.length + sinAcceso.length;

  return (
    <>
      <section className="pt-hola">
        <h1 className="pt-h1">
          {saludo()}, {yo.nombre.split(" ")[0]}.
        </h1>
        <p className="pt-lead">
          {pendientes ? `Hay ${pendientes} ${pendientes === 1 ? "pendiente que necesita" : "pendientes que necesitan"} tu atención. Cada nota que publicas es confianza para un miembro.` : "Todo al día. Tus miembros tienen información fresca."}
        </p>
      </section>

      <SignosVitales
        titulo="Signos vitales del club"
        signos={[
          { label: "Miembros", valor: cuenta("miembro"), detalle: `${cuenta("consulta")} en consulta, ${cuenta("invitado")} invitados` },
          { label: "Capital comprometido", valor: <><span className="pt-linea">{dinero(tot("MXN", (i) => i.montoTotal), "MXN", true)}</span><span className="pt-linea">{dinero(tot("USD", (i) => i.montoTotal), "USD", true)}</span></> },
          { label: "Pagado por los miembros", valor: <><span className="pt-linea">{dinero(tot("MXN", (i) => resumenPagos(i).pagado), "MXN", true)}</span><span className="pt-linea">{dinero(tot("USD", (i) => resumenPagos(i).pagado), "USD", true)}</span></>, tono: "oro" },
          { label: "Expedientes en curso", valor: activas.length, detalle: `${inversiones.filter((i) => i.tipo === "remate").length} remates hipotecarios`, tono: "azul" },
        ]}
      />

      <div className="pt-dos">
        <Seccion titulo="Requiere tu atención" id="atencion">
          {pendientes === 0 && <p className="pt-vacio">Nada pendiente. Buen momento para publicar una nota de avance.</p>}
          <ul className="pt-alertas">
            {vencidos.map(({ p, i }) => (
              <li key={p.id} className="is-alerta">
                <Icono nombre="reloj" />
                <div>
                  <p>
                    <b>Pago vencido:</b> {nombreCompleto(porId.get(i.miembroId)?.titulo || "", porId.get(i.miembroId)?.nombre || "")}, {p.concepto.toLowerCase()} por {dinero(p.monto, i.moneda)}
                  </p>
                  <span>Vencía el {fecha(p.fechaProgramada)} en {i.nombre}</span>
                </div>
                <a className="pt-btn pt-btn--ghost pt-btn--sm" href={`/portal/admin/inversiones/${i.id}#pagos`}>Revisar</a>
              </li>
            ))}
            {sinNota.map(({ i, dias }) => (
              <li key={i.id}>
                <Icono nombre="doc" />
                <div>
                  <p>
                    <b>Sin nota de evolución hace {dias} días:</b> {i.nombre}
                  </p>
                  <span>{nombreCompleto(porId.get(i.miembroId)?.titulo || "", porId.get(i.miembroId)?.nombre || "")}. Una nota corta basta para que se sienta acompañado.</span>
                </div>
                <a className="pt-btn pt-btn--ghost pt-btn--sm" href={`/portal/admin/inversiones/${i.id}#nota`}>Publicar nota</a>
              </li>
            ))}
            {sinAcceso.map((m) => (
              <li key={m.id}>
                <Icono nombre="candado" />
                <div>
                  <p>
                    <b>Aún sin acceso al portal:</b> {nombreCompleto(m.titulo, m.nombre)}
                  </p>
                  <span>Genera su enlace y mándaselo por WhatsApp.</span>
                </div>
                <a className="pt-btn pt-btn--ghost pt-btn--sm" href={`/portal/admin/miembros/${m.id}#acceso`}>Dar acceso</a>
              </li>
            ))}
          </ul>
        </Seccion>

        <aside className="pt-lado">
          <Seccion titulo="Quién trae más colegas" id="lideres">
            <ol className="pt-lideres">
              {lideres.map(({ m, e }) => (
                <li key={m.id}>
                  <a href={`/portal/admin/miembros/${m.id}`}>{nombreCompleto(m.titulo, m.nombre)}</a>
                  <span>
                    {e.directosMiembros} miembros, red de {e.total}
                  </span>
                  <Chip tono="oro">{e.rango.actual.nombre}</Chip>
                </li>
              ))}
            </ol>
            <a className="pt-btn pt-btn--ghost pt-btn--sm" href="/portal/admin/red">Ver la telaraña completa</a>
          </Seccion>
        </aside>
      </div>

      <div className="pt-dos">
        <Seccion titulo="Últimas notas publicadas" id="notas">
          <NotasLista notas={notas} conInversion base="/portal/admin/inversiones/" />
        </Seccion>
        <aside className="pt-lado">
          <Seccion titulo="Expedientes recientes" id="recientes">
            <ul className="pt-mini-lista">
              {inversiones.slice(0, 6).map((i) => (
                <li key={i.id}>
                  <a href={`/portal/admin/inversiones/${i.id}`}>{i.nombre}</a>
                  <span>
                    {TIPO[i.tipo].corto}, {porId.get(i.miembroId)?.nombre}. Última nota {hace(ultimaNota(i)?.creadoEn) || "sin notas"}
                  </span>
                </li>
              ))}
            </ul>
            <a className="pt-btn pt-btn--oro pt-btn--sm" href="/portal/admin/miembros">Abrir un expediente</a>
          </Seccion>
        </aside>
      </div>
    </>
  );
}
