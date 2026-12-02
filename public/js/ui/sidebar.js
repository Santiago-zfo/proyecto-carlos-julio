/* Menú lateral: se pliega horizontalmente en escritorio y se abre
   como cajón deslizante en pantallas pequeñas. */
import { $ } from "../core/utils.js";

const KEY = "menu-lateral";
const mobile = matchMedia("(max-width: 980px)");
const root = document.documentElement;

const isCollapsed = () => root.classList.contains("menu-collapsed");
const isDrawerOpen = () => document.body.classList.contains("nav-open");

function remember(collapsed) {
  try {
    localStorage.setItem(KEY, collapsed ? "collapsed" : "open");
  } catch {
    /* modo privado: se ignora */
  }
}

/* Sincroniza el estado visual, las etiquetas accesibles y el foco. */
export function syncSidebar() {
  const sidebar = $("#sidebar");
  const button = $("#menu");
  if (!sidebar || !button) return;

  const open = mobile.matches ? isDrawerOpen() : !isCollapsed();
  sidebar.toggleAttribute("inert", !open);

  button.setAttribute("aria-expanded", String(open));
  const label = open ? "Ocultar menú lateral" : "Mostrar menú lateral";
  button.setAttribute("aria-label", label);
  button.title = label;
}

function toggle() {
  if (mobile.matches) {
    document.body.classList.toggle("nav-open");
  } else {
    root.classList.toggle("menu-collapsed");
    remember(isCollapsed());
  }
  syncSidebar();
}

/* Cierra el cajón móvil (en escritorio no cambia la preferencia). */
export function closeNavDrawer() {
  document.body.classList.remove("nav-open");
  syncSidebar();
}

export function initSidebar() {
  $("#menu")?.addEventListener("click", toggle);

  mobile.addEventListener("change", () => {
    document.body.classList.remove("nav-open");
    syncSidebar();
  });

  syncSidebar();
}
