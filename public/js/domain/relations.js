/* Reglas de negocio: dependencias entre recursos y borrado en cascada. */
import { state } from "../core/state.js";
import { RESOURCES } from "../data/schema.js";
import { by } from "../data/helpers.js";

/* Qué registros dependen de otro. Se eliminan en cascada tras confirmar. */
export const DEPENDENCIES = {
  aprendices: [["matriculas", "aprendizId"]],
  cursos: [["matriculas", "cursoId"]],
  instructores: [["cursos", "instructorId"]],
  matriculas: [["calificaciones", "matriculaId"]],
};

export function cascade(resource, id, out = []) {
  for (const [child, key] of DEPENDENCIES[resource] || []) {
    const dependents = (state.db[child] || []).filter((item) => String(item[key]) === String(id));
    for (const dependent of dependents) cascade(child, dependent.id, out);
  }
  out.push([resource, id]);
  return out;
}

/* Resume los registros que se borrarán además del principal. */
export function summarizeDependents(items) {
  const counts = new Map();
  items.slice(0, -1).forEach(([resource]) => {
    counts.set(resource, (counts.get(resource) || 0) + 1);
  });

  return [...counts.entries()].map(([resource, count]) => ({
    label: RESOURCES[resource]?.label || resource,
    count,
  }));
}

/* Registros que NO se pueden eliminar mientras tengan actividad vigente.
   Devuelve un texto explicando el motivo, o null si se puede eliminar. */
export function deleteBlocker(resource, id) {
  if (resource === "aprendices") {
    const active = (state.db.matriculas || []).filter(
      (row) => String(row.aprendizId) === String(id) && row.estado === "Matriculado"
    );
    if (active.length) {
      const courses = active.map((row) => by("cursos", row.cursoId)?.nombre || `Curso #${row.cursoId}`);
      const list = [...new Set(courses)].join(", ");
      return active.length === 1
        ? `Este aprendiz está matriculado en «${list}». Retira primero su matrícula (cámbiala a «Retirado») para poder eliminarlo.`
        : `Este aprendiz tiene ${active.length} matrículas activas (${list}). Retira primero sus matrículas (cámbialas a «Retirado») para poder eliminarlo.`;
    }
  }
  return null;
}
