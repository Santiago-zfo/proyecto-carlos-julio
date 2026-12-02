/* Ayudantes de lectura sobre los datos cargados (búsquedas por id, nombres, insignias) */
import { state } from "../core/state.js";
import { esc } from "../core/utils.js";

export const by = (r, id) => (state.db[r] || []).find((x) => String(x.id) === String(id));
export const full = (p) => (p ? `${p.nombres || ""} ${p.apellidos || ""}`.trim() : null);
export const matLabel = (m) => `${full(by("aprendices", m.aprendizId)) || "Aprendiz #" + m.aprendizId} — ${by("cursos", m.cursoId)?.nombre || "Curso #" + m.cursoId}`;
export const bo = (v) => (v === undefined ? "—" : `<span class="b ${v === true ? "ok" : ""}">${v === true ? "Activo" : "Inactivo"}</span>`);
export const st = (v) => (v ? `<span class="b ${["Activo", "Disponible", "Matriculado"].includes(v) ? "ok" : ""}">${esc(v)}</span>` : "—");
export const t = (k) => (r) => esc(r[k]);
