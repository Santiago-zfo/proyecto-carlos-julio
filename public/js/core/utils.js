/* Utilidades puras, sin dependencias del resto de la app */
export const $ = (s) => document.querySelector(s);
export const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const today = () => new Date().toISOString().slice(0, 10);
export const fk = (v) => (/^\d+$/.test(v) ? Number(v) : v); // mantiene el formato de message.json: 1 → número, "abc" → texto
