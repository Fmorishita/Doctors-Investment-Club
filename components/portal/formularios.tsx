// Formularios del panel (componentes de servidor que usan acciones del servidor).
import { agregarDocumento, agregarNota, guardarInversion, guardarMiembro } from "@/app/portal/acciones";
import { CATEGORIA_DOC, ESTADO_INVERSION, ESTADO_MIEMBRO, TIPO, TIPO_NOTA } from "@/lib/portal/copy";
import { nombreCompleto } from "@/lib/portal/format";
import type { Inversion, Miembro } from "@/lib/portal/types";
import { Enviar, FormAccion } from "./cliente";

export function FormMiembro({ m, todos }: { m?: Miembro; todos: Miembro[] }) {
  const opciones = todos.filter((x) => x.rol !== "admin" && x.id !== m?.id).sort((a, b) => a.nombre.localeCompare(b.nombre));
  return (
    <FormAccion action={guardarMiembro} className="pt-form">
      {m && <input type="hidden" name="id" value={m.id} />}
      <div className="pt-rejilla">
        <label className="pt-campo pt-campo--corto">
          <span>Trato</span>
          <select name="titulo" defaultValue={m?.titulo ?? "Dr."}>
            <option value="Dr.">Dr.</option>
            <option value="Dra.">Dra.</option>
            <option value="">Sin trato</option>
          </select>
        </label>
        <label className="pt-campo pt-campo--largo">
          <span>Nombre completo</span>
          <input name="nombre" required defaultValue={m?.nombre} placeholder="Nombre y apellidos" />
        </label>
        <label className="pt-campo">
          <span>Especialidad</span>
          <input name="especialidad" defaultValue={m?.especialidad} placeholder="Ej. Cardiología" />
        </label>
        <label className="pt-campo">
          <span>Ciudad</span>
          <input name="ciudad" defaultValue={m?.ciudad} placeholder="Tijuana" />
        </label>
        <label className="pt-campo">
          <span>Correo (con él entra al portal)</span>
          <input name="correo" type="email" defaultValue={m?.correo} placeholder="correo@ejemplo.com" />
        </label>
        <label className="pt-campo">
          <span>WhatsApp con lada</span>
          <input name="whatsapp" inputMode="tel" defaultValue={m?.whatsapp} placeholder="52 664 123 4567" />
        </label>
        {m?.rol !== "admin" && (
          <>
            <label className="pt-campo">
              <span>Momento en el club</span>
              <select name="estado" defaultValue={m?.estado ?? "invitado"}>
                {Object.entries(ESTADO_MIEMBRO).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}: {v.detalle.toLowerCase()}
                  </option>
                ))}
              </select>
            </label>
            <label className="pt-campo">
              <span>¿Quién lo invitó?</span>
              <select name="invitadoPor" defaultValue={m?.invitadoPor ?? ""}>
                <option value="">El club (Fran)</option>
                {opciones.map((x) => (
                  <option key={x.id} value={x.id}>
                    {nombreCompleto(x.titulo, x.nombre)}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>
      <label className="pt-campo">
        <span>Notas internas (el miembro no las ve)</span>
        <textarea name="notasAdmin" rows={3} defaultValue={m?.notasAdmin} />
      </label>
      <Enviar>{m ? "Guardar cambios" : "Agregar miembro"}</Enviar>
    </FormAccion>
  );
}

export function FormInversion({ inv, miembroId }: { inv?: Inversion; miembroId: string }) {
  const nuevo = !inv;
  return (
    <FormAccion action={guardarInversion} className="pt-form">
      {inv && <input type="hidden" name="id" value={inv.id} />}
      <input type="hidden" name="miembroId" value={miembroId} />
      <div className="pt-rejilla">
        <label className="pt-campo">
          <span>Tipo de inversión</span>
          <select name="tipo" defaultValue={inv?.tipo ?? "casa"}>
            {Object.entries(TIPO).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
        <label className="pt-campo pt-campo--largo">
          <span>Nombre del inmueble</span>
          <input name="nombre" required defaultValue={inv?.nombre} placeholder="Casa 12 · Bosques del Pacífico" />
        </label>
        <label className="pt-campo">
          <span>Proyecto</span>
          <input name="proyecto" defaultValue={inv?.proyecto} placeholder="Nombre del desarrollo o del crédito" />
        </label>
        <label className="pt-campo">
          <span>Ubicación</span>
          <input name="ubicacion" defaultValue={inv?.ubicacion} placeholder="Colonia, ciudad" />
        </label>
        <label className="pt-campo">
          <span>Desarrollador o despacho legal</span>
          <input name="contraparte" defaultValue={inv?.contraparte} />
        </label>
        <label className="pt-campo pt-campo--corto">
          <span>Moneda</span>
          <select name="moneda" defaultValue={inv?.moneda ?? "MXN"}>
            <option value="MXN">MXN</option>
            <option value="USD">USD</option>
          </select>
        </label>
        <label className="pt-campo">
          <span>Monto total</span>
          <input name="montoTotal" inputMode="decimal" required defaultValue={inv?.montoTotal ?? ""} placeholder="4800000" />
        </label>
        <label className="pt-campo">
          <span>Valor estimado hoy (opcional)</span>
          <input name="valorEstimado" inputMode="decimal" defaultValue={inv?.valorEstimado ?? ""} />
        </label>
        <label className="pt-campo">
          <span>Fecha de inicio</span>
          <input name="fechaInicio" type="date" defaultValue={inv?.fechaInicio ?? ""} />
        </label>
        <label className="pt-campo">
          <span>Entrega o cierre estimado</span>
          <input name="entregaEstimada" type="date" defaultValue={inv?.entregaEstimada ?? ""} />
        </label>
        {inv && (
          <>
            <label className="pt-campo pt-campo--corto">
              <span>Avance de obra %</span>
              <input name="avanceObra" inputMode="numeric" defaultValue={inv.avanceObra} />
            </label>
            <label className="pt-campo">
              <span>Estado</span>
              <select name="estado" defaultValue={inv.estado}>
                {Object.entries(ESTADO_INVERSION).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>
      <label className="pt-campo">
        <span>Rendimiento o plusvalía estimada (en palabras, sin prometer)</span>
        <input name="rendimientoEstimado" defaultValue={inv?.rendimientoEstimado} placeholder="Plusvalía estimada de 10 a 16% a la entrega." />
      </label>
      <label className="pt-campo">
        <span>Link del portal de obra (opcional)</span>
        <input name="enlaceObra" type="url" defaultValue={inv?.enlaceObra} placeholder="https://legacycapitalmx.com/mi-inversion/..." />
      </label>
      <label className="pt-campo">
        <span>Resumen para el miembro</span>
        <textarea name="resumen" rows={3} defaultValue={inv?.resumen} placeholder="Qué compró, en qué condiciones y qué sigue, en dos o tres líneas." />
      </label>
      {nuevo && (
        <fieldset className="pt-plan">
          <legend>
            <label className="pt-check">
              <input type="checkbox" name="plan" defaultChecked />
              Crear plan de pagos
            </label>
          </legend>
          <div className="pt-rejilla">
            <label className="pt-campo pt-campo--corto">
              <span>Enganche %</span>
              <input name="planInicialPct" inputMode="decimal" defaultValue="30" />
            </label>
            <label className="pt-campo pt-campo--corto">
              <span>Mensualidades</span>
              <input name="planMensualidades" inputMode="numeric" defaultValue="12" />
            </label>
            <label className="pt-campo pt-campo--corto">
              <span>% en mensualidades</span>
              <input name="planMensualidadesPct" inputMode="decimal" defaultValue="30" />
            </label>
            <label className="pt-campo">
              <span>Primera mensualidad</span>
              <input name="planPrimera" type="date" />
            </label>
          </div>
          <label className="pt-check">
            <input type="checkbox" name="planPagados" />
            Marcar como pagados los pagos con fecha anterior a hoy (para miembros que ya venían pagando)
          </label>
          <p className="pt-ayuda">El resto queda como saldo contra entrega. Las etapas se crean solas según el tipo de inversión.</p>
        </fieldset>
      )}
      <Enviar>{nuevo ? "Abrir expediente" : "Guardar datos"}</Enviar>
    </FormAccion>
  );
}

export function FormNota({ inversionId, autor }: { inversionId: string; autor: string }) {
  return (
    <FormAccion action={agregarNota} className="pt-form" limpiar>
      <input type="hidden" name="inversionId" value={inversionId} />
      <div className="pt-rejilla">
        <label className="pt-campo">
          <span>Tipo</span>
          <select name="tipo" defaultValue="avance">
            {Object.entries(TIPO_NOTA).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="pt-campo pt-campo--largo">
          <span>Título</span>
          <input name="titulo" required placeholder="Se coló la losa del segundo nivel" />
        </label>
      </div>
      <label className="pt-campo">
        <span>Qué pasó y qué sigue (en lenguaje claro)</span>
        <textarea name="cuerpo" rows={4} required placeholder="Esta semana… Lo siguiente es… Todo va dentro del calendario." />
      </label>
      <div className="pt-rejilla">
        <label className="pt-campo">
          <span>Firma</span>
          <input name="autor" defaultValue={autor} />
        </label>
        <label className="pt-campo pt-campo--largo">
          <span>Enlace a una foto (opcional)</span>
          <input name="fotoUrl" type="url" placeholder="https://" />
        </label>
      </div>
      <Enviar pendiente="Publicando…">Publicar nota de evolución</Enviar>
    </FormAccion>
  );
}

export function FormDocumento({ inversionId }: { inversionId: string }) {
  return (
    <FormAccion action={agregarDocumento} className="pt-form" limpiar>
      <input type="hidden" name="inversionId" value={inversionId} />
      <div className="pt-rejilla">
        <label className="pt-campo pt-campo--largo">
          <span>Nombre</span>
          <input name="nombre" required placeholder="Contrato de compraventa" />
        </label>
        <label className="pt-campo">
          <span>Categoría</span>
          <select name="categoria" defaultValue="contrato">
            {Object.entries(CATEGORIA_DOC).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="pt-campo">
        <span>Enlace al archivo (Google Drive, Dropbox…)</span>
        <input name="url" type="url" placeholder="https://" />
      </label>
      <label className="pt-check">
        <input type="checkbox" name="verificado" />
        Revisado por abogado
      </label>
      <Enviar>Agregar documento</Enviar>
    </FormAccion>
  );
}
