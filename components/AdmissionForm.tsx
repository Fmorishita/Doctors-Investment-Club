"use client";

import { useEffect, useRef, useState } from "react";
import { PROFILES, waLink } from "@/lib/site";
import { track } from "@/lib/track";
import { IconArrow, IconCheck, IconWhatsApp } from "./icons";

const PROFILE_OPTIONS = [...PROFILES.map((p) => ({ id: p.id as string, label: p.chip })), { id: "otra", label: "Otra especialidad" }];
const INTEREST = [
  { id: "consulta", label: "Consulta de admisión" },
  { id: "conferencia", label: "Ir a la conferencia" },
  { id: "ambas", label: "Las dos" },
];
const CITIES = ["Tijuana", "Mexicali", "Ensenada", "Rosarito", "Tecate", "San Diego / EE. UU.", "Otra ciudad"];
const TIMES = ["Mañana", "Mediodía", "Tarde", "Noche"];

type Data = {
  perfil: string;
  interes: string;
  nombre: string;
  especialidad: string;
  ciudad: string;
  lada: string;
  whatsapp: string;
  correo: string;
  cedula: string;
  invito: string;
  horario: string;
  acepta: boolean;
  website: string;
};

const EMPTY: Data = {
  perfil: "",
  interes: "consulta",
  nombre: "",
  especialidad: "",
  ciudad: "",
  lada: "+52",
  whatsapp: "",
  correo: "",
  cedula: "",
  invito: "",
  horario: "",
  acepta: true,
  website: "",
};

const TOTAL = 3;

