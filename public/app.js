/* Panel Académico — CRUD sobre json-server (los datos se guardan en message.json) */
const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const today = () => new Date().toISOString().slice(0, 10);
const fk = (v) => (/^\d+$/.test(v) ? Number(v) : v); // mantiene el formato de message.json: 1 → número, "abc" → texto

const base = location.port === "3000" ? location.origin : "http://localhost:3000";
let db = {}, cur = "programas", q = "", editing = null, online = false, pending = [];

const by = (r, id) => (db[r] || []).find((x) => String(x.id) === String(id));
const full = (p) => (p ? `${p.nombres || ""} ${p.apellidos || ""}`.trim() : null);
const matLabel = (m) => `${full(by("aprendices", m.aprendizId)) || "Aprendiz #" + m.aprendizId} — ${by("cursos", m.cursoId)?.nombre || "Curso #" + m.cursoId}`;
const bo = (v) => (v === undefined ? "—" : `<span class="b ${v === true ? "ok" : ""}">${v === true ? "Activo" : "Inactivo"}</span>`);
const st = (v) => (v ? `<span class="b ${["Activo", "Disponible", "Matriculado"].includes(v) ? "ok" : ""}">${esc(v)}</span>` : "—");
const t = (k) => (r) => esc(r[k]);

/* Esquema: columnas visibles (c), campos del formulario (f) y claves foráneas (fk) */
const S = {
  programas: {
    label: "Programas", one: "programa", sub: "Oferta de formación del centro",
    n: (r) => r.nombre || "registro vacío",
    c: [["Programa", (r) => (r.nombre ? `<b>${esc(r.nombre)}</b>` : `<span class="b">Registro vacío</span>`)], ["Código", t("codigo")], ["Nivel", t("nivel")], ["Duración", (r) => (r.duracion ? r.duracion + " meses" : "")], ["Estado", (r) => bo(r.estado)]],
    f: [
      { k: "nombre", l: "Nombre del programa", r: 1 },
      { k: "codigo", l: "Código", r: 1, u: 1 },
      { k: "nivel", l: "Nivel", t: "sel", o: ["Técnico", "Tecnólogo", "Profesional", "Especialización"] },
      { k: "duracion", l: "Duración (meses)", t: "number", r: 1, min: 1, d: 12 },
      { k: "estado", l: "Estado", t: "bool" },
    ],
  },
  aprendices: {
    label: "Aprendices", one: "aprendiz", sub: "Personas inscritas en formación",
    n: full,
    c: [["Documento", t("documento")], ["Nombre", (r) => `<b>${esc(full(r))}</b>`], ["Correo", t("correo")], ["Teléfono", t("telefono")], ["Ciudad", t("ciudad")], ["Estado", (r) => st(r.estado)]],
    f: [
      { k: "documento", l: "Documento", r: 1, u: 1 },
      { k: "nombres", l: "Nombres", r: 1 },
      { k: "apellidos", l: "Apellidos", r: 1 },
      { k: "correo", l: "Correo", t: "email", r: 1, u: 1 },
      { k: "telefono", l: "Teléfono", t: "tel", r: 1 },
      { k: "fechaNacimiento", l: "Fecha de nacimiento", t: "date", r: 1, d: "2003-01-01" },
      { k: "ciudad", l: "Ciudad", r: 1, d: "Neiva" },
      { k: "estado", l: "Estado", t: "sel", o: ["Activo", "Inactivo"] },
    ],
  },
  instructores: {
    label: "Instructores", one: "instructor", sub: "Equipo docente",
    n: full,
    c: [["Documento", t("documento")], ["Nombre", (r) => `<b>${esc(full(r))}</b>`], ["Especialidad", t("especialidad")], ["Correo", t("correo")], ["Estado", (r) => bo(r.estado)]],
    f: [
      { k: "documento", l: "Documento", r: 1, u: 1 },
      { k: "nombres", l: "Nombres", r: 1 },
      { k: "apellidos", l: "Apellidos", r: 1 },
      { k: "correo", l: "Correo", t: "email", r: 1, u: 1 },
      { k: "especialidad", l: "Especialidad", r: 1 },
      { k: "estado", l: "Estado", t: "bool" },
    ],
  },
  cursos: {
    label: "Cursos", one: "curso", sub: "Cursos y su instructor a cargo",
    n: (r) => r.nombre,
    c: [["Curso", (r) => `<b>${esc(r.nombre)}</b>`], ["Horas", t("horas")], ["Instructor", (r) => esc(full(by("instructores", r.instructorId)) || "Instructor #" + r.instructorId)], ["Especialidad", (r) => esc(by("instructores", r.instructorId)?.especialidad)], ["Estado", (r) => st(r.estado)]],
    f: [
      { k: "nombre", l: "Nombre del curso", r: 1 },
      { k: "descripcion", l: "Descripción", r: 1 },
      { k: "horas", l: "Horas", t: "number", r: 1, min: 1, d: 40 },
      { k: "instructorId", l: "Instructor", t: "sel", fk: 1, o: () => db.instructores.map((i) => [i.id, full(i)]) },
      { k: "estado", l: "Estado", t: "sel", o: ["Disponible", "No disponible"] },
    ],
  },
  matriculas: {
    label: "Matrículas", one: "matrícula", sub: "Aprendices inscritos en cada curso",
    n: matLabel,
    c: [["Aprendiz", (r) => `<b>${esc(full(by("aprendices", r.aprendizId)) || "Aprendiz #" + r.aprendizId)}</b>`], ["Curso", (r) => esc(by("cursos", r.cursoId)?.nombre || "Curso #" + r.cursoId)], ["Ciudad", (r) => esc(by("aprendices", r.aprendizId)?.ciudad)], ["Fecha", t("fechaMatricula")], ["Estado", (r) => st(r.estado)]],
    f: [
      { k: "aprendizId", l: "Aprendiz", t: "sel", fk: 1, o: () => db.aprendices.map((a) => [a.id, full(a)]) },
      { k: "cursoId", l: "Curso", t: "sel", fk: 1, o: () => db.cursos.map((c) => [c.id, c.nombre]) },
      { k: "fechaMatricula", l: "Fecha de matrícula", t: "date", r: 1, d: today() },
      { k: "estado", l: "Estado", t: "sel", o: ["Matriculado", "Retirado"] },
    ],
  },
  calificaciones: {
    label: "Calificaciones", one: "calificación", sub: "Notas por matrícula (aprueba desde 3.0)",
    n: (r) => `Nota ${r.nota} · ${by("matriculas", r.matriculaId) ? matLabel(by("matriculas", r.matriculaId)) : "matrícula #" + r.matriculaId}`,
    c: [["Aprendiz", (r) => { const m = by("matriculas", r.matriculaId); return `<b>${esc(m ? full(by("aprendices", m.aprendizId)) : "Desconocido")}</b>`; }], ["Curso", (r) => esc(by("cursos", by("matriculas", r.matriculaId)?.cursoId)?.nombre || "Desconocido")], ["Nota", t("nota")], ["Observación", t("observacion")], ["Resultado", (r) => `<span class="b ${Number(r.nota) >= 3 ? "ok" : "err"}">${Number(r.nota) >= 3 ? "Aprobado" : "Refuerzo"}</span>`], ["Fecha", t("fecha")]],
    f: [
      { k: "matriculaId", l: "Matrícula", t: "sel", fk: 1, o: () => db.matriculas.map((m) => [m.id, matLabel(m)]) },
      { k: "nota", l: "Nota (0.0 a 5.0)", t: "number", r: 1, min: 0, max: 5, step: "0.1", d: 3.5 },
      { k: "observacion", l: "Observación", r: 1 },
      { k: "fecha", l: "Fecha", t: "date", r: 1, d: today() },
    ],
  },
};
const RES = Object.keys(S);
/* Qué registros dependen de otro (se eliminan en cascada, con confirmación) */
const DEP = { aprendices: [["matriculas", "aprendizId"]], cursos: [["matriculas", "cursoId"]], instructores: [["cursos", "instructorId"]], matriculas: [["calificaciones", "matriculaId"]] };

