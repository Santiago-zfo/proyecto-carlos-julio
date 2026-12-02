/* Recarga los datos y vuelve a dibujar la pantalla */
import { load } from "../data/store.js";
import { render } from "./render.js";

export async function refresh() {
  await load();
  render();
}
