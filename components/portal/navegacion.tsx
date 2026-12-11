"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

function conComo(href: string, como?: string | null) {
  return como ? `${href}?como=${encodeURIComponent(como)}` : href;
}

const ICONOS = {
  exp: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 3h7l4 4v14H7z" />
      <path d="M14 3v4h4M9.5 14h1.6l1-2 1.4 4 1-2h1" />
    </svg>
  ),
  red: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="6" r="2.4" />
      <circle cx="5.5" cy="17" r="2.4" />
      <circle cx="18.5" cy="17" r="2.4" />
      <path d="m10.8 8-4 6.8M13.2 8l4 6.8M8 17h8" />
    </svg>
  ),
  fran: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5h16v11H9l-5 4z" />
      <path d="M8.5 10.5h7" />
    </svg>
  ),
};

function useActivo() {
  const ruta = usePathname();
  return (p: string) => (p === "/portal/inicio" ? ruta === p || ruta.startsWith("/portal/inversion") : ruta.startsWith(p));
}

export function NavMiembro({ como }: { como?: string | null }) {
  const activo = useActivo();
  return (
    <nav className="pt-nav" aria-label="Portal">
      <Link href={conComo("/portal/inicio", como)} aria-current={activo("/portal/inicio") ? "page" : undefined}>
        Expediente
      </Link>
      <Link href={conComo("/portal/red", como)} aria-current={activo("/portal/red") ? "page" : undefined}>
        Mi red
      </Link>
    </nav>
  );
}

/** Barra inferior en celular. Va fuera de la cabecera: el desenfoque de la cabecera rompería su posición fija. */
export function TabsMiembro({ como, waFran }: { como?: string | null; waFran: string }) {
  const activo = useActivo();
  return (
    <nav className="pt-tabs" aria-label="Portal (móvil)">
      <Link href={conComo("/portal/inicio", como)} aria-current={activo("/portal/inicio") ? "page" : undefined}>
        {ICONOS.exp}
        <span>Expediente</span>
      </Link>
      <Link href={conComo("/portal/red", como)} aria-current={activo("/portal/red") ? "page" : undefined}>
        {ICONOS.red}
        <span>Mi red</span>
      </Link>
      <a href={waFran} target="_blank" rel="noopener noreferrer">
        {ICONOS.fran}
        <span>Fran</span>
      </a>
    </nav>
  );
}

export function NavAdmin() {
  const ruta = usePathname();
  const items = [
    { href: "/portal/admin", label: "Resumen", exacto: true },
    { href: "/portal/admin/miembros", label: "Miembros" },
    { href: "/portal/admin/red", label: "Red" },
  ];
  return (
    <nav className="pt-nav pt-nav--admin" aria-label="Administración">
      {items.map((i) => {
        const on = i.exacto ? ruta === i.href : ruta.startsWith(i.href) || (i.href.endsWith("miembros") && ruta.startsWith("/portal/admin/inversiones"));
        return (
          <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined}>
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Buscador en vivo para la lista de miembros del panel. */
export function FiltroLista({ placeholder = "Buscar por nombre, especialidad o ciudad" }: { placeholder?: string }) {
  const [q, setQ] = useState("");
  return (
    <div className="pt-buscar">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6" />
        <path d="m15 15 5 5" />
      </svg>
      <input
        type="search"
        value={q}
        placeholder={placeholder}
        aria-label="Buscar miembros"
        onChange={(e) => {
          const v = e.target.value;
          setQ(v);
          const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
          const nq = norm(v.trim());
          document.querySelectorAll<HTMLElement>("[data-buscable]").forEach((el) => {
            el.hidden = Boolean(nq) && !norm(el.dataset.buscable || "").includes(nq);
          });
        }}
      />
    </div>
  );
}
