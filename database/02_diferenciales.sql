alter type tipo_notificacion add value if not exists 'curso_sugerido';
alter type tipo_notificacion add value if not exists 'curso_completado';
alter type tipo_notificacion add value if not exists 'preentrevista';
alter type tipo_notificacion add value if not exists 'calificacion_empresa';

create type estado_curso_candidato as enum ('sugerido', 'inscrito', 'en_curso', 'completado', 'abandonado');
create type modalidad_curso as enum ('virtual', 'presencial', 'mixta');
create type estado_preentrevista as enum ('pendiente', 'en_progreso', 'completada', 'expirada');

create table cursos (
  id serial primary key,
  nombre varchar(200) not null,
  proveedor varchar(100) not null default 'SENA - Sofía Plus',
  url varchar(300) not null,
  duracion_horas smallint not null check (duracion_horas between 1 and 2000),
  modalidad modalidad_curso not null default 'virtual',
  gratuito boolean not null default true,
  certificable boolean not null default true,
  activo boolean not null default true,
  creado_en timestamptz not null default now(),
  unique (proveedor, nombre)
);

create table curso_habilidades (
  curso_id integer not null references cursos(id) on delete cascade,
  habilidad_id integer not null references habilidades(id),
  nivel_que_otorga smallint not null default 3 check (nivel_que_otorga between 1 and 5),
  primary key (curso_id, habilidad_id)
);

create table candidato_cursos (
  id uuid primary key default gen_random_uuid(),
  candidato_id uuid not null references candidatos(id) on delete cascade,
  curso_id integer not null references cursos(id),
  vacante_objetivo_id uuid references vacantes(id) on delete set null,
  estado estado_curso_candidato not null default 'sugerido',
  progreso smallint not null default 0 check (progreso between 0 and 100),
  fecha_inicio date,
  fecha_fin date,
  certificado_url text,
  actualizado_en timestamptz not null default now(),
  creado_en timestamptz not null default now(),
  unique (candidato_id, curso_id),
  check (fecha_fin is null or fecha_inicio is null or fecha_fin >= fecha_inicio),
  check (estado <> 'completado' or (progreso = 100 and fecha_fin is not null))
);

create table referencias_insercion (
  id serial primary key,
  nivel nivel_educativo not null,
  area_id smallint references areas_profesionales(id),
  dias_promedio integer not null check (dias_promedio > 0),
  fuente varchar(200) not null,
  anio smallint not null check (anio between 2015 and 2100),
  unique (nivel, area_id, anio)
);

create table indices_empleabilidad (
  id bigserial primary key,
  candidato_id uuid not null references candidatos(id) on delete cascade,
  puntaje numeric(5,2) not null check (puntaje between 0 and 100),
  dias_estimados integer not null check (dias_estimados > 0),
  factores jsonb not null default '{}'::jsonb,
  recomendaciones jsonb not null default '[]'::jsonb,
  calculado_en timestamptz not null default now()
);

create table calificaciones_empresa (
  id uuid primary key default gen_random_uuid(),
  postulacion_id uuid not null unique references postulaciones(id) on delete cascade,
  candidato_id uuid not null references candidatos(id) on delete cascade,
  empresa_id uuid not null references empresas(id) on delete cascade,
  puntaje_comunicacion smallint not null check (puntaje_comunicacion between 1 and 5),
  puntaje_trato smallint not null check (puntaje_trato between 1 and 5),
  puntaje_cumplimiento smallint not null check (puntaje_cumplimiento between 1 and 5),
  recibio_retroalimentacion boolean not null default false,
  comentario varchar(1000),
  anonima boolean not null default true,
  visible boolean not null default true,
  creado_en timestamptz not null default now()
);

create table banco_preguntas (
  id serial primary key,
  area_id smallint references areas_profesionales(id),
  habilidad_id integer references habilidades(id),
  tipo varchar(20) not null check (tipo in ('tecnica', 'conductual', 'situacional')),
  pregunta varchar(500) not null unique,
  activa boolean not null default true
);

