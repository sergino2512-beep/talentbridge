const TB = (() => {
  const habilidades = {
    1: "HTML", 2: "CSS", 3: "JavaScript", 4: "TypeScript", 5: "React", 6: "Node.js", 7: "NestJS", 8: "Java",
    9: "Spring Boot", 10: "Python", 11: "SQL", 12: "PostgreSQL", 13: "MySQL", 14: "Git", 15: "Docker", 16: "Figma",
    17: "Scrum", 18: "Excel", 19: "Power BI", 20: "Linux", 21: "Atención al cliente", 22: "Trabajo en equipo"
  };


  const empresas = {
    e1: { id: "e1", nombre: "Innova Software S.A.S.", sigla: "IS", color: "#2448b0", sector: "Tecnología", verificada: true },
    e2: { id: "e2", nombre: "Andina Logística S.A.S.", sigla: "AL", color: "#0f9f6e", sector: "Logística y transporte", verificada: true }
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
    habilidades: { 1: 4, 2: 4, 3: 3, 5: 3, 11: 3, 14: 3, 12: 3 }
  };

  const postulacionesBase = [
    { id: "p1", vacante: "v1", estado: "entrevista", dias: 12, historial: [["recibida", 12], ["en_revision", 11], ["preseleccionado", 9, "Buen portafolio en GitHub"], ["entrevista", 7]] },
    { id: "p2", vacante: "v3", estado: "en_revision", dias: 6, historial: [["recibida", 6], ["en_revision", 5]] },
    { id: "p6", vacante: "v4", estado: "recibida", dias: 20, historial: [["recibida", 20]] }
  ];


  const notificacionesBase = [
    { titulo: "Entrevista confirmada", texto: "Desarrollador Frontend Junior · miércoles 10:00 a. m.", hace: "hace 2 h", leida: false },
    { titulo: "Tu postulación avanzó", texto: "Aprendiz SENA en Bases de Datos · En revisión", hace: "hace 5 días", leida: false },
    { titulo: "Nueva vacante publicada", texto: "Desarrollador Full Stack Node.js · Innova Software", hace: "hace 4 días", leida: true }
  ];

  const etiquetas = {
    recibida: "Recibida", en_revision: "En revisión", preseleccionado: "Preseleccionado", entrevista: "Entrevista",
    seleccionado: "Seleccionado", rechazado: "Rechazado", cancelada: "Cancelada"
  };
  const modalidades = { presencial: "Presencial", remoto: "Remoto", hibrido: "Híbrido" };

  const PREFIJO = "tb2_";
  const borrar = clave => { try { localStorage.removeItem(PREFIJO + clave); } catch (e) {} };
  const guardar = (clave, valor) => { try { localStorage.setItem(PREFIJO + clave, JSON.stringify(valor)); } catch (e) {} };
  const leer = (clave, defecto) => {
    try {
      const v = localStorage.getItem(PREFIJO + clave);
      return v ? JSON.parse(v) : structuredClone(defecto);
    } catch (e) {
      return structuredClone(defecto);
    }
  };

  const estado = {
    usuario: leer("usuario", usuarioBase),
    postulaciones: leer("postulaciones", postulacionesBase),
    favoritos: leer("favoritos", ["v2"]),
    notificaciones: leer("notificaciones", notificacionesBase)
  };

  const persistir = () => Object.entries(estado).forEach(([k, v]) => guardar(k, v));

  const vacante = id => vacantes.find(v => v.id === id);
  const empresa = id => empresas[id];

  const postular = idVacante => {
    if (estado.postulaciones.some(p => p.vacante === idVacante && p.estado !== "cancelada")) return false;
    estado.postulaciones.unshift({ id: "p" + Date.now(), vacante: idVacante, estado: "recibida", dias: 0, historial: [["recibida", 0]] });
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

  const reiniciar = () => ["usuario", "postulaciones", "favoritos", "notificaciones", "sesion", "bloqueo"].forEach(borrar);

  const pesos = n => "$ " + Math.round(n).toLocaleString("es-CO");
  const salario = v => v.salarioMin === v.salarioMax ? pesos(v.salarioMin) : `${pesos(v.salarioMin)} – ${pesos(v.salarioMax)}`;
  const hace = d => d === 0 ? "hoy" : d === 1 ? "ayer" : `hace ${d} días`;

  return {
    habilidades, empresas, vacantes, estado, etiquetas, modalidades,
    vacante, empresa, postular, cancelar, alternarFavorito, persistir, reiniciar, guardar, leer, borrar, pesos, salario, hace
  };
})();
