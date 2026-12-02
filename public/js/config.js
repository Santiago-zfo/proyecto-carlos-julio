/* Configuración global.
   Si la página se sirve desde json-server (puerto 3000) usa su mismo origen. */
export const API_BASE = location.port === "3000" ? location.origin : "http://localhost:3000";
export const NOTA_APRUEBA = 3;
export const TOAST_MS = 4200;
