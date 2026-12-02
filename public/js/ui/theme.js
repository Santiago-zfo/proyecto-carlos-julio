/* Modo claro / oscuro.
   - Primera visita: sigue la preferencia del sistema operativo.
   - Si la persona pulsa el botón, su elección se guarda y tiene prioridad.
   (theme-init.js aplica el tema en el <head> para evitar el parpadeo.) */
import { $ } from "../core/utils.js";

const KEY = "tema";
const system = matchMedia("(prefers-color-scheme: dark)");

const saved = () => {
  try {
    const value = localStorage.getItem(KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
};

const save = (value) => {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    /* modo privado: se ignora */
  }
};

function apply(theme) {
  document.documentElement.dataset.theme = theme;

  const button = $("#theme");
  if (!button) return;

  const dark = theme === "dark";
  const label = dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
  button.setAttribute("aria-pressed", String(dark));
  button.setAttribute("aria-label", label);
  button.title = label;
}

export function initTheme() {
  apply(saved() || (system.matches ? "dark" : "light"));

  $("#theme").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    save(next);
    apply(next);
  });

  /* Sin elección guardada, acompaña los cambios del sistema */
  system.addEventListener("change", (event) => {
    if (!saved()) apply(event.matches ? "dark" : "light");
  });
}
