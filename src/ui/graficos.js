/** Gráficos em SVG e HTML, sem biblioteca externa. */
import { CIDADES } from "../dados/cidades.js";
import { ui } from "../dados/estado.js";
import { MALHA } from "../dados/malha.js";
import { filiaisArmazem } from "../dominio/consultas.js";
import { esc } from "./componentes.js";
import { numero, toneladas } from "../util/formato.js";

export const COR = { Granel: "#35619E", Bag: "#8CB12C" };
export const legenda = () => `<div class="leg"><span><i style="background:${COR.Granel}"></i>Granel</span><span><i style="background:${COR.Bag}"></i>Bag</span></div>`;
export const comDica = linhas => `data-dica="${esc(JSON.stringify(linhas))}" tabindex="0"`;
export function escala(max) {
  const b = 10 ** Math.floor(Math.log10(max || 1)), p = [.25, .5, 1, 2, 2.5].map(x => x * b).find(x => max / x <= 4) || b * 2.5;
  return { passo: p, topo: Math.ceil((max || 1) / p) * p };
}
export function colunas(dados) {
  const { passo, topo } = escala(Math.max(...dados.map(d => d.Granel + d.Bag)) / 1000), W = 640, H = 250, E = 48, B = 28, T = 22, ph = H - B - T;
  const bw = (W - E) / dados.length, y = v => T + ph - v / topo * ph, lin = [];
  for (let v = 0; v <= topo; v += passo) lin.push(`<line x1="${E}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#E3E8F0"/><text x="${E - 8}" y="${y(v) + 4}" text-anchor="end">${numero(v)}</text>`);
  return `<div class="rolagem"><svg viewBox="0 0 ${W} ${H}" class="graf" role="img" aria-label="Toneladas expedidas por mês">${lin.join("")}${dados.map((d, i) => {
    const cx = E + bw * i + bw / 2, g = d.Granel / 1000, b = d.Bag / 1000, yg = y(g), yt = y(g + b), gap = g && b ? 2 : 0, w = 24, hb = Math.max(0, yg - gap - yt), r = Math.min(4, hb / 2);
    return `<g class="alvo" ${comDica([d.rot, ["Granel", numero(g) + " t", COR.Granel], ["Bag", numero(b) + " t", COR.Bag], ["Total", numero(g + b) + " t"]])}><rect x="${cx - bw / 2}" y="${T}" width="${bw}" height="${ph}" fill="transparent"/><rect x="${cx - w / 2}" y="${yg}" width="${w}" height="${T + ph - yg}" fill="${COR.Granel}"/>${hb ? `<path d="M${cx - w / 2} ${yg - gap}v${-(hb - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${hb - r}z" fill="${COR.Bag}"/>` : ""}<text x="${cx}" y="${yt - 7}" text-anchor="middle" class="forte">${numero(g + b)}</text></g><text x="${cx}" y="${H - 8}" text-anchor="middle">${d.rot}</text>`;
  }).join("")}</svg></div>`;
}
export function barrasEstoque(linhas) {
  const max = Math.max(1, ...linhas.map(l => l.kg));
  return `<div class="barras">${linhas.map(l => `<div class="barra" ${comDica([l.nome, ["Disponível", toneladas(l.disp, 1), COR.Granel], ["Reservado", toneladas(l.reservado, 1), "#A9BEDB"], ["Contabilizado", toneladas(l.kg, 1)]])}><span>${esc(l.sigla)}</span><div><i style="width:${Math.max(0, l.disp) / max * 100}%;background:${COR.Granel}"></i>${l.reservado ? `<i style="width:${l.reservado / max * 100}%;background:#A9BEDB"></i>` : ""}</div><b>${toneladas(l.kg)}</b></div>`).join("")}</div>
  <div class="leg"><span><i style="background:${COR.Granel}"></i>Disponível</span><span><i style="background:#A9BEDB"></i>Reservado</span></div>`;
}
export function mapa(cidades) {
  const W = 620, H = 700, lon0 = -55.4, lat0 = -22.35, k = H / 8.4, cx = Math.cos(27 * Math.PI / 180), X = lo => (lo - lon0) * cx * k, Y = la => (lat0 - la) * k;
  const cam = Object.entries(MALHA).map(([uf, g]) => `<path d="${g.features.map(f => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).map(pl => pl.map(an => "M" + an.map(([a, b]) => X(a).toFixed(1) + " " + Y(b).toFixed(1)).join("L") + "Z").join("")).join("")).join("")}"/>`).join("");
  const max = Math.max(1, ...cidades.map(c => c.kg));
  return `<svg viewBox="0 0 ${W} ${H}" class="mapa" role="img" aria-label="Mapa de toneladas expedidas por cidade"><g class="terra">${cam}</g>
    <g class="uf"><text x="${X(-51.6)}" y="${Y(-24.45)}">Paraná</text><text x="${X(-49.95)}" y="${Y(-26.85)}">Santa Catarina</text><text x="${X(-54.2)}" y="${Y(-29.1)}">Rio Grande do Sul</text></g>
    ${cidades.map(c => { const q = CIDADES.find(x => x.id === c.id); return q ? `<circle class="bolha" cx="${X(q.lon)}" cy="${Y(q.lat)}" r="${(5 + Math.sqrt(c.kg / max) * 25).toFixed(1)}" ${comDica([c.id, ["Expedido", toneladas(c.kg, 1)], ["Cargas", numero(c.n)], ["Participação", numero(c.p, 1) + "%"]])}/>` : ""; }).join("")}
    ${filiaisArmazem().filter(f => !ui.filial || f.id === ui.filial).map(f => { const q = CIDADES.find(x => x.id === f.cidade); return q ? `<g pointer-events="none"><rect x="${X(q.lon) - 6}" y="${Y(q.lat) - 6}" width="12" height="12" rx="2" fill="#A4CB3A" stroke="#182C48" stroke-width="2"/></g>` : ""; }).join("")}
    ${cidades.slice(0, 6).map(c => { const q = CIDADES.find(x => x.id === c.id); if (!q) return ""; const r = 5 + Math.sqrt(c.kg / max) * 25; return `<text class="rot" pointer-events="none" x="${X(q.lon)}" y="${Y(q.lat) - r - 6}" text-anchor="middle">${esc(q.nome)}</text>`; }).join("")}</svg>
    <div class="leg"><span><i class="bola"></i>Tamanho do círculo = toneladas expedidas</span><span><i style="background:#A4CB3A;outline:2px solid #182C48"></i>Armazém</span></div>`;
}
