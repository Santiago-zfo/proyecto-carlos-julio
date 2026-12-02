/* Recarga los datos y vuelve a dibujar la pantalla. */
import { state } from "../core/state.js";
import { load } from "../data/store.js";
import { render } from "./render.js";

export async function refresh({ skeleton = !state.online } = {}) {
  if (skeleton) {
    state.loading = true;
    render();
  }

  await load();
  state.loading = false;
  render();
}
