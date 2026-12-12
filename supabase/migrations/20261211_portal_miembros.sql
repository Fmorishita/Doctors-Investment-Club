-- Doctors Investing Club · portal de miembros
-- Expedientes de inversión, notas de evolución, documentos, pagos y red de referidos.
--
-- Ninguna tabla es accesible desde la API pública (RLS activado y sin políticas).
-- El sitio lee y escribe solo desde el servidor, a través de public.portal_rpc(),
-- que exige el mismo secreto que dic_registrar_solicitud (private.dic_config, clave 'rpc_secret').

create schema if not exists private;

create table if not exists private.dic_config (
  clave text primary key,
  valor text not null
);
revoke all on private.dic_config from public, anon, authenticated;

-- Personas del club: miembros, invitados y administradores.
create table if not exists public.portal_miembros (
  id                 uuid primary key default gen_random_uuid(),
  creado_en          timestamptz not null default now(),
  nombre             text not null check (length(nombre) between 2 and 120),
  titulo             text not null default '' check (titulo in ('', 'Dr.', 'Dra.')),
  especialidad       text not null default '',
  ciudad             text not null default '',
  correo             text,
  whatsapp           text not null default '',
  rol                text not null default 'miembro' check (rol in ('miembro', 'admin')),
  estado             text not null default 'invitado' check (estado in ('invitado', 'consulta', 'miembro', 'pausado')),
  invitado_por       uuid references public.portal_miembros (id) on delete set null,
  codigo             text not null unique,
  notas_admin        text not null default '',
  password_hash      text,
  activacion_hash    text,
  activacion_expira  timestamptz,
  ultimo_acceso      timestamptz,
  check (invitado_por is distinct from id)
);
create unique index if not exists portal_miembros_correo_idx on public.portal_miembros (lower(correo)) where correo is not null;
create index if not exists portal_miembros_invitado_idx on public.portal_miembros (invitado_por);
create unique index if not exists portal_miembros_activacion_idx on public.portal_miembros (activacion_hash) where activacion_hash is not null;

-- Un expediente por inversión: casa, departamento, terreno o remate hipotecario.
create table if not exists public.portal_inversiones (
  id                    uuid primary key default gen_random_uuid(),
  miembro_id            uuid not null references public.portal_miembros (id) on delete cascade,
  creado_en             timestamptz not null default now(),
  tipo                  text not null check (tipo in ('casa', 'departamento', 'terreno', 'remate')),
  nombre                text not null,
  proyecto              text not null default '',
  ubicacion             text not null default '',
  contraparte           text not null default '',
  moneda                text not null default 'MXN' check (moneda in ('MXN', 'USD')),
  monto_total           numeric(14, 2) not null default 0 check (monto_total >= 0),
  avance_obra           int not null default 0 check (avance_obra between 0 and 100),
  fecha_inicio          date,
  entrega_estimada      date,
  valor_estimado        numeric(14, 2),
  rendimiento_estimado  text not null default '',
  estado                text not null default 'activa' check (estado in ('activa', 'entregada', 'liquidada', 'pausada')),
  resumen               text not null default ''
);
create index if not exists portal_inversiones_miembro_idx on public.portal_inversiones (miembro_id);

create table if not exists public.portal_etapas (
  id            uuid primary key default gen_random_uuid(),
  inversion_id  uuid not null references public.portal_inversiones (id) on delete cascade,
  orden         int not null default 1,
  titulo        text not null,
  descripcion   text not null default '',
  estado        text not null default 'pendiente' check (estado in ('pendiente', 'en_curso', 'completada')),
  fecha         date
);
create index if not exists portal_etapas_inversion_idx on public.portal_etapas (inversion_id);

