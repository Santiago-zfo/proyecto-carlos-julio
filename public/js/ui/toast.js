/* Notificaciones temporales */
import { $ } from "../core/utils.js";

export function toast(msg, type = "") {
  const d = document.createElement("div");
  d.className = "toast " + type;
  d.textContent = msg;
  $("#toasts").appendChild(d);
  setTimeout(() => d.remove(), 3800);
}
