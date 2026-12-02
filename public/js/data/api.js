/* Capa de acceso a datos: único lugar que habla con json-server. */
import { API_BASE } from "../config.js";

export async function api(path, { method = "GET", body } = {}) {
  const options = { method };
  if (body !== undefined) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }

  const response = await fetch(API_BASE + path, options);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`.trim());
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}
