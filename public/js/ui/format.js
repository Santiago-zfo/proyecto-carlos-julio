/* Presentación de celdas: insignias, avatares, fechas y notas. */
import { esc, initials, hashHue } from "../core/utils.js";
import { NOTA_APRUEBA } from "../config.js";

const TONE_BY_VALUE = new Map([
  ["Activo", "ok"],
  ["Aprobado", "ok"],
  ["Disponible", "ok"],
  ["Matriculado", "ok"],
  ["Refuerzo", "warn"],
  ["No disponible", "warn"],
  ["Inactivo", "danger"],
  ["Retirado", "danger"],
]);

export const toneFor = (value) => TONE_BY_VALUE.get(String(value ?? "")) || "neutral";

export function badgeHTML(text, tone = toneFor(text)) {
  const className = tone === "neutral" ? "badge" : `badge badge-${tone}`;
  return `<span class="${className}">${esc(text)}</span>`;
}

export function avatarHTML(name) {
  return `<span class="avatar" style="--h:${hashHue(name)}" aria-hidden="true">${esc(initials(name))}</span>`;
}

export function formatDate(value) {
  if (!value) return "";
  const raw = String(value);
  const date = new Date(raw.length === 10 ? `${raw}T00:00:00` : raw);
  if (Number.isNaN(date.getTime())) return raw;
  return new Intl.DateTimeFormat("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

const dash = () => '<span class="cell-muted">—</span>';

export function cellHTML(column, row) {
  const raw = column.value ? column.value(row) : row[column.key];

  switch (column.type) {
    case "primary": {
      const secondary = column.secondary ? column.secondary(row) : "";
      return `<span class="cell-main">${esc(raw || "—")}</span>${
        secondary ? `<span class="cell-sub">${esc(secondary)}</span>` : ""
      }`;
    }

    case "person": {
      const name = raw || "Sin nombre";
      const secondary = column.secondary ? column.secondary(row) : "";
      return `<div class="cell-person">${avatarHTML(name)}<span class="cell-stack"><strong>${esc(name)}</strong>${
        secondary ? `<small>${esc(secondary)}</small>` : ""
      }</span></div>`;
    }

    case "code":
      return raw ? `<code class="code-chip">${esc(raw)}</code>` : dash();

    case "number": {
      if (raw === "" || raw === null || raw === undefined) return dash();
      const suffix = column.suffix ? ` <span class="cell-muted">${esc(column.suffix)}</span>` : "";
      return `<span class="cell-number">${esc(raw)}${suffix}</span>`;
    }

    case "date":
      return raw ? `<span class="cell-muted">${esc(formatDate(raw))}</span>` : dash();

    case "bool":
      return badgeHTML(raw === false ? "Inactivo" : "Activo", raw === false ? "danger" : "ok");

    case "status":
      if (!raw) return dash();
      return badgeHTML(raw, toneFor(raw));

    case "score": {
      const note = Number(raw);
      if (Number.isNaN(note)) return dash();
      const tone = note >= NOTA_APRUEBA ? "is-ok" : "is-bad";
      return `<span class="score ${tone}">${note.toFixed(1)}<small>/5</small></span>`;
    }

    default: {
      if (raw === "" || raw === null || raw === undefined) return dash();
      return column.clip
        ? `<span class="cell-clip" title="${esc(raw)}">${esc(raw)}</span>`
        : esc(raw);
    }
  }
}
