/* Eliminación de registros con confirmación y borrado en cascada. */
import { state } from "../core/state.js";
import { $, esc } from "../core/utils.js";
import { RESOURCES } from "../data/schema.js";
import { by } from "../data/helpers.js";
import { cascade, summarizeDependents, deleteBlocker } from "../domain/relations.js";
import { load } from "../data/store.js";
import { deleteRecords } from "../domain/records.js";
import { toast } from "./toast.js";
import { refresh } from "./refresh.js";
import { icon } from "./icons.js";

export function ask({ title, text, items, extra = "", blocked = false }) {
  state.pending = blocked ? [] : items;
  /* Si está bloqueado solo se puede cerrar el aviso: no hay botón de eliminar */
  $("#dlg-ok").style.display = blocked ? "none" : "";
  $("#dlg-no").textContent = blocked ? "Entendido" : "Cancelar";
  $("#dlg-t").textContent = title;
  $("#dlg-p").textContent = text;
  $("#dlg-icon").innerHTML = icon("alert");
  $("#dlg-extra").innerHTML = extra;
  $("#dlg").showModal();
}

export function askDelete(id) {
  const model = RESOURCES[state.cur];
  const record = by(state.cur, id) || {};

  const blocker = deleteBlocker(state.cur, id);
  if (blocker) {
    ask({
      title: `No se puede eliminar ${model.singular}`,
      text: blocker,
      items: [],
      extra: `<p class="field-hint">Registro: «${esc(model.name(record))}»</p>`,
      blocked: true,
    });
    return;
  }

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
      /* Se vuelve a comprobar con datos frescos: la matrícula pudo crearse mientras el diálogo estaba abierto */
      await load();
      for (const [resource, id] of items) {
        const blocker = deleteBlocker(resource, id);
        if (blocker) {
          $("#dlg").close();
          toast(blocker, "danger", "Eliminación bloqueada");
          await refresh();
          return;
        }
      }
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
