insert into departamentos (id, nombre) values
  (1, 'Bogotá D.C.'), (2, 'Antioquia'), (3, 'Valle del Cauca'), (4, 'Atlántico'), (5, 'Santander'), (6, 'Cundinamarca');

insert into ciudades (id, departamento_id, nombre) values
  (1, 1, 'Bogotá'), (2, 2, 'Medellín'), (3, 3, 'Cali'), (4, 4, 'Barranquilla'),
  (5, 5, 'Bucaramanga'), (6, 6, 'Soacha'), (7, 6, 'Chía'), (8, 2, 'Envigado');

insert into areas_profesionales (id, nombre) values
  (1, 'Desarrollo de software'), (2, 'Bases de datos'), (3, 'Soporte y redes'),
  (4, 'Diseño UX/UI'), (5, 'Análisis de datos'), (6, 'Logística'), (7, 'Ventas y servicio al cliente');

insert into habilidades (id, nombre, categoria) values
  (1, 'HTML', 'Frontend'), (2, 'CSS', 'Frontend'), (3, 'JavaScript', 'Frontend'), (4, 'TypeScript', 'Frontend'),
  (5, 'React', 'Frontend'), (6, 'Node.js', 'Backend'), (7, 'NestJS', 'Backend'), (8, 'Java', 'Backend'),
  (9, 'Spring Boot', 'Backend'), (10, 'Python', 'Backend'), (11, 'SQL', 'Datos'), (12, 'PostgreSQL', 'Datos'),
  (13, 'MySQL', 'Datos'), (14, 'Git', 'Herramientas'), (15, 'Docker', 'DevOps'), (16, 'Figma', 'Diseño'),
  (17, 'Scrum', 'Metodologías'), (18, 'Excel', 'Ofimática'), (19, 'Power BI', 'Datos'), (20, 'Linux', 'Infraestructura'),
  (21, 'Atención al cliente', 'Blandas'), (22, 'Trabajo en equipo', 'Blandas');

select setval('departamentos_id_seq', 6), setval('ciudades_id_seq', 8),
       setval('areas_profesionales_id_seq', 7), setval('habilidades_id_seq', 22);

insert into auth.users (id, email, encrypted_password, email_confirmed_at) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin@talentbridge.com', crypt('Talent123*', gen_salt('bf')), now()),
  ('00000000-0000-0000-0000-0000000000e1', 'empresa@talentbridge.com', crypt('Talent123*', gen_salt('bf')), now()),
  ('00000000-0000-0000-0000-0000000000e2', 'rrhh@andinalogistica.com', crypt('Talent123*', gen_salt('bf')), now()),
  ('00000000-0000-0000-0000-0000000000c1', 'candidato@talentbridge.com', crypt('Talent123*', gen_salt('bf')), now()),
  ('00000000-0000-0000-0000-0000000000c2', 'andres.rojas@correo.com', crypt('Talent123*', gen_salt('bf')), now()),
  ('00000000-0000-0000-0000-0000000000c3', 'valentina.castro@correo.com', crypt('Talent123*', gen_salt('bf')), now()),
  ('00000000-0000-0000-0000-0000000000c4', 'juan.perez@correo.com', crypt('Talent123*', gen_salt('bf')), now());

insert into usuarios (id, correo, rol, estado, telefono, acepta_tratamiento_datos) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin@talentbridge.com', 'administrador', 'activa', '3001112233', true),
  ('00000000-0000-0000-0000-0000000000e1', 'empresa@talentbridge.com', 'empresa', 'activa', '6015550101', true),
  ('00000000-0000-0000-0000-0000000000e2', 'rrhh@andinalogistica.com', 'empresa', 'activa', '6044440202', true),
  ('00000000-0000-0000-0000-0000000000c1', 'candidato@talentbridge.com', 'candidato', 'activa', '3104445566', true),
  ('00000000-0000-0000-0000-0000000000c2', 'andres.rojas@correo.com', 'candidato', 'activa', '3157778899', true),
  ('00000000-0000-0000-0000-0000000000c3', 'valentina.castro@correo.com', 'candidato', 'activa', '3201234567', true),
  ('00000000-0000-0000-0000-0000000000c4', 'juan.perez@correo.com', 'candidato', 'pendiente_verificacion', '3009876543', true);

