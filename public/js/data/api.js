/* Capa de acceso a datos: único lugar que habla con json-server */
import { API_BASE } from "../config.js";

export const api = (path, opt = {}) =>
  fetch(API_BASE + path, { headers: { "Content-Type": "application/json" }, ...opt }).then((r) => {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  });
