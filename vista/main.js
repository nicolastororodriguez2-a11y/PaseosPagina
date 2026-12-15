const siteHeader = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const slides = [...document.querySelectorAll(".hero-slide")];
const sliderDots = [...document.querySelectorAll(".slider-dot")];
const slider = document.querySelector(".hero");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const managementSection = document.getElementById("gestion");

function setPageView(view, shouldScroll = true) {
  const showManagement = view === "crud";
  document.body.dataset.view = showManagement ? "crud" : "home";
  const managementLink = navLinks.querySelector('[data-view-link="crud"]');
  managementLink.classList.toggle("is-current", showManagement);
  if (showManagement) managementLink.setAttribute("aria-current", "page");
  else managementLink.removeAttribute("aria-current");
  document.querySelectorAll("main > section").forEach((section) => {
    section.hidden = showManagement ? section !== managementSection : section === managementSection;
  });
  if (shouldScroll) {
    if (showManagement) managementSection.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

// Compacta la cabecera al desplazarse.
function updateHeader() {
  siteHeader.classList.toggle("is-compact", window.scrollY > 30);
}
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

// Menú móvil accesible.
function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menú");
  navLinks.classList.remove("is-open");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Abrir menú" : "Cerrar menú");
  navLinks.classList.toggle("is-open", !isOpen);
});

navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", (event) => {
  if (link.dataset.viewLink === "crud") {
    event.preventDefault();
    setPageView("crud");
  } else if (document.body.dataset.view === "crud") {
    setPageView("home", false);
  }
  closeMenu();
}));
document.querySelector(".brand").addEventListener("click", (event) => {
  if (document.body.dataset.view === "crud") {
    event.preventDefault();
    setPageView("home");
  }
});
document.getElementById("volverSitio").addEventListener("click", () => setPageView("home"));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".main-nav")) closeMenu();
});

// Slider con avance automático, controles y gesto táctil.
let currentSlide = 0;
let sliderTimer;
let touchStartX = 0;

function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, slideIndex) => {
    const active = slideIndex === currentSlide;
    slide.classList.toggle("is-active", active);
    slide.setAttribute("aria-hidden", String(!active));
  });
  sliderDots.forEach((dot, dotIndex) => {
    const active = dotIndex === currentSlide;
    dot.classList.toggle("is-active", active);
    dot.setAttribute("aria-selected", String(active));
  });
}

function startSlider() {
  window.clearInterval(sliderTimer);
  if (!reducedMotion.matches) sliderTimer = window.setInterval(() => showSlide(currentSlide + 1), 6000);
}

document.querySelector(".slider-prev").addEventListener("click", () => { showSlide(currentSlide - 1); startSlider(); });
document.querySelector(".slider-next").addEventListener("click", () => { showSlide(currentSlide + 1); startSlider(); });
sliderDots.forEach((dot) => dot.addEventListener("click", () => { showSlide(Number(dot.dataset.goTo)); startSlider(); }));
slider.addEventListener("mouseenter", () => window.clearInterval(sliderTimer));
slider.addEventListener("mouseleave", startSlider);
slider.addEventListener("focusin", () => window.clearInterval(sliderTimer));
slider.addEventListener("focusout", startSlider);
slider.addEventListener("touchstart", (event) => { touchStartX = event.changedTouches[0].screenX; }, { passive: true });
slider.addEventListener("touchend", (event) => {
  const distance = event.changedTouches[0].screenX - touchStartX;
  if (Math.abs(distance) > 45) {
    showSlide(currentSlide + (distance < 0 ? 1 : -1));
    startSlider();
  }
}, { passive: true });
startSlider();