insert into empresas (id, usuario_id, razon_social, nit, sector_id, descripcion, correo_contacto, telefono_contacto, sitio_web, direccion, ciudad_id, verificada, verificada_por, verificada_en) values
  ('22222222-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000e1', 'Innova Software S.A.S.', '901234567-1', 1,
   'Fábrica de software bogotana que desarrolla plataformas web para el sector financiero y retail.', 'talento@innovasoftware.co', '6015550101',
   'https://innovasoftware.co', 'Cra 7 # 71-21', 1, true, '00000000-0000-0000-0000-0000000000a1', now() - interval '60 days'),
  ('22222222-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000000e2', 'Andina Logística S.A.S.', '900765432-8', 8,
   'Operador logístico con centros de distribución en Medellín y Bogotá.', 'rrhh@andinalogistica.com', '6044440202',
   'https://andinalogistica.co', 'Cl 10 Sur # 50-30', 2, true, '00000000-0000-0000-0000-0000000000a1', now() - interval '40 days');

insert into candidatos (id, usuario_id, nombres, apellidos, ciudad_id, titular_profesional, descripcion_profesional, salario_esperado, modalidades_preferidas, disponible) values
  ('11111111-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000c1', 'Laura', 'Martínez', 1,
   'Tecnóloga en ADSO | Desarrolladora frontend', 'Aprendiz del SENA con proyectos en React, Node.js y PostgreSQL.', 2500000, '{hibrido,remoto}', true),
  ('11111111-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000000c2', 'Andrés', 'Rojas', 1,
   'Desarrollador backend Java', 'Dos años construyendo APIs REST con Spring Boot.', 4000000, '{presencial,hibrido}', true),
  ('11111111-0000-0000-0000-000000000003', '00000000-0000-0000-0000-0000000000c3', 'Valentina', 'Castro', 2,
   'Analista de datos junior', 'Reportes en Power BI y consultas SQL para áreas comerciales.', 3000000, '{remoto}', true),
  ('11111111-0000-0000-0000-000000000004', '00000000-0000-0000-0000-0000000000c4', 'Juan', 'Pérez', 6,
   null, null, 1600000, '{}', true);

insert into formaciones_academicas (candidato_id, institucion, programa, nivel, titulo, fecha_inicio, fecha_fin, en_curso) values
  ('11111111-0000-0000-0000-000000000001', 'SENA', 'Análisis y Desarrollo de Software', 'tecnologo', null, '2025-03-10', null, true),
  ('11111111-0000-0000-0000-000000000002', 'Universidad Distrital', 'Ingeniería de Sistemas', 'profesional', 'Ingeniero de Sistemas', '2018-02-01', '2023-06-30', false),
  ('11111111-0000-0000-0000-000000000003', 'SENA', 'Gestión de la Información', 'tecnico', 'Técnico en Sistemas', '2022-01-15', '2022-12-15', false),
  ('11111111-0000-0000-0000-000000000004', 'Colegio Distrital Soacha', 'Bachillerato académico', 'bachiller', 'Bachiller', '2019-01-20', '2024-11-30', false);

insert into experiencias_laborales (candidato_id, empresa, cargo, funciones, fecha_inicio, fecha_fin, trabajo_actual) values
  ('11111111-0000-0000-0000-000000000001', 'Tienda Online Moda', 'Practicante web', 'Maquetación de páginas en HTML y CSS', '2025-08-01', '2026-02-01', false),
  ('11111111-0000-0000-0000-000000000002', 'Banco Andino', 'Desarrollador Java', 'APIs REST con Spring Boot y PostgreSQL', '2023-07-01', null, true),
  ('11111111-0000-0000-0000-000000000003', 'Distribuidora Central', 'Auxiliar de datos', 'Informes en Excel y Power BI', '2023-02-01', '2025-01-31', false);