/* ---------- API ---------- */
const api = (path, opt = {}) =>
  fetch(base + path, { headers: { "Content-Type": "application/json" }, ...opt }).then((r) => {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  });

async function load() {
  try {
    const all = await Promise.all(RES.map((r) => api("/" + r)));
    RES.forEach((r, i) => (db[r] = Array.isArray(all[i]) ? all[i] : []));
    online = true;
  } catch {
    online = false;
    RES.forEach((r) => (db[r] ||= []));
  }
  render();
}

/* ---------- Render ---------- */
const empties = () => db.programas.filter((p) => !p.nombre && !p.codigo);

function render() {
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
  if (!online) n = `<div class="note bad"><span>No hay conexión con json-server en <code>${esc(base)}</code>. Ejecuta <code>npm start</code> en la carpeta del proyecto.</span><button type="button" class="btn sm" data-a="retry">Reintentar</button></div>`;
  else if (cur === "programas" && empties().length) n = `<div class="note"><span>Hay ${empties().length} programas vacíos (solo tienen ID).</span><button type="button" class="btn sm" data-a="clean">Eliminar vacíos</button></div>`;
  $("#notice").innerHTML = n;
}

/* ---------- Formulario ---------- */
function fld(f, r) {
  const id = "f_" + f.k, v = r[f.k];
  let c;
  if (f.t === "bool" || f.t === "sel") {
    let o = f.t === "bool" ? [["true", "Activo"], ["false", "Inactivo"]] : typeof f.o === "function" ? f.o() : f.o.map((x) => [x, x]);
    const cv = String(f.t === "bool" ? v !== false : v ?? o[0]?.[0] ?? "");
    if (cv && !o.some((x) => String(x[0]) === cv)) o = [...o, [cv, cv]];
    c = `<select id="${id}" name="${f.k}">${o.map(([a, b]) => `<option value="${esc(a)}"${String(a) === cv ? " selected" : ""}>${esc(b)}</option>`).join("")}</select>`;
  } else {
    c = `<input id="${id}" name="${f.k}" type="${f.t || "text"}" value="${esc(v ?? f.d ?? "")}"${f.r ? " required" : ""}${f.min != null ? ` min="${f.min}"` : ""}${f.max != null ? ` max="${f.max}"` : ""}${f.step ? ` step="${f.step}"` : ""} />`;
  }
  return `<div class="fld"><label for="${id}">${f.l}</label>${c}</div>`;
}

