/* Panel lateral para crear y editar registros. */
import { state } from "../core/state.js";
import { $, $$, esc, capitalize } from "../core/utils.js";
import { RESOURCES } from "../data/schema.js";
import { by } from "../data/helpers.js";
import { load } from "../data/store.js";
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

/* Campos de texto con límite de caracteres muestran un contador "12/60". */
const hasCounter = (field) =>
  field.maxLength && ["text", "textarea", "email", "tel"].includes(field.type || "text");

/* Cuenta igual que la validación: sin espacios sobrantes y emojis como 1 carácter. */
function charCount(field, value) {
  let text = String(value ?? "").trim();
  if (field.type !== "textarea") text = text.replace(/\s+/g, " ");
  return [...text].length;
}

function updateCounter(wrapper, field) {
  const output = wrapper.querySelector(".field-counter");
  const control = wrapper.querySelector("input, textarea");
  if (!output || !control) return;
  const count = charCount(field, control.value);
  output.textContent = `${count}/${field.maxLength}`;
  output.classList.toggle("is-near", count >= field.maxLength * 0.9 && count <= field.maxLength);
  output.classList.toggle("is-over", count > field.maxLength);
}

function fieldHTML(field, record) {
  const id = `f_${field.key}`;
  const value = valueFor(field, record);
  const span = field.span === 2 ? " span-2" : "";
  const required = field.required ? ' <span class="req" aria-hidden="true">*</span>' : "";
  const label = `<label for="${id}">${esc(field.label)}${required}</label>`;
  const hint = field.hint ? `<span class="field-hint" id="${id}_hint">${esc(field.hint)}</span>` : "";
  const error = `<span class="field-error" id="${id}_err" role="alert"></span>`;
  const describedBy = `${field.hint ? `${id}_hint ` : ""}${id}_err`;
  const aria = `aria-describedby="${describedBy}"${field.required ? ' aria-required="true"' : ""}`;
  const counter = hasCounter(field)
    ? `<span class="field-counter" id="${id}_count" aria-live="off">${charCount(field, value)}/${field.maxLength}</span>`
    : "";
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
      <select class="input" id="${id}" name="${field.key}" ${aria}>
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
    control = `<textarea class="input" id="${id}" name="${field.key}" rows="3" ${aria} placeholder="${esc(field.placeholder || "")}">${esc(value)}</textarea>`;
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
      field.inputmode ? `inputmode="${field.inputmode}"` : "",
      field.autocomplete ? `autocomplete="${field.autocomplete}"` : "",
      aria,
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
      ${counter}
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

  $$("#fields [data-field]").forEach((wrapper) => {
    const field = model.fields.find((item) => item.key === wrapper.dataset.field);
    if (field && hasCounter(field)) updateCounter(wrapper, field);
  });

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

function setFieldError(wrapper, message) {
  const control = wrapper.querySelector("input, select, textarea");
  const output = wrapper.querySelector(".field-error");
  wrapper.classList.toggle("has-error", Boolean(message));
  if (output) output.textContent = message || "";
  if (control) {
    if (message) control.setAttribute("aria-invalid", "true");
    else control.removeAttribute("aria-invalid");
  }
}

function clearErrors() {
  $$(".field", $("#fields")).forEach((field) => setFieldError(field, ""));
}

/* Muestra todos los errores a la vez y enfoca el primero. */
function showErrors(errors) {
  let first = null;
  for (const error of errors) {
    const wrapper = $(`[data-field="${error.key}"]`, $("#fields"));
    if (!wrapper) continue;
    setFieldError(wrapper, error.message);
    first ??= wrapper;
  }
  first?.querySelector("input, select, textarea")?.focus();
  const count = errors.length;
  toast(
    count === 1 ? "Corrige el campo marcado para continuar." : `Corrige los ${count} campos marcados para continuar.`,
    "danger",
    "Formulario incompleto"
  );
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
    /* currentTarget se vuelve null después de un await, así que se guarda ahora */
    const form = event.currentTarget;

    const resource = state.formRes;
    if (!resource) return;

    const model = RESOURCES[resource];
    clearErrors();

    const wasEditing = state.editing !== null && state.editing !== undefined;
    saving = true;
    document.body.classList.add("is-saving");

    try {
      /* Datos frescos del servidor: evita duplicados o referencias a registros
         que otra persona creó o eliminó mientras el formulario estaba abierto. */
      await load();
      if (!state.online) {
        toast("No hay conexión con json-server. Inicia el servidor e inténtalo de nuevo.", "danger", "Sin conexión");
        return;
      }
      if (wasEditing && !by(resource, state.editing)) {
        closeSheet({ restoreFocus: false });
        toast("Ese registro ya no existe. Se actualizó la lista.", "danger", "Registro no encontrado");
        await refresh();
        return;
      }

      const data = serialize(resource, readForm(form, model));
      const errors = validateRecord(resource, data);
      if (errors.length) {
        showErrors(errors);
        return;
      }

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
    const wrapper = event.target.closest("[data-field]");
    if (!wrapper) return;
    setFieldError(wrapper, "");

    /* Contador en vivo; si se pasa del máximo se avisa de inmediato */
    const field = RESOURCES[state.formRes]?.fields.find((item) => item.key === wrapper.dataset.field);
    if (field && hasCounter(field)) {
      updateCounter(wrapper, field);
      if (charCount(field, event.target.value) > field.maxLength) {
        setFieldError(wrapper, `Máximo ${field.maxLength} caracteres. Elimina ${charCount(field, event.target.value) - field.maxLength}.`);
      }
    }
  });

  /* Validación en línea: al salir de un campo se revisa solo ese campo. */
  $("#fields").addEventListener("focusout", (event) => {
    const wrapper = event.target.closest?.("[data-field]");
    const resource = state.formRes;
    if (!wrapper || !resource || !$("#form").contains(event.target)) return;
    if (event.relatedTarget && event.relatedTarget.closest?.("#sh-cancel, #sh-close")) return;

    const model = RESOURCES[resource];
    const data = serialize(resource, readForm($("#form"), model));
    const error = validateRecord(resource, data).find((item) => item.key === wrapper.dataset.field);
    setFieldError(wrapper, error ? error.message : "");
  });
}
