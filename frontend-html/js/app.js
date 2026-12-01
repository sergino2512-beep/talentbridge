const UI = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const sesion = () => TB.leer("sesion", null);

  const proteger = () => {
    if (new URLSearchParams(location.search).has("demo")) TB.guardar("sesion", { correo: "candidato@talentbridge.com", rol: "candidato", inicio: Date.now() });
    if (!sesion()) location.replace("login.html");
  };

  const navegacion = [
    ["dashboard.html", "▦", "Inicio"],
    ["vacantes.html", "⌕", "Buscar vacantes"],
    ["postulaciones.html", "☰", "Mis postulaciones"],
    ["ruta.html", "↗", "Mi ruta de cursos"],
    ["#", "✉", "Mensajes"],
    ["#", "◷", "Entrevistas"],
    ["#", "☺", "Mi perfil"]
  ];

  const layout = activa => {
    const u = TB.estado.usuario;
    const activas = TB.estado.postulaciones.filter(p => !["seleccionado", "rechazado", "cancelada"].includes(p.estado)).length;
    const sinLeer = TB.estado.notificaciones.filter(n => !n.leida).length;
    $("#lateral").innerHTML = `
      <div class="marca"><span class="marca-logo" aria-hidden="true">⇄</span>TalentBridge</div>
      <nav aria-label="Menú principal">
        ${navegacion.map(([href, icono, texto]) => `
          <a class="nav ${href === activa ? "activo" : ""}" href="${href}" ${href === activa ? 'aria-current="page"' : ""}>
            <span class="nav-icono" aria-hidden="true">${icono}</span>${texto}
            ${href === "postulaciones.html" && activas ? `<span class="contador">${activas}</span>` : ""}
          </a>`).join("")}
      </nav>
      <div class="pie">
        <a class="nav" href="#" id="reiniciar"><span class="nav-icono" aria-hidden="true">↺</span>Reiniciar demo</a>
        <a class="nav" href="login.html" id="salir"><span class="nav-icono" aria-hidden="true">⎋</span>Cerrar sesión</a>
      </div>`;
    $("#superior").innerHTML = `
      <button class="btn-icono menu-movil" id="abrir-menu" aria-label="Abrir menú">☰</button>
      <form class="buscar" action="vacantes.html" role="search">
        <label class="sr-only" for="q-global">Buscar vacantes</label>
        <input class="control" id="q-global" name="q" type="search" placeholder="Buscar cargo, empresa o habilidad">
      </form>
      <div class="acciones">
        <button class="btn-icono campana" aria-label="Notificaciones, ${sinLeer} sin leer" id="campana">🔔${sinLeer ? '<span class="punto"></span>' : ""}</button>
        <div class="usuario-menu">
          <span class="avatar" aria-hidden="true">${esc(u.iniciales)}</span>
          <span class="nombre"><b>${esc(u.nombre)}</b><small>Candidato</small></span>
        </div>
      </div>`;
    $("#salir").addEventListener("click", () => { try { localStorage.removeItem("tb_sesion"); } catch (e) {} });
    $("#reiniciar").addEventListener("click", e => {
      e.preventDefault();
      const s = sesion();
      TB.reiniciar();
      TB.guardar("sesion", s);
      location.reload();
    });
    $("#abrir-menu").addEventListener("click", () => $("#lateral").classList.toggle("abierto"));
    $("#campana").addEventListener("click", () => location.href = "dashboard.html#notificaciones");
  };

  let temporizador;
  const toast = texto => {
    let t = $(".toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "toast";
      t.setAttribute("role", "status");
      document.body.appendChild(t);
    }
    t.textContent = texto;
    t.classList.add("visible");
    clearTimeout(temporizador);
    temporizador = setTimeout(() => t.classList.remove("visible"), 3200);
  };

  const modal = (html, alAbrir) => {
    let fondo = $("#modal-fondo");
    if (!fondo) {
      fondo = document.createElement("div");
      fondo.id = "modal-fondo";
      fondo.className = "modal-fondo";
      fondo.addEventListener("click", e => { if (e.target === fondo) cerrarModal(); });
      document.body.appendChild(fondo);
    }
    fondo.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
    fondo.classList.add("abierto");
    $$("[data-cerrar]", fondo).forEach(b => b.addEventListener("click", cerrarModal));
    if (alAbrir) alAbrir(fondo);
    const foco = $("button, input, textarea, select", fondo);
    if (foco) foco.focus();
  };

  const cerrarModal = () => {
    const f = $("#modal-fondo");
    if (f) f.classList.remove("abierto");
  };

  const confirmar = (titulo, texto, accion, etiqueta = "Confirmar") => modal(`
    <h2>${esc(titulo)}</h2><p class="sub">${esc(texto)}</p>
    <div class="acciones"><button class="btn btn-secundario" data-cerrar>Volver</button><button class="btn btn-primario" id="confirmar-si">${esc(etiqueta)}</button></div>`,
    f => $("#confirmar-si", f).addEventListener("click", () => { cerrarModal(); accion(); }));

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      cerrarModal();
      document.dispatchEvent(new CustomEvent("tb:escape"));
    }
  });

  const anillo = n => `<div class="anillo" style="--valor:${n};--color-anillo:${TB.colorNivel(n)}" role="img" aria-label="Compatibilidad ${Math.round(n)} %"><span>${Math.round(n)}%</span></div>`;
  const logo = e => `<span class="logo-emp" style="background:${e.color}" aria-hidden="true">${e.sigla}</span>`;
  const estrellas = n => "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));
  const chipSello = s => `<span class="chip ${s === "Responde rápido" ? "chip-verde" : s === "Suele no responder" ? "chip-rojo" : ""}">${esc(s)}</span>`;

  return { $, $$, esc, sesion, proteger, layout, toast, modal, cerrarModal, confirmar, anillo, logo, estrellas, chipSello };
})();
