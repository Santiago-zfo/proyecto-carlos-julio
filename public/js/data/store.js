/* Carga los datos de json-server al estado compartido */
import { state } from "../core/state.js";
import { api } from "./api.js";
import { RES } from "./schema.js";

export async function load() {
  try {
    const all = await Promise.all(RES.map((r) => api("/" + r)));
    RES.forEach((r, i) => (state.db[r] = Array.isArray(all[i]) ? all[i] : []));
    state.online = true;
  } catch {
    state.online = false;
    RES.forEach((r) => (state.db[r] ||= []));
  }
}
