/* Vista de resumen: indicadores, rendimiento y actividad reciente. */
import { state } from "../core/state.js";
import { esc } from "../core/utils.js";
import { NOTA_APRUEBA } from "../config.js";
import { by, full } from "../data/helpers.js";
import { avatarHTML, badgeHTML, formatDate, toneFor } from "./format.js";
import { icon } from "./icons.js";

const SHORT_DATE = new Intl.DateTimeFormat("es-CO", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

function statCard({ resource, label, value, foot, iconName, tone, progress, index }) {
  return `
    <button type="button" class="stat-card ${tone}" data-go="${resource}" style="--i:${index}">
      <span class="stat-top">
        <span class="stat-icon">${icon(iconName)}</span>
        <span class="stat-arrow">${icon("arrowUpRight")}</span>
      </span>
      <span>
        <span class="stat-label">${label}</span>
        <strong class="stat-value">${value}</strong>
      </span>
      <span class="stat-foot"><span class="chip-dot" style="background:var(--tone)"></span>${foot}</span>
      <span class="stat-bar" aria-hidden="true"><span style="width:${progress}%"></span></span>
    </button>
  `;
}

function gradeStats() {
  const grades = (state.db.calificaciones || [])
    .map((row) => Number(row.nota))
    .filter((note) => !Number.isNaN(note));

  const hasGrades = grades.length > 0;
  const average = hasGrades ? grades.reduce((total, note) => total + note, 0) / grades.length : 0;
  const approved = grades.filter((note) => note >= NOTA_APRUEBA).length;

  return {
    grades,
    hasGrades,
    average,
    approved,
    review: grades.length - approved,
    percent: Math.round((average / 5) * 100),
    approvalRate: hasGrades ? Math.round((approved / grades.length) * 100) : 0,
  };
}

function heroHTML() {
  const { grades, hasGrades, average, percent, approvalRate } = gradeStats();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Buenos días" : hour < 19 ? "Buenas tardes" : "Buenas noches";

  const apprentices = (state.db.aprendices || []).filter((row) => row.estado === "Activo").length;
  const courses = (state.db.cursos || []).filter((row) => row.estado === "Disponible").length;

  return `
    <section class="hero">
      <div class="hero-copy">
        <p class="hero-eyebrow">${esc(greeting)} · ${esc(SHORT_DATE.format(new Date()))}</p>
        <h2>Tu centro académico, todo en orden.</h2>
        <p class="hero-sub">${apprentices} aprendices activos y ${courses} cursos disponibles. Gestiona programas, personas y resultados desde un solo lugar.</p>
        <div class="hero-actions">
          <button type="button" class="btn hero-btn" data-go="aprendices">${icon("users")} Ver aprendices</button>
          <button type="button" class="btn hero-btn is-ghost" data-quick="matriculas">${icon("plus")} Nueva matrícula</button>
        </div>
      </div>

      <div class="hero-panel">
        <span class="hero-panel-label">Promedio general</span>
        ${
          hasGrades
            ? `
              <strong class="hero-score">${average.toFixed(1)}<small>/ 5</small></strong>
              <div class="hero-bar" aria-hidden="true"><span style="width:${percent}%"></span></div>
              <span class="hero-panel-foot">${approvalRate}% de aprobación · ${grades.length} notas</span>
            `
            : `
              <strong class="hero-score">—</strong>
              <div class="hero-bar" aria-hidden="true"><span style="width:0%"></span></div>
              <span class="hero-panel-foot">Aún no hay calificaciones registradas</span>
            `
        }
      </div>
    </section>
  `;
}

function performanceHTML() {
  const { grades, hasGrades, average, approved, review, percent, approvalRate } = gradeStats();

  const body = hasGrades
    ? `
      <div class="performance-body">
        <div class="ring" style="--pct:${percent}" role="img" aria-label="Promedio ${average.toFixed(1)} sobre 5">
          <div class="ring-inner">
            <div>
              <strong>${average.toFixed(1)}</strong>
              <small>promedio</small>
            </div>
          </div>
        </div>
        <div class="legend">
          <div class="legend-row">
            <span class="legend-label"><span class="chip-dot dot-neutral"></span>Notas registradas</span>
            <strong>${grades.length}</strong>
          </div>
          <div class="legend-row">
            <span class="legend-label"><span class="chip-dot dot-ok"></span>Aprobadas</span>
            <strong>${approved}</strong>
          </div>
          <div class="legend-row">
            <span class="legend-label"><span class="chip-dot dot-warn"></span>En refuerzo</span>
            <strong>${review}</strong>
          </div>
          <div class="legend-row">
            <span class="legend-label"><span class="chip-dot dot-neutral"></span>Tasa de aprobación</span>
            <strong>${approvalRate}%</strong>
          </div>
        </div>
      </div>
    `
    : `
      <div class="panel-empty">
        <span class="empty-icon">${icon("award")}</span>
        <strong>Aún no hay calificaciones</strong>
        <span>Registra la primera nota desde el módulo de calificaciones.</span>
      </div>
    `;

  return `
    <article class="panel">
      <div class="panel-head">
        <div>
          <h2>Rendimiento académico</h2>
          <p>Promedio general de las notas registradas.</p>
        </div>
        <span class="panel-badge">Escala 0–5</span>
      </div>
      ${body}
    </article>
  `;
}

function recentHTML() {
  const recent = [...(state.db.matriculas || [])]
    .sort((a, b) => String(b.fechaMatricula || "").localeCompare(String(a.fechaMatricula || "")))
    .slice(0, 4);

  const body = recent.length
    ? `
      <ul class="activity">
        ${recent.map((matricula) => {
          const aprendiz = by("aprendices", matricula.aprendizId);
          const name = full(aprendiz) || "Aprendiz sin nombre";
          const course = by("cursos", matricula.cursoId)?.nombre || "Curso sin nombre";
          return `
            <li class="activity-item">
              ${avatarHTML(name)}
              <span class="activity-main">
                <strong>${esc(name)}</strong>
                <small>${esc(course)}</small>
              </span>
              <span class="activity-meta">
                <span>${esc(formatDate(matricula.fechaMatricula))}</span>
                ${badgeHTML(matricula.estado || "Sin estado", toneFor(matricula.estado))}
              </span>
            </li>
          `;
        }).join("")}
      </ul>
    `
    : `
      <div class="panel-empty">
        <span class="empty-icon">${icon("clipboard")}</span>
        <strong>Aún no hay matrículas</strong>
        <span>Inscribe un aprendiz para ver la actividad aquí.</span>
      </div>
    `;

  return `
    <article class="panel">
      <div class="panel-head">
        <div>
          <h2>Matrículas recientes</h2>
          <p>Últimos aprendices inscritos en el centro.</p>
        </div>
        <span class="panel-badge">${recent.length} recientes</span>
      </div>
      ${body}
    </article>
  `;
}

function quickHTML() {
  const actions = [
    { resource: "aprendices", title: "Nuevo aprendiz", hint: "Registra una persona", iconName: "users", tone: "tone-sky" },
    { resource: "cursos", title: "Nuevo curso", hint: "Crea una oferta", iconName: "cap", tone: "tone-amber" },
    { resource: "matriculas", title: "Nueva matrícula", hint: "Inscribe un aprendiz", iconName: "clipboard", tone: "tone-emerald" },
    { resource: "calificaciones", title: "Registrar nota", hint: "Califica una matrícula", iconName: "award", tone: "tone-violet" },
  ];

  return `
    <section>
      <div class="quick-head">
        <h2>Accesos rápidos</h2>
        <p>Lo que más se usa, a un clic.</p>
      </div>
      <div class="quick-grid">
        ${actions.map(
          (action) => `
            <button type="button" class="quick-card" data-quick="${action.resource}">
              <span class="stat-icon ${action.tone}">${icon(action.iconName)}</span>
              <span class="quick-text">
                <strong>${action.title}</strong>
                <small>${action.hint}</small>
              </span>
              <span class="quick-arrow">${icon("arrowUpRight")}</span>
            </button>
          `
        ).join("")}
      </div>
    </section>
  `;
}

export function dashboardHTML() {
  const db = state.db;
  const programs = db.programas || [];
  const apprentices = db.aprendices || [];
  const instructors = db.instructores || [];
  const courses = db.cursos || [];

  const activePrograms = programs.filter((row) => row.estado !== false).length;
  const activeApprentices = apprentices.filter((row) => row.estado === "Activo").length;
  const activeInstructors = instructors.filter((row) => row.estado !== false).length;
  const availableCourses = courses.filter((row) => row.estado === "Disponible").length;

  const cards = [
    { resource: "programas", label: "Programas", value: programs.length, foot: `${activePrograms} activos`, iconName: "book", tone: "tone-emerald", progress: programs.length ? Math.round((activePrograms / programs.length) * 100) : 0 },
    { resource: "aprendices", label: "Aprendices", value: apprentices.length, foot: `${activeApprentices} activos`, iconName: "users", tone: "tone-sky", progress: apprentices.length ? Math.round((activeApprentices / apprentices.length) * 100) : 0 },
    { resource: "instructores", label: "Instructores", value: instructors.length, foot: `${activeInstructors} activos`, iconName: "userCheck", tone: "tone-violet", progress: instructors.length ? Math.round((activeInstructors / instructors.length) * 100) : 0 },
    { resource: "cursos", label: "Cursos", value: courses.length, foot: `${availableCourses} disponibles`, iconName: "cap", tone: "tone-amber", progress: courses.length ? Math.round((availableCourses / courses.length) * 100) : 0 },
  ];

  return `
    <div class="dashboard">
      ${heroHTML()}

      <section class="stat-grid" aria-label="Indicadores generales">
        ${cards.map((card, index) => statCard({ ...card, index })).join("")}
      </section>

      <div class="panels">
        ${performanceHTML()}
        ${recentHTML()}
      </div>

      ${quickHTML()}
    </div>
  `;
}
