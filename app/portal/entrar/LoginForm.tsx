"use client";

import { useState } from "react";
import { entrar } from "../acciones";
import { Enviar, ProveedorPendiente, useAccion } from "@/components/portal/cliente";

export function LoginForm() {
  const { estado, enviar, pendiente } = useAccion(entrar);
  const [ver, setVer] = useState(false);
  return (
    <form onSubmit={enviar} className="pt-form" noValidate>
      <ProveedorPendiente valor={pendiente}>
      <label className="pt-campo">
        <span>Correo</span>
        <input name="correo" type="email" autoComplete="email" inputMode="email" required placeholder="tu@correo.com" />
      </label>
      <label className="pt-campo">
        <span>Contraseña</span>
        <span className="pt-campo__pw">
          <input name="password" type={ver ? "text" : "password"} autoComplete="current-password" required />
          <button type="button" className="pt-campo__ver" onClick={() => setVer((v) => !v)} aria-pressed={ver}>
            {ver ? "Ocultar" : "Mostrar"}
          </button>
        </span>
      </label>
      {estado?.msg && (
        <p className="pt-msg pt-msg--err" role="alert" key={estado.ts}>
          {estado.msg}
        </p>
      )}
      <Enviar pendiente="Entrando…" className="pt-btn pt-btn--oro pt-btn--ancho">
        Entrar a mi expediente
      </Enviar>
      </ProveedorPendiente>
    </form>
  );
}
