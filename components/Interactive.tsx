"use client";

import { useEffect, useState, type ReactNode } from "react";
import { IconArrow, IconCheck, IconWhatsApp } from "./icons";
import { PROFILES, waLink } from "@/lib/site";
import { track } from "@/lib/track";

/* ---------------- Síntomas ---------------- */

const SYMPTOMS = [
  "Si dejo de operar o de consultar, dejo de ganar.",
  "Pago más impuestos de los que creo que debería.",
  "Tengo dinero quieto en el banco, perdiendo contra la inflación.",
  "No tengo tiempo de buscar ni comparar inversiones.",
  "Me da miedo que me vendan mal un inmueble.",
  "Mi consulta crece solo de boca en boca.",
];

export function Symptoms() {
  const [on, setOn] = useState<boolean[]>(() => SYMPTOMS.map(() => false));
  const count = on.filter(Boolean).length;

  let verdict = "Toca los síntomas que reconozcas.";
  let color = "var(--ink-2)";
  if (count >= 1 && count <= 2) {
    verdict = "Hay señales. Vale la pena revisarlo con calma.";
    color = "var(--green)";
  }
  if (count >= 3) {
    verdict = "Tu patrimonio necesita una consulta de admisión.";
    color = "var(--gold-ink)";
  }

  return (
    <div className="note">
      <div className="note__head">
        <span>Nota de evaluación</span>
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="meter" aria-hidden="true">
            {SYMPTOMS.map((_, i) => (
              <span key={i} className={i < count ? "on" : ""} />
            ))}
          </span>
          <span style={{ fontVariantNumeric: "tabular-nums" }} aria-live="polite">
            {count} de {SYMPTOMS.length}
          </span>
        </span>
      </div>
      {SYMPTOMS.map((text, i) => (
        <button
          key={text}
          type="button"
          className="symptom"
          aria-pressed={on[i]}
          onClick={() => setOn((prev) => prev.map((v, j) => (j === i ? !v : v)))}
        >
          <span className="check" aria-hidden="true">
            <IconCheck />
          </span>
          <span>{text}</span>
        </button>
      ))}
      <div className="verdict">
        <span className="verdict__label">Impresión diagnóstica</span>
        <p className="verdict__text" style={{ color }} aria-live="polite">
          {verdict}
        </p>
        {count >= 1 && (
          <a className="btn btn--gold" href="#admision" onClick={() => track("ViewContent", { content_name: "sintomas", sintomas: count })}>
            Agendar mi consulta de admisión <IconArrow />
          </a>
        )}
        <p style={{ fontSize: 12.5, color: "var(--ink-2)" }}>Ningún dato sale de esta página.</p>
      </div>
    </div>
  );
}

/* ---------------- Historia clínica ---------------- */

const DAY = [
  {
    t: "6:30",
    a: ["Pase de visita.", "El café se enfría en la estación de enfermería."],
    b: ["Pase de visita.", "Antes de entrar, un mensaje del club: el reporte trimestral ya está en tu correo."],
  },
  {
    t: "9:00",
    a: ["Quirófano.", "Cuatro horas de pie. Nadie te pregunta por tus finanzas."],
    b: ["Quirófano.", "Mientras operas, la obra de tu casa en Ensenada sube otro piso."],
  },
  {
    t: "14:30",
    a: ["Consulta.", "Veinte pacientes, cada uno con su historia."],
    b: ["Consulta.", "Un asistente con IA confirma las citas de mañana por WhatsApp."],
  },
  {
    t: "19:00",
    a: ["Urgencia.", "Te llaman justo cuando ibas saliendo."],
    b: ["Urgencia.", "Sigues siendo médico. Lo demás ya no depende solo de ti."],
  },
  {
    t: "22:40",
    a: ["En casa.", "Abres la app del banco. El dinero sigue ahí, quieto, igual que ayer."],
    b: ["En casa.", "Confirmas la cena del jueves con colegas que invierten como tú."],
  },
];