// Inclina las tarjetas con el mouse para crear profundidad 3D.
if (!reducedMotion.matches && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      card.style.transform = `rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 6}deg) translateY(-3px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = "rotateX(0) rotateY(0)"; });
  });
}

// Acordeón: una respuesta abierta a la vez.
document.querySelectorAll(".faq-question").forEach((question) => {
  question.addEventListener("click", () => {
    const item = question.closest(".faq-item");
    const shouldOpen = !item.classList.contains("is-open");
    document.querySelectorAll(".faq-item").forEach((faq) => {
      faq.classList.remove("is-open");
      faq.querySelector(".faq-question").setAttribute("aria-expanded", "false");
    });
    if (shouldOpen) {
      item.classList.add("is-open");
      question.setAttribute("aria-expanded", "true");
    }
  });
});

// Evita seleccionar fechas pasadas al registrar una cita.
const dateInput = document.getElementById("citaFecha");
const today = new Date();
dateInput.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

// Asistente guiado: responde preguntas comunes sin enviar datos fuera del sitio.
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");

function normalizeChatText(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
}

function getAssistantReply(message) {
  const query = normalizeChatText(message);
  if (/precio|precios|cuesta|valor|plan|tarifa/.test(query)) {
    return "El paseo individual de 30 minutos cuesta $25.000. También tenemos un plan Popular de 5 paseos por $110.000 y uno Premium de 10 paseos por $200.000. Los precios pueden variar según la zona.";
  }
  if (/gato|gata|felin|michi/.test(query)) {
    return "¡Sí, también acompañamos gatos! Adaptamos cada visita a su carácter y comodidad; puede ser una exploración segura o compañía y juego en casa.";
  }
  if (/lluvia|llueve|clima|tormenta/.test(query)) {
    return "Si el clima no es adecuado, priorizamos la seguridad de tu mascota y coordinamos contigo un cambio de horario.";
  }
  if (/prepar|llevar|correa|arnes|necesit/.test(query)) {
    return "Prepara su correa o arnés habitual y cuéntanos si tiene alergias, miedos o cuidados especiales. Así adaptamos el paseo a su rutina.";
  }
  if (/cancel|cambiar|reprogram|mover la cita/.test(query)) {
    return "Puedes solicitar un cambio con anticipación. Llámanos al +57 300 000 0000 y coordinamos según la disponibilidad.";
  }
  if (/reserv|agend|dispon|cita|horario|contact/.test(query)) {
    return "Para confirmar horarios y reservar, comunícate con nosotros al +57 300 000 0000 o escribe a hola@paseandomascotas.co.";
  }
  if (/servicio|individual|grupo|guarderia|entren|paseo/.test(query)) {
    return "Ofrecemos paseos individuales y grupales, visitas para gatos, guardería por horas y hábitos básicos. Cuéntame qué necesita tu mascota y te recomiendo una opción.";
  }
  return "Puedo ayudarte con precios, servicios, paseos para gatos, qué preparar o cómo reservar. Prueba una de esas preguntas y te oriento.";
}

function addChatMessage(text, sender = "bot") {
  const message = document.createElement("div");
  message.className = `chat-message ${sender === "user" ? "chat-message-user" : "chat-message-bot"}`;
  message.textContent = text;
  chatMessages.append(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function answerChat(message) {
  const cleanMessage = message.trim();
  if (!cleanMessage) return;
  addChatMessage(cleanMessage, "user");
  addChatMessage(getAssistantReply(cleanMessage));
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  answerChat(chatInput.value);
  chatInput.value = "";
  chatInput.focus();
});

document.querySelectorAll("[data-chat-prompt]").forEach((button) => {
  button.addEventListener("click", () => answerChat(button.dataset.chatPrompt));
});

document.getElementById("current-year").textContent = new Date().getFullYear();

// CRUD conectado con la API FastAPI del proyecto.
const apiBase = ["localhost", "127.0.0.1"].includes(window.location.hostname) && window.location.port !== "8001"
  ? "http://127.0.0.1:8001"
  : "";
let paseadoresActuales = [];
let mascotasActuales = [];
let citasActuales = [];

function setCrudView(view) {
  const consult = view === "consultar";
  document.getElementById("registrarPanel").hidden = consult;
  document.getElementById("consultarPanel").hidden = !consult;
  document.getElementById("tabRegistrar").setAttribute("aria-selected", String(!consult));
  document.getElementById("tabConsultar").setAttribute("aria-selected", String(consult));
  document.getElementById("tabRegistrar").classList.toggle("is-active", !consult);
  document.getElementById("tabConsultar").classList.toggle("is-active", consult);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

async function apiRequest(path, options = {}) {
  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) }
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.detail || "La API no pudo completar la operación.");
  return result;
}

function showCrudMessage(message, isError = false) {
  const output = document.getElementById("crudMessage");
  output.textContent = message;
  output.classList.toggle("is-error", isError);
}

function renderPaseadores() {
  const query = document.getElementById("buscarPaseadores").value.trim().toLocaleLowerCase();
  const filtrados = paseadoresActuales.filter((paseador) =>
    [paseador.nombre, paseador.zona, paseador.telefono].some((value) => String(value).toLocaleLowerCase().includes(query))
  );
  document.getElementById("paseadores").innerHTML = filtrados.map((paseador) => `
    <article class="management-item">
      <p>${escapeHtml(paseador.nombre)}</p>
      <p>${escapeHtml(paseador.zona)} · ${escapeHtml(paseador.telefono)}</p>
      <p>$${escapeHtml(paseador.precio)} por paseo</p>
      <div class="management-item-actions">
        <button type="button" data-action="edit-walker" data-id="${paseador.id}">Editar</button>
        <button type="button" data-action="delete-walker" data-id="${paseador.id}">Borrar</button>
      </div>
    </article>`).join("") || `<p class="empty-list">${query ? "No encontramos paseadores con esa búsqueda." : "Aún no hay paseadores registrados."}</p>`;
}

function renderMascotas() {
  const query = document.getElementById("buscarMascotas").value.trim().toLocaleLowerCase();
  const filtradas = mascotasActuales.filter((mascota) =>
    [mascota.nombre, mascota.raza, mascota.dueno].some((value) => String(value).toLocaleLowerCase().includes(query))
  );
  document.getElementById("mascotas").innerHTML = filtradas.map((mascota) => `
    <article class="management-item">
      <p>${escapeHtml(mascota.nombre)}</p>
      <p>${escapeHtml(mascota.raza)} · ${escapeHtml(mascota.edad)} años</p>
      <p>Dueño: ${escapeHtml(mascota.dueno)}</p>
      <div class="management-item-actions">
        <button type="button" data-action="edit-pet" data-id="${mascota.id}">Editar</button>
        <button type="button" data-action="delete-pet" data-id="${mascota.id}">Borrar</button>
      </div>
    </article>`).join("") || `<p class="empty-list">${query ? "No encontramos mascotas con esa búsqueda." : "Aún no hay mascotas registradas."}</p>`;

  const select = document.getElementById("citaMascota");
  const selected = select.value;
  select.innerHTML = '<option value="">Selecciona una mascota</option>' + mascotasActuales
    .map((mascota) => `<option value="${mascota.id}">${escapeHtml(mascota.nombre)}</option>`).join("");
  if (mascotasActuales.some((mascota) => String(mascota.id) === selected)) select.value = selected;
}

function renderCitas() {
  const paseadores = new Map(paseadoresActuales.map((paseador) => [String(paseador.id), paseador.nombre]));
  const mascotas = new Map(mascotasActuales.map((mascota) => [String(mascota.id), mascota.nombre]));
  const query = document.getElementById("buscarCitas").value.trim().toLocaleLowerCase();
  const filtradas = citasActuales.filter((cita) => {
    const texto = [mascotas.get(String(cita.mascota_id)), paseadores.get(String(cita.paseador_id)), cita.fecha, cita.estado].join(" ").toLocaleLowerCase();
    return texto.includes(query);
  });
  document.getElementById("citas").innerHTML = filtradas.map((cita) => `
    <article class="management-item">
      <p>${escapeHtml(mascotas.get(String(cita.mascota_id)) || "Mascota")}</p>
      <p>Paseador: ${escapeHtml(paseadores.get(String(cita.paseador_id)) || "Sin asignar")}</p>
      <p>${escapeHtml(cita.fecha)} <span class="appointment-status status-${["pendiente", "confirmada", "completada", "cancelada"].includes(cita.estado) ? cita.estado : "pendiente"}">${escapeHtml(cita.estado)}</span></p>
      <div class="management-item-actions">
        <button type="button" data-action="edit-appointment" data-id="${cita.id}">Editar</button>
        <button type="button" data-action="delete-appointment" data-id="${cita.id}">Borrar</button>
      </div>
    </article>`).join("") || `<p class="empty-list">${query ? "No encontramos citas con esa búsqueda." : "Aún no hay citas agendadas."}</p>`;
}

async function loadCrudData() {
  showCrudMessage("Cargando registros...");
  try {
    const [paseadores, mascotas, citas] = await Promise.all([
      apiRequest("/paseadores"), apiRequest("/mascotas"), apiRequest("/citas")
    ]);
    paseadoresActuales = paseadores;
    mascotasActuales = mascotas;
    citasActuales = citas;
    renderPaseadores();
    renderMascotas();
    const selectPaseador = document.getElementById("citaPaseador");
    const selectedWalker = selectPaseador.value;
    selectPaseador.innerHTML = '<option value="">Selecciona un paseador</option>' + paseadoresActuales
      .map((paseador) => `<option value="${paseador.id}">${escapeHtml(paseador.nombre)}</option>`).join("");
    if (paseadoresActuales.some((paseador) => String(paseador.id) === selectedWalker)) selectPaseador.value = selectedWalker;
    renderCitas();
    showCrudMessage("Datos sincronizados con la base de datos.");
  } catch (error) {
    showCrudMessage(`${error.message} Comprueba que la API esté activa en 127.0.0.1:8001 y que CORS esté habilitado.`, true);
  }
}

function resetCrudForm(formId, submitId, defaultLabel, cancelId) {
  document.getElementById(formId).reset();
  document.querySelector(`#${formId} input[type="hidden"]`).value = "";
  document.getElementById(submitId).textContent = defaultLabel;
  document.getElementById(cancelId).hidden = true;
}

