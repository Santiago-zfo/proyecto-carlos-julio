/* Se ejecuta de forma síncrona en el <head>, antes de pintar la página, para aplicar el tema sin parpadeo. */
(function () {
  var t = null;
  try { t = localStorage.getItem("tema"); } catch (e) { /* sin acceso a localStorage */ }
  if (t !== "dark" && t !== "light") t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", t);
})();
