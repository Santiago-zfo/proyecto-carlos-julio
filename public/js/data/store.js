/* Carga los datos de json-server al estado compartido. */
import { state } from "../core/state.js";
import { api } from "./api.js";
import { RES } from "./schema.js";

export async function load() {
  const results = await Promise.allSettled(RES.map((resource) => api(`/${resource}`)));

  let online = false;
  results.forEach((result, index) => {
    const resource = RES[index];
    if (result.status === "fulfilled") {
      state.db[resource] = Array.isArray(result.value) ? result.value : [];
      online = true;
    } else {
      state.db[resource] = state.db[resource] || [];
    }
  });

  state.online = online;
  return state.db;
}
