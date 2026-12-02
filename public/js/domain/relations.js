/* Reglas de negocio: dependencias entre recursos y borrado en cascada. */
import { state } from "../core/state.js";
import { RESOURCES } from "../data/schema.js";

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
