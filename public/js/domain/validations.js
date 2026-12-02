/* Reglas de negocio: validación de formularios.

   validateRecord() devuelve una LISTA de errores { key, message }, uno por campo
   (el primero que falle en cada uno). Si la lista está vacía, el registro es válido.
   Las reglas de cada campo se declaran en data/schema.js. */
import { state } from "../core/state.js";
import { today } from "../core/utils.js";
import { RESOURCES } from "../data/schema.js";
import { by } from "../data/helpers.js";

const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

const isEmpty = (value) => value === "" || value === null || value === undefined;
const same = (a, b) => String(a ?? "") === String(b ?? "");
const norm = (value) => String(value ?? "").trim().toLowerCase();

/* Convierte "YYYY-MM-DD" en Date; devuelve null si no es una fecha real (p. ej. 2025-02-30). */
function parseDate(value) {
  const match = ISO_DATE.exec(String(value));
  if (!match) return null;
  const [, y, m, d] = match.map(Number);
  const date = new Date(y, m - 1, d);
  const real = date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
  return real ? date : null;
}

function ageOn(birth, reference) {
  let age = reference.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    reference.getMonth() < birth.getMonth() ||
    (reference.getMonth() === birth.getMonth() && reference.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

const fmtDate = (value) => value.split("-").reverse().join("/");

/* Opciones permitidas de un <select>, como lista de textos. */
function optionValues(field) {
  const list = Array.isArray(field.options) ? field.options : field.options ? field.options() : [];
  return list.map((option) => String(Array.isArray(option) ? option[0] : option));
}

/* Valida un solo campo. Devuelve un mensaje o null. */
function checkField(resource, field, data, editing) {
  const value = data[field.key];

  /* Obligatorio */
  if (field.required && isEmpty(value)) {
    if (field.fk && optionValues(field).length === 0) {
      const related = RESOURCES[field.optionResource]?.singular || "registro relacionado";
      return `No hay ${related}s disponibles. Crea uno primero.`;
    }
    return field.type === "select" ? `Selecciona «${field.label}».` : `Completa «${field.label}».`;
  }
  if (isEmpty(value)) return null;

  /* Selección: el valor debe ser una de las opciones reales (evita valores manipulados) */
  if (field.type === "select" && !optionValues(field).includes(String(value))) {
    return "Selecciona una opción válida de la lista.";
  }

  /* Texto */
  if (["text", "textarea", "email", "tel"].includes(field.type || "text")) {
    const text = String(value);
    const length = [...text].length; /* los emojis cuentan como 1 carácter */
    if (!text.trim()) return `Completa «${field.label}».`;
    if (field.minLength && length < field.minLength) {
      return `Debe tener al menos ${field.minLength} caracteres (tiene ${length}).`;
    }
    if (field.maxLength && length > field.maxLength) {
      return `Máximo ${field.maxLength} caracteres (tiene ${length}). Elimina ${length - field.maxLength}.`;
    }
    if (field.type === "email" && !EMAIL.test(text)) {
      return "Escribe un correo electrónico válido, por ejemplo nombre@correo.com.";
    }
    if (field.pattern && !field.pattern.test(text)) {
      return field.patternMessage || "El formato no es válido.";
    }
  }

  /* Número */
  if (field.type === "number") {
    const number = Number(value);
    if (!Number.isFinite(number)) return "Escribe un número válido.";
    if (field.integer && !Number.isInteger(number)) return "Debe ser un número entero.";
    if (field.decimals != null) {
      const places = (String(value).split(".")[1] || "").length;
      if (places > field.decimals) {
        return field.decimals === 0 ? "Debe ser un número entero." : `Usa máximo ${field.decimals} decimal${field.decimals === 1 ? "" : "es"}.`;
      }
    }
    if (field.min != null && number < field.min) return `El valor mínimo es ${field.min}.`;
    if (field.max != null && number > field.max) return `El valor máximo es ${field.max}.`;
  }

  /* Fecha */
  if (field.type === "date") {
    const date = parseDate(value);
    if (!date) return "Escribe una fecha válida.";
    if (field.notFuture && String(value) > today()) return "La fecha no puede ser futura.";
    if (field.minDate && String(value) < field.minDate) return `La fecha no puede ser anterior a ${fmtDate(field.minDate)}.`;
    if (field.minAge != null || field.maxAge != null) {
      const age = ageOn(date, parseDate(today()));
      if (field.minAge != null && age < field.minAge) return `La edad mínima es ${field.minAge} años.`;
      if (field.maxAge != null && age > field.maxAge) return "Revisa la fecha: la edad resultante no es válida.";
    }
  }

  /* Valor único dentro de la colección (sin distinguir mayúsculas ni espacios) */
  if (field.unique) {
    const duplicate = (state.db[resource] || []).some(
      (row) => !same(row.id, editing) && norm(row[field.key]) === norm(value)
    );
    if (duplicate) return `Ya existe un registro con este ${field.label.toLowerCase()}.`;
  }

  return null;
}

/* ¿El valor de una llave foránea cambió respecto al registro guardado?
   Solo se exigen las condiciones de estado (activo, disponible…) cuando cambia,
   para no impedir editar registros antiguos. */
function changed(resource, editing, key, value) {
  if (editing === null || editing === undefined) return true;
  const original = by(resource, editing);
  return !original || !same(original[key], value);
}

/* Reglas que cruzan varios campos o varios recursos. Devuelven una lista de errores. */
const CROSS_RULES = {
  cursos(data, editing) {
    const errors = [];
    const instructor = by("instructores", data.instructorId);
    if (!isEmpty(data.instructorId)) {
      if (!instructor) {
        errors.push({ key: "instructorId", message: "El instructor seleccionado ya no existe." });
      } else if (instructor.estado === false && changed("cursos", editing, "instructorId", data.instructorId)) {
        errors.push({ key: "instructorId", message: "Ese instructor está inactivo y no puede recibir cursos." });
      }
    }
    return errors;
  },

  matriculas(data, editing) {
    const errors = [];
    const aprendiz = by("aprendices", data.aprendizId);
    const curso = by("cursos", data.cursoId);

    if (!isEmpty(data.aprendizId)) {
      if (!aprendiz) {
        errors.push({ key: "aprendizId", message: "El aprendiz seleccionado ya no existe." });
      } else if (aprendiz.estado === "Inactivo" && data.estado === "Matriculado" && changed("matriculas", editing, "aprendizId", data.aprendizId)) {
        errors.push({ key: "aprendizId", message: "Ese aprendiz está inactivo y no puede matricularse." });
      }
    }

    if (!isEmpty(data.cursoId)) {
      if (!curso) {
        errors.push({ key: "cursoId", message: "El curso seleccionado ya no existe." });
      } else if (curso.estado === "No disponible" && data.estado === "Matriculado" && changed("matriculas", editing, "cursoId", data.cursoId)) {
        errors.push({ key: "cursoId", message: "Ese curso no está disponible para matrículas." });
      }
    }

    /* Una persona no puede tener dos matrículas activas en el mismo curso. */
    if (aprendiz && curso && data.estado === "Matriculado") {
      const duplicate = (state.db.matriculas || []).some(
        (row) =>
          !same(row.id, editing) &&
          same(row.aprendizId, data.aprendizId) &&
          same(row.cursoId, data.cursoId) &&
          row.estado === "Matriculado"
      );
      if (duplicate) errors.push({ key: "cursoId", message: "Ese aprendiz ya está matriculado en este curso." });
    }
    return errors;
  },

  calificaciones(data, editing) {
    const errors = [];
    if (isEmpty(data.matriculaId)) return errors;

    const matricula = by("matriculas", data.matriculaId);
    if (!matricula) {
      errors.push({ key: "matriculaId", message: "La matrícula seleccionada ya no existe." });
      return errors;
    }
    if (matricula.estado === "Retirado" && changed("calificaciones", editing, "matriculaId", data.matriculaId)) {
      errors.push({ key: "matriculaId", message: "No se puede calificar una matrícula retirada." });
    }
    if (!isEmpty(data.fecha) && matricula.fechaMatricula && String(data.fecha) < String(matricula.fechaMatricula)) {
      errors.push({ key: "fecha", message: `La nota no puede ser anterior a la matrícula (${fmtDate(matricula.fechaMatricula)}).` });
    }
    return errors;
  },
};

export function validateRecord(resource, data) {
  const model = RESOURCES[resource];
  const editing = state.editing;
  const errors = [];
  const failed = new Set();

  for (const field of model.fields) {
    const message = checkField(resource, field, data, editing);
    if (message) {
      errors.push({ key: field.key, message });
      failed.add(field.key);
    }
  }

  /* Las reglas cruzadas solo se evalúan sobre campos que ya pasaron su validación básica. */
  const cross = CROSS_RULES[resource]?.(data, editing) || [];
  for (const error of cross) {
    if (!failed.has(error.key)) {
      errors.push(error);
      failed.add(error.key);
    }
  }

  /* Orden del formulario, para enfocar siempre el primer campo con error */
  const order = model.fields.map((field) => field.key);
  return errors.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
}
