/* ============================================================
   Modelo de datos declarativo.
   Aquí se define cada recurso: etiquetas, columnas de la tabla,
   campos del formulario, relaciones y filtros.
   No contiene HTML: la capa de interfaz interpreta estos datos.
   ============================================================ */

import { state } from "../core/state.js";
import { NOTA_APRUEBA } from "../config.js";
import { by, full, matLabel } from "./helpers.js";
import { today } from "../core/utils.js";

/* Reglas reutilizables de validación (las interpreta domain/validations.js). */
const PERSON_NAME = {
  minLength: 2,
  maxLength: 60,
  pattern: /^\p{L}[\p{L}\s.'’-]*$/u,
  patternMessage: "Usa solo letras, espacios, puntos, guiones o apóstrofes.",
  autocomplete: "off",
};
const DOCUMENTO = {
  minLength: 6,
  maxLength: 12,
  pattern: /^\d+$/,
  patternMessage: "Escribe solo números, sin puntos ni espacios.",
  inputmode: "numeric",
};
const CORREO = { maxLength: 254, transform: "lower", autocomplete: "off" };

const aprobado = (nota) => Number(nota) >= NOTA_APRUEBA;

export const RESOURCES = {
  programas: {
    label: "Programas",
    singular: "programa",
    newLabel: "Nuevo programa",
    first: "el primer programa",
    eyebrow: "Oferta formativa",
    description: "Programas de formación que ofrece el centro.",
    icon: "book",
    tone: "tone-emerald",
    name: (row) => row.nombre || "Registro vacío",
    columns: [
      { key: "nombre", label: "Programa", type: "primary" },
      { key: "codigo", label: "Código", type: "code" },
      { key: "nivel", label: "Nivel", type: "text" },
      { key: "duracion", label: "Duración", type: "number", suffix: "meses" },
      { key: "estado", label: "Estado", type: "bool" },
    ],
    fields: [
      { key: "nombre", label: "Nombre del programa", type: "text", required: true, unique: true, minLength: 3, maxLength: 80, span: 2, placeholder: "Ej. Análisis y Desarrollo de Software" },
      { key: "codigo", label: "Código", type: "text", required: true, unique: true, minLength: 2, maxLength: 10, transform: "upper", pattern: /^[A-Za-z0-9-]+$/, patternMessage: "Usa solo letras, números o guiones, sin espacios.", placeholder: "Ej. ADSO", hint: "Identificador corto del programa (2 a 10 caracteres)." },
      { key: "nivel", label: "Nivel de formación", type: "select", required: true, options: ["Técnico", "Tecnólogo", "Profesional", "Especialización"] },
      { key: "duracion", label: "Duración (meses)", type: "number", required: true, integer: true, min: 1, max: 120, default: 12 },
      { key: "estado", label: "Estado", type: "switch", default: true, hint: "Los programas inactivos dejan de ofertarse." },
    ],
    filterLabel: "Estado",
    filterOf: (row) => (row.estado === false ? "Inactivo" : "Activo"),
  },

  aprendices: {
    label: "Aprendices",
    singular: "aprendiz",
    newLabel: "Nuevo aprendiz",
    first: "el primer aprendiz",
    eyebrow: "Personas",
    description: "Personas inscritas en los programas de formación.",
    icon: "users",
    tone: "tone-sky",
    name: (row) => full(row) || "Aprendiz sin nombre",
    columns: [
      { key: "nombres", label: "Aprendiz", type: "person", value: full, secondary: (row) => row.documento },
      { key: "correo", label: "Correo", type: "text" },
      { key: "telefono", label: "Teléfono", type: "text" },
      { key: "ciudad", label: "Ciudad", type: "text" },
      { key: "estado", label: "Estado", type: "status" },
    ],
    fields: [
      { key: "nombres", label: "Nombres", type: "text", required: true, ...PERSON_NAME, placeholder: "Ej. Juan David", autocomplete: "given-name" },
      { key: "apellidos", label: "Apellidos", type: "text", required: true, ...PERSON_NAME, placeholder: "Ej. Pérez López", autocomplete: "family-name" },
      { key: "documento", label: "Documento", type: "text", required: true, unique: true, ...DOCUMENTO, placeholder: "Ej. 1001234567" },
      { key: "telefono", label: "Teléfono", type: "tel", required: true, minLength: 10, maxLength: 10, pattern: /^3\d{9}$/, patternMessage: "Escribe un celular colombiano de 10 dígitos que empiece por 3.", inputmode: "numeric", autocomplete: "off", placeholder: "Ej. 3001234567" },
      { key: "correo", label: "Correo electrónico", type: "email", required: true, unique: true, ...CORREO, span: 2, placeholder: "nombre@correo.com" },
      { key: "fechaNacimiento", label: "Fecha de nacimiento", type: "date", required: true, notFuture: true, minAge: 14, maxAge: 100, max: today(), default: "2003-01-01" },
      { key: "ciudad", label: "Ciudad", type: "text", required: true, minLength: 2, maxLength: 60, pattern: /^\p{L}[\p{L}\s.'’-]*$/u, patternMessage: "Usa solo letras y espacios.", default: "Neiva" },
      { key: "estado", label: "Estado", type: "select", required: true, options: ["Activo", "Inactivo"], default: "Activo", span: 2 },
    ],
    filterLabel: "Estado",
    filterOf: (row) => row.estado || "",
  },

  instructores: {
    label: "Instructores",
    singular: "instructor",
    newLabel: "Nuevo instructor",
    first: "el primer instructor",
    eyebrow: "Personas",
    description: "Equipo docente y especialidad de cada instructor.",
    icon: "userCheck",
    tone: "tone-violet",
    name: (row) => full(row) || "Instructor sin nombre",
    columns: [
      { key: "nombres", label: "Instructor", type: "person", value: full, secondary: (row) => row.documento },
      { key: "especialidad", label: "Especialidad", type: "text" },
      { key: "correo", label: "Correo", type: "text" },
      { key: "estado", label: "Estado", type: "bool" },
    ],
    fields: [
      { key: "nombres", label: "Nombres", type: "text", required: true, ...PERSON_NAME, placeholder: "Ej. Carlos", autocomplete: "given-name" },
      { key: "apellidos", label: "Apellidos", type: "text", required: true, ...PERSON_NAME, placeholder: "Ej. Ramírez", autocomplete: "family-name" },
      { key: "documento", label: "Documento", type: "text", required: true, unique: true, ...DOCUMENTO, placeholder: "Ej. 12345678" },
      { key: "correo", label: "Correo electrónico", type: "email", required: true, unique: true, ...CORREO, placeholder: "nombre@correo.com" },
      { key: "especialidad", label: "Especialidad", type: "text", required: true, minLength: 3, maxLength: 80, span: 2, placeholder: "Ej. Desarrollo de Software" },
      { key: "estado", label: "Estado", type: "switch", default: true, hint: "Un instructor inactivo no puede recibir nuevos cursos." },
    ],
    filterLabel: "Estado",
    filterOf: (row) => (row.estado === false ? "Inactivo" : "Activo"),
  },

  cursos: {
    label: "Cursos",
    singular: "curso",
    newLabel: "Nuevo curso",
    first: "el primer curso",
    eyebrow: "Académico",
    description: "Cursos disponibles y el instructor a cargo.",
    icon: "cap",
    tone: "tone-amber",
    name: (row) => row.nombre || "Curso sin nombre",
    columns: [
      { key: "nombre", label: "Curso", type: "primary" },
      { key: "descripcion", label: "Descripción", type: "text", clip: true },
      { key: "instructorId", label: "Instructor", type: "person", value: (row) => full(by("instructores", row.instructorId)) || "Sin asignar", secondary: (row) => by("instructores", row.instructorId)?.especialidad || "" },
      { key: "horas", label: "Horas", type: "number", suffix: "horas" },
      { key: "estado", label: "Estado", type: "status" },
    ],
    fields: [
      { key: "nombre", label: "Nombre del curso", type: "text", required: true, minLength: 3, maxLength: 80, span: 2, placeholder: "Ej. Fundamentos de Java" },
      { key: "descripcion", label: "Descripción", type: "textarea", required: true, minLength: 10, maxLength: 300, span: 2, placeholder: "¿De qué trata el curso?" },
      { key: "horas", label: "Horas", type: "number", required: true, integer: true, min: 1, max: 500, default: 40 },
      { key: "instructorId", label: "Instructor", type: "select", required: true, fk: true, optionResource: "instructores", options: () => (state.db.instructores || []).map((item) => [item.id, full(item)]) },
      { key: "estado", label: "Estado", type: "select", required: true, options: ["Disponible", "No disponible"], default: "Disponible", span: 2 },
    ],
    filterLabel: "Estado",
    filterOf: (row) => row.estado || "",
  },

  matriculas: {
    label: "Matrículas",
    singular: "matrícula",
    newLabel: "Nueva matrícula",
    first: "la primera matrícula",
    eyebrow: "Académico",
    description: "Aprendices inscritos en cada curso.",
    icon: "clipboard",
    tone: "tone-emerald",
    name: (row) => matLabel(row) || "Matrícula sin datos",
    columns: [
      { key: "aprendizId", label: "Aprendiz", type: "person", value: (row) => full(by("aprendices", row.aprendizId)) || `Aprendiz #${row.aprendizId}`, secondary: (row) => by("aprendices", row.aprendizId)?.documento || "" },
      { key: "cursoId", label: "Curso", type: "text", value: (row) => by("cursos", row.cursoId)?.nombre || `Curso #${row.cursoId}` },
      { key: "fechaMatricula", label: "Fecha", type: "date" },
      { key: "estado", label: "Estado", type: "status" },
    ],
    fields: [
      { key: "aprendizId", label: "Aprendiz", type: "select", required: true, fk: true, span: 2, optionResource: "aprendices", options: () => (state.db.aprendices || []).map((item) => [item.id, `${full(item)} · ${item.documento || "sin documento"}`]) },
      { key: "cursoId", label: "Curso", type: "select", required: true, fk: true, span: 2, optionResource: "cursos", options: () => (state.db.cursos || []).map((item) => [item.id, item.nombre]) },
      { key: "fechaMatricula", label: "Fecha de matrícula", type: "date", required: true, notFuture: true, minDate: "2000-01-01", max: today(), default: today() },
      { key: "estado", label: "Estado", type: "select", required: true, options: ["Matriculado", "Retirado"], default: "Matriculado" },
    ],
    filterLabel: "Estado",
    filterOf: (row) => row.estado || "",
  },

  calificaciones: {
    label: "Calificaciones",
    singular: "calificación",
    newLabel: "Nueva calificación",
    first: "la primera calificación",
    eyebrow: "Académico",
    description: `Notas por matrícula. Se aprueba desde ${NOTA_APRUEBA}.0 sobre 5.0.`,
    icon: "award",
    tone: "tone-violet",
    name: (row) => `Nota ${row.nota} · ${matLabel(by("matriculas", row.matriculaId)) || "matrícula sin datos"}`,
    columns: [
      { key: "matriculaId", label: "Aprendiz", type: "person", value: (row) => full(by("aprendices", by("matriculas", row.matriculaId)?.aprendizId)) || "Desconocido", secondary: (row) => by("cursos", by("matriculas", row.matriculaId)?.cursoId)?.nombre || "" },
      { key: "nota", label: "Nota", type: "score" },
      { key: "observacion", label: "Observación", type: "text", clip: true },
      { key: "resultado", label: "Resultado", type: "status", value: (row) => (aprobado(row.nota) ? "Aprobado" : "Refuerzo") },
      { key: "fecha", label: "Fecha", type: "date" },
    ],
    fields: [
      { key: "matriculaId", label: "Matrícula", type: "select", required: true, fk: true, span: 2, optionResource: "matriculas", options: () => (state.db.matriculas || []).map((item) => [item.id, matLabel(item)]) },
      { key: "nota", label: "Nota (0.0 a 5.0)", type: "number", required: true, min: 0, max: 5, step: "0.1", decimals: 1, default: 3.5 },
      { key: "fecha", label: "Fecha", type: "date", required: true, notFuture: true, minDate: "2000-01-01", max: today(), default: today() },
      { key: "observacion", label: "Observación", type: "textarea", required: true, minLength: 3, maxLength: 300, span: 2, placeholder: "Comentario sobre el desempeño" },
    ],
    filterLabel: "Resultado",
    filterOf: (row) => (aprobado(row.nota) ? "Aprobado" : "Refuerzo"),
  },
};

export const RES = Object.keys(RESOURCES);

export const NAV_GROUPS = [
  { label: "General", items: ["resumen"] },
  { label: "Académico", items: ["programas", "cursos", "matriculas", "calificaciones"] },
  { label: "Personas", items: ["aprendices", "instructores"] },
];

export const NAV_META = {
  resumen: { label: "Resumen", icon: "dashboard" },
};