create table preentrevistas (
  id uuid primary key default gen_random_uuid(),
  postulacion_id uuid not null unique references postulaciones(id) on delete cascade,
  estado estado_preentrevista not null default 'pendiente',
  puntaje numeric(5,2) check (puntaje between 0 and 100),
  resumen varchar(3000),
  fortalezas jsonb not null default '[]'::jsonb,
  alertas jsonb not null default '[]'::jsonb,
  modelo_ia varchar(60),
  vence_en timestamptz not null default now() + interval '5 days',
  iniciada_en timestamptz,
  completada_en timestamptz,
  creado_en timestamptz not null default now(),
  check (estado <> 'completada' or (puntaje is not null and completada_en is not null))
);

create table preentrevista_respuestas (
  id bigserial primary key,
  preentrevista_id uuid not null references preentrevistas(id) on delete cascade,
  pregunta_id integer references banco_preguntas(id),
  orden smallint not null check (orden between 1 and 20),
  pregunta varchar(500) not null,
  respuesta varchar(4000),
  puntaje smallint check (puntaje between 0 and 10),
  retroalimentacion varchar(1000),
  respondida_en timestamptz,
  unique (preentrevista_id, orden)
);

create index ix_curso_habilidades_habilidad on curso_habilidades (habilidad_id);
create index ix_candidato_cursos_candidato on candidato_cursos (candidato_id, estado);
create index ix_indices_candidato on indices_empleabilidad (candidato_id, calculado_en desc);
create index ix_calificaciones_empresa on calificaciones_empresa (empresa_id);
create index ix_preentrevista_respuestas on preentrevista_respuestas (preentrevista_id, orden);

create trigger tg_candidato_cursos_actualizado before update on candidato_cursos for each row execute function fn_actualizado_en();

create or replace function fn_anios_experiencia(p_candidato uuid) returns numeric language sql stable as $$
  select coalesce(round(sum(coalesce(fecha_fin, current_date) - fecha_inicio) / 365.0, 1), 0)
  from experiencias_laborales
  where candidato_id = p_candidato
$$;

create or replace function fn_calcular_compatibilidad(p_candidato uuid, p_vacante uuid) returns numeric language plpgsql stable as $$
declare
  requeridas integer;
  coinciden integer;
  anios_req smallint;
  anios_cand numeric;
  mod_vacante modalidad_laboral;
  mods_cand modalidad_laboral[];
  t_hab numeric;
  t_exp numeric;
  t_mod numeric;
begin
  select experiencia_minima_anios, modalidad into anios_req, mod_vacante from vacantes where id = p_vacante;
  if not found then
    return null;
  end if;
  select modalidades_preferidas into mods_cand from candidatos where id = p_candidato;

  select count(*), count(ch.habilidad_id)
  into requeridas, coinciden
  from vacante_habilidades vh
  left join candidato_habilidades ch on ch.habilidad_id = vh.habilidad_id and ch.candidato_id = p_candidato
  where vh.vacante_id = p_vacante and vh.obligatoria;

  t_hab := case when requeridas = 0 then 70 else 70.0 * coinciden / requeridas end;
  anios_cand := fn_anios_experiencia(p_candidato);
  t_exp := case when anios_req = 0 then 20 else 20.0 * least(1, anios_cand / anios_req) end;
  t_mod := case when cardinality(mods_cand) = 0 or mod_vacante = any (mods_cand) then 10 else 0 end;
  return round(t_hab + t_exp + t_mod, 2);
end;
$$;

create or replace function fn_brechas(p_candidato uuid, p_vacante uuid)
returns table (habilidad_id integer, habilidad varchar, curso_id integer, curso varchar, proveedor varchar, url varchar, duracion_horas smallint)
language sql stable as $$
  select h.id, h.nombre, cu.id, cu.nombre, cu.proveedor, cu.url, cu.duracion_horas
  from vacante_habilidades vh
  join habilidades h on h.id = vh.habilidad_id
  left join candidato_habilidades ch on ch.habilidad_id = vh.habilidad_id and ch.candidato_id = p_candidato
  left join lateral (
    select c.id, c.nombre, c.proveedor, c.url, c.duracion_horas
    from curso_habilidades chb
    join cursos c on c.id = chb.curso_id and c.activo
    where chb.habilidad_id = vh.habilidad_id
    order by c.gratuito desc, c.duracion_horas
    limit 1
  ) cu on true
  where vh.vacante_id = p_vacante and ch.habilidad_id is null
  order by vh.obligatoria desc, h.nombre
