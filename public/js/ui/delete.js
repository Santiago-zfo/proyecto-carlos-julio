/* Eliminación de registros con confirmación y borrado en cascada. */
import { state } from "../core/state.js";
import { $, esc } from "../core/utils.js";
import { RESOURCES } from "../data/schema.js";
import { by } from "../data/helpers.js";
import { cascade, summarizeDependents } from "../domain/relations.js";
import { deleteRecords } from "../domain/records.js";
import { toast } from "./toast.js";
import { refresh } from "./refresh.js";
import { icon } from "./icons.js";

export function ask({ title, text, items, extra = "" }) {
  state.pending = items;
  $("#dlg-t").textContent = title;
  $("#dlg-p").textContent = text;
  $("#dlg-icon").innerHTML = icon("alert");
  $("#dlg-extra").innerHTML = extra;
  $("#dlg").showModal();
}

export function askDelete(id) {
  const model = RESOURCES[state.cur];
  const record = by(state.cur, id) || {};
  const items = cascade(state.cur, id);
  const dependents = summarizeDependents(items);
  const relatedCount = items.length - 1;

  const extra = dependents.length
    ? `
      <div class="cascade-box">
        <p>También se eliminarán ${relatedCount} ${relatedCount === 1 ? "registro relacionado" : "registros relacionados"}:</p>
        <div class="cascade-list">
          ${dependents
            .map((dependent) => `<span class="badge badge-danger">${esc(dependent.label)} · ${dependent.count}</span>`)
            .join("")}
        </div>
      </div>
    `
    : "";

  ask({
    title: `Eliminar ${model.singular}`,
    text: `Se eliminará «${model.name(record)}» de forma permanente. Esta acción no se puede deshacer.`,
    items,
    extra,
  });
}

export function askCleanPrograms() {
  const empty = (state.db.programas || []).filter((row) => !row.nombre && !row.codigo);
  if (!empty.length) return;

  ask({
    title: "Limpiar programas vacíos",
    text: `Se eliminarán ${empty.length} ${empty.length === 1 ? "programa" : "programas"} que solo tienen ID, sin ningún dato.`,
    items: empty.map((program) => ["programas", program.id]),
  });
}

export function initDelete() {
  $("#dlg-no").addEventListener("click", () => $("#dlg").close());

  $("#dlg-ok").addEventListener("click", async () => {
    const items = [...state.pending];
    if (!items.length) return;

    const button = $("#dlg-ok");
    button.disabled = true;

    try {
      await deleteRecords(items);
      $("#dlg").close();
      toast(items.length > 1 ? `${items.length} registros eliminados` : "Registro eliminado", "success");
      await refresh();
    } catch (exception) {
      console.error(exception);
      toast("No se pudo eliminar. Revisa la conexión con json-server.", "danger", "Error al eliminar");
    } finally {
      button.disabled = false;
      state.pending = [];
    }
  });
}
