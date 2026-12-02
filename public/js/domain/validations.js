/* Reglas de negocio: validación de formularios. */
import { state } from "../core/state.js";
import { RESOURCES } from "../data/schema.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const isEmpty = (value) => value === "" || value === null || value === undefined;

export function validateRecord(resource, data) {
  const model = RESOURCES[resource];
  const editing = state.editing;
  const rows = state.db[resource] || [];

  for (const field of model.fields) {
    const value = data[field.key];

    if (field.required && isEmpty(value)) {
      if (field.fk && typeof field.options === "function" && field.options().length === 0) {
        const related = RESOURCES[field.optionResource]?.singular || "registro relacionado";
        return { key: field.key, message: `No hay ${related}s disponibles. Crea uno primero.` };
      }
      return { key: field.key, message: `Completa «${field.label}».` };
    }

    if (field.type === "email" && !isEmpty(value) && !EMAIL.test(value)) {
      return { key: field.key, message: "Escribe un correo electrónico válido." };
    }

    if (field.type === "number" && !isEmpty(value)) {
      const number = Number(value);
      if (Number.isNaN(number)) {
        return { key: field.key, message: "Escribe un número válido." };
      }
      if (field.min != null && number < field.min) {
        return { key: field.key, message: `El valor mínimo es ${field.min}.` };
      }
      if (field.max != null && number > field.max) {
        return { key: field.key, message: `El valor máximo es ${field.max}.` };
      }
    }

    if (field.unique && !isEmpty(value)) {
      const duplicate = rows.find(
        (row) =>
          String(row.id) !== String(editing) &&
          String(row[field.key] ?? "").trim().toLowerCase() === String(value).trim().toLowerCase()
      );
      if (duplicate) {
        return { key: field.key, message: `Ya existe un registro con este ${field.label.toLowerCase()}.` };
      }
    }
  }

  /* Una persona no puede tener dos matrículas activas en el mismo curso. */
  if (resource === "matriculas" && data.estado === "Matriculado") {
    const duplicate = (state.db.matriculas || []).some(
      (row) =>
        String(row.id) !== String(editing) &&
        String(row.aprendizId) === String(data.aprendizId) &&
        String(row.cursoId) === String(data.cursoId) &&
        row.estado === "Matriculado"
    );
    if (duplicate) {
      return { key: "cursoId", message: "Ese aprendiz ya está matriculado en este curso." };
    }
  }

  return null;
}
