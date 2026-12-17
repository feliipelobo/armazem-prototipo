/** Peças de interface reutilizadas em todas as telas. */
import { filtro, ui } from "../dados/estado.js";
import { achar } from "../dominio/consultas.js";
import { numero } from "../util/formato.js";

export const $ = (s, r = document) => r.querySelector(s);
export const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const selo = (t, tom = "") => `<span class="selo ${tom}">${esc(t)}</span>`;
export const botao = (t, acao, id = "", cls = "") => `<button type="button" class="bt ${cls}" data-acao="${acao}" data-id="${esc(id)}">${t}</button>`;
export const corProd = id => { const c = achar("produtos", id)?.cor; return /^#[0-9a-f]{6}$/i.test(c) ? c : "#35619E"; };
export const produto = (id, emb) => `<span class="prod"><i style="background:${corProd(id)}"></i>${esc(achar("produtos", id)?.sigla || "—")}${emb ? ` <small>${esc(emb)}</small>` : ""}</span>`;
export const cabeca = (titulo, meta, acoes = "") => `<header class="cab"><div>${ui.trilha ? `<p class="trilha">${ui.trilha}</p>` : ""}<h1>${titulo}</h1>${meta ? `<p class="meta">${meta}</p>` : ""}</div><div class="acoes">${acoes}</div></header>`;
export const vazio = (t, acao = "") => `<div class="vazio"><p>${t}</p>${acao}</div>`;
export const opcoes = (lista, sel, primeiro) => (primeiro !== undefined ? `<option value="">${esc(primeiro)}</option>` : "") +
  lista.map(o => `<option value="${esc(o.id ?? o)}"${String(o.id ?? o) === String(sel) ? " selected" : ""}>${esc(o.nome || o)}</option>`).join("");
export const selFiltro = (k, rot, lista, primeiro) => `<label class="flt"><span>${rot}</span><select id="f-${k}" data-filtro="${k}">${opcoes(lista, filtro(k), primeiro)}</select></label>`;
export const busca = (k, dica) => `<label class="flt busca"><span>Buscar</span><input type="search" id="f-${k}" data-filtro="${k}" value="${esc(filtro(k))}" placeholder="${esc(dica)}" autocomplete="off"></label>`;
export const casa = (termo, ...v) => { const n = t => String(t ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); return !termo || n(v.join(" ")).includes(n(termo)); };

/**
 * Tabela que vira lista de fichas no celular.
 * @param {{titulo: string, celula: (linha: any) => string, numerico?: boolean, classe?: string}[]} cols
 */
export function tabela(id, cols, linhas, { limite = 25, semDados = "Nenhum registro encontrado.", rodape = "" } = {}) {
  if (!linhas.length) return vazio(semDados);
  const max = limite + (ui.mais[id] || 0);
  return `<div class="rolagem"><table class="tab"><thead><tr>${cols.map(c => `<th class="${c.numerico ? "n" : ""}">${c.titulo}</th>`).join("")}</tr></thead><tbody>${
    linhas.slice(0, max).map(l => `<tr>${cols.map(c => `<td class="${c.numerico ? "n" : ""} ${c.classe || ""}" data-l="${c.titulo}">${c.celula(l)}</td>`).join("")}</tr>`).join("")
  }</tbody>${rodape}</table></div>${linhas.length > max ? `<div class="mais"><span>Mostrando ${max} de ${numero(linhas.length)}</span>${botao("Mostrar mais", "mais", id, "leve")}</div>` : ""}`;
}

export function aviso(t, tom = "") {
  const d = document.createElement("div"); d.className = "aviso " + tom; d.textContent = t;
  $("#avisos").append(d); setTimeout(() => d.remove(), 4200);
}

export const ST_NAVIO = { esperado: ["Esperado", ""], descarga: ["Em descarga", "azul"], concluido: ["Concluído", "verde"] };
export const TOM_ETAPA = { programado: "", patio: "ambar", carregando: "azul", expedido: "verde" };
export const TOM_CANAL = { Verde: "verde", Amarelo: "ambar", Vermelho: "verm" };
export const placa = id => { const v = achar("veiculos", id); return v ? `<b class="placa">${esc(v.nome)}</b>` : "—"; };
export const motorista = id => esc(achar("veiculos", id)?.motorista || "—");
