"use client";

import { useEffect, useState } from "react";
import { LogoMark } from "./Logo";
import { IconClose, IconMenu, IconWhatsApp } from "./icons";
import { waLink } from "@/lib/site";
import { track } from "@/lib/track";

const LINKS = [
  { href: "#sintomas", label: "Síntomas", n: "01" },
  { href: "#historia", label: "La historia", n: "02" },
  { href: "#perfiles", label: "Perfiles", n: "05" },
  { href: "#tratamiento", label: "Cómo funciona", n: "06" },
  { href: "#rangos", label: "Rangos", n: "08" },
  { href: "#preguntas", label: "Preguntas", n: "11" },
];

export function Header({ logoSrc }: { logoSrc?: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className={`header${scrolled || open ? " is-scrolled" : ""}`}>
        <div className="wrap header__row">
          <a href="#inicio" className="brand" aria-label="Doctors Investing Club, inicio" onClick={() => setOpen(false)}>
            {logoSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoSrc} alt="Doctors Investing Club" style={{ height: 34, width: "auto" }} />
            ) : (
              <>
                <LogoMark />
                <span className="brand__text">
                  <span className="brand__name">Doctors Investing Club</span>
                  <span className="brand__by">by Legacy Capital</span>
                </span>
              </>
            )}
          </a>

          <nav className="nav" aria-label="Secciones">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>

          <div className="header__actions">
            <a
              className="btn btn--ghost-dark btn--sm header__wa"
              href={waLink()}
              target="_blank"
              rel="noopener"
              onClick={() => track("Contact", { channel: "whatsapp", place: "header" })}
            >
              <IconWhatsApp size={18} /> WhatsApp
            </a>
            <a className="btn btn--gold header__cta" href="#admision">
              Solicitar admisión
            </a>
            <button
              type="button"
              className="icon-btn menu-toggle"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
              aria-controls="menu-movil"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <IconClose /> : <IconMenu />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div id="menu-movil" className="menu" role="dialog" aria-modal="true" aria-label="Menú">
          {LINKS.map((l) => (
            <a key={l.href} className="menu__link" href={l.href} onClick={() => setOpen(false)}>
              {l.label} <span>{l.n}</span>
            </a>
          ))}
          <div className="menu__foot">
            <a className="btn btn--gold btn--block" href="#admision" onClick={() => setOpen(false)}>
              Solicitar mi consulta de admisión
            </a>
            <a className="btn btn--wa btn--block" href={waLink()} target="_blank" rel="noopener" onClick={() => track("Contact", { channel: "whatsapp", place: "menu" })}>
              <IconWhatsApp /> Escribirle a Fran
            </a>
          </div>
        </div>
      )}
    </>
  );
}
