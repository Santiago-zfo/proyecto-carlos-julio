/* Operaciones de escritura sobre los recursos (casos de uso). */
import { api } from "../data/api.js";
import { RESOURCES } from "../data/schema.js";
import { fk } from "../core/utils.js";

/* Convierte los valores crudos del formulario al formato de message.json. */
export function serialize(resource, raw) {
  const data = {};
  for (const field of RESOURCES[resource].fields) {
    const value = raw[field.key];

    if (field.type === "switch") {
      data[field.key] = Boolean(value);
    } else if (field.type === "number") {
      data[field.key] = value === "" || value === null || value === undefined ? null : Number(value);
    } else if (field.fk) {
      data[field.key] = value === "" || value === null || value === undefined ? "" : fk(String(value));
    } else {
      let text = String(value ?? "").trim();
      /* En campos de una línea se colapsan los espacios repetidos */
      if (field.type !== "textarea") text = text.replace(/\s+/g, " ");
      if (field.transform === "upper") text = text.toUpperCase();
      if (field.transform === "lower") text = text.toLowerCase();
      data[field.key] = text;
    }
  }
  return data;
}

export async function saveRecord(resource, id, data) {
  if (id !== null && id !== undefined) {
    return api(`/${resource}/${encodeURIComponent(id)}`, { method: "PATCH", body: data });
  }
  return api(`/${resource}`, { method: "POST", body: data });
}

export async function deleteRecords(items) {
  for (const [resource, id] of items) {
    await api(`/${resource}/${encodeURIComponent(id)}`, { method: "DELETE" });
  }
}