export function AdmissionForm() {
  const [step, setStep] = useState(1);
  const [d, setD] = useState<Data>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState("");
  const started = useRef(Date.now());
  const cardRef = useRef<HTMLDivElement>(null);
  const firstStepTouched = useRef(false);

  useEffect(() => {
    const onPick = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      setD((prev) => ({ ...prev, perfil: id }));
    };
    window.addEventListener("dic:perfil", onPick);
    return () => window.removeEventListener("dic:perfil", onPick);
  }, []);

  const set = <K extends keyof Data>(k: K, v: Data[K]) => {
    setD((prev) => ({ ...prev, [k]: v }));
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: "" }));
    if (!firstStepTouched.current) {
      firstStepTouched.current = true;
      track("FormStart", { form: "admision" });
    }
  };

  const go = (n: number) => {
    setStep(n);
    requestAnimationFrame(() => {
      const el = cardRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      if (top < 60 || top > window.innerHeight * 0.5) {
        window.scrollTo({ top: window.scrollY + top - 90, behavior: "smooth" });
      }
    });
  };

  function validate(s: number) {
    const e: Record<string, string> = {};
    if (s === 1 && !d.perfil) e.perfil = "Elige tu perfil para continuar.";
    if (s === 2) {
      if (d.nombre.trim().length < 3) e.nombre = "Escribe tu nombre completo.";
      const digits = d.whatsapp.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 12) e.whatsapp = "Escribe tu WhatsApp a 10 dígitos.";
      if (d.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo)) e.correo = "Revisa tu correo.";
      if (!d.ciudad) e.ciudad = "Elige tu ciudad.";
    }
    if (s === 3 && !d.acepta) e.acepta = "Necesitamos tu autorización para contactarte.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit() {
    if (!validate(3)) return;
    setSending(true);
    setServerError("");
    const eventId = `dic-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      const res = await fetch("/api/solicitud", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...d,
          perfilLabel: PROFILE_OPTIONS.find((p) => p.id === d.perfil)?.label || d.perfil,
          elapsed: Date.now() - started.current,
          eventId,
          page: window.location.href,
          referrer: document.referrer,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || "No pudimos enviar tu solicitud.");
      track("Lead", { content_name: "consulta_admision", perfil: d.perfil, interes: d.interes }, eventId);
      go(4);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "No pudimos enviar tu solicitud.");
    } finally {
      setSending(false);
    }
  }

  const firstName = d.nombre.trim().split(/\s+/)[0]?.replace(/^dr(a)?\.?$/i, "") || "";
  const waAfter = waLink(
    `Hola Fran, acabo de solicitar mi consulta de admisión a Doctors Investing Club. Soy ${d.nombre.trim() || "médico"}${d.especialidad ? `, ${d.especialidad}` : ""}.`,
  );

  return (
    <div className="form-card" ref={cardRef}>
      {step <= TOTAL && (
        <div className="progress" aria-hidden="true">
          <div className="progress__bars">
            {Array.from({ length: TOTAL }, (_, i) => (
              <span key={i} className={step > i ? "on" : ""} />
            ))}
          </div>
          <div className="progress__label">
            <span>Paso {step} de {TOTAL}</span>
            <span>Menos de un minuto</span>
          </div>
        </div>
      )}

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (step < TOTAL) {
            if (validate(step)) go(step + 1);
          } else submit();
        }}
      >
        <div className="hp" aria-hidden="true">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={d.website} onChange={(e) => set("website", e.target.value)} />
          </label>
        </div>

        {step === 1 && (
          <div className="form-step">
            <p className="form-step__title">¿Cuál es tu perfil?</p>
            <div className="chips-wrap" role="group" aria-label="Perfil">
              {PROFILE_OPTIONS.map((p) => (
                <button key={p.id} type="button" className="chip" aria-pressed={d.perfil === p.id} onClick={() => set("perfil", p.id)}>
                  {p.label}
                </button>
              ))}
            </div>
            {errors.perfil && <p className="err" role="alert">{errors.perfil}</p>}
            <div className="field">
              <span className="label">¿Qué te interesa primero?</span>
              <div className="chips-wrap" role="group" aria-label="Interés">
                {INTEREST.map((p) => (
                  <button key={p.id} type="button" className="chip" aria-pressed={d.interes === p.id} onClick={() => set("interes", p.id)}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" className="btn btn--block">
              Continuar <IconArrow />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="form-step">
            <p className="form-step__title">Tus datos</p>
            <div className="field">
              <label htmlFor="f-nombre">Nombre completo</label>
              <input
                id="f-nombre"
                className="input"
                autoComplete="name"
                placeholder="Dra. Nombre Apellido"
                value={d.nombre}
                aria-invalid={!!errors.nombre}
                onChange={(e) => set("nombre", e.target.value)}
              />
              {errors.nombre && <span className="err">{errors.nombre}</span>}
            </div>
            <div className="field">
              <label htmlFor="f-esp">
                Especialidad <span className="opt">(opcional)</span>
              </label>
              <input id="f-esp" className="input" placeholder="Ej. cirugía plástica, odontología" value={d.especialidad} onChange={(e) => set("especialidad", e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="f-ciudad">¿Dónde ejerces?</label>
              <select id="f-ciudad" className="select" value={d.ciudad} aria-invalid={!!errors.ciudad} onChange={(e) => set("ciudad", e.target.value)}>
                <option value="">Elige tu ciudad</option>
                {CITIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              {errors.ciudad && <span className="err">{errors.ciudad}</span>}
            </div>
            <div className="field">
              <label htmlFor="f-wa">WhatsApp</label>
              <div className="phone">
                <select aria-label="Lada" className="select" value={d.lada} onChange={(e) => set("lada", e.target.value)}>
                  <option value="+52">MX +52</option>
                  <option value="+1">US +1</option>
                </select>
                <input
                  id="f-wa"
                  className="input"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="664 123 4567"
                  value={d.whatsapp}
                  aria-invalid={!!errors.whatsapp}
                  onChange={(e) => set("whatsapp", e.target.value)}
                />
              </div>
              {errors.whatsapp && <span className="err">{errors.whatsapp}</span>}
            </div>
            <div className="field">
              <label htmlFor="f-mail">
                Correo <span className="opt">(opcional)</span>
              </label>
              <input
                id="f-mail"
                className="input"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={d.correo}
                aria-invalid={!!errors.correo}
                onChange={(e) => set("correo", e.target.value)}
              />
              {errors.correo && <span className="err">{errors.correo}</span>}
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn--ghost" onClick={() => go(1)}>
                Atrás
              </button>
              <button type="submit" className="btn">
                Continuar <IconArrow />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="form-step">
            <p className="form-step__title">Tu admisión</p>
            <div className="field">
              <label htmlFor="f-ced">
                Cédula profesional <span className="opt">(opcional, la verificamos antes de tu consulta)</span>
              </label>
              <input id="f-ced" className="input" inputMode="numeric" value={d.cedula} onChange={(e) => set("cedula", e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="f-ref">
                ¿Quién te invitó? <span className="opt">(opcional)</span>
              </label>
              <input id="f-ref" className="input" placeholder="Nombre del colega o miembro" value={d.invito} onChange={(e) => set("invito", e.target.value)} />
            </div>
            <div className="field">
              <span className="label">
                ¿A qué hora te escribimos? <span className="opt">(opcional)</span>
              </span>
              <div className="chips-wrap" role="group" aria-label="Horario">
                {TIMES.map((t) => (
                  <button key={t} type="button" className="chip" aria-pressed={d.horario === t} onClick={() => set("horario", d.horario === t ? "" : t)}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <label className="consent">
              <input type="checkbox" checked={d.acepta} onChange={(e) => set("acepta", e.target.checked)} />
              <span>
                Autorizo a Legacy Capital a usar mis datos para agendar mi consulta de admisión y darme seguimiento, según el{" "}
                <a href="/aviso-de-privacidad" target="_blank">
                  aviso de privacidad
                </a>
                .
              </span>
            </label>
            {errors.acepta && <span className="err">{errors.acepta}</span>}
            {serverError && (
              <p className="err" role="alert">
                {serverError} Puedes intentarlo de nuevo o{" "}
                <a href={waAfter} target="_blank" rel="noopener">
                  escribirle a Fran por WhatsApp
                </a>
                .
              </p>
            )}
            <div className="form-actions">
              <button type="button" className="btn btn--ghost" onClick={() => go(2)} disabled={sending}>
                Atrás
              </button>
              <button type="submit" className="btn btn--gold" disabled={sending} aria-busy={sending}>
                {sending ? "Enviando…" : "Solicitar consulta de admisión"}
              </button>
            </div>
            <p className="form-fine">La consulta de admisión no tiene costo ni te compromete a invertir.</p>
          </div>
        )}

        {step === 4 && (
          <div className="done form-step" role="status">
            <span className="done__seal">
              <IconCheck size={30} />
            </span>
            <p className="form-step__title">Recibimos tu solicitud{firstName ? `, ${firstName}` : ""}.</p>
            <p style={{ color: "var(--ink-2)" }}>
              Fran te escribe por WhatsApp para agendar tu consulta de admisión de 20 minutos. Si quieres adelantarte, escríbele tú.
            </p>
            <a className="btn btn--wa" href={waAfter} target="_blank" rel="noopener" onClick={() => track("Contact", { channel: "whatsapp", place: "gracias" })}>
              <IconWhatsApp /> Escribirle a Fran ahora
            </a>
            <button
              type="button"
              className="link-arrow"
              style={{ background: "none", border: 0, padding: 0, cursor: "pointer", justifySelf: "start" }}
              onClick={() => {
                setD(EMPTY);
                started.current = Date.now();
                go(1);
              }}
            >
              Enviar otra solicitud
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