insert into candidato_habilidades (candidato_id, habilidad_id, nivel) values
  ('11111111-0000-0000-0000-000000000001', 1, 4), ('11111111-0000-0000-0000-000000000001', 2, 4),
  ('11111111-0000-0000-0000-000000000001', 3, 3), ('11111111-0000-0000-0000-000000000001', 5, 3),
  ('11111111-0000-0000-0000-000000000001', 11, 3), ('11111111-0000-0000-0000-000000000001', 14, 3),
  ('11111111-0000-0000-0000-000000000002', 8, 5), ('11111111-0000-0000-0000-000000000002', 9, 4),
  ('11111111-0000-0000-0000-000000000002', 11, 4), ('11111111-0000-0000-0000-000000000002', 12, 4),
  ('11111111-0000-0000-0000-000000000002', 14, 4), ('11111111-0000-0000-0000-000000000002', 15, 2),
  ('11111111-0000-0000-0000-000000000003', 11, 4), ('11111111-0000-0000-0000-000000000003', 18, 5),
  ('11111111-0000-0000-0000-000000000003', 19, 4), ('11111111-0000-0000-0000-000000000003', 10, 2),
  ('11111111-0000-0000-0000-000000000004', 21, 4), ('11111111-0000-0000-0000-000000000004', 22, 4);

insert into candidato_idiomas (candidato_id, idioma_id, nivel) values
  ('11111111-0000-0000-0000-000000000001', 1, 'nativo'), ('11111111-0000-0000-0000-000000000001', 2, 'A2'),
  ('11111111-0000-0000-0000-000000000002', 1, 'nativo'), ('11111111-0000-0000-0000-000000000002', 2, 'B2'),
  ('11111111-0000-0000-0000-000000000003', 1, 'nativo'), ('11111111-0000-0000-0000-000000000003', 2, 'B1'),
  ('11111111-0000-0000-0000-000000000004', 1, 'nativo');

insert into candidato_areas_interes (candidato_id, area_id, cargo_deseado) values
  ('11111111-0000-0000-0000-000000000001', 1, 'Desarrolladora frontend junior'),
  ('11111111-0000-0000-0000-000000000002', 1, 'Desarrollador backend semi senior'),
  ('11111111-0000-0000-0000-000000000003', 5, 'Analista de datos'),
  ('11111111-0000-0000-0000-000000000004', 6, 'Auxiliar de bodega');

insert into hojas_vida (candidato_id, ruta_archivo, nombre_original, tipo_mime, tamano_bytes) values
  ('11111111-0000-0000-0000-000000000001', 'hojas-vida/11111111-0000-0000-0000-000000000001/hv-v1.pdf', 'HV_Laura_Martinez.pdf', 'application/pdf', 284311),
  ('11111111-0000-0000-0000-000000000002', 'hojas-vida/11111111-0000-0000-0000-000000000002/hv-v1.pdf', 'CV_Andres_Rojas.pdf', 'application/pdf', 198004),
  ('11111111-0000-0000-0000-000000000003', 'hojas-vida/11111111-0000-0000-0000-000000000003/hv-v1.pdf', 'HV_Valentina_Castro.pdf', 'application/pdf', 312550);

