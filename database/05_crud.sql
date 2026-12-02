insert into vacantes (id, empresa_id, area_id, cargo, descripcion, experiencia_minima_anios, salario_min, salario_max, modalidad, ciudad_id, tipo_contrato_id, tipo_empleo_id, cupo_maximo_postulaciones, fecha_limite)
values ('33333333-0000-0000-0000-0000000000ff', '22222222-0000-0000-0000-000000000001', 3, 'Técnico de Soporte TI',
        'Atención de incidentes de hardware y software, configuración de equipos y soporte a usuarios internos de la empresa.',
        0, 1800000, 2300000, 'presencial', 1, 2, 1, 30, current_date + 20);

insert into vacante_habilidades (vacante_id, habilidad_id, obligatoria) values
  ('33333333-0000-0000-0000-0000000000ff', 20, true),
  ('33333333-0000-0000-0000-0000000000ff', 21, true);

select v.cargo, e.razon_social, v.estado, v.salario_min, v.salario_max, c.nombre as ciudad,
       string_agg(h.nombre, ', ') as habilidades
from vacantes v
join empresas e on e.id = v.empresa_id
left join ciudades c on c.id = v.ciudad_id
left join vacante_habilidades vh on vh.vacante_id = v.id
left join habilidades h on h.id = vh.habilidad_id
where v.id = '33333333-0000-0000-0000-0000000000ff'
group by v.id, e.razon_social, c.nombre;

update vacantes
set estado = 'activa', revisada_por = '00000000-0000-0000-0000-0000000000a1', fecha_publicacion = now()
where id = '33333333-0000-0000-0000-0000000000ff' and estado = 'pendiente_aprobacion';

update vacantes
set salario_max = 2500000, descripcion = descripcion || ' Incluye auxilio de transporte.'
where id = '33333333-0000-0000-0000-0000000000ff';

select cargo, estado, salario_max, fecha_publicacion::date from vacantes where id = '33333333-0000-0000-0000-0000000000ff';

delete from vacantes where id = '33333333-0000-0000-0000-0000000000ff';

select count(*) as debe_ser_cero from vacantes where id = '33333333-0000-0000-0000-0000000000ff';

update vacantes set estado = 'eliminada'
where id = '33333333-0000-0000-0000-000000000006'
  and exists (select 1 from postulaciones where vacante_id = '33333333-0000-0000-0000-000000000006');

update candidatos
set titular_profesional = 'Auxiliar logístico', descripcion_profesional = 'Experiencia en atención al cliente y manejo de inventarios.'
where id = '11111111-0000-0000-0000-000000000004';

insert into candidato_habilidades (candidato_id, habilidad_id, nivel)
values ('11111111-0000-0000-0000-000000000004', 18, 2)
on conflict (candidato_id, habilidad_id) do update set nivel = excluded.nivel;

select c.nombres, c.apellidos, c.titular_profesional, string_agg(h.nombre || ' (' || ch.nivel || ')', ', ') as habilidades
from candidatos c
join candidato_habilidades ch on ch.candidato_id = c.id
join habilidades h on h.id = ch.habilidad_id
where c.id = '11111111-0000-0000-0000-000000000004'
group by c.id;

delete from candidato_habilidades
where candidato_id = '11111111-0000-0000-0000-000000000004' and habilidad_id = 18;

insert into postulaciones (candidato_id, vacante_id, hoja_vida_id)
select '11111111-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000003', hv.id
from hojas_vida hv
where hv.candidato_id = '11111111-0000-0000-0000-000000000003' and hv.es_actual
on conflict (candidato_id, vacante_id) do nothing
returning id, estado, compatibilidad;

with cambio as (
  update postulaciones set estado = 'en_revision'
  where candidato_id = '11111111-0000-0000-0000-000000000003'
    and vacante_id = '33333333-0000-0000-0000-000000000003'
    and estado = 'recibida'
  returning id
)
insert into historial_estados_postulacion (postulacion_id, estado_anterior, estado_nuevo, cambiado_por)
select id, 'recibida', 'en_revision', '00000000-0000-0000-0000-0000000000e1' from cambio;

update postulaciones set estado = 'cancelada'
where candidato_id = '11111111-0000-0000-0000-000000000003'
  and vacante_id = '33333333-0000-0000-0000-000000000003'
  and estado in ('recibida', 'en_revision');

update candidato_cursos set estado = 'completado', progreso = 100, fecha_fin = current_date
where candidato_id = '11111111-0000-0000-0000-000000000001' and curso_id = 2;

select v.cargo, p.compatibilidad as compatibilidad_recalculada
from postulaciones p join vacantes v on v.id = p.vacante_id
where p.id = '44444444-0000-0000-0000-000000000001';
