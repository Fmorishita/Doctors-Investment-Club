"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import type { NodoVista } from "@/lib/portal/red";

const ETIQUETA_ESTADO: Record<string, string> = {
  raiz: "El club",
  miembro: "Miembro",
  consulta: "En consulta",
  invitado: "Invitado",
  pausado: "En pausa",
};

type Pos = NodoVista & { x: number; y: number; a: number; r: number; desc: number; hijos: string[] };

const PRIMER_ANILLO = 150;
const ENTRE_ANILLOS = 122;
const radio = (nivel: number) => (nivel === 0 ? 0 : PRIMER_ANILLO + (nivel - 1) * ENTRE_ANILLOS);
const polar = (r: number, a: number) => ({ x: r * Math.cos(a), y: r * Math.sin(a) });

function distribuir(nodos: NodoVista[]) {
  const porId = new Map<string, Pos>();
  nodos.forEach((n) => porId.set(n.id, { ...n, x: 0, y: 0, a: 0, r: 0, desc: 0, hijos: [] }));
  let raiz: Pos | undefined;
  porId.forEach((n) => {
    if (n.padre && porId.has(n.padre)) porId.get(n.padre)!.hijos.push(n.id);
    else if (!raiz || n.nivel < raiz.nivel) raiz = n;
  });
  if (!raiz) return { lista: [] as Pos[], porId, raiz: null, maxNivel: 0 };
  const hojas = new Map<string, number>();
  const contar = (id: string): number => {
    const n = porId.get(id)!;
    const h = n.hijos.length ? n.hijos.reduce((s, c) => s + contar(c), 0) : 1;
    n.desc = n.hijos.reduce((s, c) => s + 1 + porId.get(c)!.desc, 0);
    hojas.set(id, h);
    return h;
  };
  contar(raiz.id);
  let maxNivel = 0;
  const asignar = (id: string, a0: number, a1: number, nivel: number) => {
    const n = porId.get(id)!;
    n.nivel = nivel;
    maxNivel = Math.max(maxNivel, nivel);
    n.a = (a0 + a1) / 2;
    n.r = radio(nivel);
    const p = polar(n.r, n.a);
    n.x = p.x;
    n.y = p.y;
    let a = a0;
    const total = hojas.get(id)!;
    n.hijos.forEach((c) => {
      const span = ((a1 - a0) * hojas.get(c)!) / total;
      asignar(c, a, a + span, nivel + 1);
      a += span;
    });
  };
  asignar(raiz.id, -Math.PI / 2, (3 * Math.PI) / 2, 0);
  return { lista: Array.from(porId.values()), porId, raiz, maxNivel };
}

