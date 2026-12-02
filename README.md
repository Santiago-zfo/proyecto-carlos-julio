# Panel Académico · Proyecto Carlos Julio

Panel académico para administrar **programas, aprendices, instructores, cursos, matrículas y calificaciones**. Está construido con **HTML, CSS y JavaScript puros** (sin frameworks), usa **json-server** como API local y guarda todo en `data/message.json`.

La interfaz incluye un tablero de resumen, tablas con búsqueda y filtros, un formulario lateral para crear/editar, validaciones, borrado en cascada, modo claro/oscuro y diseño adaptable a móvil.

## Características

- **Resumen general** con indicadores, promedio de notas y actividad reciente.
- **Menú lateral plegable**: oculta todo el panel horizontalmente y pliega cada grupo (General, Académico, Personas). Se recuerdan ambas preferencias.
- **CRUD completo** de los seis módulos, con formularios guiados y validación en línea.
- **Búsqueda instantánea** y filtros por estado o resultado.
- **Borrado seguro**: confirma y avisa qué registros relacionados se eliminarán en cascada.
- **Modo claro / oscuro** con preferencia guardada.
- **Diseño responsive**: barra lateral deslizante, tablas convertidas en tarjetas y formulario a pantalla completa en móvil.
- **Accesibilidad**: foco visible, etiquetas, `aria-*`, notificaciones anunciadas y atajos de teclado.

## Estructura por capas

```
proyecto-carlos-julio/
├── data/
│   └── message.json            Base de datos local (la edita json-server)
├── docs/
│   └── img/                    Capturas de la evidencia cliente + servidor
├── public/                     Frontend estático
│   ├── index.html              Estructura base de la aplicación
│   ├── css/
│   │   ├── themes.css          1. Tokens de diseño: colores, sombras, temas
│   │   ├── base.css            2. Reset, tipografía y accesibilidad
│   │   ├── layout.css          3. Estructura: sidebar, cabecera, búsqueda
│   │   ├── components.css      4. Botones, tarjetas, tabla, formulario, toasts
│   │   └── responsive.css      5. Adaptación a tablet y móvil
│   └── js/
│       ├── main.js             Punto de entrada
│       ├── config.js           URL de la API y constantes
│       ├── theme-init.js       Aplica el tema antes de pintar (sin parpadeo)
│       ├── core/               Capa base (sin dependencias de otras capas)
│       │   ├── state.js          Estado compartido
│       │   └── utils.js          Utilidades puras (escape, fechas, formato)
│       ├── data/               Capa de datos
│       │   ├── api.js            Cliente HTTP: único lugar que habla con json-server
│       │   ├── schema.js         Modelo declarativo: columnas, campos, filtros
│       │   ├── helpers.js        Lectura de relaciones (por id, nombres)
│       │   └── store.js          Carga los datos al estado
│       ├── domain/             Capa de reglas de negocio
│       │   ├── records.js        Crear, actualizar, eliminar y serializar
│       │   ├── relations.js      Dependencias y borrado en cascada
│       │   └── validations.js    Validación de formularios
│       └── ui/                 Capa de presentación
│           ├── render.js         Orquesta cabecera, avisos y contenido
│           ├── nav.js            Menú lateral y estado de conexión
│           ├── sidebar.js        Plegado horizontal del menú y cajón móvil
│           ├── dashboard.js      Vista de resumen
│           ├── table.js          Tabla, filtros y estados vacíos
│           ├── form.js           Panel de crear / editar
│           ├── delete.js         Confirmación y borrado
│           ├── events.js         Navegación, búsqueda y atajos
│           ├── theme.js          Modo claro / oscuro
│           ├── toast.js          Notificaciones
│           ├── format.js         Insignias, avatares y celdas
│           ├── icons.js          Iconos SVG
│           └── refresh.js        Recargar datos + redibujar
├── server.mjs                  Servidor de pruebas con log de peticiones (npm run start:logs)
├── package.json
└── README.md
```

Las dependencias van de arriba hacia abajo: `ui` → `domain` → `data` → `core`. Las capas inferiores nunca importan de las superiores.

## Requisitos

