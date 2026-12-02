/* Modo claro / oscuro.
   - Primera visita: sigue la preferencia del sistema operativo.
   - Si la persona pulsa el botón, su elección se guarda y tiene prioridad.
   (La clase inicial la pone theme-init.js en el <head> para evitar el parpadeo blanco al cargar.) */
import { $ } from "../core/utils.js";

const KEY = "tema"; // mismo valor que en theme-init.js
const sistema = matchMedia("(prefers-color-scheme: dark)");

const guardado = () => { try { const v = localStorage.getItem(KEY); return v === "dark" || v === "light" ? v : null; } catch { return null; } };
const guardar = (v) => { try { localStorage.setItem(KEY, v); } catch { /* modo privado: se ignora */ } };

function aplicar(tema) {
  document.documentElement.dataset.theme = tema;
  const oscuro = tema === "dark", btn = $("#theme");
  btn.setAttribute("aria-pressed", String(oscuro));
  btn.setAttribute("aria-label", oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
  btn.title = btn.getAttribute("aria-label");
  $("#theme-label").textContent = oscuro ? "Modo claro" : "Modo oscuro";
}

export function initTheme() {
  aplicar(guardado() || (sistema.matches ? "dark" : "light"));
  $("#theme").addEventListener("click", () => {
    const nuevo = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    guardar(nuevo);
    aplicar(nuevo);
  });
  // Si no hay elección guardada, acompaña los cambios del sistema
  sistema.addEventListener("change", (e) => { if (!guardado()) aplicar(e.matches ? "dark" : "light"); });
}
