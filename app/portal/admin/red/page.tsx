import type { Metadata } from "next";
import { RedTelarana } from "@/components/portal/RedTelarana";
import { Chip, Seccion } from "@/components/portal/piezas";
import { requerirAdmin } from "@/lib/portal/dal";
import { nombreCompleto } from "@/lib/portal/format";
import { estadisticaRed, hijosPorPadre, vistaCompleta } from "@/lib/portal/red";

export const metadata: Metadata = { title: "Red de referidos" };

export default async function RedCompleta() {
  const { store } = await requerirAdmin();
  const red = await store.red();
  const nodos = vistaCompleta(red);
  const hijos = hijosPorPadre(red);
  const fundadores = (hijos.get("__raiz") || []).length;
  const niveles = Math.max(0, ...nodos.map((n) => n.nivel));
  const porReferido = red.filter((x) => x.invitadoPor).length;
  const ranking = red
    .map((x) => ({ x, e: estadisticaRed(red, x.id) }))
    .filter((r) => r.e.directos > 0)
    .sort((a, b) => b.e.total - a.e.total)
    .slice(0, 8);

  return (
    <>
      <section className="pt-hola">
        <h1 className="pt-h1">La telaraña del club.</h1>
        <p className="pt-lead">Quién invitó a quién, nivel por nivel. Toca a una persona para ver su cadena completa y abrir su ficha.</p>
      </section>

      <dl className="pt-cifras">
        <div>
          <dt>Personas en la red</dt>
          <dd>{red.length}</dd>
        </div>
        <div>
          <dt>Llegaron por un colega</dt>
          <dd>{red.length ? Math.round((porReferido / red.length) * 100) : 0}%</dd>
        </div>
        <div>
          <dt>Invitados directos del club</dt>
          <dd>{fundadores}</dd>
        </div>
        <div>
          <dt>Niveles de profundidad</dt>
          <dd>{niveles}</dd>
        </div>
      </dl>

      <Seccion titulo="Telaraña" id="telarana">
        <RedTelarana nodos={nodos} modo="admin" />
      </Seccion>

      <Seccion titulo="Las redes más grandes" sub="Ordenadas por el total de colegas que llegaron gracias a cada persona, en todos los niveles." id="ranking">
        <ol className="pt-lideres pt-lideres--ancho">
          {ranking.map(({ x, e }) => (
            <li key={x.id}>
              <a href={`/portal/admin/miembros/${x.id}`}>{nombreCompleto(x.titulo, x.nombre)}</a>
              <span>
                Invitó a {e.directos} ({e.directosMiembros} miembros). Red total de {e.total} en {e.niveles} {e.niveles === 1 ? "nivel" : "niveles"}.
              </span>
              <Chip tono="oro">{e.rango.actual.nombre}</Chip>
            </li>
          ))}
        </ol>
      </Seccion>
    </>
  );
}
