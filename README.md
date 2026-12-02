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
├── package.json
└── README.md
```

Las dependencias van de arriba hacia abajo: `ui` → `domain` → `data` → `core`. Las capas inferiores nunca importan de las superiores.

## Requisitos

- [Node.js](https://nodejs.org/) 18 o superior.

## Instalación y ejecución

```bash
cd proyecto-carlos-julio
npm install
npm start
```

Abre **http://localhost:3000** en el navegador.

> No abras `index.html` con doble clic: los módulos de JavaScript necesitan servirse por HTTP.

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
