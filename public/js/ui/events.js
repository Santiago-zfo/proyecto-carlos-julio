/* Eventos generales de la interfaz: navegación, tabla, búsqueda, menú móvil y atajos */
import { state } from "../core/state.js";
import { $ } from "../core/utils.js";
import { render, empties } from "./render.js";
import { refresh } from "./refresh.js";
import { openSheet, closeSheet } from "./form.js";
import { ask, askDelete } from "./delete.js";

const closeNav = () => document.body.classList.remove("nav-open");

export function initEvents() {
  $("#nav").addEventListener("click", (e) => {
    const b = e.target.closest("[data-r]");
    if (!b) return;
    state.cur = b.dataset.r;
    state.q = "";
    $("#q").value = "";
    closeNav();
    render();
  });
  $("#tb").addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]");
    if (!b) return;
    const id = b.closest("tr").dataset.id;
    if (b.dataset.a === "e") openSheet(id); else askDelete(id);
  });
  $("#notice").addEventListener("click", (e) => {
    if (e.target.closest("[data-a=retry]")) return refresh();
    if (e.target.closest("[data-a=clean]")) ask("Eliminar programas vacíos", `Se eliminarán ${empties().length} programas que solo tienen ID, sin ningún dato.`, empties().map((p) => ["programas", p.id]));
  });
  $("#add").onclick = () => openSheet();
  $("#scrim").onclick = () => { closeSheet(); closeNav(); };
  $("#menu").onclick = () => document.body.classList.add("nav-open");
  $("#q").addEventListener("input", (e) => { state.q = e.target.value.trim().toLowerCase(); render(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeSheet(); closeNav(); } });
}
