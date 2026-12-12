-- Doctors Investing Club · solicitudes de admisión
-- La tabla no es accesible desde la API pública (RLS sin políticas);
-- el sitio solo puede insertar a través de la función con su secreto.

create schema if not exists private;

create table if not exists private.dic_config (
  clave text primary key,
  valor text not null
);
revoke all on private.dic_config from public, anon, authenticated;

create table if not exists public.dic_solicitudes (
  id          bigint generated always as identity primary key,
  creado_en   timestamptz not null default now(),
  perfil      text,
  interes     text,
  nombre      text not null,
  especialidad text,
  ciudad      text,
  whatsapp    text not null,
  correo      text,
  cedula      text,
  invito      text,
  horario     text,
  pagina      text,
  referrer    text,
  event_id    text,
  ip          text,
  user_agent  text,
  datos       jsonb not null default '{}'::jsonb,
  estado      text not null default 'nueva'
);
alter table public.dic_solicitudes enable row level security;

create or replace function public.dic_registrar_solicitud(p_secret text, p_data jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id bigint;
begin
  if p_secret is null or p_secret is distinct from
     (select valor from private.dic_config where clave = 'rpc_secret') then
    raise exception 'no autorizado' using errcode = '42501';
  end if;

  insert into public.dic_solicitudes
    (perfil, interes, nombre, especialidad, ciudad, whatsapp, correo, cedula,
     invito, horario, pagina, referrer, event_id, ip, user_agent, datos)
  values
    (p_data->>'perfilLabel', p_data->>'interes', p_data->>'nombre', p_data->>'especialidad',
     p_data->>'ciudad', p_data->>'whatsapp', nullif(p_data->>'correo',''), nullif(p_data->>'cedula',''),
     nullif(p_data->>'invito',''), nullif(p_data->>'horario',''), p_data->>'page', p_data->>'referrer',
     p_data->>'event_id', p_data->>'ip', p_data->>'user_agent', p_data)
  returning id into v_id;

  return jsonb_build_object('id', v_id, 'email_enviado', false);
end;
$$;

revoke all on function public.dic_registrar_solicitud(text, jsonb) from public;
grant execute on function public.dic_registrar_solicitud(text, jsonb) to anon, authenticated;

-- Después de aplicar, guardar el secreto (mismo valor que DIC_RPC_SECRET en Vercel):
-- insert into private.dic_config (clave, valor) values ('rpc_secret', '<DIC_RPC_SECRET>')
--   on conflict (clave) do update set valor = excluded.valor;