function openSheet(id = null) {
  editing = id;
  const s = S[cur];
  $("#sh-title").textContent = id !== null ? `Editar ${s.one}` : `Nuevo registro de ${s.one}`;
  $("#fields").innerHTML = s.f.map((f) => fld(f, id !== null ? by(cur, id) || {} : {})).join("");
  document.body.classList.add("sheet-open");
  $("#sheet").setAttribute("aria-hidden", "false");
  setTimeout(() => $("#fields input,#fields select")?.focus(), 260);
}
function closeSheet() {
  document.body.classList.remove("sheet-open");
  $("#sheet").setAttribute("aria-hidden", "true");
  editing = null;
}

function toast(msg, type = "") {
  const d = document.createElement("div");
  d.className = "toast " + type; d.textContent = msg;
  $("#toasts").appendChild(d);
  setTimeout(() => d.remove(), 3800);
}

function validate(p) {
  const s = S[cur];
  for (const f of s.f) {
    const v = p[f.k];
    if (f.r && (v === "" || Number.isNaN(v))) return `Completa el campo «${f.l}».`;
    if (f.fk && v === "") return `No hay opciones en «${f.l}». Crea primero ese registro.`;
    if (f.u) {
      const dup = db[cur].find((x) => String(x.id) !== String(editing) && String(x[f.k] ?? "").toLowerCase() === String(v).toLowerCase());
      if (dup) return `Ya existe un registro con ${f.l.toLowerCase()} «${v}».`;
    }
  }
  if (cur === "matriculas" && p.estado === "Matriculado" && db.matriculas.some((m) => String(m.id) !== String(editing) && String(m.aprendizId) === String(p.aprendizId) && String(m.cursoId) === String(p.cursoId) && m.estado === "Matriculado"))
    return "Ese aprendiz ya está matriculado en ese curso.";
  return "";
}