insert into vacantes (id, empresa_id, area_id, cargo, descripcion, experiencia_minima_anios, salario_min, salario_max, modalidad, ciudad_id, tipo_contrato_id, tipo_empleo_id, cupo_maximo_postulaciones, estado, revisada_por, fecha_publicacion, fecha_limite) values
  ('33333333-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 1, 'Desarrollador Frontend Junior',
   'Construirás interfaces en React y TypeScript a partir de diseños en Figma, consumiendo APIs REST y trabajando con Scrum.',
   0, 2200000, 3000000, 'hibrido', 1, 1, 1, 50, 'activa', '00000000-0000-0000-0000-0000000000a1', now() - interval '20 days', current_date + 25),
  ('33333333-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000001', 1, 'Desarrollador Backend Java',
   'Diseño y mantenimiento de microservicios con Spring Boot, PostgreSQL y Docker para clientes del sector financiero.',
   2, 4500000, 6000000, 'presencial', 1, 1, 1, 30, 'activa', '00000000-0000-0000-0000-0000000000a1', now() - interval '18 days', current_date + 20),
  ('33333333-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000001', 2, 'Aprendiz SENA en Bases de Datos',
   'Apoyo en modelado, consultas SQL y respaldos de bases de datos PostgreSQL bajo contrato de aprendizaje.',
   0, 1423500, 1423500, 'presencial', 1, 5, 4, 20, 'activa', '00000000-0000-0000-0000-0000000000a1', now() - interval '10 days', current_date + 15),
  ('33333333-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000002', 5, 'Analista de Datos Logísticos',
   'Construcción de tableros en Power BI y análisis de indicadores de entregas a partir de consultas SQL.',
   1, 3200000, 4000000, 'remoto', null, 1, 1, 40, 'activa', '00000000-0000-0000-0000-0000000000a1', now() - interval '25 days', current_date + 10),
  ('33333333-0000-0000-0000-000000000005', '22222222-0000-0000-0000-000000000002', 6, 'Auxiliar de Bodega',
   'Recepción, alistamiento y despacho de mercancía en el centro de distribución, con registro en sistema de inventarios.',
   0, 1423500, 1700000, 'presencial', 2, 2, 1, 60, 'activa', '00000000-0000-0000-0000-0000000000a1', now() - interval '30 days', current_date + 5),
  ('33333333-0000-0000-0000-000000000006', '22222222-0000-0000-0000-000000000001', 4, 'Diseñador UX/UI',
   'Investigación con usuarios, prototipos en Figma y sistema de diseño para la nueva aplicación móvil de la empresa.',
   1, 3000000, 4200000, 'remoto', null, 4, 1, 25, 'pendiente_aprobacion', null, null, current_date + 30);

insert into vacantes (id, empresa_id, area_id, cargo, descripcion, experiencia_minima_anios, salario_min, salario_max, modalidad, ciudad_id, tipo_contrato_id, tipo_empleo_id, cupo_maximo_postulaciones, estado, revisada_por, fecha_publicacion, fecha_limite) values
  ('33333333-0000-0000-0000-000000000007', '22222222-0000-0000-0000-000000000001', 1, 'Desarrollador Full Stack Node.js',
   'Desarrollo de APIs con NestJS y PostgreSQL y vistas en React para la plataforma de clientes de la empresa.',
   1, 3500000, 4800000, 'remoto', 1, 1, 1, 40, 'activa', '00000000-0000-0000-0000-0000000000a1', now() - interval '4 days', current_date + 28);

insert into vacante_requisitos (vacante_id, descripcion) values
  ('33333333-0000-0000-0000-000000000001', 'Formación técnica, tecnológica o profesional en sistemas'),
  ('33333333-0000-0000-0000-000000000001', 'Portafolio o repositorio de GitHub con proyectos web'),
  ('33333333-0000-0000-0000-000000000002', 'Título profesional en Ingeniería de Sistemas o afines'),
  ('33333333-0000-0000-0000-000000000003', 'Estar matriculado en un programa del SENA en etapa lectiva'),
  ('33333333-0000-0000-0000-000000000004', 'Inglés B1 para lectura de documentación'),
  ('33333333-0000-0000-0000-000000000005', 'Disponibilidad para turnos rotativos'),
  ('33333333-0000-0000-0000-000000000007', 'Experiencia en proyectos con Git y despliegue en la nube');

insert into vacante_habilidades (vacante_id, habilidad_id, obligatoria) values
  ('33333333-0000-0000-0000-000000000001', 3, true), ('33333333-0000-0000-0000-000000000001', 4, true),
  ('33333333-0000-0000-0000-000000000001', 5, true), ('33333333-0000-0000-0000-000000000001', 14, true),
  ('33333333-0000-0000-0000-000000000001', 16, false),
  ('33333333-0000-0000-0000-000000000002', 8, true), ('33333333-0000-0000-0000-000000000002', 9, true),
  ('33333333-0000-0000-0000-000000000002', 12, true), ('33333333-0000-0000-0000-000000000002', 15, true),
  ('33333333-0000-0000-0000-000000000003', 11, true), ('33333333-0000-0000-0000-000000000003', 12, true),
  ('33333333-0000-0000-0000-000000000004', 11, true), ('33333333-0000-0000-0000-000000000004', 19, true),
  ('33333333-0000-0000-0000-000000000004', 18, false), ('33333333-0000-0000-0000-000000000004', 10, false),
  ('33333333-0000-0000-0000-000000000005', 21, true), ('33333333-0000-0000-0000-000000000005', 22, true),
  ('33333333-0000-0000-0000-000000000006', 16, true),
  ('33333333-0000-0000-0000-000000000007', 6, true), ('33333333-0000-0000-0000-000000000007', 7, true),
  ('33333333-0000-0000-0000-000000000007', 12, true), ('33333333-0000-0000-0000-000000000007', 5, true),
  ('33333333-0000-0000-0000-000000000007', 15, false);

