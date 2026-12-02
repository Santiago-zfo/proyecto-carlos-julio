/* Ayudantes de lectura sobre los datos cargados (relaciones y nombres). */
import { state } from "../core/state.js";

export const by = (resource, id) =>
  (state.db[resource] || []).find((item) => String(item.id) === String(id));

export const full = (person) =>
  person ? `${person.nombres || ""} ${person.apellidos || ""}`.trim() : "";

export const matLabel = (matricula) => {
  if (!matricula) return "";
  const aprendiz = full(by("aprendices", matricula.aprendizId)) || `Aprendiz #${matricula.aprendizId}`;
  const curso = by("cursos", matricula.cursoId)?.nombre || `Curso #${matricula.cursoId}`;
  return `${aprendiz} — ${curso}`;
};