$("#form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!e.target.reportValidity()) return;
  const fd = new FormData(e.target), p = {};
  for (const f of S[cur].f) {
    const v = fd.get(f.k) ?? "";
    p[f.k] = f.t === "number" ? Number(v) : f.t === "bool" ? v === "true" : f.fk ? fk(v) : String(v).trim();
  }
  const err = validate(p);
  if (err) return toast(err, "err");
  try {
    if (editing !== null) await api(`/${cur}/${encodeURIComponent(editing)}`, { method: "PATCH", body: JSON.stringify(p) });
    else await api(`/${cur}`, { method: "POST", body: JSON.stringify(p) });
    toast(editing !== null ? "Cambios guardados." : "Registro creado.");
    closeSheet();
    await load();
  } catch (x) {
    toast("No se pudo guardar (" + x.message + "). Revisa que json-server esté activo.", "err");
  }
});

/* ---------- Eliminar (con cascada) ---------- */
function cascade(res, id, out = []) {
  for (const [child, key] of DEP[res] || []) for (const r of db[child].filter((x) => String(x[key]) === String(id))) cascade(child, r.id, out);
  out.push([res, id]);
  return out;
}
function ask(title, text, items) {
  pending = items;
  $("#dlg-t").textContent = title;
  $("#dlg-p").textContent = text;
  $("#dlg").showModal();
}
function askDelete(id) {
  const s = S[cur], items = cascade(cur, id), sum = {};
  items.slice(0, -1).forEach(([r]) => (sum[r] = (sum[r] || 0) + 1));
  const extra = Object.entries(sum).map(([r, n]) => `${S[r].label}: ${n}`).join(", ");
  ask(`Eliminar ${s.one}`, `Se eliminará «${s.n(by(cur, id))}» de forma permanente.` + (extra ? ` También se eliminarán los registros que dependen de él (${extra}).` : ""), items);
}

$("#dlg-no").onclick = () => $("#dlg").close();
$("#dlg-ok").onclick = async () => {
  const items = pending;
  $("#dlg").close();
  try {
    for (const [r, id] of items) await api(`/${r}/${encodeURIComponent(id)}`, { method: "DELETE" });
    toast(items.length > 1 ? `${items.length} registros eliminados.` : "Registro eliminado.");
  } catch (x) {
    toast("No se pudo eliminar (" + x.message + ").", "err");
  }
  await load();
};

/* ---------- Eventos ---------- */
$("#nav").addEventListener("click", (e) => {
  const b = e.target.closest("[data-r]");
  if (!b) return;
  cur = b.dataset.r; q = ""; $("#q").value = "";
  document.body.classList.remove("nav-open");
  render();
});
$("#tb").addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]");
  if (!b) return;
  const id = b.closest("tr").dataset.id;
  if (b.dataset.a === "e") openSheet(id); else askDelete(id);
});
$("#notice").addEventListener("click", (e) => {
  if (e.target.closest("[data-a=retry]")) return load();
  if (e.target.closest("[data-a=clean]")) ask("Eliminar programas vacíos", `Se eliminarán ${empties().length} programas que solo tienen ID, sin ningún dato.`, empties().map((p) => ["programas", p.id]));
});
$("#add").onclick = () => openSheet();
$("#sh-close").onclick = $("#sh-cancel").onclick = closeSheet;
$("#scrim").onclick = () => { closeSheet(); document.body.classList.remove("nav-open"); };
$("#menu").onclick = () => document.body.classList.add("nav-open");
$("#q").addEventListener("input", (e) => { q = e.target.value.trim().toLowerCase(); render(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeSheet(); document.body.classList.remove("nav-open"); } });

load();