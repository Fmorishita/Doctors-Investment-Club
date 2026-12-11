// Piezas visuales del portal (componentes de servidor).
import type { ReactNode } from "react";
import { CATEGORIA_DOC, ESTADO_ETAPA, FASES_OBRA, RANGOS, TIPO_NOTA } from "@/lib/portal/copy";
import { dinero, etapasOrdenadas, fecha, hace, iniciales, mesAnio, pagosConEstado } from "@/lib/portal/format";
import type { Documento, Etapa, Inversion, Moneda, Nota, Pago } from "@/lib/portal/types";
import { Encender } from "./cliente";

export function Marca({ className = "pt-marca" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="19" stroke="currentColor" strokeWidth="1.2" />
      <path d="M6 23h6l2-6 3 11 3-15 2 10h3v-4h3v-5h3v9h3" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function Icono({ nombre }: { nombre: "wa" | "doc" | "check" | "reloj" | "escudo" | "flecha" | "candado" | "red" | "casa" | "salir" | "lupa" | "mas" | "persona" }) {
  const p: Record<string, ReactNode> = {
    wa: <path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z" />,
    doc: <><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4M10 12h5M10 16h5" /></>,
    check: <path d="m5 12.5 4.2 4.2L19 7" />,
    reloj: <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>,
    escudo: <><path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6L12 3Z" /><path d="m8.8 12.2 2.3 2.3 4.2-4.6" /></>,
    flecha: <path d="M5 12h14M13 6l6 6-6 6" />,
    candado: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
    red: <><circle cx="12" cy="6" r="2.4" /><circle cx="5.5" cy="17" r="2.4" /><circle cx="18.5" cy="17" r="2.4" /><path d="m10.8 8 -4 6.8M13.2 8l4 6.8M8 17h8" /></>,
    casa: <><path d="M4 11 12 4l8 7" /><path d="M6 10v10h12V10M10 20v-5h4v5" /></>,
    salir: <><path d="M14 4h5v16h-5" /><path d="M10 8l-4 4 4 4M6 12h10" /></>,
    lupa: <><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" /></>,
    mas: <path d="M12 5v14M5 12h14" />,
    persona: <><circle cx="12" cy="8" r="3.4" /><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6" /></>,
  };
  return (
    <svg className="pt-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {p[nombre]}
    </svg>
  );
}

export function Chip({ children, tono = "neutro" }: { children: ReactNode; tono?: "neutro" | "oro" | "azul" | "ok" | "alerta" | "tenue" }) {
  return <span className={`pt-chip pt-chip--${tono}`}>{children}</span>;
}

export function Anillo({ pct, size = 132, grosor = 7, sub }: { pct: number; size?: number; grosor?: number; sub?: string }) {
  const r = (size - grosor) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, Math.round(pct)));
  return (
    <div className="pt-anillo" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="pt-anillo__pista" cx={size / 2} cy={size / 2} r={r} strokeWidth={grosor} />
        <circle
          className="pt-anillo__arco"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={grosor}
          strokeDasharray={`${(c * v) / 100} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="pt-anillo__txt">
        <b>{v}%</b>
        {sub && <span>{sub}</span>}
      </div>
    </div>
  );
}

const PULSO = "M0 26 H190 L204 26 L214 8 L226 38 L238 2 L250 34 L258 26 H360 L370 26 L378 18 L386 32 L394 26 H600";

export function Pulso({ className = "pt-pulso" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true">
      <path className="pt-pulso__base" d={PULSO} />
      <path className="pt-pulso__luz" pathLength={1} d={PULSO} />
    </svg>
  );
}

export type Signo = { label: string; valor: ReactNode; detalle?: ReactNode; tono?: "oro" | "azul" | "alerta" };

export function SignosVitales({ titulo, sub, signos }: { titulo: string; sub?: string; signos: Signo[] }) {
  return (
    <section className="pt-monitor" aria-labelledby="sv-h">
      <div className="pt-monitor__cab">
        <div>
          <h2 id="sv-h" className="pt-h3">{titulo}</h2>
          {sub && <p className="pt-monitor__sub">{sub}</p>}
        </div>
        <span className="pt-monitor__vivo" aria-hidden="true"><i />En línea</span>
      </div>
      <Pulso />
      <dl className="pt-signos">
        {signos.map((s) => (
          <div key={s.label} className={s.tono ? `is-${s.tono}` : undefined}>
            <dt>{s.label}</dt>
            <dd>
              <b>{s.valor}</b>
              {s.detalle && <span>{s.detalle}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Evolucion({ etapas }: { etapas: Etapa[] }) {
  const lista = etapasOrdenadas(etapas);
  return (
    <Encender as="ol" className="pt-evo">
      {lista.map((e, i) => (
        <li key={e.id} className={`is-${e.estado}`} data-luz={e.estado !== "pendiente" ? "" : undefined}>
          <span className="pt-evo__n" aria-hidden="true">
            {e.estado === "completada" ? <Icono nombre="check" /> : i + 1}
          </span>
          <div>
            <p className="pt-evo__estado">
              {ESTADO_ETAPA[e.estado]}
              {e.fecha && <time dateTime={e.fecha}>{e.estado === "pendiente" ? `Estimada: ${mesAnio(e.fecha)}` : fecha(e.fecha)}</time>}
            </p>
            <h3>{e.titulo}</h3>
            {e.descripcion && <p className="pt-evo__desc">{e.descripcion}</p>}
          </div>
        </li>
      ))}
    </Encender>
  );
}

/** Ruta con forma de electrocardiograma: cada etapa es un latido. */
export function Ruta({ etapas }: { etapas: Etapa[] }) {
  const lista = etapasOrdenadas(etapas);
  const n = Math.max(lista.length, 2);
  const w = 1000;
  const paso = w / (n - 1);
  const actual = lista.findIndex((e) => e.estado === "en_curso");
  const hechas = lista.filter((e) => e.estado === "completada").length;
  const hasta = actual >= 0 ? actual : Math.max(0, hechas - 1);
  const xs = lista.map((_, i) => i * paso);
  const linea = (fin: number) => {
    let d = `M0 60`;
    for (let i = 1; i <= fin; i++) {
      const x0 = xs[i - 1];
      const m = x0 + paso * 0.5;
      d += ` H${m - 22} L${m - 14} 60 L${m - 8} 30 L${m} 88 L${m + 8} 42 L${m + 14} 60 H${xs[i]}`;
    }
    return d;
  };
  return (
    <div className="pt-ruta">
      <div className="pt-ruta__in">
      <svg viewBox={`0 0 ${w} 110`} preserveAspectRatio="none" aria-hidden="true">
        <path className="pt-ruta__base" d={linea(lista.length - 1)} />
        {hasta > 0 && <path className="pt-ruta__hecha" pathLength={1} d={linea(hasta)} />}
      </svg>
      <ol>
        {lista.map((e, i) => (
          <li key={e.id} className={`is-${e.estado}`} style={{ left: `${(i / (n - 1)) * 100}%` }}>
            <span className="pt-ruta__punto" aria-hidden="true" />
            <span className="pt-ruta__txt">{e.titulo}</span>
            <span className="sr">{ESTADO_ETAPA[e.estado]}</span>
          </li>
        ))}
      </ol>
      </div>
    </div>
  );
}

function faseEstado(avance: number, i: number) {
  const hasta = FASES_OBRA[i].hasta;
  const desde = i === 0 ? 0 : FASES_OBRA[i - 1].hasta;
  if (avance >= hasta) return "hecha";
  if (avance > desde) return "curso";
  return "plano";
}

/** "Tu casa, capa por capa": el plano se vuelve dorado conforme avanza la obra. */
export function Obra({ tipo, avance }: { tipo: Inversion["tipo"]; avance: number }) {
  const fases = FASES_OBRA.map((f, i) => ({ ...f, estado: faseEstado(avance, i) }));
  return (
    <figure className="pt-obra">
      {tipo === "departamento" ? <Torre avance={avance} /> : tipo === "terreno" ? <Lotes avance={avance} /> : <Casa estados={fases.map((f) => f.estado)} />}
      <figcaption>
        <p className="pt-obra__pct">
          <b>{avance}%</b> avance de {tipo === "terreno" ? "urbanización" : "obra"}
        </p>
        {tipo !== "terreno" && (
          <ul className="pt-fases">
            {fases.map((f) => (
              <li key={f.nombre} className={`is-${f.estado}`}>
                <i aria-hidden="true" />
                {f.nombre}
                <span className="sr">: {f.estado === "hecha" ? "terminada" : f.estado === "curso" ? "en curso" : "pendiente"}</span>
              </li>
            ))}
          </ul>
        )}
      </figcaption>
    </figure>
  );
}

function Casa({ estados }: { estados: string[] }) {
  const c = (i: number) => `ob-capa is-${estados[i]}`;
  return (
    <svg className="pt-obra__svg" viewBox="0 0 360 230" role="img" aria-label="Dibujo de la casa por fases de obra">
      <line className="ob-suelo" x1="8" y1="206" x2="352" y2="206" />
      <g className={c(0)}>
        <rect x="46" y="196" width="268" height="10" />
      </g>
      <g className={c(1)}>
        <path d="M58 196V110M160 196V110M250 196V40M302 196V110M58 110V40" />
        <path d="M50 110H310M50 40H258" />
      </g>
      <g className={c(2)}>
        <path className="ob-relleno" d="M58 110H302V196H58Z M58 40H250V110H58Z" />
      </g>
      <g className={c(3)}>
        <rect className="ob-vidrio" x="172" y="124" width="66" height="72" />
        <rect className="ob-vidrio" x="76" y="128" width="64" height="40" />
        <rect className="ob-vidrio" x="80" y="56" width="74" height="38" />
        <path className="ob-fina" d="M196 52v44M220 52v44M70 186h80" />
      </g>
      <g className={c(4)}>
        <path d="M42 40H266M42 34H266V40M250 96h66v14M262 96v14M290 96v14" />
        <path className="ob-fina" d="M322 206c0-14 8-24 8-36 0-10-6-16-6-16s-6 6-6 16c0 12 4 22 4 36" />
      </g>
    </svg>
  );
}

function Torre({ avance }: { avance: number }) {
  const pisos = 14;
  const llenos = (avance / 100) * pisos;
  return (
    <svg className="pt-obra__svg" viewBox="0 0 360 260" role="img" aria-label={`Torre de ${pisos} niveles con ${Math.floor(llenos)} construidos`}>
      <line className="ob-suelo" x1="8" y1="244" x2="352" y2="244" />
      {Array.from({ length: pisos }, (_, i) => {
        const y = 230 - i * 15;
        const estado = i + 1 <= llenos ? "hecha" : i < llenos ? "curso" : "plano";
        return (
          <g key={i} className={`ob-capa is-${estado}`}>
            <rect className="ob-relleno" x="120" y={y} width="120" height="13" />
            <path className="ob-fina" d={`M146 ${y + 3}v7M172 ${y + 3}v7M198 ${y + 3}v7M224 ${y + 3}v7`} />
          </g>
        );
      })}
      {avance < 100 && (
        <g className="ob-grua">
          <path d="M268 244V36M240 44H340M268 36l-28 8M268 36l72 8M326 44v40" />
          <rect x="320" y="84" width="12" height="10" />
        </g>
      )}
    </svg>
  );
}

function Lotes({ avance }: { avance: number }) {
  const calles = Math.round((avance / 100) * 4);
  return (
    <svg className="pt-obra__svg" viewBox="0 0 360 220" role="img" aria-label="Plano del fraccionamiento">
      {Array.from({ length: 4 }, (_, i) => (
        <path key={i} className={`ob-capa is-${i < calles ? "hecha" : "plano"}`} d={i % 2 ? `M${40 + i * 80} 20V200` : `M20 ${30 + i * 50}H340`} />
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const x = 34 + (i % 6) * 50;
        const y = 44 + Math.floor(i / 6) * 74;
        return <rect key={i} className={`ob-lote${i === 7 ? " is-tuyo" : ""}`} x={x} y={y} width="40" height="54" />;
      })}
    </svg>
  );
}

export function NotasLista({ notas, conInversion, base = "/portal/inversion/" }: { notas: (Nota & { inversion?: string; inversionId?: string })[]; conInversion?: boolean; base?: string }) {
  if (!notas.length) return <p className="pt-vacio">Aún no hay notas de evolución. En cuanto haya un avance, Fran lo publica aquí.</p>;
  return (
    <ol className="pt-notas">
      {notas.map((n) => (
        <li key={n.id}>
          <p className="pt-nota__meta">
            <Chip tono={n.tipo === "legal" ? "azul" : n.tipo === "pago" ? "ok" : "oro"}>{TIPO_NOTA[n.tipo]}</Chip>
            <time dateTime={n.creadoEn} title={fecha(n.creadoEn)}>{hace(n.creadoEn)}</time>
            {conInversion && n.inversion && (
              <a className="pt-nota__inv" href={`${base}${n.inversionId}`}>
                {n.inversion}
              </a>
            )}
          </p>
          <h3>{n.titulo}</h3>
          <p className="pt-nota__cuerpo">{n.cuerpo}</p>
          {n.fotoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="pt-nota__foto" src={n.fotoUrl} alt={`Foto: ${n.titulo}`} loading="lazy" />
          )}
          <p className="pt-nota__autor">
            <span className="pt-av" aria-hidden="true">{iniciales(n.autor)}</span>
            {n.autor}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function DocumentosLista({ docs, demo }: { docs: Documento[]; demo?: boolean }) {
  if (!docs.length) return <p className="pt-vacio">Tus documentos aparecerán aquí: contrato, recibos, dictámenes y escrituras.</p>;
  return (
    <ul className="pt-docs">
      {docs.map((d) => (
        <li key={d.id}>
          <span className="pt-docs__ico" aria-hidden="true"><Icono nombre="doc" /></span>
          <div>
            <p className="pt-docs__nombre">{d.nombre}</p>
            <p className="pt-docs__meta">
              {CATEGORIA_DOC[d.categoria]}, {fecha(d.creadoEn)}
              {d.verificado && (
                <span className="pt-verif">
                  <Icono nombre="escudo" />
                  Revisado por abogado
                </span>
              )}
            </p>
          </div>
          {d.url ? (
            <a className="pt-btn pt-btn--ghost pt-btn--sm" href={d.url} target="_blank" rel="noopener noreferrer">
              Abrir
            </a>
          ) : (
            <span className="pt-docs__ej">{demo ? "Ejemplo" : "Sin archivo"}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

export function PagosLista({ pagos, moneda, total }: { pagos: Pago[]; moneda: Moneda; total: number }) {
  const lista = pagosConEstado(pagos);
  if (!lista.length) return <p className="pt-vacio">Sin pagos registrados.</p>;
  const pagado = lista.filter((p) => p.estado === "pagado").reduce((s, p) => s + p.monto, 0);
  const pct = total > 0 ? Math.min(100, (pagado / total) * 100) : 0;
  const pendientes = lista.filter((p) => p.estado !== "pagado");
  const visibles = pendientes.slice(0, 3);
  return (
    <div className="pt-pagos">
      <div className="pt-barra" role="img" aria-label={`Pagado ${Math.round(pct)}% del total`}>
        <span style={{ width: `${pct}%` }} />
      </div>
      <p className="pt-pagos__res">
        <b>{dinero(pagado, moneda)}</b> pagado de {dinero(total, moneda)}
      </p>
      {visibles.length > 0 && <p className="pt-mini">Próximos pagos</p>}
      <ul className="pt-pagos__lista">
        {visibles.map((p) => (
          <FilaPago key={p.id} p={p} moneda={moneda} />
        ))}
      </ul>
      <details className="pt-detalles">
        <summary>Ver los {lista.length} pagos</summary>
        <ul className="pt-pagos__lista">
          {lista.map((p) => (
            <FilaPago key={p.id} p={p} moneda={moneda} />
          ))}
        </ul>
      </details>
    </div>
  );
}

function FilaPago({ p, moneda }: { p: Pago; moneda: Moneda }) {
  return (
    <li className={`is-${p.estado}`}>
      <div>
        <p>{p.concepto}</p>
        <span>{p.estado === "pagado" ? `Pagado el ${fecha(p.fechaPagado || p.fechaProgramada)}` : p.fechaProgramada ? fecha(p.fechaProgramada) : "Fecha por definir"}</span>
      </div>
      <div className="pt-pagos__monto">
        <b>{dinero(p.monto, moneda)}</b>
        <Chip tono={p.estado === "pagado" ? "ok" : p.estado === "vencido" ? "alerta" : "tenue"}>{p.estado === "pagado" ? "Pagado" : p.estado === "vencido" ? "Vencido" : "Pendiente"}</Chip>
      </div>
    </li>
  );
}

export function Escalera({ idx, colegas, compacta = false }: { idx: number; colegas: number; compacta?: boolean }) {
  return (
    <Encender as="ol" className={`pt-escalera${compacta ? " pt-escalera--compacta" : ""}`}>
      {RANGOS.map((r, i) => (
        <li key={r.id} className={i < idx ? "is-pasado" : i === idx ? "is-actual" : "is-futuro"} data-luz={i <= idx ? "" : undefined}>
          <span className="pt-escalera__n" aria-hidden="true">{i + 1}</span>
          <div>
            {!compacta && <p className="pt-escalera__req">{r.req}</p>}
            <h3>{r.nombre}</h3>
            {!compacta && <p>{r.premio}</p>}
          </div>
          {i === idx && <span className="sr">Tu rango actual, con {colegas} colegas miembros.</span>}
        </li>
      ))}
    </Encender>
  );
}

export function Seccion({ titulo, sub, id, children, accion }: { titulo: string; sub?: string; id?: string; children: ReactNode; accion?: ReactNode }) {
  return (
    <section className="pt-sec" aria-labelledby={id ? `${id}-h` : undefined} id={id}>
      <div className="pt-sec__cab">
        <div>
          <h2 className="pt-h2" id={id ? `${id}-h` : undefined}>{titulo}</h2>
          {sub && <p className="pt-sec__sub">{sub}</p>}
        </div>
        {accion}
      </div>
      {children}
    </section>
  );
}
