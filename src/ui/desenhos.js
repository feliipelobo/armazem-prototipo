/** Desenhos técnicos: box de granel e navio em corte. */
import { db } from "../dados/estado.js";
import { corProd, esc } from "./componentes.js";

export function texturas() {
  // grãos: o mesmo pontilhado da marca, na cor de cada produto
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${db.produtos.map(p => `<pattern id="g-${esc(p.id)}" width="13" height="11" patternUnits="userSpaceOnUse"><rect width="13" height="11" fill="${corProd(p.id)}"/><circle cx="3" cy="3" r="1.7" fill="#fff" opacity=".3"/><circle cx="9.5" cy="8" r="2.1" fill="#fff" opacity=".2"/><circle cx="9" cy="2" r="1.1" fill="#000" opacity=".13"/></pattern>`).join("")}</defs></svg>`;
}
export function desenhoBox(produtoId, p) {
  const h = Math.max(0, Math.min(1, p)) * 92, b = 112, lado = h * .42;
  const monte = h ? `<path d="M9 ${b} V${b - lado} C50 ${b - lado - (h - lado) * .55} 72 ${b - h} 100 ${b - h} S150 ${b - lado - (h - lado) * .55} 191 ${b - lado} V${b} Z" fill="url(#g-${esc(produtoId)})"/>` : "";
  return `<svg viewBox="0 0 200 120" class="dbox" aria-hidden="true"><rect x="9" y="8" width="182" height="104" fill="#EEF2F8"/><path d="M9 34H191M9 60H191M9 86H191" stroke="#DBE2EC"/>${monte}<path d="M5 4V116H195V4" fill="none" stroke="#25446F" stroke-width="7" stroke-linejoin="round"/></svg>`;
}
export function desenhoNavio(poroes) {
  const x0 = 128, larg = 424, g = 8, w = (larg - g * (poroes.length - 1)) / Math.max(1, poroes.length);
  return `<svg viewBox="0 0 640 168" class="navio" aria-hidden="true">
    <path d="M44 66V24h52v42z" fill="#E9EEF5"/><path d="M38 24h64v-8H38z" fill="#2D5286"/><path d="M50 32h40v7H50z" fill="#25446F"/><path d="M50 46h40M50 55h40" stroke="#B9C7DA" stroke-width="3"/><path d="M58 16V2h16v14z" fill="#A4CB3A"/>
    <path d="M14 66H566L628 50C618 92 604 124 590 146H52C30 146 20 108 14 66Z" fill="#2D5286"/>
    <path d="M24 108 C28 128 36 146 52 146H590C598 134 606 121 612 108Z" fill="#8A3B36"/>
    ${poroes.map((p, i) => { const x = x0 + i * (w + g), h = 62 * Math.max(0, Math.min(1, p.p)); return `<rect x="${x}" y="72" width="${w}" height="62" rx="4" fill="#182C48"/>${h > 1 ? `<rect x="${x}" y="${134 - h}" width="${w}" height="${h}" rx="4" fill="url(#g-${esc(p.produtoId)})"/>` : ""}<rect x="${x + w * .12}" y="59" width="${w * .76}" height="7" fill="#BFCBDC"/>${i ? `<path d="M${x - g / 2} 66V26l${Math.min(w * .5, 60)} -12" fill="none" stroke="#C99A2E" stroke-width="4"/>` : ""}`; }).join("")}
    <path d="M0 142q20 -9 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0V168H0Z" fill="#BFE0F2"/><path d="M0 154q20 -7 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0V168H0Z" fill="#9CCBE4"/></svg>`;
}
