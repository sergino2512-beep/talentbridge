create extension if not exists pgcrypto;
create extension if not exists citext;

create type rol_usuario as enum ('candidato', 'empresa', 'administrador');
create type estado_cuenta as enum ('pendiente_verificacion', 'activa', 'bloqueada', 'suspendida', 'eliminada');
create type modalidad_laboral as enum ('presencial', 'remoto', 'hibrido');
create type nivel_educativo as enum ('bachiller', 'tecnico', 'tecnologo', 'profesional', 'especializacion', 'maestria', 'doctorado', 'curso');
create type nivel_idioma as enum ('A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'nativo');
create type estado_vacante as enum ('pendiente_aprobacion', 'activa', 'inactiva', 'cerrada', 'rechazada', 'eliminada');
create type estado_postulacion as enum ('recibida', 'en_revision', 'preseleccionado', 'entrevista', 'seleccionado', 'rechazado', 'cancelada');
create type estado_entrevista as enum ('programada', 'confirmada', 'reprogramada', 'cancelada', 'realizada');
create type modalidad_entrevista as enum ('presencial', 'virtual', 'telefonica');
create type tipo_notificacion as enum ('nueva_postulacion', 'cambio_estado', 'preseleccion', 'seleccion', 'rechazo', 'entrevista', 'mensaje', 'vacante_por_vencer', 'vacante_recomendada', 'cuenta', 'reporte');
create type objetivo_reporte as enum ('vacante', 'empresa', 'usuario');
create type estado_reporte as enum ('pendiente', 'en_revision', 'resuelto', 'descartado');
create type estado_solicitud as enum ('pendiente', 'procesada', 'rechazada');

create or replace function fn_actualizado_en() returns trigger language plpgsql as $$
begin
  new.actualizado_en := now();
  return new;
end;
$$;

create table configuracion_sistema (
  clave varchar(60) primary key,
  valor varchar(200) not null,
  descripcion varchar(255)
);

create table departamentos (
  id smallserial primary key,
  nombre varchar(80) not null unique
);

create table ciudades (
  id serial primary key,
  departamento_id smallint not null references departamentos(id),
  nombre varchar(80) not null,
  unique (departamento_id, nombre)
);

create table sectores_economicos (
  id smallserial primary key,
  nombre varchar(100) not null unique
);

create table areas_profesionales (
  id smallserial primary key,
  nombre varchar(100) not null unique
);

create table habilidades (
  id serial primary key,
  nombre varchar(80) not null unique,
  categoria varchar(60)
);

create table idiomas (
  id smallserial primary key,
  nombre varchar(60) not null unique
);

create table tipos_contrato (
  id smallserial primary key,
  nombre varchar(80) not null unique
);

create table tipos_empleo (
  id smallserial primary key,
  nombre varchar(60) not null unique
);

create table usuarios (
  id uuid primary key references auth.users(id) on delete cascade,
  correo citext not null unique check (correo ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  rol rol_usuario not null,
  estado estado_cuenta not null default 'pendiente_verificacion',
  motivo_estado varchar(500),
  telefono varchar(20) check (telefono ~ '^\+?[0-9 ]{7,20}$'),
  intentos_fallidos smallint not null default 0 check (intentos_fallidos >= 0),
  bloqueado_hasta timestamptz,
  ultimo_acceso timestamptz,
  acepta_tratamiento_datos boolean not null check (acepta_tratamiento_datos),
  fecha_aceptacion_datos timestamptz not null default now(),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table candidatos (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null unique references usuarios(id) on delete cascade,
  nombres varchar(80) not null check (length(trim(nombres)) > 0),
  apellidos varchar(80) not null check (length(trim(apellidos)) > 0),
  ciudad_id integer references ciudades(id),
  foto_url text,
  titular_profesional varchar(120),
  descripcion_profesional varchar(2000),
  salario_esperado numeric(12,2) check (salario_esperado >= 0),
  modalidades_preferidas modalidad_laboral[] not null default '{}',
  disponible boolean not null default true,
  fecha_disponibilidad date,
  visible_en_busquedas boolean not null default true,
  mostrar_telefono boolean not null default false,
  mostrar_correo boolean not null default false,
  bloqueado_postulaciones_hasta timestamptz,
  motivo_bloqueo varchar(255),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table formaciones_academicas (
  id uuid primary key default gen_random_uuid(),
  candidato_id uuid not null references candidatos(id) on delete cascade,
  institucion varchar(150) not null,
  programa varchar(150) not null,
  nivel nivel_educativo not null,
  titulo varchar(150),
  fecha_inicio date not null,
  fecha_fin date,
  en_curso boolean not null default false,
  check (fecha_fin is null or fecha_fin >= fecha_inicio),
  check (en_curso or fecha_fin is not null)
);

create table experiencias_laborales (
  id uuid primary key default gen_random_uuid(),
  candidato_id uuid not null references candidatos(id) on delete cascade,
  empresa varchar(150) not null,
  cargo varchar(120) not null,
  funciones varchar(2000),
  fecha_inicio date not null,
  fecha_fin date,
  trabajo_actual boolean not null default false,
  check (fecha_fin is null or fecha_fin >= fecha_inicio),
  check (trabajo_actual or fecha_fin is not null)
);

create table candidato_habilidades (
  candidato_id uuid not null references candidatos(id) on delete cascade,
  habilidad_id integer not null references habilidades(id),
  nivel smallint not null default 3 check (nivel between 1 and 5),
  primary key (candidato_id, habilidad_id)
);

create table candidato_idiomas (
  candidato_id uuid not null references candidatos(id) on delete cascade,
  idioma_id smallint not null references idiomas(id),
  nivel nivel_idioma not null,
  primary key (candidato_id, idioma_id)
);

create table candidato_areas_interes (
  candidato_id uuid not null references candidatos(id) on delete cascade,
  area_id smallint not null references areas_profesionales(id),
  cargo_deseado varchar(120),
  primary key (candidato_id, area_id)
);

create table candidato_tipos_empleo (
  candidato_id uuid not null references candidatos(id) on delete cascade,
  tipo_empleo_id smallint not null references tipos_empleo(id),
  primary key (candidato_id, tipo_empleo_id)
);

create table hojas_vida (
  id uuid primary key default gen_random_uuid(),
  candidato_id uuid not null references candidatos(id) on delete cascade,
  ruta_archivo text not null unique,
  nombre_original varchar(255) not null,
  tipo_mime varchar(100) not null check (tipo_mime in ('application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')),
  tamano_bytes integer not null check (tamano_bytes > 0 and tamano_bytes <= 5242880),
  es_actual boolean not null default true,
  subido_en timestamptz not null default now()
);

create unique index ux_hoja_vida_actual on hojas_vida (candidato_id) where es_actual;

create table empresas (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null unique references usuarios(id) on delete cascade,
  razon_social varchar(150) not null,
  nit varchar(15) not null unique check (nit ~ '^[0-9]{6,12}-?[0-9]$'),
  sector_id smallint not null references sectores_economicos(id),
  descripcion varchar(2000),
  correo_contacto citext check (correo_contacto ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  telefono_contacto varchar(20) check (telefono_contacto ~ '^\+?[0-9 ]{7,20}$'),
  sitio_web varchar(255),
  redes_sociales jsonb not null default '{}'::jsonb,
  direccion varchar(200),
  ciudad_id integer references ciudades(id),
  logo_url text,
  verificada boolean not null default false,
  verificada_por uuid references usuarios(id),
  verificada_en timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table vacantes (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  area_id smallint references areas_profesionales(id),
  cargo varchar(120) not null check (length(trim(cargo)) >= 3),
  descripcion varchar(5000) not null check (length(trim(descripcion)) >= 50),
  experiencia_minima_anios smallint not null default 0 check (experiencia_minima_anios between 0 and 40),
  salario_min numeric(12,2) check (salario_min >= 0),
  salario_max numeric(12,2) check (salario_max >= 0),
  salario_a_convenir boolean not null default false,
  modalidad modalidad_laboral not null,
  ciudad_id integer references ciudades(id),
  direccion varchar(200),
  tipo_contrato_id smallint not null references tipos_contrato(id),
  tipo_empleo_id smallint references tipos_empleo(id),
  cupo_maximo_postulaciones integer check (cupo_maximo_postulaciones > 0),
  estado estado_vacante not null default 'pendiente_aprobacion',
  motivo_rechazo varchar(500),
  revisada_por uuid references usuarios(id),
  fecha_publicacion timestamptz,
  fecha_limite date not null,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  busqueda tsvector generated always as (
    setweight(to_tsvector('spanish', coalesce(cargo, '')), 'A') ||
    setweight(to_tsvector('spanish', coalesce(descripcion, '')), 'B')
  ) stored,
  check (salario_min is null or salario_max is null or salario_max >= salario_min),
  check (salario_a_convenir or salario_min is not null),
  check (modalidad = 'remoto' or ciudad_id is not null),
  check (fecha_publicacion is null or fecha_limite >= fecha_publicacion::date),
  check (estado <> 'rechazada' or motivo_rechazo is not null)
);

create table vacante_requisitos (
  id uuid primary key default gen_random_uuid(),
  vacante_id uuid not null references vacantes(id) on delete cascade,
  descripcion varchar(300) not null check (length(trim(descripcion)) > 0),
  unique (vacante_id, descripcion)
);

create table vacante_habilidades (
  vacante_id uuid not null references vacantes(id) on delete cascade,
  habilidad_id integer not null references habilidades(id),
  obligatoria boolean not null default true,
  primary key (vacante_id, habilidad_id)
);

create table favoritos (
  id uuid primary key default gen_random_uuid(),
  candidato_id uuid not null references candidatos(id) on delete cascade,
  vacante_id uuid not null references vacantes(id) on delete cascade,
  guardado_en timestamptz not null default now(),
  unique (candidato_id, vacante_id)
);

create table postulaciones (
  id uuid primary key default gen_random_uuid(),
  candidato_id uuid not null references candidatos(id) on delete restrict,
  vacante_id uuid not null references vacantes(id) on delete restrict,
  hoja_vida_id uuid references hojas_vida(id) on delete set null,
  estado estado_postulacion not null default 'recibida',
  compatibilidad numeric(5,2) check (compatibilidad between 0 and 100),
  fecha_postulacion timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  unique (candidato_id, vacante_id)
);

create table historial_estados_postulacion (
  id bigserial primary key,
  postulacion_id uuid not null references postulaciones(id) on delete cascade,
  estado_anterior estado_postulacion,
  estado_nuevo estado_postulacion not null,
  cambiado_por uuid references usuarios(id),
  observacion varchar(500),
  fecha timestamptz not null default now()
);

create table entrevistas (
  id uuid primary key default gen_random_uuid(),
  postulacion_id uuid not null references postulaciones(id) on delete cascade,
  fecha_hora timestamptz not null,
  duracion_minutos smallint not null default 30 check (duracion_minutos between 10 and 480),
  modalidad modalidad_entrevista not null,
  lugar_o_enlace varchar(300) not null,
  estado estado_entrevista not null default 'programada',
  observaciones varchar(2000),
  creada_por uuid not null references usuarios(id),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table historial_entrevistas (
  id bigserial primary key,
  entrevista_id uuid not null references entrevistas(id) on delete cascade,
  accion varchar(30) not null,
  fecha_hora_anterior timestamptz,
  fecha_hora_nueva timestamptz,
  realizado_por uuid references usuarios(id),
  fecha timestamptz not null default now()
);

create table conversaciones (
  id uuid primary key default gen_random_uuid(),
  postulacion_id uuid not null unique references postulaciones(id) on delete cascade,
  creado_en timestamptz not null default now()
);

create table mensajes (
  id uuid primary key default gen_random_uuid(),
  conversacion_id uuid not null references conversaciones(id) on delete cascade,
  remitente_id uuid not null references usuarios(id),
  contenido varchar(2000) not null check (length(trim(contenido)) > 0),
  enviado_en timestamptz not null default now(),
  leido_en timestamptz
);

create table notificaciones (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuarios(id) on delete cascade,
  tipo tipo_notificacion not null,
  titulo varchar(150) not null,
  mensaje varchar(500) not null,
  entidad varchar(40),
  entidad_id uuid,
  leida boolean not null default false,
  creado_en timestamptz not null default now()
);

create table preferencias_notificacion (
  usuario_id uuid not null references usuarios(id) on delete cascade,
  tipo tipo_notificacion not null,
  en_app boolean not null default true,
  por_correo boolean not null default true,
  primary key (usuario_id, tipo)
);

create table reportes (
  id uuid primary key default gen_random_uuid(),
  reportante_id uuid not null references usuarios(id),
  objetivo objetivo_reporte not null,
  vacante_id uuid references vacantes(id) on delete set null,
  usuario_reportado_id uuid references usuarios(id) on delete set null,
  motivo varchar(1000) not null check (length(trim(motivo)) >= 10),
  estado estado_reporte not null default 'pendiente',
  resolucion varchar(1000),
  resuelto_por uuid references usuarios(id),
  creado_en timestamptz not null default now(),
  resuelto_en timestamptz,
  check ((objetivo = 'vacante') = (vacante_id is not null)),
  check ((objetivo in ('empresa', 'usuario')) = (usuario_reportado_id is not null)),
  check (estado not in ('resuelto', 'descartado') or resolucion is not null)
);

create table solicitudes_eliminacion (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuarios(id) on delete cascade,
  motivo varchar(500),
  estado estado_solicitud not null default 'pendiente',
  solicitada_en timestamptz not null default now(),
  procesada_en timestamptz
);

create table auditoria (
  id bigserial primary key,
  usuario_id uuid references usuarios(id) on delete set null,
  accion varchar(60) not null,
  entidad varchar(40) not null,
  entidad_id uuid,
  detalle jsonb not null default '{}'::jsonb,
  ip inet,
  fecha timestamptz not null default now()
);

create trigger tg_usuarios_actualizado before update on usuarios for each row execute function fn_actualizado_en();
create trigger tg_candidatos_actualizado before update on candidatos for each row execute function fn_actualizado_en();
create trigger tg_empresas_actualizado before update on empresas for each row execute function fn_actualizado_en();
create trigger tg_vacantes_actualizado before update on vacantes for each row execute function fn_actualizado_en();
create trigger tg_postulaciones_actualizado before update on postulaciones for each row execute function fn_actualizado_en();
create trigger tg_entrevistas_actualizado before update on entrevistas for each row execute function fn_actualizado_en();

create index ix_vacantes_estado_fecha on vacantes (estado, fecha_publicacion desc);
create index ix_vacantes_empresa on vacantes (empresa_id, estado);
create index ix_vacantes_ciudad on vacantes (ciudad_id);
create index ix_vacantes_filtros on vacantes (modalidad, tipo_contrato_id, experiencia_minima_anios);
create index ix_vacantes_salario on vacantes (salario_min, salario_max);
create index ix_vacantes_busqueda on vacantes using gin (busqueda);
create index ix_postulaciones_vacante on postulaciones (vacante_id, estado);
create index ix_postulaciones_candidato on postulaciones (candidato_id, estado);
create index ix_historial_postulacion on historial_estados_postulacion (postulacion_id, fecha);
create index ix_entrevistas_postulacion on entrevistas (postulacion_id, fecha_hora);
create index ix_mensajes_conversacion on mensajes (conversacion_id, enviado_en);
create index ix_notificaciones_usuario on notificaciones (usuario_id, leida, creado_en desc);
create index ix_reportes_estado on reportes (estado, creado_en);
create index ix_auditoria_entidad on auditoria (entidad, entidad_id);

create view v_estadisticas_candidato as
select c.id as candidato_id,
       count(p.id) as total_postulaciones,
       count(p.id) filter (where p.estado in ('recibida', 'en_revision', 'preseleccionado', 'entrevista')) as postulaciones_activas,
       count(p.id) filter (where p.estado = 'rechazado') as postulaciones_rechazadas,
       count(p.id) filter (where p.estado = 'seleccionado') as postulaciones_aceptadas,
       (select count(*) from favoritos f where f.candidato_id = c.id) as vacantes_guardadas
from candidatos c
left join postulaciones p on p.candidato_id = c.id
group by c.id;

create view v_estadisticas_empresa as
select e.id as empresa_id,
       count(distinct v.id) as vacantes_publicadas,
       count(distinct v.id) filter (where v.estado = 'activa') as vacantes_activas,
       count(p.id) filter (where p.estado <> 'cancelada') as total_candidatos,
       count(p.id) filter (where p.estado in ('preseleccionado', 'entrevista')) as preseleccionados,
       count(p.id) filter (where p.estado = 'seleccionado') as contrataciones
from empresas e
left join vacantes v on v.empresa_id = e.id
left join postulaciones p on p.vacante_id = v.id
group by e.id;

create view v_estadisticas_generales as
select (select count(*) from usuarios where estado <> 'eliminada') as usuarios,
       (select count(*) from candidatos) as candidatos,
       (select count(*) from empresas) as empresas,
       (select count(*) from vacantes where estado = 'activa') as vacantes_activas,
       (select count(*) from postulaciones) as postulaciones,
       (select count(*) from reportes where estado in ('pendiente', 'en_revision')) as reportes_abiertos;

create or replace function fn_cerrar_vacantes_vencidas() returns integer language plpgsql as $$
declare
  total integer;
begin
  update vacantes set estado = 'inactiva'
  where estado = 'activa' and fecha_limite < current_date;
  get diagnostics total = row_count;
  return total;
end;
$$;

create or replace function fn_alertar_favoritos_por_vencer(dias integer default 2) returns integer language plpgsql as $$
declare
  total integer;
begin
  insert into notificaciones (usuario_id, tipo, titulo, mensaje, entidad, entidad_id)
  select c.usuario_id, 'vacante_por_vencer', 'Una vacante guardada está por cerrar',
         'La vacante ' || v.cargo || ' cierra el ' || to_char(v.fecha_limite, 'DD/MM/YYYY'), 'vacante', v.id
  from favoritos f
  join candidatos c on c.id = f.candidato_id
  join vacantes v on v.id = f.vacante_id
  where v.estado = 'activa' and v.fecha_limite = current_date + dias;
  get diagnostics total = row_count;
  return total;
end;
$$;

alter table usuarios enable row level security;
alter table candidatos enable row level security;
alter table formaciones_academicas enable row level security;
alter table experiencias_laborales enable row level security;
alter table candidato_habilidades enable row level security;
alter table candidato_idiomas enable row level security;
alter table candidato_areas_interes enable row level security;
alter table candidato_tipos_empleo enable row level security;
alter table hojas_vida enable row level security;
alter table empresas enable row level security;
alter table vacantes enable row level security;
alter table vacante_requisitos enable row level security;
alter table vacante_habilidades enable row level security;
alter table favoritos enable row level security;
alter table postulaciones enable row level security;
alter table historial_estados_postulacion enable row level security;
alter table entrevistas enable row level security;
alter table historial_entrevistas enable row level security;
alter table conversaciones enable row level security;
alter table mensajes enable row level security;
alter table notificaciones enable row level security;
alter table preferencias_notificacion enable row level security;
alter table reportes enable row level security;
alter table solicitudes_eliminacion enable row level security;
alter table auditoria enable row level security;
alter table configuracion_sistema enable row level security;

create policy notificaciones_propias on notificaciones for select to authenticated
using (usuario_id = auth.uid());

create policy mensajes_participantes on mensajes for select to authenticated
using (exists (
  select 1
  from conversaciones cv
  join postulaciones p on p.id = cv.postulacion_id
  join candidatos c on c.id = p.candidato_id
  join vacantes v on v.id = p.vacante_id
  join empresas e on e.id = v.empresa_id
  where cv.id = mensajes.conversacion_id
    and auth.uid() in (c.usuario_id, e.usuario_id)
));

insert into configuracion_sistema (clave, valor, descripcion) values
  ('max_intentos_login', '5', 'Intentos fallidos antes del bloqueo temporal'),
  ('minutos_bloqueo_login', '15', 'Duración del bloqueo temporal de cuenta'),
  ('dias_bloqueo_abandono', '30', 'Días sin postularse tras abandonar un proceso'),
  ('dias_alerta_favoritos', '2', 'Días de anticipación para avisar cierre de favoritos'),
  ('tamano_max_hoja_vida_mb', '5', 'Tamaño máximo de la hoja de vida'),
  ('minutos_expiracion_sesion', '60', 'Vigencia del token de acceso');

insert into tipos_contrato (nombre) values
  ('Término indefinido'), ('Término fijo'), ('Obra o labor'), ('Prestación de servicios'), ('Contrato de aprendizaje');

insert into tipos_empleo (nombre) values
  ('Tiempo completo'), ('Medio tiempo'), ('Por horas'), ('Prácticas'), ('Temporal');

insert into idiomas (nombre) values
  ('Español'), ('Inglés'), ('Francés'), ('Portugués'), ('Alemán');

insert into sectores_economicos (nombre) values
  ('Tecnología'), ('Comercio'), ('Manufactura'), ('Salud'), ('Educación'), ('Servicios financieros'), ('Construcción'), ('Logística y transporte');
