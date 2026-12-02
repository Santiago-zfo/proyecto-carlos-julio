/* Panel lateral para crear y editar registros. */
import { state } from "../core/state.js";
import { $, $$, esc, capitalize } from "../core/utils.js";
import { RESOURCES } from "../data/schema.js";
import { by } from "../data/helpers.js";
import { serialize, saveRecord } from "../domain/records.js";
import { validateRecord } from "../domain/validations.js";
import { toast } from "./toast.js";
import { refresh } from "./refresh.js";
import { icon } from "./icons.js";

let lastFocused = null;
let saving = false;

const valueFor = (field, record) => {
  const value = record[field.key];
  if (value !== undefined && value !== null) return value;
  if (field.default !== undefined) return field.default;
  return "";
};

function fieldHTML(field, record) {
  const id = `f_${field.key}`;
  const value = valueFor(field, record);
  const span = field.span === 2 ? " span-2" : "";
  const required = field.required ? ' <span class="req" aria-hidden="true">*</span>' : "";
  const label = `<label for="${id}">${esc(field.label)}${required}</label>`;
  const hint = field.hint ? `<span class="field-hint">${esc(field.hint)}</span>` : "";
  const error = '<span class="field-error" role="alert"></span>';
  let control = "";

  if (field.type === "switch") {
    const checked = value === undefined || value === null ? field.default !== false : value !== false;
    control = `
      <label class="switch">
        <input type="checkbox" id="${id}" name="${field.key}"${checked ? " checked" : ""} />
        <span class="switch-track"></span>
        <span>Activo</span>
      </label>
    `;
  } else if (field.type === "select") {
    const options = (Array.isArray(field.options)
      ? field.options.map((option) => [option, option])
      : field.options
        ? field.options()
        : []
    ).map(([optionValue, optionLabel]) => [String(optionValue), String(optionLabel)]);

    const current = String(value ?? "");
    const hasCurrent = options.some(([optionValue]) => optionValue === current);

    control = `
      <select class="input" id="${id}" name="${field.key}">
        <option value=""${hasCurrent ? "" : " selected"}>Selecciona una opción…</option>
        ${options
          .map(
            ([optionValue, optionLabel]) =>
              `<option value="${esc(optionValue)}"${optionValue === current ? " selected" : ""}>${esc(optionLabel)}</option>`
          )
          .join("")}
      </select>
    `;
  } else if (field.type === "textarea") {
    control = `<textarea class="input" id="${id}" name="${field.key}" rows="3" placeholder="${esc(field.placeholder || "")}">${esc(value)}</textarea>`;
  } else {
    const attrs = [
      `type="${field.type || "text"}"`,
      `id="${id}"`,
      `name="${field.key}"`,
      `value="${esc(value)}"`,
      field.placeholder ? `placeholder="${esc(field.placeholder)}"` : "",
      field.min != null ? `min="${field.min}"` : "",
      field.max != null ? `max="${field.max}"` : "",
      field.step != null ? `step="${field.step}"` : "",
    ]
      .filter(Boolean)
      .join(" ");
    control = `<input class="input" ${attrs} />`;
  }

  return `
    <div class="field${span}" data-field="${field.key}">
      ${label}
      ${control}
      ${hint}
      ${error}
    </div>
  `;
}

export function openSheet(resource = state.cur, id = null) {
  const model = RESOURCES[resource];
  if (!model) return;

  lastFocused = document.activeElement;
  state.formRes = resource;
  state.editing = id;

  const record = id !== null && id !== undefined ? by(resource, id) || {} : {};

  $("#sh-icon").innerHTML = icon(model.icon);
  $("#sh-eyebrow").textContent = id !== null && id !== undefined ? `Editando ${model.singular}` : model.eyebrow;
  $("#sh-title").textContent = id !== null && id !== undefined ? `Editar ${model.singular}` : model.newLabel;
  $("#sh-save-label").textContent = id !== null && id !== undefined ? "Guardar cambios" : "Crear registro";
  $("#fields").innerHTML = `<div class="form-grid">${model.fields.map((field) => fieldHTML(field, record)).join("")}</div>`;

  document.body.classList.add("sheet-open");
  $("#sheet").removeAttribute("inert");

  setTimeout(() => {
    const first = $("#fields input, #fields select, #fields textarea");
    first?.focus();
  }, 300);
}

export function closeSheet({ restoreFocus = true } = {}) {
  if (!document.body.classList.contains("sheet-open")) return;

  document.body.classList.remove("sheet-open");
  $("#sheet").setAttribute("inert", "");
  $("#fields").innerHTML = "";
  state.editing = null;
  state.formRes = null;

  if (restoreFocus && lastFocused && typeof lastFocused.focus === "function") {
    lastFocused.focus();
  }
  lastFocused = null;
}

function clearErrors() {
  $$(".field.has-error", $("#fields")).forEach((field) => {
    field.classList.remove("has-error");
    const message = field.querySelector(".field-error");
    if (message) message.textContent = "";
  });
}

function showError(error) {
  const field = $(`[data-field="${error.key}"]`, $("#fields"));
  if (!field) return;
  field.classList.add("has-error");
  const message = field.querySelector(".field-error");
  if (message) message.textContent = error.message;
  field.querySelector("input, select, textarea")?.focus();
}

function readForm(form, model) {
  const raw = {};
  for (const field of model.fields) {
    const control = form.elements.namedItem(field.key);
    if (!control) continue;
    raw[field.key] = field.type === "switch" ? control.checked : control.value;
  }
  return raw;
}

export function initForm() {
  $("#form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (saving) return;

    const resource = state.formRes;
    if (!resource) return;

    const model = RESOURCES[resource];
    clearErrors();

    const data = serialize(resource, readForm(event.currentTarget, model));
    const error = validateRecord(resource, data);
    if (error) {
      showError(error);
      return;
    }

    const wasEditing = state.editing !== null && state.editing !== undefined;
    saving = true;
    document.body.classList.add("is-saving");

    try {
      await saveRecord(resource, state.editing, data);
      closeSheet({ restoreFocus: false });
      toast(
        wasEditing ? "Cambios guardados" : "Registro creado",
        "success",
        `${capitalize(model.label)} · ${wasEditing ? "edición completada" : "nuevo registro"}`
      );
      await refresh();
    } catch (exception) {
      console.error(exception);
      toast("No se pudo guardar. Revisa que json-server esté activo.", "danger", "Error al guardar");
    } finally {
      saving = false;
      document.body.classList.remove("is-saving");
    }
  });

  $("#sh-close").addEventListener("click", () => closeSheet());
  $("#sh-cancel").addEventListener("click", () => closeSheet());

  $("#fields").addEventListener("input", (event) => {
    const field = event.target.closest("[data-field]");
    if (field) field.classList.remove("has-error");
  });
}