$$;

create or replace function fn_sugerir_ruta(p_candidato uuid, p_vacante uuid) returns integer language plpgsql as $$
declare
  total integer;
begin
  insert into candidato_cursos (candidato_id, curso_id, vacante_objetivo_id)
  select distinct p_candidato, b.curso_id, p_vacante
  from fn_brechas(p_candidato, p_vacante) b
  where b.curso_id is not null
  on conflict (candidato_id, curso_id) do nothing;
  get diagnostics total = row_count;

  if total > 0 then
    insert into notificaciones (usuario_id, tipo, titulo, mensaje, entidad, entidad_id)
    select c.usuario_id, 'curso_sugerido', 'Tienes una ruta para cerrar tu brecha',
           total || ' curso(s) gratuito(s) te acercan a la vacante ' || v.cargo, 'vacante', v.id
    from candidatos c, vacantes v
    where c.id = p_candidato and v.id = p_vacante;
  end if;
  return total;
end;
$$;

create or replace function fn_curso_completado() returns trigger language plpgsql as $$
begin
  if new.estado = 'completado' and old.estado is distinct from 'completado' then
    insert into candidato_habilidades (candidato_id, habilidad_id, nivel)
    select new.candidato_id, chb.habilidad_id, chb.nivel_que_otorga
    from curso_habilidades chb
    where chb.curso_id = new.curso_id
    on conflict (candidato_id, habilidad_id) do update set nivel = greatest(candidato_habilidades.nivel, excluded.nivel);

    update postulaciones
    set compatibilidad = fn_calcular_compatibilidad(candidato_id, vacante_id)
    where candidato_id = new.candidato_id
      and estado in ('recibida', 'en_revision', 'preseleccionado', 'entrevista');

    insert into notificaciones (usuario_id, tipo, titulo, mensaje, entidad, entidad_id)
    select c.usuario_id, 'curso_completado', 'Curso completado',
           'Agregamos las habilidades de "' || cu.nombre || '" a tu perfil y recalculamos tu compatibilidad', 'curso', null
    from candidatos c, cursos cu
    where c.id = new.candidato_id and cu.id = new.curso_id;
  end if;
  return new;
end;
$$;

create trigger tg_curso_completado after update of estado on candidato_cursos
for each row execute function fn_curso_completado();

create or replace function fn_compatibilidad_postulacion() returns trigger language plpgsql as $$
begin
  new.compatibilidad := fn_calcular_compatibilidad(new.candidato_id, new.vacante_id);
  return new;
end;
$$;

create trigger tg_postulaciones_compatibilidad before insert on postulaciones
for each row execute function fn_compatibilidad_postulacion();

create or replace function fn_calcular_empleabilidad(p_candidato uuid) returns numeric language plpgsql as $$
declare
  cand candidatos%rowtype;
  f_perfil numeric := 0;
  f_mercado numeric := 0;
  f_formacion numeric := 0;
  f_experiencia numeric := 0;
  f_idioma numeric := 0;
  f_actividad numeric := 0;
  nivel_max nivel_educativo;
  anios numeric;
  total numeric;
  dias_base integer;
  dias integer;
  recs jsonb := '[]'::jsonb;
