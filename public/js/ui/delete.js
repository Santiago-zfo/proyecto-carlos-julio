/* Eliminación de registros con borrado en cascada y diálogo de confirmación */
import { state } from "../core/state.js";
import { $ } from "../core/utils.js";
import { api } from "../data/api.js";
import { S, DEP } from "../data/schema.js";
import { by } from "../data/helpers.js";
import { toast } from "./toast.js";
import { refresh } from "./refresh.js";

function cascade(res, id, out = []) {
  for (const [child, key] of DEP[res] || []) for (const r of state.db[child].filter((x) => String(x[key]) === String(id))) cascade(child, r.id, out);
  out.push([res, id]);
  return out;
}

export function ask(title, text, items) {
  state.pending = items;
  $("#dlg-t").textContent = title;
  $("#dlg-p").textContent = text;
  $("#dlg").showModal();
}

export function askDelete(id) {
  const { cur } = state;
  const s = S[cur], items = cascade(cur, id), sum = {};
  items.slice(0, -1).forEach(([r]) => (sum[r] = (sum[r] || 0) + 1));
  const extra = Object.entries(sum).map(([r, n]) => `${S[r].label}: ${n}`).join(", ");
  ask(`Eliminar ${s.one}`, `Se eliminará «${s.n(by(cur, id))}» de forma permanente.` + (extra ? ` También se eliminarán los registros que dependen de él (${extra}).` : ""), items);
}

export function initDelete() {
  $("#dlg-no").onclick = () => $("#dlg").close();
  $("#dlg-ok").onclick = async () => {
    const items = state.pending;
    $("#dlg").close();
    try {
      for (const [r, id] of items) await api(`/${r}/${encodeURIComponent(id)}`, { method: "DELETE" });
      toast(items.length > 1 ? `${items.length} registros eliminados.` : "Registro eliminado.");
    } catch (x) {
      toast("No se pudo eliminar (" + x.message + ").", "err");
    }
    await refresh();
  };
}