insert into cursos (id, nombre, url, duracion_horas, modalidad) values
  (1, 'Programación en JavaScript', 'https://oferta.senasofiaplus.edu.co', 40, 'virtual'),
  (2, 'Desarrollo web con TypeScript', 'https://oferta.senasofiaplus.edu.co', 48, 'virtual'),
  (3, 'Construcción de interfaces con React', 'https://oferta.senasofiaplus.edu.co', 60, 'virtual'),
  (4, 'Control de versiones con Git y GitHub', 'https://oferta.senasofiaplus.edu.co', 20, 'virtual'),
  (5, 'Administración de bases de datos PostgreSQL', 'https://oferta.senasofiaplus.edu.co', 60, 'virtual'),
  (6, 'Contenedores con Docker', 'https://oferta.senasofiaplus.edu.co', 40, 'virtual'),
  (7, 'Visualización de datos con Power BI', 'https://oferta.senasofiaplus.edu.co', 48, 'virtual'),
  (8, 'Diseño de interfaces con Figma', 'https://oferta.senasofiaplus.edu.co', 40, 'virtual'),
  (9, 'Inglés nivel B1', 'https://oferta.senasofiaplus.edu.co', 120, 'virtual'),
  (10, 'Desarrollo de APIs con Spring Boot', 'https://oferta.senasofiaplus.edu.co', 80, 'mixta'),
  (11, 'Desarrollo backend con Node.js y NestJS', 'https://oferta.senasofiaplus.edu.co', 60, 'virtual');

select setval('cursos_id_seq', 11);

insert into curso_habilidades (curso_id, habilidad_id, nivel_que_otorga) values
  (1, 3, 3), (2, 4, 3), (3, 5, 3), (4, 14, 3), (5, 12, 3), (5, 11, 3), (6, 15, 3),
  (7, 19, 3), (8, 16, 3), (10, 9, 3), (10, 8, 2), (11, 6, 3), (11, 7, 3);

insert into referencias_insercion (nivel, area_id, dias_promedio, fuente, anio) values
  ('bachiller', null, 180, 'Dato de ejemplo: reemplazar con resultados de la investigación del equipo', 2026),
  ('tecnico', null, 150, 'Dato de ejemplo: reemplazar con resultados de la investigación del equipo', 2026),
  ('tecnologo', null, 120, 'Dato de ejemplo: reemplazar con resultados de la investigación del equipo', 2026),
  ('profesional', null, 100, 'Dato de ejemplo: reemplazar con resultados de la investigación del equipo', 2026),
  ('especializacion', null, 90, 'Dato de ejemplo: reemplazar con resultados de la investigación del equipo', 2026);

insert into banco_preguntas (area_id, habilidad_id, tipo, pregunta) values
  (null, null, 'conductual', 'Cuéntanos sobre un proyecto en el que trabajaste en equipo y cuál fue tu aporte.'),
  (null, null, 'conductual', 'Describe una situación en la que cometiste un error y cómo lo solucionaste.'),
  (null, null, 'situacional', 'Si tienes dos entregas para el mismo día, ¿cómo priorizas tu trabajo?'),
  (1, null, 'situacional', 'Un usuario reporta que la aplicación falla solo en su celular. ¿Qué pasos sigues para encontrar el problema?'),
  (null, 5, 'tecnica', '¿Para qué sirve el hook useEffect en React y cuándo se ejecuta?'),
  (null, 4, 'tecnica', '¿Qué ventaja tiene TypeScript sobre JavaScript en un proyecto de equipo?'),
  (null, 3, 'tecnica', 'Explica la diferencia entre let, const y var en JavaScript.'),
  (null, 14, 'tecnica', '¿Qué es un pull request y por qué se revisa antes de unir a main?'),
  (null, 9, 'tecnica', '¿Qué hace la anotación @Transactional en Spring Boot?'),
  (null, 12, 'tecnica', '¿Cuál es la diferencia entre un INNER JOIN y un LEFT JOIN?'),
  (null, 19, 'tecnica', '¿Qué es una medida en Power BI y en qué se diferencia de una columna calculada?'),
  (6, null, 'situacional', 'Llega un pedido incompleto al centro de distribución. ¿Qué haces?');

