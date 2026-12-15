/**
 * Runs before first paint. On a device that will get the WebGL layer it hides
 * the page, so the HTML never flashes before the canvas takes over, and on the
 * first visit of a session it raises the preloader. CSS failsafes on
 * `.gl-pending` and `.pre` show the page again if the scripts never start.
 * Keep the conditions the same as wantsGl() in engine.ts.
 */
export const GL_GATE = `try{var d=document.documentElement,s=sessionStorage;if(s.getItem("plain")!=="1"&&matchMedia("(hover: hover) and (pointer: fine)").matches&&matchMedia("(min-width: 64rem)").matches&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!matchMedia("(forced-colors: active)").matches){d.classList.add("gl-pending");if(!s.getItem("entered"))d.classList.add("pre")}}catch{}`;
