/* Servidor de pruebas con registro (log) de cada petición HTTP.

   Equivale a `json-server data/message.json --port 3000 --static public`
   (lo que ejecuta `npm start`), con una diferencia: la CLI de json-server no
   imprime las peticiones. Aquí se imprime una línea por cada petición que
   hace el cliente del navegador:

     [HH:MM:SS] MÉTODO /ruta  ESTADO  duración

   Uso: npm run start:logs */
import { createServer } from "node:http";
import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";
import { createApp } from "json-server/lib/app.js";
import { NormalizedAdapter } from "json-server/lib/adapters/normalized-adapter.js";

const FILE = "data/message.json";
const PORT = Number(process.env.PORT) || 3000;

const db = new Low(new NormalizedAdapter(new JSONFile(FILE)), {});
await db.read();
const app = createApp(db, { static: ["public"] });

/* Colores ANSI (solo si la salida es una terminal) */
const useColor = process.stdout.isTTY || process.env.FORCE_COLOR;
const paint = (code, text) => (useColor ? `\x1b[${code}m${text}\x1b[0m` : text);
const METHOD_COLOR = { GET: 32, POST: 33, PUT: 36, PATCH: 36, DELETE: 31 };
const statusColor = (s) => (s >= 500 ? 31 : s >= 400 ? 33 : s >= 300 ? 36 : 32);

function logRequest({ method, url }, res, startedAt) {
  const ms = Number(process.hrtime.bigint() - startedAt) / 1e6;
  const time = new Date().toLocaleTimeString("es-CO", { hour12: false });
  const verb = paint(METHOD_COLOR[method] ?? 37, method.padEnd(6));
  const status = paint(statusColor(res.statusCode), res.statusCode);
  console.log(`${paint(90, `[${time}]`)} ${verb} ${url}  ${status}  ${paint(90, `${ms.toFixed(0)}ms`)}`);
}

createServer()
  .on("request", (req, res) => {
    const startedAt = process.hrtime.bigint();
    /* Se copia method/url ahora: el enrutador reescribe req.url después. */
    const request = { method: req.method, url: req.url };
    res.on("finish", () => logRequest(request, res, startedAt));
    app.attach(req, res);
  })
  .listen(PORT, () => {
    console.log(paint(1, `JSON Server (con logs) iniciado en http://localhost:${PORT}`));
    console.log(paint(90, `Base de datos: ${FILE}`));
    console.log(paint(90, "Pulsa CTRL-C para detener\n"));
  });