insert into postulaciones (id, candidato_id, vacante_id, hoja_vida_id, estado, fecha_postulacion)
select v.id, v.candidato_id, v.vacante_id, hv.id, v.estado::estado_postulacion, now() - v.dias * interval '1 day'
from (values
  ('44444444-0000-0000-0000-000000000001'::uuid, '11111111-0000-0000-0000-000000000001'::uuid, '33333333-0000-0000-0000-000000000001'::uuid, 'entrevista', 12),
  ('44444444-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000003', 'en_revision', 6),
  ('44444444-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000002', 'preseleccionado', 10),
  ('44444444-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000004', 'seleccionado', 22),
  ('44444444-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000001', 'rechazado', 15),
  ('44444444-0000-0000-0000-000000000006', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000004', 'recibida', 20),
  ('44444444-0000-0000-0000-000000000007', '11111111-0000-0000-0000-000000000004', '33333333-0000-0000-0000-000000000005', 'recibida', 19),
  ('44444444-0000-0000-0000-000000000008', '11111111-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000003', 'recibida', 3)
) as v(id, candidato_id, vacante_id, estado, dias)
left join hojas_vida hv on hv.candidato_id = v.candidato_id and hv.es_actual;

insert into historial_estados_postulacion (postulacion_id, estado_anterior, estado_nuevo, cambiado_por, observacion, fecha) values
  ('44444444-0000-0000-0000-000000000001', 'recibida', 'en_revision', '00000000-0000-0000-0000-0000000000e1', null, now() - interval '11 days'),
  ('44444444-0000-0000-0000-000000000001', 'en_revision', 'preseleccionado', '00000000-0000-0000-0000-0000000000e1', 'Buen portafolio en GitHub', now() - interval '9 days'),
  ('44444444-0000-0000-0000-000000000001', 'preseleccionado', 'entrevista', '00000000-0000-0000-0000-0000000000e1', null, now() - interval '7 days'),
  ('44444444-0000-0000-0000-000000000002', 'recibida', 'en_revision', '00000000-0000-0000-0000-0000000000e1', null, now() - interval '5 days'),
  ('44444444-0000-0000-0000-000000000003', 'recibida', 'en_revision', '00000000-0000-0000-0000-0000000000e1', null, now() - interval '9 days'),
  ('44444444-0000-0000-0000-000000000003', 'en_revision', 'preseleccionado', '00000000-0000-0000-0000-0000000000e1', 'Cumple experiencia', now() - interval '8 days'),
  ('44444444-0000-0000-0000-000000000004', 'recibida', 'en_revision', '00000000-0000-0000-0000-0000000000e2', null, now() - interval '20 days'),
  ('44444444-0000-0000-0000-000000000004', 'en_revision', 'entrevista', '00000000-0000-0000-0000-0000000000e2', null, now() - interval '15 days'),
  ('44444444-0000-0000-0000-000000000004', 'entrevista', 'seleccionado', '00000000-0000-0000-0000-0000000000e2', 'Excelente prueba técnica', now() - interval '5 days'),
  ('44444444-0000-0000-0000-000000000005', 'recibida', 'rechazado', '00000000-0000-0000-0000-0000000000e1', 'No cumple con React', now() - interval '13 days');

insert into entrevistas (postulacion_id, fecha_hora, duracion_minutos, modalidad, lugar_o_enlace, estado, creada_por) values
  ('44444444-0000-0000-0000-000000000001', date_trunc('day', now()) + interval '3 days 10 hours', 45, 'virtual', 'https://meet.google.com/tbr-demo-001', 'confirmada', '00000000-0000-0000-0000-0000000000e1'),
  ('44444444-0000-0000-0000-000000000004', now() - interval '14 days', 60, 'virtual', 'https://meet.google.com/tbr-demo-002', 'realizada', '00000000-0000-0000-0000-0000000000e2');

insert into conversaciones (id, postulacion_id) values
  ('55555555-0000-0000-0000-000000000001', '44444444-0000-0000-0000-000000000001');

insert into mensajes (conversacion_id, remitente_id, contenido, enviado_en, leido_en) values
  ('55555555-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000e1', 'Hola Laura, te enviamos la invitación a la entrevista técnica.', now() - interval '7 days', now() - interval '7 days'),
  ('55555555-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000c1', 'Muchas gracias, ya la confirmé. ¿Debo preparar algo?', now() - interval '6 days', now() - interval '6 days'),
  ('55555555-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000e1', 'Ten listo tu repositorio de GitHub para mostrarlo.', now() - interval '6 days', null);

insert into favoritos (candidato_id, vacante_id) values
  ('11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000002'),
  ('11111111-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000001'),
  ('11111111-0000-0000-0000-000000000004', '33333333-0000-0000-0000-000000000005');

insert into notificaciones (usuario_id, tipo, titulo, mensaje, entidad, entidad_id, leida) values
  ('00000000-0000-0000-0000-0000000000c1', 'entrevista', 'Entrevista confirmada', 'Tu entrevista para Desarrollador Frontend Junior quedó confirmada', 'postulacion', '44444444-0000-0000-0000-000000000001', false),
  ('00000000-0000-0000-0000-0000000000e1', 'nueva_postulacion', 'Nueva postulación', 'Andrés Rojas se postuló a Aprendiz SENA en Bases de Datos', 'postulacion', '44444444-0000-0000-0000-000000000008', false),
  ('00000000-0000-0000-0000-0000000000c3', 'seleccion', '¡Fuiste seleccionada!', 'Andina Logística te seleccionó para Analista de Datos Logísticos', 'postulacion', '44444444-0000-0000-0000-000000000004', true);

insert into calificaciones_empresa (postulacion_id, candidato_id, empresa_id, puntaje_comunicacion, puntaje_trato, puntaje_cumplimiento, recibio_retroalimentacion, comentario) values
  ('44444444-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000002', 5, 5, 4, true, 'Respondieron rápido y explicaron cada etapa.'),
  ('44444444-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000001', 4, 4, 4, true, 'Me dijeron qué me faltaba para el cargo.'),
  ('44444444-0000-0000-0000-000000000006', '11111111-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000002', 1, 3, 1, false, 'Nunca revisaron mi postulación.');

insert into reportes (reportante_id, objetivo, vacante_id, motivo) values
  ('00000000-0000-0000-0000-0000000000c4', 'vacante', '33333333-0000-0000-0000-000000000005', 'La vacante pide pagar un curso antes de la entrevista.');

insert into auditoria (usuario_id, accion, entidad, entidad_id, detalle) values
  ('00000000-0000-0000-0000-0000000000a1', 'aprobar_vacante', 'vacante', '33333333-0000-0000-0000-000000000001', '{"estado": "activa"}'),
  ('00000000-0000-0000-0000-0000000000a1', 'verificar_empresa', 'empresa', '22222222-0000-0000-0000-000000000001', '{"verificada": true}');

select fn_sugerir_ruta('11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000001');
select fn_sugerir_ruta('11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000003');

update candidato_cursos set estado = 'en_curso', progreso = 40, fecha_inicio = current_date - 10
where candidato_id = '11111111-0000-0000-0000-000000000001' and curso_id = 2;

update candidato_cursos set estado = 'completado', progreso = 100, fecha_inicio = current_date - 30, fecha_fin = current_date - 2
where candidato_id = '11111111-0000-0000-0000-000000000001' and curso_id = 5;

select fn_crear_preentrevista('44444444-0000-0000-0000-000000000002', 4);

select fn_calcular_empleabilidad(id) from candidatos;
