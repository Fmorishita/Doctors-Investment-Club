"use client";

import { useState } from "react";
import { activar } from "../acciones";
import { Enviar, ProveedorPendiente, useAccion } from "@/components/portal/cliente";

export function ActivarForm({ token }: { token: string }) {
  const { estado, enviar, pendiente } = useAccion(activar);
  const [pw, setPw] = useState("");
  const largo = pw.length >= 8;
  const mezcla = /[a-zA-ZáéíóúñÁÉÍÓÚÑ]/.test(pw) && /\d/.test(pw);
  return (
    <form onSubmit={enviar} className="pt-form" noValidate>
      <ProveedorPendiente valor={pendiente}>
      <input type="hidden" name="token" value={token} />
      <label className="pt-campo">
        <span>Contraseña nueva</span>
        <input name="password" type="password" autoComplete="new-password" required value={pw} onChange={(e) => setPw(e.target.value)} />
      </label>
      <ul className="pt-reglas" aria-label="Requisitos de la contraseña">
        <li className={largo ? "is-ok" : undefined}>Al menos 8 caracteres</li>
        <li className={mezcla ? "is-ok" : undefined}>Letras y números</li>
      </ul>
      <label className="pt-campo">
        <span>Escríbela otra vez</span>
        <input name="confirma" type="password" autoComplete="new-password" required />
      </label>
      {estado?.msg && (
        <p className="pt-msg pt-msg--err" role="alert" key={estado.ts}>
          {estado.msg}
        </p>
      )}
      <Enviar pendiente="Creando…" className="pt-btn pt-btn--oro pt-btn--ancho">
        Crear contraseña y entrar
      </Enviar>
      </ProveedorPendiente>
    </form>
  );
}
