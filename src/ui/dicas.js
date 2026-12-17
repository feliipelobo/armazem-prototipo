import { $ } from "./componentes.js";

/* dica flutuante dos gráficos (mouse, toque e teclado) */
export function iniciarDicas() {
  const d = $("#dica");
  const mostra = (el, x, y) => {
    const l = JSON.parse(el.dataset.dica); d.replaceChildren();
    const t = document.createElement("strong"); t.textContent = l[0]; d.append(t);
    for (const [r, v, c] of l.slice(1)) { const p = document.createElement("p"), s = document.createElement("span"), b = document.createElement("b"); if (c) { const i = document.createElement("i"); i.style.background = c; s.append(i); } s.append(r); b.textContent = v; p.append(s, b); d.append(p); }
    d.hidden = false;
    d.style.left = Math.max(8, Math.min(innerWidth - d.offsetWidth - 8, x + 14)) + "px"; d.style.top = Math.max(8, y - d.offsetHeight - 12) + "px";
  };
  document.addEventListener("pointermove", ev => { const el = ev.target.closest?.("[data-dica]"); el ? mostra(el, ev.clientX, ev.clientY) : d.hidden = true; });
  document.addEventListener("focusin", ev => { const el = ev.target.closest?.("[data-dica]"); if (el && el.matches(":focus-visible")) { const r = el.getBoundingClientRect(); mostra(el, r.left + r.width / 2, r.top); } });
  document.addEventListener("focusout", () => d.hidden = true);
}
