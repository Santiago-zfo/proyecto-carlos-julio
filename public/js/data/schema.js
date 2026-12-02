/* Modelo: columnas visibles (c), campos del formulario (f) y claves foráneas (fk) de cada recurso */
import { state } from "../core/state.js";
import { esc, today } from "../core/utils.js";
import { NOTA_APRUEBA } from "../config.js";
import { by, full, matLabel, bo, st, t } from "./helpers.js";

export const S = {
  programas: {
    label: "Programas", one: "programa", sub: "Oferta de formación del centro",
    n: (r) => r.nombre || "registro vacío",
    c: [["Programa", (r) => (r.nombre ? `<b>${esc(r.nombre)}</b>` : `<span class="b">Registro vacío</span>`)], ["Código", t("codigo")], ["Nivel", t("nivel")], ["Duración", (r) => (r.duracion ? r.duracion + " meses" : "")], ["Estado", (r) => bo(r.estado)]],
    f: [
      { k: "nombre", l: "Nombre del programa", r: 1 },
      { k: "codigo", l: "Código", r: 1, u: 1 },
      { k: "nivel", l: "Nivel", t: "sel", o: ["Técnico", "Tecnólogo", "Profesional", "Especialización"] },
      { k: "duracion", l: "Duración (meses)", t: "number", r: 1, min: 1, d: 12 },
      { k: "estado", l: "Estado", t: "bool" },
    ],
  },
  aprendices: {
    label: "Aprendices", one: "aprendiz", sub: "Personas inscritas en formación",
    n: full,
    c: [["Documento", t("documento")], ["Nombre", (r) => `<b>${esc(full(r))}</b>`], ["Correo", t("correo")], ["Teléfono", t("telefono")], ["Ciudad", t("ciudad")], ["Estado", (r) => st(r.estado)]],
    f: [
      { k: "documento", l: "Documento", r: 1, u: 1 },
      { k: "nombres", l: "Nombres", r: 1 },
      { k: "apellidos", l: "Apellidos", r: 1 },
      { k: "correo", l: "Correo", t: "email", r: 1, u: 1 },
      { k: "telefono", l: "Teléfono", t: "tel", r: 1 },
      { k: "fechaNacimiento", l: "Fecha de nacimiento", t: "date", r: 1, d: "2003-01-01" },
      { k: "ciudad", l: "Ciudad", r: 1, d: "Neiva" },
      { k: "estado", l: "Estado", t: "sel", o: ["Activo", "Inactivo"] },
    ],
  },
  instructores: {
    label: "Instructores", one: "instructor", sub: "Equipo docente",
    n: full,
    c: [["Documento", t("documento")], ["Nombre", (r) => `<b>${esc(full(r))}</b>`], ["Especialidad", t("especialidad")], ["Correo", t("correo")], ["Estado", (r) => bo(r.estado)]],
    f: [
      { k: "documento", l: "Documento", r: 1, u: 1 },
      { k: "nombres", l: "Nombres", r: 1 },
      { k: "apellidos", l: "Apellidos", r: 1 },
      { k: "correo", l: "Correo", t: "email", r: 1, u: 1 },
      { k: "especialidad", l: "Especialidad", r: 1 },
      { k: "estado", l: "Estado", t: "bool" },
    ],
  },
  cursos: {
    label: "Cursos", one: "curso", sub: "Cursos y su instructor a cargo",
    n: (r) => r.nombre,
    c: [["Curso", (r) => `<b>${esc(r.nombre)}</b>`], ["Horas", t("horas")], ["Instructor", (r) => esc(full(by("instructores", r.instructorId)) || "Instructor #" + r.instructorId)], ["Especialidad", (r) => esc(by("instructores", r.instructorId)?.especialidad)], ["Estado", (r) => st(r.estado)]],
    f: [
      { k: "nombre", l: "Nombre del curso", r: 1 },
      { k: "descripcion", l: "Descripción", r: 1 },
      { k: "horas", l: "Horas", t: "number", r: 1, min: 1, d: 40 },
      { k: "instructorId", l: "Instructor", t: "sel", fk: 1, o: () => state.db.instructores.map((i) => [i.id, full(i)]) },
      { k: "estado", l: "Estado", t: "sel", o: ["Disponible", "No disponible"] },
    ],
  },
  matriculas: {
    label: "Matrículas", one: "matrícula", sub: "Aprendices inscritos en cada curso",
    n: matLabel,
    c: [["Aprendiz", (r) => `<b>${esc(full(by("aprendices", r.aprendizId)) || "Aprendiz #" + r.aprendizId)}</b>`], ["Curso", (r) => esc(by("cursos", r.cursoId)?.nombre || "Curso #" + r.cursoId)], ["Ciudad", (r) => esc(by("aprendices", r.aprendizId)?.ciudad)], ["Fecha", t("fechaMatricula")], ["Estado", (r) => st(r.estado)]],
    f: [
      { k: "aprendizId", l: "Aprendiz", t: "sel", fk: 1, o: () => state.db.aprendices.map((a) => [a.id, full(a)]) },
      { k: "cursoId", l: "Curso", t: "sel", fk: 1, o: () => state.db.cursos.map((c) => [c.id, c.nombre]) },
      { k: "fechaMatricula", l: "Fecha de matrícula", t: "date", r: 1, d: today() },
      { k: "estado", l: "Estado", t: "sel", o: ["Matriculado", "Retirado"] },
    ],
  },
  calificaciones: {
    label: "Calificaciones", one: "calificación", sub: `Notas por matrícula (aprueba desde ${NOTA_APRUEBA}.0)`,
    n: (r) => `Nota ${r.nota} · ${by("matriculas", r.matriculaId) ? matLabel(by("matriculas", r.matriculaId)) : "matrícula #" + r.matriculaId}`,
    c: [["Aprendiz", (r) => { const m = by("matriculas", r.matriculaId); return `<b>${esc(m ? full(by("aprendices", m.aprendizId)) : "Desconocido")}</b>`; }], ["Curso", (r) => esc(by("cursos", by("matriculas", r.matriculaId)?.cursoId)?.nombre || "Desconocido")], ["Nota", t("nota")], ["Observación", t("observacion")], ["Resultado", (r) => `<span class="b ${Number(r.nota) >= NOTA_APRUEBA ? "ok" : "err"}">${Number(r.nota) >= NOTA_APRUEBA ? "Aprobado" : "Refuerzo"}</span>`], ["Fecha", t("fecha")]],
    f: [
      { k: "matriculaId", l: "Matrícula", t: "sel", fk: 1, o: () => state.db.matriculas.map((m) => [m.id, matLabel(m)]) },
      { k: "nota", l: "Nota (0.0 a 5.0)", t: "number", r: 1, min: 0, max: 5, step: "0.1", d: 3.5 },
      { k: "observacion", l: "Observación", r: 1 },
      { k: "fecha", l: "Fecha", t: "date", r: 1, d: today() },
    ],
  },
};

export const RES = Object.keys(S);

/* Qué registros dependen de otro (se eliminan en cascada, con confirmación) */
export const DEP = {
  aprendices: [["matriculas", "aprendizId"]],
  cursos: [["matriculas", "cursoId"]],
  instructores: [["cursos", "instructorId"]],
  matriculas: [["calificaciones", "matriculaId"]],
};