-- Notas de evolución: cada actualización que Fran o el despacho publican.
create table if not exists public.portal_notas (
  id            uuid primary key default gen_random_uuid(),
  inversion_id  uuid not null references public.portal_inversiones (id) on delete cascade,
  creado_en     timestamptz not null default now(),
  autor         text not null default 'Fran Morishita',
  titulo        text not null,
  cuerpo        text not null default '',
  tipo          text not null default 'avance' check (tipo in ('avance', 'pago', 'legal', 'documento', 'general')),
  foto_url      text check (foto_url is null or foto_url ~* '^https?://')
);
create index if not exists portal_notas_inversion_idx on public.portal_notas (inversion_id, creado_en desc);

create table if not exists public.portal_documentos (
  id            uuid primary key default gen_random_uuid(),
  inversion_id  uuid not null references public.portal_inversiones (id) on delete cascade,
  creado_en     timestamptz not null default now(),
  nombre        text not null,
  categoria     text not null default 'otro' check (categoria in ('contrato', 'recibo', 'legal', 'avaluo', 'escritura', 'foto', 'otro')),
  url           text not null default '' check (url = '' or url ~* '^https?://'),
  verificado    boolean not null default false
);
create index if not exists portal_documentos_inversion_idx on public.portal_documentos (inversion_id);

create table if not exists public.portal_pagos (
  id                uuid primary key default gen_random_uuid(),
  inversion_id      uuid not null references public.portal_inversiones (id) on delete cascade,
  concepto          text not null,
  monto             numeric(14, 2) not null default 0 check (monto >= 0),
  fecha_programada  date,
  fecha_pagado      date,
  estado            text not null default 'pendiente' check (estado in ('pendiente', 'pagado'))
);
create index if not exists portal_pagos_inversion_idx on public.portal_pagos (inversion_id);

alter table public.portal_miembros    enable row level security;
alter table public.portal_inversiones enable row level security;
alter table public.portal_etapas      enable row level security;
alter table public.portal_notas       enable row level security;
alter table public.portal_documentos  enable row level security;
alter table public.portal_pagos       enable row level security;
revoke all on public.portal_miembros, public.portal_inversiones, public.portal_etapas,
              public.portal_notas, public.portal_documentos, public.portal_pagos
  from anon, authenticated;

-- Representaciones JSON (en el esquema privado: no se exponen por la API).
create or replace function private.portal_miembro_json(m public.portal_miembros)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select (to_jsonb(m) - 'password_hash' - 'activacion_hash' - 'activacion_expira')
         || jsonb_build_object('tiene_cuenta', m.password_hash is not null);
$$;

create or replace function private.portal_inversion_json(i public.portal_inversiones)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select to_jsonb(i) || jsonb_build_object(
    'etapas', coalesce((select jsonb_agg(to_jsonb(e) order by e.orden) from public.portal_etapas e where e.inversion_id = i.id), '[]'::jsonb),
    'notas', coalesce((select jsonb_agg(to_jsonb(n) order by n.creado_en desc) from public.portal_notas n where n.inversion_id = i.id), '[]'::jsonb),
    'documentos', coalesce((select jsonb_agg(to_jsonb(d) order by d.creado_en desc) from public.portal_documentos d where d.inversion_id = i.id), '[]'::jsonb),
    'pagos', coalesce((select jsonb_agg(to_jsonb(p) order by p.fecha_programada nulls last, p.concepto) from public.portal_pagos p where p.inversion_id = i.id), '[]'::jsonb)
  );
$$;

revoke all on function private.portal_miembro_json(public.portal_miembros) from public, anon, authenticated;
revoke all on function private.portal_inversion_json(public.portal_inversiones) from public, anon, authenticated;

