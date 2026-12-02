/* Capa de acceso a datos: único lugar que habla con json-server. */
import { API_BASE } from "../config.js";

const TIMEOUT_MS = 10000;

export async function api(path, { method = "GET", body } = {}) {
  const options = { method };
  if (body !== undefined) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }

  /* Si el servidor no responde a tiempo se cancela, en vez de quedar cargando para siempre */
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(API_BASE + path, { ...options, signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`.trim());
    }

    const text = await response.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      throw new Error("La respuesta del servidor no es un JSON válido.");
    }
  } catch (error) {
    if (error.name === "AbortError") throw new Error("El servidor tardó demasiado en responder.");
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
