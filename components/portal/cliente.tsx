"use client";

import { createContext, startTransition, useActionState, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { useFormStatus } from "react-dom";
import type { ResultadoAccion } from "@/lib/portal/types";

const Pendiente = createContext(false);

export function Enviar({ children, pendiente = "Guardando…", className = "pt-btn pt-btn--oro" }: { children: ReactNode; pendiente?: string; className?: string }) {
  const { pending } = useFormStatus();
  const enContexto = useContext(Pendiente);
  const ocupado = pending || enContexto;
  return (
    <button type="submit" className={className} disabled={ocupado} aria-busy={ocupado}>
      {ocupado ? pendiente : children}
    </button>
  );
}

type Accion = (prev: ResultadoAccion | undefined, fd: FormData) => Promise<ResultadoAccion>;

/**
 * Envía el formulario a una acción del servidor sin borrar lo escrito si hay un error
 * (la acción nativa de React reinicia el formulario al terminar).
 */
export function useAccion(action: Accion) {
  const [estado, despachar, pendiente] = useActionState(action, undefined);
  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => despachar(fd));
  };
  return { estado, enviar, pendiente };
}

/** Formulario conectado a una acción del servidor que muestra el resultado debajo. */
export function FormAccion({ action, children, className, limpiar = false }: { action: Accion; children: ReactNode; className?: string; limpiar?: boolean }) {
  const { estado, enviar, pendiente } = useAccion(action);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (limpiar && estado?.ok) ref.current?.reset();
  }, [estado, limpiar]);
  return (
    <form ref={ref} onSubmit={enviar} className={className} noValidate>
      <Pendiente.Provider value={pendiente}>{children}</Pendiente.Provider>
      {estado?.msg && (
        <p className={`pt-msg ${estado.ok ? "pt-msg--ok" : "pt-msg--err"}`} role={estado.ok ? "status" : "alert"} key={estado.ts}>
          {estado.msg}
        </p>
      )}
    </form>
  );
}

export function ProveedorPendiente({ valor, children }: { valor: boolean; children: ReactNode }) {
  return <Pendiente.Provider value={valor}>{children}</Pendiente.Provider>;
}

export function Copiar({ texto, children = "Copiar", className = "pt-btn pt-btn--ghost pt-btn--sm" }: { texto: string; children?: ReactNode; className?: string }) {
  const [hecho, setHecho] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(texto);
        } catch {
          const t = document.createElement("textarea");
          t.value = texto;
          document.body.appendChild(t);
          t.select();
          document.execCommand("copy");
          t.remove();
        }
        setHecho(true);
        setTimeout(() => setHecho(false), 2200);
      }}
    >
      {hecho ? "Copiado" : children}
    </button>
  );
}

/** Botón que pide confirmación antes de enviar el formulario (para borrar). */
export function Confirmar({ mensaje, children, className = "pt-link-peligro" }: { mensaje: string; children: ReactNode; className?: string }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!window.confirm(mensaje)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

export function Imprimir({ children = "Guardar como PDF" }: { children?: ReactNode }) {
  return (
    <button
      type="button"
      className="pt-btn pt-btn--ghost"
      onClick={() => {
        document.querySelectorAll("details").forEach((d) => (d.open = true));
        window.print();
      }}
    >
      {children}
    </button>
  );
}

/** Enciende en dorado los elementos [data-luz] cuando entran a la pantalla, uno tras otro. */
export function Encender({ children, className, as: Tag = "div" }: { children: ReactNode; className?: string; as?: "div" | "section" | "ol" | "ul" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const raiz = ref.current;
    if (!raiz) return;
    const items = Array.from(raiz.querySelectorAll<HTMLElement>("[data-luz]"));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-lit"));
      return;
    }
    const io = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => {
          if (e.isIntersecting) {
            const el = e.target as HTMLElement;
            const i = items.indexOf(el);
            el.style.transitionDelay = `${Math.min(i, 8) * 90}ms`;
            el.classList.add("is-lit");
            io.unobserve(el);
          }
        });
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  const Comp = Tag as "div";
  return (
    <Comp ref={ref as RefObject<HTMLDivElement>} className={className}>
      {children}
    </Comp>
  );
}

export function Glosario({ terminos }: { terminos: { termino: string; definicion: string }[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="pt-btn pt-btn--ghost pt-btn--sm" onClick={() => ref.current?.showModal()}>
        Glosario
      </button>
      <dialog ref={ref} className="pt-dialogo" aria-labelledby="glosario-h" onClick={(e) => e.target === ref.current && ref.current?.close()}>
        <div className="pt-dialogo__in">
          <div className="pt-dialogo__cab">
            <h2 id="glosario-h">Glosario en lenguaje claro</h2>
            <button type="button" className="pt-cerrar" onClick={() => ref.current?.close()} aria-label="Cerrar glosario">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <p className="pt-dialogo__lead">Los términos que verás en tu expediente, explicados como lo haría un colega.</p>
          <dl className="pt-glosario">
            {terminos.map((t) => (
              <div key={t.termino}>
                <dt>{t.termino}</dt>
                <dd>{t.definicion}</dd>
              </div>
            ))}
          </dl>
        </div>
      </dialog>
    </>
  );
}
