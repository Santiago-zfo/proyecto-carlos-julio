# Proyecto Carlos Julio

Panel académico (programas, aprendices, instructores, cursos, matrículas y calificaciones) hecho con **HTML, CSS y JavaScript** puros, usando **json-server** como API y base de datos local. Incluye **modo claro y oscuro**.

## Estructura por capas

```
proyecto-carlos-julio/
├── data/
│   └── message.json          Base de datos (la edita json-server)
├── public/                   Frontend estático
│   ├── index.html
│   ├── css/
│   │   ├── themes.css        1. Variables de color: tema claro y oscuro
│   │   ├── base.css          2. Reset, tipografía, accesibilidad
│   │   ├── layout.css        3. Estructura: sidebar, cabecera, búsqueda
│   │   ├── components.css    4. Botones, tabla, formulario, diálogo, toasts
│   │   └── responsive.css    5. Adaptación a móvil
│   └── js/
│       ├── main.js           Punto de entrada
│       ├── config.js         URL de la API y constantes
│       ├── theme-init.js     Aplica el tema antes de pintar (sin parpadeo)
│       ├── core/             Capa base
│       │   ├── state.js        Estado compartido
│       │   └── utils.js        Utilidades puras
│       ├── data/             Capa de datos
│       │   ├── api.js          Peticiones a json-server
│       │   ├── schema.js       Modelo: columnas, formularios, dependencias
│       │   ├── helpers.js      Lectura de datos relacionados
│       │   └── store.js        Carga de datos al estado
│       └── ui/               Capa de interfaz
│           ├── render.js       Dibuja menú, tabla y avisos
│           ├── form.js         Panel de crear / editar
│           ├── delete.js       Eliminar con cascada y confirmación
│           ├── events.js       Navegación, búsqueda, atajos
│           ├── theme.js        Botón de modo claro / oscuro
│           ├── toast.js        Notificaciones
│           └── refresh.js      Recargar datos + redibujar
├── package.json
└── README.md
```

Las dependencias van de arriba hacia abajo: `ui` → `data` → `core`. Las capas inferiores nunca importan de las superiores.

## Requisitos

- [Node.js](https://nodejs.org/)

## Instalación y ejecución

```bash
cd proyecto-carlos-julio
npm install
npm start
```

Abre **http://localhost:3000** en el navegador. (No abras `index.html` con doble clic: los módulos de JavaScript necesitan servirse por HTTP.)

## Modo oscuro

El botón de la luna/sol en la cabecera alterna entre los dos temas. La primera vez se usa la preferencia del sistema; después se recuerda tu elección. Para cambiar colores, edita solo `public/css/themes.css`.

## Cómo agregar una sección nueva

1. Declara el recurso en `data/message.json`.
2. Añádelo en `public/js/data/schema.js` (columnas `c`, campos `f` y, si aplica, dependencias en `DEP`).
