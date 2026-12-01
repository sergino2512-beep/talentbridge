const TB = (() => {
  const habilidades = {
    1: "HTML", 2: "CSS", 3: "JavaScript", 4: "TypeScript", 5: "React", 6: "Node.js", 7: "NestJS", 8: "Java",
    9: "Spring Boot", 10: "Python", 11: "SQL", 12: "PostgreSQL", 13: "MySQL", 14: "Git", 15: "Docker", 16: "Figma",
    17: "Scrum", 18: "Excel", 19: "Power BI", 20: "Linux", 21: "Atención al cliente", 22: "Trabajo en equipo"
  };

  const cursos = [
    { id: 1, nombre: "Programación en JavaScript", horas: 40, habilidades: [3] },
    { id: 2, nombre: "Desarrollo web con TypeScript", horas: 48, habilidades: [4] },
    { id: 3, nombre: "Construcción de interfaces con React", horas: 60, habilidades: [5] },
    { id: 4, nombre: "Control de versiones con Git y GitHub", horas: 20, habilidades: [14] },
    { id: 5, nombre: "Administración de bases de datos PostgreSQL", horas: 60, habilidades: [12, 11] },
    { id: 6, nombre: "Contenedores con Docker", horas: 40, habilidades: [15] },
    { id: 7, nombre: "Visualización de datos con Power BI", horas: 48, habilidades: [19] },
    { id: 8, nombre: "Diseño de interfaces con Figma", horas: 40, habilidades: [16] },
    { id: 9, nombre: "Inglés nivel B1", horas: 120, habilidades: [] },
    { id: 10, nombre: "Desarrollo de APIs con Spring Boot", horas: 80, habilidades: [9, 8] },
    { id: 11, nombre: "Desarrollo backend con Node.js y NestJS", horas: 60, habilidades: [6, 7] }
  ];

  const empresas = {
    e1: { id: "e1", nombre: "Innova Software S.A.S.", sigla: "IS", color: "#2448b0", sector: "Tecnología", verificada: true,
      reputacion: { tasa: 80, dias: 1.3, promedio: 4.0, calificaciones: 1, sello: "Responde rápido" } },
    e2: { id: "e2", nombre: "Andina Logística S.A.S.", sigla: "AL", color: "#0f9f6e", sector: "Logística y transporte", verificada: true,
      reputacion: { tasa: 33, dias: 2.0, promedio: 3.2, calificaciones: 2, sello: "Suele no responder" } }
  };

  const vacantes = [
    { id: "v1", empresa: "e1", cargo: "Desarrollador Frontend Junior", area: "Desarrollo de software", ciudad: "Bogotá", modalidad: "hibrido",
      contrato: "Término indefinido", experiencia: 0, salarioMin: 2200000, salarioMax: 3000000, publicada: 20, cierra: 25, postulados: 2,
      descripcion: "Construirás interfaces en React y TypeScript a partir de diseños en Figma, consumiendo APIs REST y trabajando con Scrum.",
      requisitos: ["Formación técnica, tecnológica o profesional en sistemas", "Portafolio o repositorio de GitHub con proyectos web"],
      obligatorias: [3, 4, 5, 14], deseables: [16] },
    { id: "v2", empresa: "e1", cargo: "Desarrollador Backend Java", area: "Desarrollo de software", ciudad: "Bogotá", modalidad: "presencial",
      contrato: "Término indefinido", experiencia: 2, salarioMin: 4500000, salarioMax: 6000000, publicada: 18, cierra: 20, postulados: 1,
      descripcion: "Diseño y mantenimiento de microservicios con Spring Boot, PostgreSQL y Docker para clientes del sector financiero.",
      requisitos: ["Título profesional en Ingeniería de Sistemas o afines"], obligatorias: [8, 9, 12, 15], deseables: [] },
    { id: "v3", empresa: "e1", cargo: "Aprendiz SENA en Bases de Datos", area: "Bases de datos", ciudad: "Bogotá", modalidad: "presencial",
      contrato: "Contrato de aprendizaje", experiencia: 0, salarioMin: 1423500, salarioMax: 1423500, publicada: 10, cierra: 15, postulados: 2,
      descripcion: "Apoyo en modelado, consultas SQL y respaldos de bases de datos PostgreSQL bajo contrato de aprendizaje.",
      requisitos: ["Estar matriculado en un programa del SENA en etapa lectiva"], obligatorias: [11, 12], deseables: [] },
    { id: "v4", empresa: "e2", cargo: "Analista de Datos Logísticos", area: "Análisis de datos", ciudad: null, modalidad: "remoto",
      contrato: "Término indefinido", experiencia: 1, salarioMin: 3200000, salarioMax: 4000000, publicada: 25, cierra: 10, postulados: 2,
      descripcion: "Construcción de tableros en Power BI y análisis de indicadores de entregas a partir de consultas SQL.",
      requisitos: ["Inglés B1 para lectura de documentación"], obligatorias: [11, 19], deseables: [18, 10] },
    { id: "v5", empresa: "e2", cargo: "Auxiliar de Bodega", area: "Logística", ciudad: "Medellín", modalidad: "presencial",
      contrato: "Término fijo", experiencia: 0, salarioMin: 1423500, salarioMax: 1700000, publicada: 30, cierra: 5, postulados: 1,
      descripcion: "Recepción, alistamiento y despacho de mercancía en el centro de distribución, con registro en sistema de inventarios.",
      requisitos: ["Disponibilidad para turnos rotativos"], obligatorias: [21, 22], deseables: [] },
    { id: "v7", empresa: "e1", cargo: "Desarrollador Full Stack Node.js", area: "Desarrollo de software", ciudad: "Bogotá", modalidad: "remoto",
      contrato: "Término indefinido", experiencia: 1, salarioMin: 3500000, salarioMax: 4800000, publicada: 4, cierra: 28, postulados: 0,
      descripcion: "Desarrollo de APIs con NestJS y PostgreSQL y vistas en React para la plataforma de clientes de la empresa.",
      requisitos: ["Experiencia en proyectos con Git y despliegue en la nube"], obligatorias: [6, 7, 12, 5], deseables: [15] }
  ];

  const usuarioBase = {
    nombre: "Laura Martínez", iniciales: "LM", correo: "candidato@talentbridge.com", rol: "candidato",
    titular: "Tecnóloga en ADSO | Desarrolladora frontend", aniosExperiencia: 0.5, modalidades: ["hibrido", "remoto"],
    habilidades: { 1: 4, 2: 4, 3: 3, 5: 3, 11: 3, 14: 3, 12: 3 },
    empleabilidad: {
      puntaje: 57.4, dias: 123,
      factores: [["Perfil", 18, 20], ["Mercado", 18.9, 35], ["Formación", 11, 15], ["Experiencia", 2.5, 15], ["Inglés", 2, 10], ["Actividad", 5, 5]],
      recomendaciones: [
        "Completa tu perfil: te falta subir una foto y agregar una habilidad más",
        "Termina el curso de TypeScript: sube tu compatibilidad con 3 vacantes",
        "Sube tu inglés a B1: lo piden la mayoría de vacantes de tecnología",
        "Busca vacantes de contrato de aprendizaje para sumar experiencia"
      ]
    }
  };

  const postulacionesBase = [
    { id: "p1", vacante: "v1", estado: "entrevista", dias: 12, historial: [["recibida", 12], ["en_revision", 11], ["preseleccionado", 9, "Buen portafolio en GitHub"], ["entrevista", 7]], calificada: false },
    { id: "p2", vacante: "v3", estado: "en_revision", dias: 6, historial: [["recibida", 6], ["en_revision", 5]], calificada: false,
      preentrevista: [
        "¿Cuál es la diferencia entre un INNER JOIN y un LEFT JOIN?",
        "Describe una situación en la que cometiste un error y cómo lo solucionaste.",
        "Cuéntanos sobre un proyecto en el que trabajaste en equipo y cuál fue tu aporte.",
        "Si tienes dos entregas para el mismo día, ¿cómo priorizas tu trabajo?"
      ] },
    { id: "p6", vacante: "v4", estado: "recibida", dias: 20, historial: [["recibida", 20]], calificada: false }
  ];

  const rutaBase = [
    { curso: 2, estado: "en_curso", progreso: 40, vacante: "v1" },
    { curso: 8, estado: "sugerido", progreso: 0, vacante: "v1" },
    { curso: 5, estado: "completado", progreso: 100, vacante: "v3" }
  ];

  const notificacionesBase = [
    { titulo: "Entrevista confirmada", texto: "Desarrollador Frontend Junior · miércoles 10:00 a. m.", hace: "hace 2 h", leida: false },
    { titulo: "Curso completado", texto: "Sumamos PostgreSQL y SQL a tu perfil", hace: "hace 2 días", leida: false },
    { titulo: "Pre-entrevista pendiente", texto: "Aprendiz SENA en Bases de Datos · vence en 5 días", hace: "hace 3 días", leida: false },
    { titulo: "Nueva vacante recomendada", texto: "Desarrollador Full Stack Node.js · 50 % de compatibilidad", hace: "hace 4 días", leida: true }
  ];

  const etiquetas = {
    recibida: "Recibida", en_revision: "En revisión", preseleccionado: "Preseleccionado", entrevista: "Entrevista",
    seleccionado: "Seleccionado", rechazado: "Rechazado", cancelada: "Cancelada"
  };
  const modalidades = { presencial: "Presencial", remoto: "Remoto", hibrido: "Híbrido" };

  const guardar = (clave, valor) => { try { localStorage.setItem("tb_" + clave, JSON.stringify(valor)); } catch (e) {} };
  const leer = (clave, defecto) => {
    try {
      const v = localStorage.getItem("tb_" + clave);
      return v ? JSON.parse(v) : structuredClone(defecto);
    } catch (e) {
      return structuredClone(defecto);
    }
  };

  const estado = {
    usuario: leer("usuario", usuarioBase),
    postulaciones: leer("postulaciones", postulacionesBase),
    ruta: leer("ruta", rutaBase),
    favoritos: leer("favoritos", ["v2"]),
    notificaciones: leer("notificaciones", notificacionesBase)
  };

  const persistir = () => Object.entries(estado).forEach(([k, v]) => guardar(k, v));

  const vacante = id => vacantes.find(v => v.id === id);
  const empresa = id => empresas[id];
  const curso = id => cursos.find(c => c.id === id);

  const compatibilidad = v => {
    const h = estado.usuario.habilidades;
    const coinciden = v.obligatorias.filter(id => h[id]).length;
    const tHab = v.obligatorias.length ? 70 * coinciden / v.obligatorias.length : 70;
    const tExp = v.experiencia === 0 ? 20 : 20 * Math.min(1, estado.usuario.aniosExperiencia / v.experiencia);
    const mods = estado.usuario.modalidades;
    const tMod = !mods.length || mods.includes(v.modalidad) ? 10 : 0;
    return { total: Math.round((tHab + tExp + tMod) * 10) / 10, tHab, tExp, tMod, coinciden, faltan: v.obligatorias.filter(id => !h[id]) };
  };

  const brechas = v => compatibilidad(v).faltan.concat(v.deseables.filter(id => !estado.usuario.habilidades[id])).map(id => ({
    habilidad: id,
    obligatoria: v.obligatorias.includes(id),
    curso: cursos.filter(c => c.habilidades.includes(id)).sort((a, b) => a.horas - b.horas)[0] || null
  }));

  const completarCurso = idCurso => {
    const item = estado.ruta.find(r => r.curso === idCurso);
    if (!item) return;
    item.estado = "completado";
    item.progreso = 100;
    curso(idCurso).habilidades.forEach(h => { estado.usuario.habilidades[h] = Math.max(estado.usuario.habilidades[h] || 0, 3); });
    estado.notificaciones.unshift({ titulo: "Curso completado", texto: `Sumamos ${curso(idCurso).habilidades.map(h => habilidades[h]).join(", ") || "el certificado"} a tu perfil`, hace: "ahora", leida: false });
    persistir();
  };

  const agregarRuta = (idCurso, idVacante) => {
    if (estado.ruta.some(r => r.curso === idCurso)) return false;
    estado.ruta.push({ curso: idCurso, estado: "sugerido", progreso: 0, vacante: idVacante });
    persistir();
    return true;
  };

  const postular = idVacante => {
    if (estado.postulaciones.some(p => p.vacante === idVacante && p.estado !== "cancelada")) return false;
    estado.postulaciones.unshift({ id: "p" + Date.now(), vacante: idVacante, estado: "recibida", dias: 0, historial: [["recibida", 0]], calificada: false });
    vacante(idVacante).postulados += 1;
    estado.notificaciones.unshift({ titulo: "Postulación enviada", texto: vacante(idVacante).cargo, hace: "ahora", leida: false });
    persistir();
    return true;
  };

  const cancelar = idPost => {
    const p = estado.postulaciones.find(x => x.id === idPost);
    if (!p || ["seleccionado", "rechazado", "cancelada"].includes(p.estado)) return false;
    const penaliza = ["preseleccionado", "entrevista"].includes(p.estado);
    p.historial.push(["cancelada", 0]);
    p.estado = "cancelada";
    persistir();
    return { penaliza };
  };

  const alternarFavorito = id => {
    const i = estado.favoritos.indexOf(id);
    i >= 0 ? estado.favoritos.splice(i, 1) : estado.favoritos.push(id);
    persistir();
    return i < 0;
  };

  const reiniciar = () => {
    ["usuario", "postulaciones", "ruta", "favoritos", "notificaciones", "sesion"].forEach(k => { try { localStorage.removeItem("tb_" + k); } catch (e) {} });
  };

  const pesos = n => "$ " + Math.round(n).toLocaleString("es-CO");
  const salario = v => v.salarioMin === v.salarioMax ? pesos(v.salarioMin) : `${pesos(v.salarioMin)} – ${pesos(v.salarioMax)}`;
  const nivel = n => n >= 75 ? "alto" : n >= 50 ? "medio" : "bajo";
  const colorNivel = n => n >= 75 ? "var(--verde-600)" : n >= 50 ? "var(--ambar-600)" : "var(--rojo-600)";
  const hace = d => d === 0 ? "hoy" : d === 1 ? "ayer" : `hace ${d} días`;

  return {
    habilidades, cursos, empresas, vacantes, estado, etiquetas, modalidades,
    vacante, empresa, curso, compatibilidad, brechas, completarCurso, agregarRuta, postular, cancelar,
    alternarFavorito, persistir, reiniciar, guardar, leer, pesos, salario, nivel, colorNivel, hace
  };
})();