async function saveCrudRecord(event, config) {
  event.preventDefault();
  const form = event.currentTarget;
  const id = form.querySelector('input[type="hidden"]').value;
  const method = id ? "PUT" : "POST";
  const path = id ? `${config.path}/${id}` : config.path;
  const payload = config.getPayload();
  const submitButton = document.getElementById(config.submitId);
  const originalLabel = submitButton.textContent;
  submitButton.disabled = true;
  submitButton.textContent = id ? "Actualizando..." : "Guardando...";
  try {
    await apiRequest(path, { method, body: JSON.stringify(payload) });
    resetCrudForm(config.formId, config.submitId, config.defaultLabel, config.cancelId);
    showCrudMessage(id ? "Registro actualizado." : "Registro creado.");
    await loadCrudData();
    setCrudView("consultar");
  } catch (error) {
    showCrudMessage(error.message, true);
    submitButton.textContent = originalLabel;
  } finally {
    submitButton.disabled = false;
  }
}

const crudForms = [
  {
    formId: "formPaseador", path: "/paseadores", submitId: "btnPaseador", cancelId: "cancelarPaseador", defaultLabel: "Guardar paseador",
    getPayload: () => ({
      nombre: document.getElementById("paseadorNombre").value.trim(),
      telefono: document.getElementById("paseadorTelefono").value.trim(),
      zona: document.getElementById("paseadorZona").value.trim(),
      precio: Number(document.getElementById("paseadorPrecio").value)
    })
  },
  {
    formId: "formMascota", path: "/mascotas", submitId: "btnMascota", cancelId: "cancelarMascota", defaultLabel: "Guardar mascota",
    getPayload: () => ({
      nombre: document.getElementById("mascotaNombre").value.trim(),
      raza: document.getElementById("mascotaRaza").value.trim(),
      edad: Number(document.getElementById("mascotaEdad").value),
      dueno: document.getElementById("mascotaDueno").value.trim()
    })
  },
  {
    formId: "formCita", path: "/citas", submitId: "btnCita", cancelId: "cancelarCita", defaultLabel: "Agendar cita",
    getPayload: () => ({
      mascota_id: Number(document.getElementById("citaMascota").value),
      paseador_id: Number(document.getElementById("citaPaseador").value),
      fecha: document.getElementById("citaFecha").value,
      estado: document.getElementById("citaEstado").value
    })
  }
];

