select v.cargo, e.razon_social as empresa, coalesce(c.nombre, 'Remoto') as ciudad, v.modalidad,
       v.salario_min, v.salario_max, tc.nombre as contrato, v.fecha_limite,
       count(p.id) as postulados
from vacantes v
join empresas e on e.id = v.empresa_id
join tipos_contrato tc on tc.id = v.tipo_contrato_id
left join ciudades c on c.id = v.ciudad_id
left join postulaciones p on p.vacante_id = v.id and p.estado <> 'cancelada'
where v.estado = 'activa'
group by v.id, e.razon_social, c.nombre, tc.nombre
order by v.fecha_publicacion desc;

select c.nombres || ' ' || c.apellidos as candidato, v.cargo, e.razon_social as empresa,
       p.estado, p.compatibilidad, p.fecha_postulacion::date,
       h.estado_nuevo as ultimo_cambio, h.fecha::date as fecha_ultimo_cambio
from postulaciones p
join candidatos c on c.id = p.candidato_id
join vacantes v on v.id = p.vacante_id
join empresas e on e.id = v.empresa_id
left join lateral (
  select estado_nuevo, fecha from historial_estados_postulacion
  where postulacion_id = p.id order by fecha desc limit 1
) h on true
where c.id = '11111111-0000-0000-0000-000000000001'
order by p.fecha_postulacion desc;

select v.cargo, c.nombres || ' ' || c.apellidos as candidato, p.compatibilidad, p.estado,
       string_agg(distinct hb.nombre, ', ') as habilidades_candidato,
       fn_anios_experiencia(c.id) as anios_experiencia,
       rank() over (partition by v.id order by p.compatibilidad desc) as puesto
from postulaciones p
join vacantes v on v.id = p.vacante_id
join candidatos c on c.id = p.candidato_id
left join candidato_habilidades ch on ch.candidato_id = c.id
left join habilidades hb on hb.id = ch.habilidad_id
where v.empresa_id = '22222222-0000-0000-0000-000000000001' and p.estado <> 'cancelada'
group by v.id, c.id, p.compatibilidad, p.estado
order by v.cargo, puesto;

select v.cargo, e.razon_social, fn_calcular_compatibilidad('11111111-0000-0000-0000-000000000001', v.id) as compatibilidad
from vacantes v
join empresas e on e.id = v.empresa_id
where v.estado = 'activa'
  and not exists (select 1 from postulaciones p where p.vacante_id = v.id and p.candidato_id = '11111111-0000-0000-0000-000000000001')
order by compatibilidad desc
limit 5;

select b.habilidad as habilidad_faltante, b.curso as curso_sugerido, b.proveedor, b.duracion_horas
from fn_brechas('11111111-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000001') b;

select c.nombres || ' ' || c.apellidos as candidato, cu.nombre as curso, cc.estado, cc.progreso,
       v.cargo as vacante_objetivo, string_agg(h.nombre, ', ') as habilidades_que_otorga
from candidato_cursos cc
join candidatos c on c.id = cc.candidato_id
join cursos cu on cu.id = cc.curso_id
left join vacantes v on v.id = cc.vacante_objetivo_id
join curso_habilidades chb on chb.curso_id = cu.id
join habilidades h on h.id = chb.habilidad_id
group by c.id, cu.id, cc.id, v.cargo
order by candidato, cc.estado;

select distinct on (c.id)
       c.nombres || ' ' || c.apellidos as candidato, ie.puntaje, ie.dias_estimados,
       ie.factores, jsonb_array_length(ie.recomendaciones) as recomendaciones_pendientes
from indices_empleabilidad ie
join candidatos c on c.id = ie.candidato_id
order by c.id, ie.calculado_en desc;

select razon_social, postulaciones_recibidas, tasa_respuesta, dias_promedio_respuesta,
       calificaciones, calificacion_promedio, sello
from v_reputacion_empresa
order by calificacion_promedio desc nulls last;

select h.nombre as habilidad, h.categoria,
       count(distinct vh.vacante_id) as vacantes_que_la_piden,
       count(distinct ch.candidato_id) as candidatos_que_la_tienen,
       count(distinct vh.vacante_id) - count(distinct ch.candidato_id) as brecha_mercado
from habilidades h
join vacante_habilidades vh on vh.habilidad_id = h.id
join vacantes v on v.id = vh.vacante_id and v.estado = 'activa'
left join candidato_habilidades ch on ch.habilidad_id = h.id
group by h.id
order by brecha_mercado desc, vacantes_que_la_piden desc;

select e.razon_social, v.cargo, c.nombres || ' ' || c.apellidos as candidato,
       en.fecha_hora, en.modalidad, en.lugar_o_enlace, en.estado
from entrevistas en
join postulaciones p on p.id = en.postulacion_id
join vacantes v on v.id = p.vacante_id
join empresas e on e.id = v.empresa_id
join candidatos c on c.id = p.candidato_id
where en.fecha_hora >= now()
order by en.fecha_hora;

select v.cargo, c.nombres as candidato, pe.estado, pr.orden, pr.pregunta, bp.tipo
from preentrevistas pe
join postulaciones p on p.id = pe.postulacion_id
join vacantes v on v.id = p.vacante_id
join candidatos c on c.id = p.candidato_id
join preentrevista_respuestas pr on pr.preentrevista_id = pe.id
left join banco_preguntas bp on bp.id = pr.pregunta_id
order by pr.orden;

select a.nombre as area, count(distinct v.id) as vacantes, round(avg((v.salario_min + v.salario_max) / 2)) as salario_promedio,
       count(p.id) as postulaciones, round(avg(p.compatibilidad), 1) as compatibilidad_promedio
from areas_profesionales a
join vacantes v on v.area_id = a.id
left join postulaciones p on p.vacante_id = v.id
group by a.id
order by vacantes desc;

select u.correo, u.rol, count(n.id) filter (where not n.leida) as notificaciones_sin_leer
from usuarios u
left join notificaciones n on n.usuario_id = u.id
group by u.id
having count(n.id) filter (where not n.leida) > 0
order by notificaciones_sin_leer desc;

select * from v_estadisticas_empresa;
select * from v_estadisticas_generales;
