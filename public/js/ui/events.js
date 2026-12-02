/* Eventos generales: navegación, acciones de tabla, búsqueda y atajos. */
import { state } from "../core/state.js";
import { $, debounce } from "../core/utils.js";
import { render } from "./render.js";
import { refresh } from "./refresh.js";
import { openSheet, closeSheet } from "./form.js";
import { askDelete, askCleanPrograms } from "./delete.js";
import { toggleNavGroup, expandNavGroupFor } from "./nav.js";
import { closeNavDrawer } from "./sidebar.js";

function navigate(key) {
  if (key !== state.cur) {
    state.cur = key;
    state.q = "";
    state.filter = "all";
    $("#q").value = "";
  }
  closeNavDrawer();
  expandNavGroupFor(key);
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export function initEvents() {
  /* Barra lateral */
  $("#sidebar").addEventListener("click", (event) => {
    const group = event.target.closest("[data-group-toggle]");
    if (group) return toggleNavGroup(Number(group.dataset.groupToggle));

    const trigger = event.target.closest("[data-go]");
    if (trigger) navigate(trigger.dataset.go);
  });

  /* Contenido: tarjetas, filtros, filas y accesos rápidos */
  $("#content").addEventListener("click", (event) => {
    const go = event.target.closest("[data-go]");
    if (go) return navigate(go.dataset.go);

    const quick = event.target.closest("[data-quick]");
    if (quick) return openSheet(quick.dataset.quick);

    const add = event.target.closest("[data-add]");
    if (add && state.cur !== "resumen") return openSheet(state.cur);

    const clear = event.target.closest("[data-clear]");
    if (clear) {
      state.q = "";
      state.filter = "all";
      $("#q").value = "";
      return render();
    }

    const filter = event.target.closest("[data-filter]");
    if (filter) {
      state.filter = filter.dataset.filter;
      return render();
    }

    const action = event.target.closest("[data-act]");
    if (!action) return;

    const row = action.closest("tr");
    if (!row) return;

    if (action.dataset.act === "edit") openSheet(state.cur, row.dataset.id);
    if (action.dataset.act === "delete") askDelete(row.dataset.id);
  });

  /* Avisos */
  $("#notice").addEventListener("click", (event) => {
    if (event.target.closest("[data-retry]")) return refresh();
    if (event.target.closest("[data-clean]")) return askCleanPrograms();
  });

  /* Cabecera */
  $("#add").addEventListener("click", () => {
    if (state.cur !== "resumen") openSheet(state.cur);
  });

  const applySearch = debounce((value) => {
    state.q = value.trim().toLowerCase();
    render();
  }, 130);

  $("#q").addEventListener("input", (event) => applySearch(event.target.value));

  $("#scrim").addEventListener("click", () => {
    if (document.body.classList.contains("sheet-open")) closeSheet();
    closeNavDrawer();
  });

  /* Atajos de teclado */
  document.addEventListener("keydown", (event) => {
    const active = document.activeElement;
    const typing = active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName);
    const wantSearch =
      (event.key === "/" && !typing) ||
      ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k");

    if (wantSearch) {
      if (state.cur !== "resumen" && !document.body.classList.contains("sheet-open") && !$("#dlg").open) {
        event.preventDefault();
        $("#q").focus();
        $("#q").select();
      }
      return;
    }

    if (event.key === "Escape") {
      if ($("#dlg").open) return;
      if (document.body.classList.contains("sheet-open")) {
        closeSheet();
        return;
      }
      closeNavDrawer();
    }
  });
}