crudForms.forEach((config) => {
  document.getElementById(config.formId).addEventListener("submit", (event) => saveCrudRecord(event, config));
  document.getElementById(config.cancelId).addEventListener("click", () => {
    resetCrudForm(config.formId, config.submitId, config.defaultLabel, config.cancelId);
    showCrudMessage("Edición cancelada.");
  });
});

document.querySelectorAll("[data-crud-tab]").forEach((button) => {
  button.addEventListener("click", () => setCrudView(button.dataset.crudTab));
});
for (const cancelButton of ["cancelarPaseador", "cancelarMascota", "cancelarCita"]) {
  document.getElementById(cancelButton).addEventListener("click", () => setCrudView("consultar"));
}
document.getElementById("refrescarCrud").addEventListener("click", loadCrudData);
document.getElementById("buscarPaseadores").addEventListener("input", renderPaseadores);
document.getElementById("buscarMascotas").addEventListener("input", renderMascotas);
document.getElementById("buscarCitas").addEventListener("input", renderCitas);

function beginEdit(formId, submitId, cancelId, label, record) {
  const form = document.getElementById(formId);
  form.querySelector('input[type="hidden"]').value = record.id;
  Object.entries(record).forEach(([key, value]) => {
    const field = form.querySelector(`[name="${key}"]`);
    if (field) field.value = value;
  });
  document.getElementById(submitId).textContent = label;
  document.getElementById(cancelId).hidden = false;
  form.scrollIntoView({ behavior: "smooth", block: "center" });
}

