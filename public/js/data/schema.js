/* ============================================================
   Modelo de datos declarativo.
   Aquí se define cada recurso: etiquetas, columnas de la tabla,
   campos del formulario, relaciones y filtros.
   No contiene HTML: la capa de interfaz interpreta estos datos.
   ============================================================ */

import { state } from "../core/state.js";
import { NOTA_APRUEBA } from "../config.js";
import { by, full, matLabel } from "./helpers.js";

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
      { key: "duracion", label: "Duración", type: "number", suffix: " meses" },
      { key: "estado", label: "Estado", type: "bool" },
    ],
    fields: [
      { key: "nombre", label: "Nombre del programa", type: "text", required: true, span: 2, placeholder: "Ej. Análisis y Desarrollo de Software" },
      { key: "codigo", label: "Código", type: "text", required: true, unique: true, placeholder: "Ej. ADSO", hint: "Identificador corto del programa." },
      { key: "nivel", label: "Nivel de formación", type: "select", options: ["Técnico", "Tecnólogo", "Profesional", "Especialización"] },
      { key: "duracion", label: "Duración (meses)", type: "number", required: true, min: 1, max: 120, default: 12 },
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
      { key: "nombres", label: "Nombres", type: "text", required: true, placeholder: "Ej. Juan David" },
      { key: "apellidos", label: "Apellidos", type: "text", required: true, placeholder: "Ej. Pérez López" },
      { key: "documento", label: "Documento", type: "text", required: true, unique: true, placeholder: "Ej. 1001234567" },
      { key: "telefono", label: "Teléfono", type: "tel", required: true, placeholder: "Ej. 3001234567" },
      { key: "correo", label: "Correo electrónico", type: "email", required: true, unique: true, span: 2, placeholder: "nombre@correo.com" },
      { key: "fechaNacimiento", label: "Fecha de nacimiento", type: "date", required: true, default: "2003-01-01" },
      { key: "ciudad", label: "Ciudad", type: "text", required: true, default: "Neiva" },
      { key: "estado", label: "Estado", type: "select", options: ["Activo", "Inactivo"], default: "Activo", span: 2 },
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
      { key: "nombres", label: "Nombres", type: "text", required: true, placeholder: "Ej. Carlos" },
      { key: "apellidos", label: "Apellidos", type: "text", required: true, placeholder: "Ej. Ramírez" },
      { key: "documento", label: "Documento", type: "text", required: true, unique: true, placeholder: "Ej. 12345678" },
      { key: "correo", label: "Correo electrónico", type: "email", required: true, unique: true, placeholder: "nombre@correo.com" },
      { key: "especialidad", label: "Especialidad", type: "text", required: true, span: 2, placeholder: "Ej. Desarrollo de Software" },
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
      { key: "horas", label: "Horas", type: "number", suffix: " h" },
      { key: "estado", label: "Estado", type: "status" },
    ],
    fields: [
      { key: "nombre", label: "Nombre del curso", type: "text", required: true, span: 2, placeholder: "Ej. Fundamentos de Java" },
      { key: "descripcion", label: "Descripción", type: "textarea", required: true, span: 2, placeholder: "¿De qué trata el curso?" },
      { key: "horas", label: "Horas", type: "number", required: true, min: 1, max: 500, default: 40 },
      { key: "instructorId", label: "Instructor", type: "select", required: true, fk: true, optionResource: "instructores", options: () => (state.db.instructores || []).map((item) => [item.id, full(item)]) },
      { key: "estado", label: "Estado", type: "select", options: ["Disponible", "No disponible"], default: "Disponible", span: 2 },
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
      { key: "fechaMatricula", label: "Fecha de matrícula", type: "date", required: true, default: new Date().toISOString().slice(0, 10) },
      { key: "estado", label: "Estado", type: "select", options: ["Matriculado", "Retirado"], default: "Matriculado" },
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
      { key: "nota", label: "Nota (0.0 a 5.0)", type: "number", required: true, min: 0, max: 5, step: "0.1", default: 3.5 },
      { key: "fecha", label: "Fecha", type: "date", required: true, default: new Date().toISOString().slice(0, 10) },
      { key: "observacion", label: "Observación", type: "textarea", required: true, span: 2, placeholder: "Comentario sobre el desempeño" },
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
