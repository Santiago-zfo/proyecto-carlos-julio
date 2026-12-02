/* Panel lateral de creación / edición de registros */
import { state } from "../core/state.js";
import { $, esc, fk } from "../core/utils.js";
import { api } from "../data/api.js";
import { S } from "../data/schema.js";
import { by } from "../data/helpers.js";
import { toast } from "./toast.js";
import { refresh } from "./refresh.js";

function fld(f, r) {
  const id = "f_" + f.k, v = r[f.k];
  let c;
  if (f.t === "bool" || f.t === "sel") {
    let o = f.t === "bool" ? [["true", "Activo"], ["false", "Inactivo"]] : typeof f.o === "function" ? f.o() : f.o.map((x) => [x, x]);
    const cv = String(f.t === "bool" ? v !== false : v ?? o[0]?.[0] ?? "");
    if (cv && !o.some((x) => String(x[0]) === cv)) o = [...o, [cv, cv]];
    c = `<select id="${id}" name="${f.k}">${o.map(([a, b]) => `<option value="${esc(a)}"${String(a) === cv ? " selected" : ""}>${esc(b)}</option>`).join("")}</select>`;
  } else {
    c = `<input id="${id}" name="${f.k}" type="${f.t || "text"}" value="${esc(v ?? f.d ?? "")}"${f.r ? " required" : ""}${f.min != null ? ` min="${f.min}"` : ""}${f.max != null ? ` max="${f.max}"` : ""}${f.step ? ` step="${f.step}"` : ""} />`;
  }
  return `<div class="fld"><label for="${id}">${f.l}</label>${c}</div>`;
}

export function openSheet(id = null) {
  const s = S[state.cur];
  state.editing = id;
  $("#sh-title").textContent = id !== null ? `Editar ${s.one}` : `Nuevo registro de ${s.one}`;
  $("#fields").innerHTML = s.f.map((f) => fld(f, id !== null ? by(state.cur, id) || {} : {})).join("");
  document.body.classList.add("sheet-open");
  $("#sheet").setAttribute("aria-hidden", "false");
  setTimeout(() => $("#fields input,#fields select")?.focus(), 260);
}

export function closeSheet() {
  document.body.classList.remove("sheet-open");
  $("#sheet").setAttribute("aria-hidden", "true");
  state.editing = null;
}

function validate(p) {
  const { cur, db, editing } = state;
  for (const f of S[cur].f) {
    const v = p[f.k];
    if (f.r && (v === "" || Number.isNaN(v))) return `Completa el campo «${f.l}».`;
    if (f.fk && v === "") return `No hay opciones en «${f.l}». Crea primero ese registro.`;
    if (f.u) {
      const dup = db[cur].find((x) => String(x.id) !== String(editing) && String(x[f.k] ?? "").toLowerCase() === String(v).toLowerCase());
      if (dup) return `Ya existe un registro con ${f.l.toLowerCase()} «${v}».`;
    }
  }
  if (cur === "matriculas" && p.estado === "Matriculado" && db.matriculas.some((m) => String(m.id) !== String(editing) && String(m.aprendizId) === String(p.aprendizId) && String(m.cursoId) === String(p.cursoId) && m.estado === "Matriculado"))
    return "Ese aprendiz ya está matriculado en ese curso.";
  return "";
}

export function initForm() {
  $("#form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!e.target.reportValidity()) return;
    const { cur, editing } = state;
    const fd = new FormData(e.target), p = {};
    for (const f of S[cur].f) {
      const v = fd.get(f.k) ?? "";
      p[f.k] = f.t === "number" ? Number(v) : f.t === "bool" ? v === "true" : f.fk ? fk(v) : String(v).trim();
    }
    const err = validate(p);
    if (err) return toast(err, "err");
    try {
      if (editing !== null) await api(`/${cur}/${encodeURIComponent(editing)}`, { method: "PATCH", body: JSON.stringify(p) });
      else await api(`/${cur}`, { method: "POST", body: JSON.stringify(p) });
      toast(editing !== null ? "Cambios guardados." : "Registro creado.");
      closeSheet();
      await refresh();
    } catch (x) {
      toast("No se pudo guardar (" + x.message + "). Revisa que json-server esté activo.", "err");
    }
  });
  $("#sh-close").onclick = $("#sh-cancel").onclick = closeSheet;
}
