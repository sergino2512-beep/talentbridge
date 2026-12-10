-- Consulta 1
-- Enunciado: Mostrar las vacantes activas con el nombre de la empresa que las publica, la ciudad, la modalidad, el tipo de contrato, el rango salarial y cuántos candidatos se han postulado (sin contar cancelaciones), de la más reciente a la más antigua.
-- Tablas: vacantes, empresas, tipos_contrato, ciudades (LEFT JOIN), postulaciones (LEFT JOIN)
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

-- Consulta 2
-- Enunciado: Listar las postulaciones de cada candidato con el cargo de la vacante, la empresa, el estado actual y la fecha en que se postuló.
-- Tablas: postulaciones, candidatos, vacantes, empresas
select c.nombres || ' ' || c.apellidos as candidato, v.cargo, e.razon_social as empresa,
       p.estado, p.fecha_postulacion::date as fecha
from postulaciones p
join candidatos c on c.id = p.candidato_id
join vacantes v on v.id = p.vacante_id
join empresas e on e.id = v.empresa_id
order by candidato, fecha desc;

-- Consulta 3
-- Enunciado: Mostrar las habilidades que tiene cada candidato y su nivel de 1 a 5, resolviendo la relación muchos a muchos entre candidatos y habilidades.
-- Tablas: candidatos, candidato_habilidades, habilidades
select c.nombres || ' ' || c.apellidos as candidato, h.nombre as habilidad, h.categoria, ch.nivel
from candidato_habilidades ch
join candidatos c on c.id = ch.candidato_id
join habilidades h on h.id = ch.habilidad_id
order by candidato, ch.nivel desc;

-- Consulta 4
-- Enunciado: Mostrar las habilidades que pide cada vacante, indicando si son obligatorias o deseables, resolviendo la relación muchos a muchos entre vacantes y habilidades.
-- Tablas: vacantes, vacante_habilidades, habilidades
select v.cargo, h.nombre as habilidad,
       case when vh.obligatoria then 'Obligatoria' else 'Deseable' end as tipo
from vacante_habilidades vh
join vacantes v on v.id = vh.vacante_id
join habilidades h on h.id = vh.habilidad_id
order by v.cargo, vh.obligatoria desc, h.nombre;

-- Consulta 5
-- Enunciado: Consultar el historial de cambios de estado de las postulaciones: estado anterior, estado nuevo, fecha y correo del usuario que hizo el cambio.
-- Tablas: historial_estados_postulacion, postulaciones, candidatos, vacantes, usuarios
select c.nombres || ' ' || c.apellidos as candidato, v.cargo,
       hp.estado_anterior, hp.estado_nuevo, u.correo as cambiado_por, hp.fecha::date as fecha
from historial_estados_postulacion hp
join postulaciones p on p.id = hp.postulacion_id
join candidatos c on c.id = p.candidato_id
join vacantes v on v.id = p.vacante_id
left join usuarios u on u.id = hp.cambiado_por
order by hp.fecha;

-- Consulta 6
-- Enunciado: Listar las entrevistas programadas con el nombre del candidato, el cargo de la vacante, la empresa, la fecha, la modalidad y el estado.
-- Tablas: entrevistas, postulaciones, candidatos, vacantes, empresas
select en.fecha_hora::date as fecha, to_char(en.fecha_hora, 'HH24:MI') as hora, en.modalidad,
       c.nombres || ' ' || c.apellidos as candidato, v.cargo, e.razon_social as empresa, en.estado
from entrevistas en
join postulaciones p on p.id = en.postulacion_id
join candidatos c on c.id = p.candidato_id
join vacantes v on v.id = p.vacante_id
join empresas e on e.id = v.empresa_id
order by en.fecha_hora;

-- Consulta 7
-- Enunciado: Calcular cuántas vacantes activas hay por área profesional y el salario promedio que ofrecen (punto medio entre mínimo y máximo), incluyendo las áreas sin vacantes.
-- Tablas: areas_profesionales, vacantes (LEFT JOIN) · GROUP BY
select a.nombre as area, count(v.id) as vacantes,
       round(avg((v.salario_min + v.salario_max) / 2)) as salario_promedio
from areas_profesionales a
left join vacantes v on v.area_id = a.id and v.estado = 'activa'
group by a.id, a.nombre
order by vacantes desc, area;

-- Consulta 8
-- Enunciado: Mostrar las vacantes que cada candidato guardó en favoritos, con la empresa y la fecha límite para postularse.
-- Tablas: favoritos, candidatos, vacantes, empresas
select c.nombres || ' ' || c.apellidos as candidato, v.cargo, e.razon_social as empresa,
       v.fecha_limite, f.guardado_en::date as guardada
from favoritos f
join candidatos c on c.id = f.candidato_id
join vacantes v on v.id = f.vacante_id
join empresas e on e.id = v.empresa_id
order by v.fecha_limite;

-- Consulta 9
-- Enunciado: Listar los mensajes de cada postulación indicando el cargo, quién los envió (candidato o empresa) y la fecha de envío.
-- Tablas: mensajes, conversaciones, postulaciones, vacantes, usuarios, candidatos, empresas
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

-- Consulta 10
-- Enunciado: Generar un resumen por empresa con su sector, el número de vacantes publicadas, las postulaciones recibidas y los candidatos seleccionados.
-- Tablas: empresas, sectores_economicos, vacantes, postulaciones · GROUP BY con FILTER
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
