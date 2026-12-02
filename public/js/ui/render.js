/* Orquestador de la vista: cabecera, avisos, navegación y contenido. */
import { state } from "../core/state.js";
import { $, esc, capitalize } from "../core/utils.js";
import { API_BASE } from "../config.js";
import { RESOURCES } from "../data/schema.js";
import { renderNav, renderConnection } from "./nav.js";
import { dashboardHTML } from "./dashboard.js";
import { moduleHTML } from "./table.js";
import { icon } from "./icons.js";

const LONG_DATE = new Intl.DateTimeFormat("es-CO", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const emptyPrograms = () =>
  (state.db.programas || []).filter((row) => !row.nombre && !row.codigo);

let lastCur = null;
let enterTimer = 0;

function headerFor() {
  if (state.cur === "resumen") {
    return {
      eyebrow: "Inicio",
      title: "Resumen general",
      sub: `${capitalize(LONG_DATE.format(new Date()))} · Vista general del panel`,
    };
  }

  const model = RESOURCES[state.cur];
  return { eyebrow: model.eyebrow, title: model.label, sub: model.description };
}

function noticeHTML() {
  if (!state.online) {
    return `
      <div class="banner banner-danger">
        <span class="banner-icon">${icon("wifiOff")}</span>
        <div class="banner-body">
          <strong>No hay conexión con json-server</strong>
          <span>No se pudieron cargar los datos desde <code>${esc(API_BASE)}</code>. Ejecuta <code>npm start</code> y vuelve a intentar.</span>
        </div>
        <button type="button" class="btn" data-retry>${icon("refresh")} Reintentar</button>
      </div>
    `;
  }

  const empty = emptyPrograms();
  if (empty.length) {
    return `
      <div class="banner">
        <span class="banner-icon">${icon("alert")}</span>
        <div class="banner-body">
          <strong>Hay ${empty.length} ${empty.length === 1 ? "programa" : "programas"} sin datos</strong>
          <span>Son registros que solo tienen ID. Puedes eliminarlos para dejar la base limpia.</span>
        </div>
        <button type="button" class="btn" data-clean>Limpiar</button>
      </div>
    `;
  }

  return "";
}

export function render() {
  const isDashboard = state.cur === "resumen";
  const header = headerFor();

  renderNav();
  renderConnection();

  document.body.dataset.view = isDashboard ? "resumen" : "modulo";
  $("#eyebrow").textContent = header.eyebrow;
  $("#title").textContent = header.title;
  $("#sub").textContent = header.sub;

  if (isDashboard) {
    state.q = "";
    $("#q").value = "";
  }

  const model = isDashboard ? null : RESOURCES[state.cur];
  const addText = model ? model.newLabel : "Nuevo registro";
  const addLabel = $("#add span");
  if (addLabel) addLabel.textContent = addText;
  $("#add").setAttribute("aria-label", addText);
  $("#add").disabled = !state.online;

  $("#notice").innerHTML = noticeHTML();
  const content = $("#content");
  content.innerHTML = isDashboard ? dashboardHTML() : moduleHTML();

  /* Pequeña entrada solo al cambiar de sección (no al buscar o filtrar). */
  if (lastCur !== state.cur) {
    lastCur = state.cur;
    content.classList.remove("is-entering");
    void content.offsetWidth;
    content.classList.add("is-entering");
    clearTimeout(enterTimer);
    enterTimer = setTimeout(() => content.classList.remove("is-entering"), 380);
  }
}