export function Tuesday() {
  const [mode, setMode] = useState<"hoy" | "miembro">("hoy");
  return (
    <div>
      <div className="toggle" data-on={mode} role="group" aria-label="Ver el día">
        <span className="toggle__pill" aria-hidden="true" />
        <button type="button" aria-pressed={mode === "hoy"} onClick={() => setMode("hoy")}>
          Hoy
        </button>
        <button type="button" aria-pressed={mode === "miembro"} onClick={() => setMode("miembro")}>
          Siendo miembro
        </button>
      </div>
      <ol className="timeline" aria-live="polite">
        {DAY.map((d) => {
          const [title, text] = mode === "hoy" ? d.a : d.b;
          return (
            <li key={d.t} className="tl">
              <span className="tl__time">{d.t}</span>
              <div className="tl__body">
                <p key={mode}>
                  <strong>{title}</strong>
                  {text}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ---------------- Perfiles ---------------- */

export function selectProfile(id: string) {
  window.dispatchEvent(new CustomEvent("dic:perfil", { detail: id }));
}

export function Profiles({ media }: { media: Record<string, ReactNode> }) {
  const [active, setActive] = useState(0);
  const p = PROFILES[active];
  return (
    <div>
      <div className="chips" role="tablist" aria-label="Tipo de médico">
        {PROFILES.map((x, i) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            id={`tab-${x.id}`}
            aria-selected={i === active}
            aria-controls="perfil-panel"
            className="chip"
            onClick={() => setActive(i)}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div className="profile" id="perfil-panel" role="tabpanel" aria-labelledby={`tab-${p.id}`}>
        <div className="profile__media">
          <span className="profile__idx">
            Perfil {String(active + 1).padStart(2, "0")} de {String(PROFILES.length).padStart(2, "0")}
          </span>
          {media[p.id]}
        </div>
        <div className="profile__body" key={p.id}>
          <p className="profile__label">{p.label}</p>
          <p className="profile__quote">{p.message}</p>
          <dl className="profile__dl">
            <div>
              <dt>Quién eres</dt>
              <dd>{p.who}</dd>
            </div>
            <div>
              <dt>Lo que te quita el sueño</dt>
              <dd>{p.pain}</dd>
            </div>
            <div className="rx">
              <dt>Lo que el club te receta</dt>
              <dd>{p.rx}</dd>
            </div>
          </dl>
          <div className="btn-row">
            <a
              className="btn btn--gold"
              href="#admision"
              onClick={() => {
                selectProfile(p.id);
                track("ViewContent", { content_name: "perfil", perfil: p.id });
              }}
            >
              Soy {p.chip.toLowerCase()}: quiero mi consulta
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Barra móvil ---------------- */

export function MobileBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const adm = document.getElementById("admision");
    let inForm = false;
    const io = adm
      ? new IntersectionObserver(([e]) => {
          inForm = e.isIntersecting;
          update();
        })
      : null;
    if (adm && io) io.observe(adm);
    function update() {
      setShow(window.scrollY > window.innerHeight * 0.7 && !inForm);
    }
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", update);
      io?.disconnect();
    };
  }, []);
  return (
    <div className={`mbar${show ? " is-visible" : ""}`} aria-hidden={!show}>
      <a
        className="btn btn--wa mbar__wa"
        href={waLink()}
        target="_blank"
        rel="noopener"
        aria-label="Escribirle a Fran por WhatsApp"
        tabIndex={show ? 0 : -1}
        onClick={() => track("Contact", { channel: "whatsapp", place: "barra" })}
      >
        <IconWhatsApp size={22} />
      </a>
      <a className="btn btn--gold" href="#admision" tabIndex={show ? 0 : -1}>
        Solicitar consulta de admisión
      </a>
    </div>
  );
}

/* ---------------- Revelado ---------------- */

export function RevealObserver() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}

export function WhatsAppButton({ label = "Escribirle a Fran", place, className = "btn btn--wa", text }: { label?: string; place: string; className?: string; text?: string }) {
  return (
    <a className={className} href={waLink(text)} target="_blank" rel="noopener" onClick={() => track("Contact", { channel: "whatsapp", place })}>
      <IconWhatsApp /> {label}
    </a>
  );
}