document.getElementById("paseadorNombre").name = "nombre";
document.getElementById("paseadorTelefono").name = "telefono";
document.getElementById("paseadorZona").name = "zona";
document.getElementById("paseadorPrecio").name = "precio";
document.getElementById("mascotaNombre").name = "nombre";
document.getElementById("mascotaRaza").name = "raza";
document.getElementById("mascotaEdad").name = "edad";
document.getElementById("mascotaDueno").name = "dueno";
document.getElementById("citaMascota").name = "mascota_id";
document.getElementById("citaPaseador").name = "paseador_id";
document.getElementById("citaFecha").name = "fecha";
document.getElementById("citaEstado").name = "estado";

document.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = button.dataset.id;
  try {
    if (button.dataset.action === "edit-walker") {
      const record = paseadoresActuales.find((paseador) => String(paseador.id) === id);
      if (!record) throw new Error("No se encontró ese paseador.");
      setCrudView("registrar");
      beginEdit("formPaseador", "btnPaseador", "cancelarPaseador", "Actualizar paseador", record);
    } else if (button.dataset.action === "edit-pet") {
      const record = mascotasActuales.find((mascota) => String(mascota.id) === id);
      if (!record) throw new Error("No se encontró esa mascota.");
      setCrudView("registrar");
      beginEdit("formMascota", "btnMascota", "cancelarMascota", "Actualizar mascota", record);
    } else if (button.dataset.action === "edit-appointment") {
      const record = await apiRequest(`/citas/${id}`);
      setCrudView("registrar");
      beginEdit("formCita", "btnCita", "cancelarCita", "Actualizar cita", record);
    } else {
      const routes = {
        "delete-walker": "/paseadores",
        "delete-pet": "/mascotas",
        "delete-appointment": "/citas"
      };
      const route = routes[button.dataset.action];
      if (!route) return;
      const type = button.dataset.action === "delete-walker" ? "paseador" : button.dataset.action === "delete-pet" ? "mascota" : "cita";
      const warning = type === "cita" ? "" : " Las citas relacionadas también se eliminarán.";
      if (!window.confirm(`¿Seguro que quieres eliminar este registro de ${type}?${warning}`)) return;
      await apiRequest(`${route}/${id}`, { method: "DELETE" });
      showCrudMessage("Registro eliminado.");
      await loadCrudData();
    }
  } catch (error) {
    showCrudMessage(error.message, true);
  }
});

loadCrudData();
