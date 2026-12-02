/* Vista de módulo: filtros, tabla de registros y estados vacíos. */
import { state } from "../core/state.js";
import { esc } from "../core/utils.js";
import { RESOURCES } from "../data/schema.js";
import { cellHTML, toneFor } from "./format.js";
import { icon } from "./icons.js";

function searchableText(row, model) {
  return [row.id, model.name?.(row), ...model.columns.map((column) => (column.value ? column.value(row) : row[column.key]))]
    .join(" ")
    .toLowerCase();
}

export function visibleRows() {
  const model = RESOURCES[state.cur];
  const rows = state.db[state.cur] || [];
  const query = state.q.trim().toLowerCase();

  return rows.filter((row) => {
    if (state.filter !== "all" && String(model.filterOf?.(row) ?? "") !== state.filter) return false;
    return !query || searchableText(row, model).includes(query);
  });
}

function filterCounts(model, rows) {
  const counts = new Map();
  for (const row of rows) {
    const value = String(model.filterOf?.(row) ?? "");
    if (!value) continue;
    counts.set(value, (counts.get(value) || 0) + 1);
  }
  return counts;
}

function chipsHTML(rows, counts) {
  const chips = [
    `<button type="button" class="chip${state.filter === "all" ? " is-on" : ""}" data-filter="all">
      Todos <span class="chip-count">${rows.length}</span>
    </button>`,
    ...[...counts.entries()].map(
      ([value, count]) => `
        <button type="button" class="chip${state.filter === value ? " is-on" : ""}" data-filter="${esc(value)}">
          <span class="chip-dot dot-${toneFor(value)}"></span>${esc(value)}
          <span class="chip-count">${count}</span>
        </button>
      `
    ),
  ];
  return chips.join("");
}

function tableHTML(model, list) {
  return `
    <div class="table-card">
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              ${model.columns.map((column) => `<th scope="col">${esc(column.label)}</th>`).join("")}
              <th scope="col" class="col-actions"><span class="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            ${list.map(
              (row) => `
                <tr data-id="${esc(row.id)}">
                  ${model.columns
                    .map((column) => `<td data-label="${esc(column.label)}">${cellHTML(column, row)}</td>`)
                    .join("")}
                  <td class="col-actions" data-label="Acciones">
                    <div class="row-actions">
                      <button type="button" class="icon-btn sm" data-act="edit" title="Editar" aria-label="Editar ${esc(model.singular)}">
                        ${icon("pencil")}
                      </button>
                      <button type="button" class="icon-btn sm danger" data-act="delete" title="Eliminar" aria-label="Eliminar ${esc(model.singular)}">
                        ${icon("trash")}
                      </button>
                    </div>
                  </td>
                </tr>
              `
            ).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function emptyHTML(model, filtered) {
  if (!state.online) {
    return `
      <div class="table-card">
        <div class="empty-state">
          <span class="empty-icon">${icon("wifiOff")}</span>
          <h3>Sin datos disponibles</h3>
          <p>No hay conexión con json-server. Inicia el servidor con <code>npm start</code> y vuelve a intentar.</p>
          <button type="button" class="btn btn-ghost" data-retry>${icon("refresh")} Reintentar</button>
        </div>
      </div>
    `;
  }

  if (filtered) {
    return `
      <div class="table-card">
        <div class="empty-state">
          <span class="empty-icon">${icon("search")}</span>
          <h3>Sin resultados</h3>
          <p>No encontramos ${model.label.toLowerCase()} que coincidan con la búsqueda o el filtro seleccionado.</p>
          <button type="button" class="btn btn-ghost" data-clear>${icon("x")} Limpiar filtros</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="table-card">
      <div class="empty-state">
        <span class="empty-icon">${icon(model.icon)}</span>
        <h3>Aún no hay ${model.label.toLowerCase()}</h3>
        <p>Crea ${model.first} para empezar a organizar la información del centro.</p>
        <button type="button" class="btn btn-primary" data-add>${icon("plus")} Crear ${model.singular}</button>
      </div>
    </div>
  `;
}

function skeletonHTML() {
  return `
    <div class="table-card">
      <div class="skeleton-list">
        ${Array.from({ length: 6 }, () => `
          <div class="skeleton-row">
            <span class="sk sk-avatar"></span>
            <span class="sk sk-line wide"></span>
            <span class="sk sk-line short"></span>
            <span class="sk sk-line short"></span>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

export function moduleHTML() {
  const model = RESOURCES[state.cur];
  if (!model) return "";
  if (state.loading) return skeletonHTML();

  const rows = state.db[state.cur] || [];
  const counts = filterCounts(model, rows);
  if (state.filter !== "all" && !counts.has(state.filter)) state.filter = "all";

  const list = visibleRows();
  const filtered = Boolean(state.q) || state.filter !== "all";
  const label = rows.length === 1 ? "registro" : "registros";

  return `
    <div class="module">
      <div class="toolbar">
        ${
          rows.length
            ? `<div class="chip-row" role="group" aria-label="Filtrar por ${esc(model.filterLabel || "estado")}">${chipsHTML(rows, counts)}</div>`
            : "<span></span>"
        }
        <p class="result-count">
          ${
            filtered
              ? `<strong>${list.length}</strong> de ${rows.length} ${label}`
              : `<strong>${rows.length}</strong> ${label}`
          }
        </p>
      </div>
      ${list.length ? tableHTML(model, list) : emptyHTML(model, filtered)}
    </div>
  `;
}
