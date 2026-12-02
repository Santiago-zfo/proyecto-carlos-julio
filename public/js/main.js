/* Punto de entrada: conecta las capas y arranca la aplicación. */
import { initTheme } from "./ui/theme.js";
import { initForm } from "./ui/form.js";
import { initDelete } from "./ui/delete.js";
import { initEvents } from "./ui/events.js";
import { initSidebar } from "./ui/sidebar.js";
import { refresh } from "./ui/refresh.js";

initTheme();
initForm();
initDelete();
initSidebar();
initEvents();
refresh();