begin
  select * into cand from candidatos where id = p_candidato;
  if not found then
    return null;
  end if;

  f_perfil := (case when cand.titular_profesional is not null then 4 else 0 end)
            + (case when cand.descripcion_profesional is not null then 4 else 0 end)
            + (case when cand.foto_url is not null then 2 else 0 end)
            + (case when exists (select 1 from hojas_vida where candidato_id = p_candidato and es_actual) then 5 else 0 end)
            + (case when (select count(*) from candidato_habilidades where candidato_id = p_candidato) >= 5 then 5 else 0 end);
  if f_perfil < 20 then
    recs := recs || jsonb_build_object('factor', 'perfil', 'accion', 'Completa tu perfil: titular, descripción, hoja de vida y al menos 5 habilidades');
  end if;

  select coalesce(avg(c), 0) * 0.35 into f_mercado
  from (
    select fn_calcular_compatibilidad(p_candidato, v.id) c
    from vacantes v
    where v.estado = 'activa'
    order by 1 desc
    limit 5
  ) t;
  if f_mercado < 25 then
    recs := recs || jsonb_build_object('factor', 'mercado', 'accion', 'Toma los cursos sugeridos para las habilidades más pedidas en tus vacantes');
  end if;

  select max(nivel) into nivel_max from formaciones_academicas where candidato_id = p_candidato;
  f_formacion := case nivel_max
    when 'doctorado' then 15 when 'maestria' then 15 when 'especializacion' then 14
    when 'profesional' then 13 when 'tecnologo' then 11 when 'tecnico' then 8
    when 'curso' then 5 when 'bachiller' then 4 else 0 end;

  anios := fn_anios_experiencia(p_candidato);
  f_experiencia := least(15, anios * 5);
  if anios < 1 then
    recs := recs || jsonb_build_object('factor', 'experiencia', 'accion', 'Busca vacantes de contrato de aprendizaje o prácticas para sumar experiencia');
  end if;

  select case max(nivel) when 'nativo' then 10 when 'C2' then 10 when 'C1' then 10 when 'B2' then 8 when 'B1' then 5 when 'A2' then 2 when 'A1' then 1 else 0 end
  into f_idioma
  from candidato_idiomas ci join idiomas i on i.id = ci.idioma_id
  where ci.candidato_id = p_candidato and i.nombre = 'Inglés';
  f_idioma := coalesce(f_idioma, 0);
  if f_idioma < 5 then
    recs := recs || jsonb_build_object('factor', 'idioma', 'accion', 'Sube tu nivel de inglés a B1: lo piden la mayoría de vacantes de tecnología');
  end if;

  f_actividad := least(5,
    (select count(*) from postulaciones where candidato_id = p_candidato and fecha_postulacion > now() - interval '30 days')
    + 2 * (select count(*) from candidato_cursos where candidato_id = p_candidato and estado in ('en_curso', 'completado')));

  total := round(f_perfil + f_mercado + f_formacion + f_experiencia + f_idioma + f_actividad, 2);

  select dias_promedio into dias_base
  from referencias_insercion
  where nivel = coalesce(nivel_max, 'bachiller')
  order by anio desc
  limit 1;
  dias := greatest(7, round(coalesce(dias_base, 120) * (1.6 - total / 100.0)));

  insert into indices_empleabilidad (candidato_id, puntaje, dias_estimados, factores, recomendaciones)
  values (p_candidato, total, dias,
          jsonb_build_object('perfil', f_perfil, 'mercado', round(f_mercado, 2), 'formacion', f_formacion,
                             'experiencia', round(f_experiencia, 2), 'idioma', f_idioma, 'actividad', f_actividad),
          recs);
  return total;
end;
$$;

create or replace function fn_validar_calificacion() returns trigger language plpgsql as $$
declare
  p record;
begin
  select po.candidato_id, po.estado, po.fecha_postulacion, v.empresa_id
  into p
  from postulaciones po join vacantes v on v.id = po.vacante_id
  where po.id = new.postulacion_id;

  if p.candidato_id <> new.candidato_id or p.empresa_id <> new.empresa_id then
    raise exception 'La calificación no corresponde a la postulación';
  end if;
  if p.estado not in ('seleccionado', 'rechazado') and p.fecha_postulacion > now() - interval '15 days' then
    raise exception 'Solo se califica un proceso terminado o con más de 15 días sin respuesta';
  end if;
  return new;
end;
$$;

create trigger tg_validar_calificacion before insert on calificaciones_empresa
for each row execute function fn_validar_calificacion();