| Herramienta | Versión | Comprobar con |
| --- | --- | --- |
| [Node.js](https://nodejs.org/) | 18 o superior | `node -v` |
| npm (incluido con Node.js) | 9 o superior | `npm -v` |
| Navegador moderno | Chrome, Edge, Firefox o Safari actual | — |

No necesitas instalar json-server por separado: se instala como dependencia del proyecto.

## Inicio rápido

```bash
git clone <url-del-repositorio>   # o descomprime el .zip
cd proyecto-carlos-julio
npm install                       # solo la primera vez
npm start                         # levanta servidor + cliente
```

Luego abre **http://localhost:3000** en el navegador. Para detener el servidor, pulsa `Ctrl + C` en la terminal.

## Paso a paso

### 1. Instalar las dependencias (una sola vez)

Desde la carpeta del proyecto:

```bash
npm install
```

Esto crea la carpeta `node_modules/` con **json-server** (`1.0.0-beta.15`). Repite el comando solo si cambia `package.json`.

### 2. Levantar el servidor de pruebas (API)

```bash
npm start
```

Este script ejecuta `json-server data/message.json --port 3000 --static public`, que hace dos cosas a la vez:

- Expone la **API REST** a partir de `data/message.json`.
- Sirve el **cliente** (la carpeta `public/`) como archivos estáticos.

Si todo va bien, la terminal muestra algo como:

```
JSON Server started on PORT :3000
Watching data/message.json...
```

Déjala abierta mientras uses la aplicación.

> **¿Quieres ver cada petición del cliente en la consola?** `npm start` solo muestra el arranque. Usa `npm run start:logs`: levanta el mismo servidor y la misma API, pero imprime una línea por cada petición HTTP (ver [Evidencia](#evidencia-cliente-y-servidor-en-ejecución-simultánea)).

### 3. Ejecutar el cliente

Abre **http://localhost:3000** en el navegador. El servidor ya entrega el cliente, así que no hay que levantar nada más. Verás el tablero de resumen y el menú lateral con los seis módulos.

> **No abras `public/index.html` con doble clic** (`file://`): el código usa módulos de JavaScript (`type="module"`), que solo funcionan servidos por HTTP.

### 4. Comprobar que la API responde

Con el servidor activo, estas URL deben devolver datos en JSON:

| Recurso | URL |
| --- | --- |
| Programas | http://localhost:3000/programas |
| Aprendices | http://localhost:3000/aprendices |
| Instructores | http://localhost:3000/instructores |
| Cursos | http://localhost:3000/cursos |
| Matrículas | http://localhost:3000/matriculas |
| Calificaciones | http://localhost:3000/calificaciones |

O desde la terminal:

```bash
curl http://localhost:3000/programas
```

## Evidencia: cliente y servidor en ejecución simultánea

Las capturas muestran las dos capas funcionando a la vez: a la **izquierda**, el cliente en el navegador (`http://localhost:3000`); a la **derecha**, la consola del servidor con el registro de actividad. Cada línea del log tiene el formato:

```
[hora] MÉTODO  /ruta  estado  duración
```

Para reproducirlo en tu equipo, abre la terminal en la carpeta del proyecto y ejecuta:

```bash
npm run start:logs
```

Después abre http://localhost:3000 y usa la aplicación con la consola a la vista.

> **¿Por qué no `npm start`?** La línea de comandos de json-server tiene desactivado el registro de peticiones, así que `npm start` solo imprime el arranque. `npm run start:logs` ejecuta `server.mjs`, que levanta la misma API y los mismos archivos estáticos (`data/message.json` y `public/`) pero registra cada petición. El cliente no cambia.

**Cómo leer el log**

| Verbo | Qué hace el cliente | Estado esperado |
| --- | --- | --- |
| `GET` | Descarga la aplicación y consulta registros | `200` |
| `POST` | Crea un registro nuevo | `201` |
| `PATCH` | Modifica campos de un registro existente | `200` |
| `DELETE` | Elimina un registro | `200` |

### 1. Carga inicial (`GET`)

![Cliente en el navegador y log del servidor durante la carga inicial](docs/img/01-carga-inicial.png)

Al abrir la página, el navegador descarga `index.html`, los estilos (`/css/*`) y los módulos de JavaScript (`/js/*`). Después el cliente consulta las **seis colecciones** (`/programas`, `/aprendices`, `/instructores`, `/cursos`, `/matriculas` y `/calificaciones`) y con ellas dibuja el tablero. El indicador **Conectado** de la barra lateral confirma que la API respondió.

### 2. Crear un registro (`POST`)

![Creación de un programa en el cliente y su POST en el log del servidor](docs/img/02-crear-registro.png)

Al guardar el formulario *Nuevo programa*, el servidor registra `POST /programas` con estado `201` (creado). Enseguida el cliente vuelve a pedir las seis colecciones para refrescar la vista: la fila nueva aparece en la tabla y se muestra el aviso «Registro creado».

### 3. Editar un registro (`PATCH`)

![Edición de un programa en el cliente y su PATCH en el log del servidor](docs/img/03-editar-registro.png)

Al guardar los cambios, el servidor registra `PATCH /programas/<id>` con estado `200`, seguido de la recarga de las seis colecciones. La tabla muestra el nombre actualizado y el aviso «Cambios guardados».

### 4. Eliminar un registro (`DELETE`)

![Eliminación de un programa en el cliente y su DELETE en el log del servidor](docs/img/04-eliminar-registro.png)

Tras confirmar el diálogo de borrado, el servidor registra `DELETE /programas/<id>` con estado `200`, y de nuevo el cliente recarga las colecciones. La tabla vuelve a tener 3 programas y aparece el aviso «Registro eliminado».

> Las horas de cada línea del log coinciden con el momento de cada acción en el navegador: una acción en el cliente produce de inmediato su petición en el servidor, y cada escritura (`POST`, `PATCH`, `DELETE`) va seguida de seis `GET` para sincronizar la vista.

## Endpoints de la API

json-server genera el CRUD de cada colección automáticamente:

| Método | Ruta | Acción |
| --- | --- | --- |
| `GET` | `/cursos` | Listar todos los registros |
| `GET` | `/cursos/1` | Obtener un registro por `id` |
| `POST` | `/cursos` | Crear un registro (el `id` se genera solo) |
| `PUT` | `/cursos/1` | Reemplazar un registro completo |
| `PATCH` | `/cursos/1` | Modificar campos de un registro |
| `DELETE` | `/cursos/1` | Eliminar un registro |

Ejemplo de creación con `curl`:

```bash
curl -X POST http://localhost:3000/programas \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Programa de prueba","codigo":"PRU","nivel":"Técnico","duracion":12,"estado":true}'
```

## Opciones de ejecución

### Cambiar el puerto

Si el puerto 3000 está ocupado, puedes lanzar json-server con otro:

```bash
npx json-server data/message.json --port 3001 --static public
```

> **Ojo:** `public/js/config.js` solo reconoce el puerto `3000` como "mismo origen". En cualquier otro puerto, el cliente buscará la API en `http://localhost:3000`. Si cambias el puerto de la API, edita `API_BASE` en ese archivo.

### Cliente y servidor por separado

Útil para probar el cliente con otro servidor estático (por ejemplo, Live Server de VS Code). json-server tiene CORS habilitado, así que funciona sin configuración extra.

**Terminal 1: API (puerto 3000)**

```bash
npm start
```

**Terminal 2: cliente (puerto 5500)**

```bash
python3 -m http.server 5500 --directory public
# o, con Node:
npx serve public -l 5500
```

Abre http://localhost:5500. El cliente se conectará a la API en `http://localhost:3000`.

## Datos de prueba

- Los datos viven en `data/message.json`, con registros de ejemplo en las seis colecciones.
- **Todo cambio hecho desde la interfaz (o con `POST`/`PUT`/`PATCH`/`DELETE`) se escribe directamente en ese archivo.**
- Para volver a los datos originales:

```bash
git checkout -- data/message.json
```

- Si prefieres no modificar el archivo original, trabaja con una copia:

```bash
cp data/message.json data/prueba.json
npx json-server data/prueba.json --port 3000 --static public
```

## Solución de problemas

| Problema | Causa probable | Solución |
| --- | --- | --- |
| `node: command not found` o `npm: command not found` | Node.js no está instalado | Instálalo desde [nodejs.org](https://nodejs.org/) y reabre la terminal |
| `json-server: not found` o `Cannot find module` | Faltan las dependencias | Ejecuta `npm install` |
| `EADDRINUSE: address already in use :::3000` | Otro proceso usa el puerto 3000 | Cierra ese proceso o usa otro puerto (ver *Cambiar el puerto*) |
| La página queda en blanco o sin estilos | Abriste `index.html` con doble clic | Entra por http://localhost:3000 |
| Aviso de conexión con botón **Reintentar** en la app | json-server no está corriendo | Ejecuta `npm start` y pulsa **Reintentar** |
| Los datos aparecen vacíos o la API falla | `data/message.json` quedó editado con errores | Restaura con `git checkout -- data/message.json` |
| La consola no muestra las peticiones del navegador | `npm start` no imprime peticiones | Usa `npm run start:logs` |
| Las fuentes se ven distintas | Sin internet no cargan las de Google Fonts | La app funciona igual con las tipografías del sistema |

## Atajos de teclado

| Atajo | Acción |
| --- | --- |
| `/` o `Ctrl/Cmd + K` | Enfocar la búsqueda de la sección actual |
| `Esc` | Cerrar el panel lateral, el menú o el diálogo |

## Modo oscuro

El botón de la luna/sol en la cabecera alterna entre los dos temas. La primera vez se usa la preferencia del sistema; después se recuerda la elección. Para cambiar la paleta, edita solo `public/css/themes.css`.

## Cómo agregar una sección nueva

1. Declara la colección en `data/message.json`.
2. Añádela en `public/js/data/schema.js` con sus `columns`, `fields`, `filterOf` y agrega la clave a `NAV_GROUPS`.
3. Si tiene dependencias, decláralas en `public/js/domain/relations.js`.

La capa de interfaz, los formularios, las validaciones y la tabla se generan automáticamente a partir de ese modelo.

## Nota sobre la API

`public/js/config.js` usa el mismo origen cuando la página se sirve en el puerto 3000 (json-server) y `http://localhost:3000` en cualquier otro caso. Si json-server no responde, la aplicación muestra un aviso con un botón para reintentar.