-- Punto único de acceso desde el servidor del sitio.
create or replace function public.portal_rpc(p_secret text, p_op text, p_args jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id   uuid;
  v_ref  uuid;
  v      jsonb;
  a      jsonb := coalesce(p_args, '{}'::jsonb);
  e      jsonb;
  i      int;
begin
  if p_secret is null or p_secret = '' or p_secret is distinct from
     (select c.valor from private.dic_config c where c.clave = 'rpc_secret') then
    raise exception 'no autorizado' using errcode = '42501';
  end if;

  case p_op

  -- ---------- Acceso ----------
  when 'auth.por_correo' then
    select jsonb_build_object('id', m.id, 'nombre', m.nombre, 'rol', m.rol, 'password_hash', m.password_hash)
      into v
      from public.portal_miembros m
     where lower(m.correo) = lower(trim(a->>'correo'));
    return v;

  when 'auth.por_activacion' then
    select jsonb_build_object('id', m.id, 'nombre', m.nombre, 'titulo', m.titulo, 'correo', coalesce(m.correo, ''))
      into v
      from public.portal_miembros m
     where m.activacion_hash = a->>'hash' and m.activacion_expira > now();
    return v;

  when 'auth.activar' then
    update public.portal_miembros m
       set password_hash = a->>'password_hash', activacion_hash = null, activacion_expira = null
     where m.id = (a->>'id')::uuid and m.activacion_hash = a->>'hash' and m.activacion_expira > now()
    returning m.id into v_id;
    return jsonb_build_object('ok', v_id is not null);

  when 'auth.acceso' then
    update public.portal_miembros set ultimo_acceso = now() where id = (a->>'id')::uuid;
    return jsonb_build_object('ok', true);

  when 'auth.hay_admin' then
    return jsonb_build_object('ok', exists(select 1 from public.portal_miembros where rol = 'admin' and password_hash is not null));

  -- ---------- Lectura ----------
  when 'miembro.uno' then
    return (select private.portal_miembro_json(m) from public.portal_miembros m where m.id = (a->>'id')::uuid);

  when 'miembros.todos' then
    return coalesce((select jsonb_agg(private.portal_miembro_json(m) order by m.creado_en) from public.portal_miembros m), '[]'::jsonb);

  when 'red.todos' then
    return coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', m.id, 'nombre', m.nombre, 'titulo', m.titulo, 'especialidad', m.especialidad,
               'ciudad', m.ciudad, 'estado', m.estado, 'invitado_por', m.invitado_por, 'creado_en', m.creado_en)
             order by m.creado_en)
        from public.portal_miembros m
       where m.rol <> 'admin'), '[]'::jsonb);

  when 'inversiones.de' then
    return coalesce((select jsonb_agg(private.portal_inversion_json(x) order by x.creado_en)
                       from public.portal_inversiones x where x.miembro_id = (a->>'miembro_id')::uuid), '[]'::jsonb);

  when 'inversiones.todas' then
    return coalesce((select jsonb_agg(private.portal_inversion_json(x) order by x.creado_en desc)
                       from public.portal_inversiones x), '[]'::jsonb);

  when 'inversion.una' then
    return (select private.portal_inversion_json(x) from public.portal_inversiones x where x.id = (a->>'id')::uuid);

  -- ---------- Escritura (solo desde el panel de administración) ----------
  when 'admin.guardar_miembro' then
    v_id  := nullif(a->>'id', '')::uuid;
    v_ref := nullif(a->>'invitado_por', '')::uuid;
    if v_id is not null and v_ref is not null then
      -- Evita ciclos: quien invita no puede estar dentro de la red de este miembro.
      if v_ref = v_id or exists (
        with recursive red as (
          select id from public.portal_miembros where invitado_por = v_id
          union all
          select m.id from public.portal_miembros m join red on m.invitado_por = red.id
        ) select 1 from red where id = v_ref
      ) then
        raise exception 'No se puede: esa persona está en la red de este miembro.' using errcode = '22023';
      end if;
    end if;
    if v_id is null then
      insert into public.portal_miembros
        (nombre, titulo, especialidad, ciudad, correo, whatsapp, rol, estado, invitado_por, codigo, notas_admin)
      values
        (trim(a->>'nombre'), coalesce(a->>'titulo', ''), coalesce(a->>'especialidad', ''), coalesce(a->>'ciudad', ''),
         nullif(lower(trim(a->>'correo')), ''), coalesce(a->>'whatsapp', ''), coalesce(nullif(a->>'rol', ''), 'miembro'),
         coalesce(nullif(a->>'estado', ''), 'invitado'), v_ref, a->>'codigo', coalesce(a->>'notas_admin', ''))
      returning id into v_id;
    else
      update public.portal_miembros set
        nombre = trim(a->>'nombre'),
        titulo = coalesce(a->>'titulo', ''),
        especialidad = coalesce(a->>'especialidad', ''),
        ciudad = coalesce(a->>'ciudad', ''),
        correo = nullif(lower(trim(a->>'correo')), ''),
        whatsapp = coalesce(a->>'whatsapp', ''),
        rol = coalesce(nullif(a->>'rol', ''), rol),
        estado = coalesce(nullif(a->>'estado', ''), estado),
        invitado_por = v_ref,
        notas_admin = coalesce(a->>'notas_admin', '')
      where id = v_id;
      if not found then raise exception 'No encontré a ese miembro.' using errcode = 'P0002'; end if;
    end if;
    return jsonb_build_object('id', v_id);

  when 'admin.activacion' then
    update public.portal_miembros
       set activacion_hash = a->>'hash', activacion_expira = (a->>'expira')::timestamptz
     where id = (a->>'id')::uuid;
    return jsonb_build_object('ok', found);

  when 'admin.guardar_inversion' then
    v_id := nullif(a->>'id', '')::uuid;
    if v_id is null then
      insert into public.portal_inversiones
        (miembro_id, tipo, nombre, proyecto, ubicacion, contraparte, moneda, monto_total, avance_obra,
         fecha_inicio, entrega_estimada, valor_estimado, rendimiento_estimado, estado, resumen)
      values
        ((a->>'miembro_id')::uuid, a->>'tipo', trim(a->>'nombre'), coalesce(a->>'proyecto', ''), coalesce(a->>'ubicacion', ''),
         coalesce(a->>'contraparte', ''), coalesce(nullif(a->>'moneda', ''), 'MXN'), coalesce((a->>'monto_total')::numeric, 0),
         coalesce((a->>'avance_obra')::int, 0), nullif(a->>'fecha_inicio', '')::date, nullif(a->>'entrega_estimada', '')::date,
         nullif(a->>'valor_estimado', '')::numeric, coalesce(a->>'rendimiento_estimado', ''),
         coalesce(nullif(a->>'estado', ''), 'activa'), coalesce(a->>'resumen', ''))
      returning id into v_id;
      i := 0;
      for e in select * from jsonb_array_elements(coalesce(a->'etapas', '[]'::jsonb)) loop
        i := i + 1;
        insert into public.portal_etapas (inversion_id, orden, titulo, descripcion)
        values (v_id, i, e->>'titulo', coalesce(e->>'descripcion', ''));
      end loop;
      for e in select * from jsonb_array_elements(coalesce(a->'pagos', '[]'::jsonb)) loop
        insert into public.portal_pagos (inversion_id, concepto, monto, fecha_programada, fecha_pagado, estado)
        values (v_id, e->>'concepto', coalesce((e->>'monto')::numeric, 0), nullif(e->>'fecha_programada', '')::date,
                nullif(e->>'fecha_pagado', '')::date, coalesce(nullif(e->>'estado', ''), 'pendiente'));
      end loop;
    else
      update public.portal_inversiones set
        tipo = a->>'tipo',
        nombre = trim(a->>'nombre'),
        proyecto = coalesce(a->>'proyecto', ''),
        ubicacion = coalesce(a->>'ubicacion', ''),
        contraparte = coalesce(a->>'contraparte', ''),
        moneda = coalesce(nullif(a->>'moneda', ''), 'MXN'),
        monto_total = coalesce((a->>'monto_total')::numeric, 0),
        avance_obra = coalesce((a->>'avance_obra')::int, 0),
        fecha_inicio = nullif(a->>'fecha_inicio', '')::date,
        entrega_estimada = nullif(a->>'entrega_estimada', '')::date,
        valor_estimado = nullif(a->>'valor_estimado', '')::numeric,
        rendimiento_estimado = coalesce(a->>'rendimiento_estimado', ''),
        estado = coalesce(nullif(a->>'estado', ''), 'activa'),
        resumen = coalesce(a->>'resumen', '')
      where id = v_id;
      if not found then raise exception 'No encontré ese expediente.' using errcode = 'P0002'; end if;
    end if;
    return jsonb_build_object('id', v_id);

  when 'admin.guardar_etapa' then
    v_id := nullif(a->>'id', '')::uuid;
    if v_id is null then
      insert into public.portal_etapas (inversion_id, orden, titulo, descripcion, estado, fecha)
      values ((a->>'inversion_id')::uuid, coalesce((a->>'orden')::int, 1), a->>'titulo', coalesce(a->>'descripcion', ''),
              coalesce(nullif(a->>'estado', ''), 'pendiente'), nullif(a->>'fecha', '')::date);
    else
      update public.portal_etapas set
        orden = coalesce((a->>'orden')::int, orden), titulo = a->>'titulo', descripcion = coalesce(a->>'descripcion', ''),
        estado = coalesce(nullif(a->>'estado', ''), estado), fecha = nullif(a->>'fecha', '')::date
      where id = v_id and inversion_id = (a->>'inversion_id')::uuid;
    end if;
    return jsonb_build_object('ok', true);

  when 'admin.agregar_nota' then
    insert into public.portal_notas (inversion_id, autor, titulo, cuerpo, tipo, foto_url)
    values ((a->>'inversion_id')::uuid, coalesce(nullif(a->>'autor', ''), 'Fran Morishita'), a->>'titulo',
            coalesce(a->>'cuerpo', ''), coalesce(nullif(a->>'tipo', ''), 'avance'), nullif(a->>'foto_url', ''));
    return jsonb_build_object('ok', true);

  when 'admin.agregar_documento' then
    insert into public.portal_documentos (inversion_id, nombre, categoria, url, verificado)
    values ((a->>'inversion_id')::uuid, a->>'nombre', coalesce(nullif(a->>'categoria', ''), 'otro'),
            coalesce(a->>'url', ''), coalesce((a->>'verificado')::boolean, false));
    return jsonb_build_object('ok', true);

  when 'admin.guardar_pago' then
    v_id := nullif(a->>'id', '')::uuid;
    if v_id is null then
      insert into public.portal_pagos (inversion_id, concepto, monto, fecha_programada, fecha_pagado, estado)
      values ((a->>'inversion_id')::uuid, a->>'concepto', coalesce((a->>'monto')::numeric, 0),
              nullif(a->>'fecha_programada', '')::date, nullif(a->>'fecha_pagado', '')::date,
              coalesce(nullif(a->>'estado', ''), 'pendiente'));
    else
      update public.portal_pagos set
        concepto = a->>'concepto', monto = coalesce((a->>'monto')::numeric, 0),
        fecha_programada = nullif(a->>'fecha_programada', '')::date, fecha_pagado = nullif(a->>'fecha_pagado', '')::date,
        estado = coalesce(nullif(a->>'estado', ''), 'pendiente')
      where id = v_id and inversion_id = (a->>'inversion_id')::uuid;
    end if;
    return jsonb_build_object('ok', true);

  when 'admin.borrar' then
    v_id := (a->>'id')::uuid;
    case a->>'tabla'
      when 'etapa'     then delete from public.portal_etapas where id = v_id;
      when 'nota'      then delete from public.portal_notas where id = v_id;
      when 'documento' then delete from public.portal_documentos where id = v_id;
      when 'pago'      then delete from public.portal_pagos where id = v_id;
      when 'inversion' then delete from public.portal_inversiones where id = v_id;
      when 'miembro'   then delete from public.portal_miembros where id = v_id and rol <> 'admin';
      else raise exception 'tabla no permitida' using errcode = '22023';
    end case;
    return jsonb_build_object('ok', true);

  else
    raise exception 'operación desconocida: %', p_op using errcode = '22023';
  end case;
end;
$$;

revoke all on function public.portal_rpc(text, text, jsonb) from public;
grant execute on function public.portal_rpc(text, text, jsonb) to anon, authenticated;