create view v_reputacion_empresa as
with respuesta as (
  select v.empresa_id,
         count(p.id) as postulaciones,
         count(p.id) filter (where p.estado <> 'recibida') as respondidas,
         avg(extract(epoch from (h.primera - p.fecha_postulacion)) / 86400.0) as dias_respuesta
  from vacantes v
  join postulaciones p on p.vacante_id = v.id
  left join lateral (
    select min(fecha) as primera from historial_estados_postulacion where postulacion_id = p.id
  ) h on true
  where p.estado <> 'cancelada'
  group by v.empresa_id
),
cal as (
  select empresa_id,
         count(*) as calificaciones,
         avg((puntaje_comunicacion + puntaje_trato + puntaje_cumplimiento) / 3.0) as promedio,
         avg(case when recibio_retroalimentacion then 1 else 0 end) as tasa_retro
  from calificaciones_empresa
  where visible
  group by empresa_id
)
select e.id as empresa_id,
       e.razon_social,
       coalesce(r.postulaciones, 0) as postulaciones_recibidas,
       round(100.0 * coalesce(r.respondidas, 0) / nullif(r.postulaciones, 0), 1) as tasa_respuesta,
       round(r.dias_respuesta::numeric, 1) as dias_promedio_respuesta,
       coalesce(c.calificaciones, 0) as calificaciones,
       round(c.promedio, 2) as calificacion_promedio,
       round(100 * c.tasa_retro, 1) as tasa_retroalimentacion,
       case
         when coalesce(r.postulaciones, 0) < 3 then 'Sin datos suficientes'
         when 1.0 * r.respondidas / r.postulaciones >= 0.8 and coalesce(r.dias_respuesta, 99) <= 5 then 'Responde rápido'
         when 1.0 * r.respondidas / r.postulaciones < 0.4 then 'Suele no responder'
         else 'Responde'
       end as sello
from empresas e
left join respuesta r on r.empresa_id = e.id
left join cal c on c.empresa_id = e.id;

create or replace function fn_crear_preentrevista(p_postulacion uuid, p_cantidad integer default 5) returns uuid language plpgsql as $$
declare
  nueva uuid;
  vac uuid;
begin
  select vacante_id into vac from postulaciones where id = p_postulacion;
  insert into preentrevistas (postulacion_id) values (p_postulacion) returning id into nueva;

  insert into preentrevista_respuestas (preentrevista_id, pregunta_id, orden, pregunta)
  select nueva, q.id, row_number() over (order by q.prioridad, random()), q.pregunta
  from (
    select bp.id, bp.pregunta, case when bp.habilidad_id is not null then 1 when bp.area_id is not null then 2 else 3 end as prioridad
    from banco_preguntas bp
    left join vacante_habilidades vh on vh.habilidad_id = bp.habilidad_id and vh.vacante_id = vac
    left join vacantes v on v.id = vac and v.area_id = bp.area_id
    where bp.activa
      and (vh.vacante_id is not null or v.id is not null or (bp.habilidad_id is null and bp.area_id is null))
    order by prioridad, random()
    limit p_cantidad
  ) q;

  insert into notificaciones (usuario_id, tipo, titulo, mensaje, entidad, entidad_id)
  select c.usuario_id, 'preentrevista', 'Tienes una pre-entrevista pendiente',
         'Responde la pre-entrevista de ' || v.cargo || ' antes de 5 días', 'preentrevista', nueva
  from postulaciones p join candidatos c on c.id = p.candidato_id join vacantes v on v.id = p.vacante_id
  where p.id = p_postulacion;
  return nueva;
end;
$$;

alter table cursos enable row level security;
alter table curso_habilidades enable row level security;
alter table candidato_cursos enable row level security;
alter table referencias_insercion enable row level security;
alter table indices_empleabilidad enable row level security;
alter table calificaciones_empresa enable row level security;
alter table banco_preguntas enable row level security;
alter table preentrevistas enable row level security;
alter table preentrevista_respuestas enable row level security;

create policy cursos_publicos on cursos for select to authenticated using (activo);

create policy cursos_propios on candidato_cursos for select to authenticated
using (exists (select 1 from candidatos c where c.id = candidato_cursos.candidato_id and c.usuario_id = auth.uid()));

create policy indice_propio on indices_empleabilidad for select to authenticated
using (exists (select 1 from candidatos c where c.id = indices_empleabilidad.candidato_id and c.usuario_id = auth.uid()));
