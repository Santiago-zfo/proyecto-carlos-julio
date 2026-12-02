/* Barra lateral: navegación agrupada y estado de conexión. */
import { state } from "../core/state.js";
import { $, esc } from "../core/utils.js";
import { NAV_GROUPS, NAV_META, RESOURCES } from "../data/schema.js";
import { icon } from "./icons.js";

/* Grupos plegados: se recuerdan en el navegador. */
const KEY = "nav-grupos";

function loadCollapsed() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
    return new Set(Array.isArray(saved) ? saved.filter((label) => typeof label === "string") : []);
  } catch {
    return new Set();
  }
}

const collapsed = loadCollapsed();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify([...collapsed]));
  } catch {
    /* modo privado: se ignora */
  }
}

function navItemHTML(key) {
  const meta = NAV_META[key] || RESOURCES[key];
  const active = state.cur === key;
  const count = key === "resumen" ? null : (state.db[key] || []).length;

  return `
    <button type="button" class="nav-item${active ? " is-active" : ""}" data-go="${key}"${active ? ' aria-current="page"' : ""}>
      ${icon(meta.icon)}
      <span>${meta.label}</span>
      ${count === null ? "" : `<span class="nav-count">${count}</span>`}
    </button>
  `;
}

export function renderNav() {
  $("#nav").innerHTML = NAV_GROUPS.map((group, index) => {
    const isCollapsed = collapsed.has(group.label);

    return `
      <section class="nav-group${isCollapsed ? " is-collapsed" : ""}" data-group="${index}">
        <button
          type="button"
          class="nav-group-head"
          data-group-toggle="${index}"
          aria-expanded="${!isCollapsed}"
          aria-controls="nav-group-${index}"
        >
          <span>${esc(group.label)}</span>
          ${icon("chevron", "chevron")}
        </button>
        <div class="nav-group-body" id="nav-group-${index}"${isCollapsed ? " inert" : ""}>
          <div class="nav-group-inner">
            ${group.items.map(navItemHTML).join("")}
          </div>
        </div>
      </section>
    `;
  }).join("");
}

/* Abre o cierra un grupo desde su cabecera, sin repintar el menú
   para que la transición de altura se vea fluida. */
export function toggleNavGroup(index) {
  const group = NAV_GROUPS[index];
  if (!group) return;

  if (collapsed.has(group.label)) collapsed.delete(group.label);
  else collapsed.add(group.label);
  persist();

  const section = $(`.nav-group[data-group="${index}"]`);
  if (!section) {
    renderNav();
    return;
  }

  const isCollapsed = collapsed.has(group.label);
  section.classList.toggle("is-collapsed", isCollapsed);
  section.querySelector(".nav-group-head")?.setAttribute("aria-expanded", String(!isCollapsed));

  const body = section.querySelector(".nav-group-body");
  if (!body) return;
  if (isCollapsed) body.setAttribute("inert", "");
  else body.removeAttribute("inert");
}

/* Si se navega a una sección, su grupo se muestra aunque estuviera plegado. */
export function expandNavGroupFor(key) {
  const group = NAV_GROUPS.find((item) => item.items.includes(key));
  if (!group || !collapsed.has(group.label)) return;

  collapsed.delete(group.label);
  persist();
}

export function renderConnection() {
  $("#conn").innerHTML = `
    <div class="conn">
      <span class="conn-dot${state.online ? " is-on" : ""}" aria-hidden="true"></span>
      <span class="conn-text">
        <strong>${state.online ? "Conectado" : "Sin conexión"}</strong>
        <small>${state.online ? "json-server · local" : "Ejecuta npm start"}</small>
      </span>
    </div>
  `;
}
