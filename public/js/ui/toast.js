/* Notificaciones temporales con icono, título y barra de progreso. */
import { $, esc } from "../core/utils.js";
import { TOAST_MS } from "../config.js";
import { icon } from "./icons.js";

const TOAST_ICON = { success: "check", danger: "alert", info: "info" };
const TOAST_TITLE = { success: "Listo", danger: "Algo salió mal", info: "Aviso" };

export function toast(message, type = "success", title = "") {
  const container = $("#toasts");
  if (!container) return;

  const element = document.createElement("div");
  element.className = `toast toast-${type}`;
  element.setAttribute("role", type === "danger" ? "alert" : "status");
  element.innerHTML = `
    <span class="toast-icon">${icon(TOAST_ICON[type] || "info")}</span>
    <div class="toast-body">
      <strong>${esc(title || TOAST_TITLE[type] || "Aviso")}</strong>
      <p>${esc(message)}</p>
    </div>
    <button type="button" class="toast-close" aria-label="Cerrar notificación">${icon("x")}</button>
    <span class="toast-progress" aria-hidden="true"></span>
  `;

  container.append(element);
  requestAnimationFrame(() => element.classList.add("is-in"));

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    element.classList.add("is-out");
    setTimeout(() => element.remove(), 240);
  };

  element.querySelector(".toast-close").addEventListener("click", close);
  setTimeout(close, TOAST_MS);
}