function telarana(maxNivel: number) {
  const radios = 18;
  const caminos: string[] = [];
  const exterior = radio(maxNivel) + 46;
  for (let k = 0; k < radios; k++) {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / radios;
    const p = polar(exterior, a);
    caminos.push(`M0 0L${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
  }
  const anillos = Array.from({ length: maxNivel }, (_, i) => radio(i + 1)).concat(exterior);
  anillos.forEach((r) => {
    let d = "";
    for (let k = 0; k <= radios; k++) {
      const a = -Math.PI / 2 + (k * 2 * Math.PI) / radios;
      const p = polar(r, a);
      if (k === 0) d += `M${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      else {
        const am = a - Math.PI / radios;
        const c = polar(r * 0.94, am);
        d += `Q${c.x.toFixed(1)} ${c.y.toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      }
    }
    caminos.push(d);
  });
  return { caminos, exterior };
}

function enlace(p: Pos, h: Pos) {
  if (p.r === 0) return `M0 0L${h.x.toFixed(1)} ${h.y.toFixed(1)}`;
  const m = (p.r + h.r) / 2;
  const c1 = polar(m, p.a);
  const c2 = polar(m, h.a);
  return `M${p.x.toFixed(1)} ${p.y.toFixed(1)}C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${h.x.toFixed(1)} ${h.y.toFixed(1)}`;
}

export function RedTelarana({ nodos, modo, vacio }: { nodos: NodoVista[]; modo: "miembro" | "admin"; vacio?: string }) {
  const { lista, porId, raiz, maxNivel } = useMemo(() => distribuir(nodos), [nodos]);
  const web = useMemo(() => telarana(Math.max(1, maxNivel)), [maxNivel]);
  const [sel, setSel] = useState<string | null>(null);
  const [vista, setVista] = useState<"web" | "lista">("web");
  const [nombres, setNombres] = useState(modo === "miembro");
  const [t, setT] = useState({ x: 0, y: 0, k: 1 });
  const svgRef = useRef<SVGSVGElement>(null);
  const arrastre = useRef<{ id: number; x: number; y: number; tx: number; ty: number; movio: boolean } | null>(null);
  const toques = useRef(new Map<number, { x: number; y: number }>());
  const pellizco = useRef<{ d: number; k: number } | null>(null);

  const S = web.exterior + 70;
  // Píxeles por unidad del dibujo: así las etiquetas y los puntos se leen igual en celular y en escritorio.
  const [u, setU] = useState(0.6);
  useEffect(() => {
    const el = svgRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const medir = () => setU(Math.max(0.15, el.clientWidth / (2 * S)));
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [S, vista]);
  const fuente = Math.min(60, 12.5 / u);
  const minimo = 6.5 / u;

  const { ruta, abajo } = useMemo(() => {
    const ruta = new Set<string>();
    const abajo = new Set<string>();
    if (sel && porId.has(sel)) {
      let x: string | null = sel;
      while (x) {
        ruta.add(x);
        x = porId.get(x)?.padre ?? null;
      }
      const pila = [...(porId.get(sel)?.hijos || [])];
      while (pila.length) {
        const y = pila.pop()!;
        abajo.add(y);
        pila.push(...(porId.get(y)?.hijos || []));
      }
    }
    return { ruta, abajo };
  }, [sel, porId]);

  // Zoom con la rueda (sin bloquear el scroll de la página si no se está sobre el diagrama).
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const f = Math.exp(-e.deltaY * 0.0015);
      setT((v) => ({ ...v, k: Math.min(3.2, Math.max(0.55, v.k * f)) }));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [vista]);

  if (!raiz || lista.length <= 1) {
    return <p className="pt-vacio">{vacio || "Todavía no hay colegas en esta red."}</p>;
  }

  const escalaPx = () => {
    const el = svgRef.current;
    if (!el) return 1;
    return (2 * S) / Math.min(el.clientWidth, el.clientHeight || el.clientWidth);
  };

  const onDown = (e: RPointerEvent<SVGSVGElement>) => {
    toques.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (toques.current.size === 2) {
      const [a, b] = Array.from(toques.current.values());
      pellizco.current = { d: Math.hypot(a.x - b.x, a.y - b.y), k: t.k };
      arrastre.current = null;
      return;
    }
    arrastre.current = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: t.x, ty: t.y, movio: false };
  };
  const onMove = (e: RPointerEvent<SVGSVGElement>) => {
    if (toques.current.has(e.pointerId)) toques.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pellizco.current && toques.current.size === 2) {
      const [a, b] = Array.from(toques.current.values());
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      setT((v) => ({ ...v, k: Math.min(3.2, Math.max(0.55, (pellizco.current!.k * d) / pellizco.current!.d)) }));
      return;
    }
    const g = arrastre.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.movio && Math.hypot(dx, dy) < 4) return;
    if (!g.movio) {
      g.movio = true;
      (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
    }
    const s = escalaPx();
    setT((v) => ({ ...v, x: g.tx + dx * s, y: g.ty + dy * s }));
  };
  const onUp = (e: RPointerEvent<SVGSVGElement>) => {
    toques.current.delete(e.pointerId);
    if (toques.current.size < 2) pellizco.current = null;
    const g = arrastre.current;
    arrastre.current = null;
    if (g && !g.movio && e.target === e.currentTarget) setSel(null);
  };

  const elegido = sel ? porId.get(sel) : null;
  const cadena: Pos[] = [];
  if (elegido) {
    let x = elegido.padre;
    while (x && porId.has(x)) {
      cadena.push(porId.get(x)!);
      x = porId.get(x)!.padre;
    }
  }
  const hay = Boolean(sel);
  const visible = (n: Pos) => nombres || n.nivel <= 1 || ruta.has(n.id) || n.id === sel || (hay && porId.get(sel!)?.hijos.includes(n.id));

  return (
    <div className="pt-red">
      <div className="pt-red__barra">
        <div className="pt-seg" role="group" aria-label="Ver la red como">
          <button type="button" aria-pressed={vista === "web"} onClick={() => setVista("web")}>Telaraña</button>
          <button type="button" aria-pressed={vista === "lista"} onClick={() => setVista("lista")}>Lista</button>
        </div>
        {vista === "web" && (
          <div className="pt-red__zoom">
            {modo === "admin" && (
              <label className="pt-check">
                <input type="checkbox" checked={nombres} onChange={(e) => setNombres(e.target.checked)} />
                Todos los nombres
              </label>
            )}
            <button type="button" className="pt-ibtn" aria-label="Alejar" onClick={() => setT((v) => ({ ...v, k: Math.max(0.55, v.k / 1.25) }))}>−</button>
            <button type="button" className="pt-ibtn" aria-label="Acercar" onClick={() => setT((v) => ({ ...v, k: Math.min(3.2, v.k * 1.25) }))}>+</button>
            <button type="button" className="pt-ibtn pt-ibtn--txt" onClick={() => { setT({ x: 0, y: 0, k: 1 }); setSel(null); }}>Centrar</button>
          </div>
        )}
      </div>

      {vista === "web" ? (
        <div className="pt-red__lienzo">
          <svg
            ref={svgRef}
            className={`pt-red__svg${hay ? " hay-sel" : ""}`}
            viewBox={`${-S} ${-S} ${2 * S} ${2 * S}`}
            role="group"
            aria-label="Red de referidos en forma de telaraña. Toca a una persona para ver quién la invitó."
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <defs>
              <radialGradient id="red-oro" cx="35%" cy="30%" r="75%">
                <stop offset="0" stopColor="#FFF4D6" />
                <stop offset=".45" stopColor="#E2C27E" />
                <stop offset="1" stopColor="#8C6A30" />
              </radialGradient>
              <radialGradient id="red-raiz" cx="50%" cy="40%" r="60%">
                <stop offset="0" stopColor="#16305A" />
                <stop offset="1" stopColor="#071226" />
              </radialGradient>
            </defs>
            <g transform={`translate(${t.x} ${t.y}) scale(${t.k})`}>
              <g className="pt-red__web" aria-hidden="true">
                {web.caminos.map((d, i) => (
                  <path key={i} d={d} />
                ))}
              </g>
              <g className="pt-red__enlaces" aria-hidden="true">
                {lista
                  .filter((n) => n.padre && porId.has(n.padre))
                  .map((n) => (
                    <path
                      key={`e-${n.id}`}
                      d={enlace(porId.get(n.padre!)!, n)}
                      className={`pt-red__enlace is-${n.estado}${ruta.has(n.id) ? " is-ruta" : ""}${abajo.has(n.id) || (sel === n.padre) ? " is-abajo" : ""}`}
                      style={{ animationDelay: `${n.nivel * 160}ms` }}
                    />
                  ))}
              </g>
              <g className="pt-red__nodos">
                {lista.map((n) => {
                  const esRaiz = n.id === raiz.id;
                  const rr = esRaiz ? Math.max(26, 15 / u) : Math.max(minimo, 7 + Math.min(9, Math.sqrt(n.desc) * 3));
                  const tenue = hay && !ruta.has(n.id) && !abajo.has(n.id);
                  const derecha = Math.cos(n.a) >= -0.05;
                  const lx = esRaiz ? 0 : n.x + Math.cos(n.a) * (rr + 7);
                  const ly = esRaiz ? rr + fuente * 1.4 : n.y + Math.sin(n.a) * (rr + 7) + fuente * 0.35;
                  return (
                    <g
                      key={n.id}
                      className={`pt-red__nodo is-${n.estado}${n.id === sel ? " is-sel" : ""}${tenue ? " is-tenue" : ""}${ruta.has(n.id) ? " is-ruta" : ""}`}
                      style={{ animationDelay: `${n.nivel * 160 + 80}ms` }}
                      role="button"
                      tabIndex={0}
                      aria-label={`${n.etiqueta}. ${ETIQUETA_ESTADO[n.estado]}. ${n.desc ? `Su red: ${n.desc} colegas.` : ""}`}
                      aria-pressed={n.id === sel}
                      onPointerDown={(e) => e.stopPropagation()}
                      onPointerUp={(e) => {
                        e.stopPropagation();
                        setSel(n.id === sel ? null : n.id);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSel(n.id === sel ? null : n.id);
                        }
                      }}
                    >
                      {esRaiz ? (
                        <>
                          <circle r={rr + 10} className="pt-red__halo" />
                          <circle r={rr} fill="url(#red-raiz)" className="pt-red__raiz" />
                          <path className="pt-red__raiz-marca" transform="translate(-14 -14) scale(.7)" d="M6 23h6l2-6 3 11 3-15 2 10h3v-4h3v-5h3v9h3" />
                        </>
                      ) : (
                        <>
                          <circle cx={n.x} cy={n.y} r={rr + 14 / u} className="pt-red__toque" />
                          <circle cx={n.x} cy={n.y} r={rr} className="pt-red__punto" fill={n.estado === "miembro" ? "url(#red-oro)" : undefined} />
                        </>
                      )}
                      {(esRaiz || visible(n)) && (
                        <text
                          x={lx}
                          y={ly}
                          textAnchor={esRaiz ? "middle" : derecha ? "start" : "end"}
                          className={`pt-red__txt${esRaiz ? " is-raiz" : ""}`}
                          style={{ fontSize: esRaiz ? fuente * 1.08 : fuente, strokeWidth: 3.2 / u }}
                        >
                          {n.etiqueta}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            </g>
          </svg>

          <aside className={`pt-red__panel${elegido ? " is-abierto" : ""}`} aria-live="polite">
            {elegido ? (
              <>
                <p className="pt-red__estado">
                  <i className={`is-${elegido.estado}`} aria-hidden="true" />
                  {ETIQUETA_ESTADO[elegido.estado]}
                  {elegido.nivel > 0 && <span>Nivel {elegido.nivel}</span>}
                </p>
                <h3>{elegido.etiqueta}</h3>
                {elegido.detalle && <p className="pt-red__det">{elegido.detalle}</p>}
                <dl>
                  <div>
                    <dt>Invitó directamente</dt>
                    <dd>{elegido.hijos.length} {elegido.hijos.length === 1 ? "colega" : "colegas"}</dd>
                  </div>
                  <div>
                    <dt>Su red completa</dt>
                    <dd>{elegido.desc} {elegido.desc === 1 ? "colega" : "colegas"}</dd>
                  </div>
                </dl>
                {cadena.length > 0 && (
                  <div className="pt-red__cadena">
                    <p>Quién lo trajo</p>
                    <ol>
                      {cadena.map((c) => (
                        <li key={c.id}>
                          <button type="button" onClick={() => setSel(c.id)}>{c.etiqueta}</button>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                {elegido.enlace && (
                  <a className="pt-btn pt-btn--oro pt-btn--sm" href={elegido.enlace}>
                    Abrir ficha
                  </a>
                )}
              </>
            ) : (
              <p className="pt-red__ayuda">Toca a una persona para ver quién la invitó y a quién trajo. Arrastra para moverte y usa + o − para acercarte.</p>
            )}
          </aside>
        </div>
      ) : (
        <Arbol porId={porId} raiz={raiz} />
      )}

      <ul className="pt-red__leyenda" aria-label="Significado de los colores">
        <li><i className="is-miembro" aria-hidden="true" />Miembro: ya invirtió</li>
        <li><i className="is-consulta" aria-hidden="true" />En consulta de admisión</li>
        <li><i className="is-invitado" aria-hidden="true" />Invitado</li>
      </ul>
    </div>
  );
}

function Arbol({ porId, raiz }: { porId: Map<string, Pos>; raiz: Pos }) {
  const rama = (id: string) => {
    const n = porId.get(id)!;
    return (
      <li key={id}>
        <span className="pt-arbol__fila">
          <i className={`is-${n.estado}`} aria-hidden="true" />
          {n.enlace ? <a href={n.enlace}>{n.etiqueta}</a> : <b>{n.etiqueta}</b>}
          {n.detalle && <span className="pt-arbol__det">{n.detalle}</span>}
          <span className="pt-arbol__est">{ETIQUETA_ESTADO[n.estado]}</span>
        </span>
        {n.hijos.length > 0 && <ul>{n.hijos.map(rama)}</ul>}
      </li>
    );
  };
  return <ul className="pt-arbol">{rama(raiz.id)}</ul>;
}
