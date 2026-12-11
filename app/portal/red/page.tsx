import type { Metadata } from "next";
import { CascaronMiembro } from "@/components/portal/Cascaron";
import { RedTelarana } from "@/components/portal/RedTelarana";
import { Copiar } from "@/components/portal/cliente";
import { Chip, Escalera, Icono, Seccion } from "@/components/portal/piezas";
import { urlSitio } from "@/lib/portal/config";
import { ESTADO_MIEMBRO } from "@/lib/portal/copy";
import { miembroObjetivo } from "@/lib/portal/dal";
import { fecha, nombreCompleto } from "@/lib/portal/format";
import { estadisticaRed, hijosPorPadre, linaje, vistaDeMiembro } from "@/lib/portal/red";
import { getStore } from "@/lib/portal/store";

export const metadata: Metadata = { title: "Mi red" };

export default async function MiRed({ searchParams }: { searchParams: Promise<{ como?: string }> }) {
  const { como } = await searchParams;
  const { yo, objetivo, vistaAdmin } = await miembroObjetivo(como);
  const red = await (await getStore()).red();
  const est = estadisticaRed(red, objetivo.id);
  const nodos = vistaDeMiembro(red, objetivo.id);
  const directos = hijosPorPadre(red).get(objetivo.id) || [];
  const quien = linaje(red, objetivo.id)[0];
  const enlace = `${urlSitio()}/?ref=${encodeURIComponent(objetivo.codigo)}`;
  const mensaje = `Hola, soy ${nombreCompleto(objetivo.titulo, objetivo.nombre)}. Estoy en Doctors Investing Club, un club privado de médicos que invierten en bienes raíces en Baja California. Creo que te puede interesar: ${enlace}`;
  const siguiente = est.rango.siguiente;
  const progreso = siguiente ? Math.round(((est.directosMiembros - est.rango.actual.min) / (siguiente.min - est.rango.actual.min)) * 100) : 100;

  return (
    <CascaronMiembro yo={yo} objetivo={objetivo} vistaAdmin={vistaAdmin}>
      <section className="pt-hola">
        <h1 className="pt-h1">Tu red en el club.</h1>
        <p className="pt-lead">
          Cada colega que invitas y se une te sube de rango. Se reconoce con estatus y experiencias, nunca con comisiones.
          {quien && ` A ti te invitó ${nombreCompleto(quien.titulo, quien.nombre)}.`}
        </p>
      </section>

      <section className="pt-rango" aria-labelledby="rango-h">
        <div className="pt-rango__cab">
          <div>
            <p className="pt-mini">Tu rango</p>
            <h2 id="rango-h" className="pt-rango__nombre">{est.rango.actual.nombre}</h2>
            <p className="pt-rango__premio">{est.rango.actual.premio}</p>
          </div>
          <dl className="pt-rango__datos">
            <div>
              <dt>Colegas que invitaste</dt>
              <dd>{est.directos}</dd>
            </div>
            <div>
              <dt>Ya son miembros</dt>
              <dd>{est.directosMiembros}</dd>
            </div>
            <div>
              <dt>Tu red completa</dt>
              <dd>{est.total}</dd>
            </div>
          </dl>
        </div>
        {siguiente && (
          <div className="pt-rango__sig">
            <div className="pt-barra" role="img" aria-label={`${progreso}% del camino a ${siguiente.nombre}`}>
              <span style={{ width: `${Math.max(4, progreso)}%` }} />
            </div>
            <p>
              Te {est.rango.faltan === 1 ? "falta 1 colega" : `faltan ${est.rango.faltan} colegas`} para <b>{siguiente.nombre}</b>: {siguiente.premio.charAt(0).toLowerCase() + siguiente.premio.slice(1)}
            </p>
          </div>
        )}
        <Escalera idx={est.rango.idx} colegas={est.directosMiembros} />
      </section>

      <Seccion titulo="Tu telaraña" sub="Tú al centro; alrededor, los colegas que invitaste y a quién trajeron ellos." id="telarana">
        <RedTelarana nodos={nodos} modo="miembro" vacio="Tu red empieza con el primer colega que invites. Comparte tu enlace aquí abajo." />
      </Seccion>

      <div className="pt-dos">
        <section className="pt-tarjeta pt-invitar" aria-labelledby="inv-h">
          <p className="pt-mini">Invita a un colega</p>
          <h2 id="inv-h" className="pt-h3">Tu enlace personal</h2>
          <p>Cuando un colega llega con tu enlace, queda registrado que tú lo invitaste. Fran lo atiende con el mismo cuidado que a ti.</p>
          <p className="pt-codigo">
            <span>Tu código</span>
            <b>{objetivo.codigo}</b>
          </p>
          <code className="pt-enlace">{enlace}</code>
          <div className="pt-fila">
            <a className="pt-btn pt-btn--oro" href={`https://wa.me/?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noopener noreferrer">
              <Icono nombre="wa" />
              Compartir por WhatsApp
            </a>
            <Copiar texto={enlace}>Copiar enlace</Copiar>
          </div>
          <p className="pt-nota-fina">Recompensas solo en especie. No hay pagos en efectivo ni porcentajes por invitar colegas.</p>
        </section>

        <Seccion titulo="Colegas que invitaste" id="directos">
          {directos.length ? (
            <ul className="pt-personas">
              {directos.map((p) => {
                const sub = estadisticaRed(red, p.id);
                return (
                  <li key={p.id}>
                    <span className={`pt-punto is-${p.estado}`} aria-hidden="true" />
                    <div>
                      <p className="pt-personas__nombre">{nombreCompleto(p.titulo, p.nombre)}</p>
                      <p className="pt-personas__det">
                        {p.especialidad}
                        {sub.total ? `. Trajo a ${sub.total} ${sub.total === 1 ? "colega" : "colegas"}` : ""}
                      </p>
                    </div>
                    <div className="pt-personas__der">
                      <Chip tono={p.estado === "miembro" ? "oro" : p.estado === "consulta" ? "azul" : "tenue"}>{ESTADO_MIEMBRO[p.estado].label}</Chip>
                      <span>Desde {fecha(p.creadoEn)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="pt-vacio">Aún no has invitado a nadie. Tu primer colega te acerca a Fellow.</p>
          )}
        </Seccion>
      </div>
    </CascaronMiembro>
  );
}
