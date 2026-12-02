/* Dibuja menú, tabla y avisos según el estado actual */
import { state } from "../core/state.js";
import { $, esc } from "../core/utils.js";
import { API_BASE } from "../config.js";
import { S, RES } from "../data/schema.js";

export const empties = () => state.db.programas.filter((p) => !p.nombre && !p.codigo);

export function render() {
  const { db, cur, q, online } = state;
  const s = S[cur];
  $("#title").textContent = s.label;
  $("#sub").textContent = s.sub;
  $("#add").disabled = !online;
  $("#nav").innerHTML = RES.map((r) => `<button type="button" data-r="${r}" class="${r === cur ? "on" : ""}">${S[r].label}<span class="n">${db[r].length}</span></button>`).join("");

  const rows = db[cur].map((r) => ({ r, cells: s.c.map(([, fn]) => fn(r)) }));
  const list = q ? rows.filter((x) => (x.r.id + " " + x.cells.join(" ")).replace(/<[^>]+>/g, "").toLowerCase().includes(q)) : rows;
  $("#count").textContent = `${list.length} de ${rows.length} registros`;
  $("#th").innerHTML = `<tr><th>ID</th>${s.c.map(([l]) => `<th>${l}</th>`).join("")}<th></th></tr>`;
  $("#tb").innerHTML = list.length
    ? list.map(({ r, cells }) => `<tr data-id="${esc(r.id)}"><td class="id" data-l="ID" title="${esc(r.id)}">${esc(r.id)}</td>${cells.map((c, i) => `<td data-l="${s.c[i][0]}">${c || "—"}</td>`).join("")}<td class="act"><button type="button" class="btn sm" data-a="e">Editar</button><button type="button" class="btn sm del" data-a="d">Eliminar</button></td></tr>`).join("")
    : `<tr><td class="empty" colspan="${s.c.length + 2}">${q ? "Ningún registro coincide con la búsqueda." : online ? `Aún no hay ${s.label.toLowerCase()}. Usa «Nuevo registro» para crear el primero.` : "Sin datos: el servidor no responde."}</td></tr>`;

  let n = "";
  if (!online) n = `<div class="note bad"><span>No hay conexión con json-server en <code>${esc(API_BASE)}</code>. Ejecuta <code>npm start</code> en la carpeta del proyecto.</span><button type="button" class="btn sm" data-a="retry">Reintentar</button></div>`;
  else if (cur === "programas" && empties().length) n = `<div class="note"><span>Hay ${empties().length} programas vacíos (solo tienen ID).</span><button type="button" class="btn sm" data-a="clean">Eliminar vacíos</button></div>`;
  $("#notice").innerHTML = n;
}
