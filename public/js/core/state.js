/* Estado compartido de la aplicación (un único objeto para que todos los módulos vean los mismos valores) */
export const state = {
  db: {},               // datos cargados desde json-server, por recurso
  cur: "programas",     // sección activa
  q: "",                // texto de búsqueda
  editing: null,        // id del registro en edición (null = nuevo)
  online: false,        // ¿responde json-server?
  pending: [],          // registros pendientes de eliminar [[recurso, id], ...]
};
