-- 1. Vacantes activas con su empresa, ciudad, tipo de contrato y número de postulados
select v.cargo, e.razon_social as empresa, coalesce(c.nombre, 'Remoto') as ciudad,
       v.modalidad, tc.nombre as contrato, v.salario_min, v.salario_max,
       count(p.id) as postulados
from vacantes v
join empresas e on e.id = v.empresa_id
join tipos_contrato tc on tc.id = v.tipo_contrato_id
left join ciudades c on c.id = v.ciudad_id
left join postulaciones p on p.vacante_id = v.id and p.estado <> 'cancelada'
where v.estado = 'activa'
group by v.id, e.razon_social, c.nombre, tc.nombre
order by v.fecha_publicacion desc;

-- 2. Postulaciones de cada candidato con la vacante, la empresa y el estado
select c.nombres || ' ' || c.apellidos as candidato, v.cargo, e.razon_social as empresa,
       p.estado, p.fecha_postulacion::date as fecha
from postulaciones p
join candidatos c on c.id = p.candidato_id
join vacantes v on v.id = p.vacante_id
join empresas e on e.id = v.empresa_id
order by candidato, fecha desc;

-- 3. Habilidades de cada candidato con su nivel (relación muchos a muchos)
select c.nombres || ' ' || c.apellidos as candidato, h.nombre as habilidad, h.categoria, ch.nivel
from candidato_habilidades ch
join candidatos c on c.id = ch.candidato_id
join habilidades h on h.id = ch.habilidad_id
order by candidato, ch.nivel desc;

-- 4. Habilidades que pide cada vacante, obligatorias y deseables (relación muchos a muchos)
select v.cargo, h.nombre as habilidad,
       case when vh.obligatoria then 'Obligatoria' else 'Deseable' end as tipo
from vacante_habilidades vh
join vacantes v on v.id = vh.vacante_id
join habilidades h on h.id = vh.habilidad_id
order by v.cargo, vh.obligatoria desc, h.nombre;

-- 5. Historial de cambios de estado de las postulaciones y quién hizo cada cambio
select c.nombres || ' ' || c.apellidos as candidato, v.cargo,
       hp.estado_anterior, hp.estado_nuevo, u.correo as cambiado_por, hp.fecha::date as fecha
from historial_estados_postulacion hp
join postulaciones p on p.id = hp.postulacion_id
join candidatos c on c.id = p.candidato_id
join vacantes v on v.id = p.vacante_id
left join usuarios u on u.id = hp.cambiado_por
order by hp.fecha;

-- 6. Entrevistas programadas con el candidato, la vacante y la empresa
select en.fecha_hora::date as fecha, to_char(en.fecha_hora, 'HH24:MI') as hora, en.modalidad,
       c.nombres || ' ' || c.apellidos as candidato, v.cargo, e.razon_social as empresa, en.estado
from entrevistas en
join postulaciones p on p.id = en.postulacion_id
join candidatos c on c.id = p.candidato_id
join vacantes v on v.id = p.vacante_id
join empresas e on e.id = v.empresa_id
order by en.fecha_hora;

-- 7. Número de vacantes y salario promedio por área profesional
select a.nombre as area, count(v.id) as vacantes,
       round(avg((v.salario_min + v.salario_max) / 2)) as salario_promedio
from areas_profesionales a
left join vacantes v on v.area_id = a.id and v.estado = 'activa'
group by a.id, a.nombre
order by vacantes desc, area;

-- 8. Vacantes guardadas en favoritos por cada candidato y su fecha límite
select c.nombres || ' ' || c.apellidos as candidato, v.cargo, e.razon_social as empresa,
       v.fecha_limite, f.guardado_en::date as guardada
from favoritos f
join candidatos c on c.id = f.candidato_id
join vacantes v on v.id = f.vacante_id
join empresas e on e.id = v.empresa_id
order by v.fecha_limite;

-- 9. Mensajes entre candidato y empresa dentro de cada postulación
select v.cargo, coalesce(c.nombres || ' ' || c.apellidos, e.razon_social) as remitente,
       u.rol, m.contenido, m.enviado_en::date as fecha
from mensajes m
join conversaciones cv on cv.id = m.conversacion_id
join postulaciones p on p.id = cv.postulacion_id
join vacantes v on v.id = p.vacante_id
join usuarios u on u.id = m.remitente_id
left join candidatos c on c.usuario_id = u.id
left join empresas e on e.usuario_id = u.id
order by m.enviado_en;

-- 10. Resumen por empresa: vacantes publicadas, postulaciones recibidas y seleccionados
select e.razon_social as empresa, s.nombre as sector,
       count(distinct v.id) as vacantes,
       count(p.id) as postulaciones,
       count(p.id) filter (where p.estado = 'seleccionado') as seleccionados
from empresas e
join sectores_economicos s on s.id = e.sector_id
left join vacantes v on v.empresa_id = e.id
left join postulaciones p on p.vacante_id = v.id
group by e.id, e.razon_social, s.nombre
order by postulaciones desc;
