/* Estado compartido de la aplicación.
   Un único objeto para que todas las capas vean los mismos valores. */
export const state = {
  db: {},              // datos por recurso: { programas: [...], aprendices: [...] }
  cur: "resumen",      // sección activa ("resumen" o una clave de recurso)
  q: "",               // texto de búsqueda
  filter: "all",       // filtro de estado activo
  editing: null,       // id del registro en edición (null = nuevo)
  formRes: null,       // recurso que se está editando/creando
  online: false,       // ¿responde json-server?
  loading: true,       // ¿estamos cargando datos?
  pending: [],         // registros pendientes de eliminar: [[recurso, id], ...]
};
