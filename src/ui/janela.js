/** Janela modal e formulários. */
import { ErroRegra } from "../dominio/operacoes.js";
import { numero, quilos } from "../util/formato.js";
import { $, botao, esc, opcoes } from "./componentes.js";

let aoEnviar = null, aoMudar = null;

/**
 * @typedef {object} Campo
 * @property {string} chave        nome do campo
 * @property {string} rotulo
 * @property {"text"|"numero"|"select"|"date"|"datetime-local"|"color"} [tipo]
 * @property {Array|Function} [opcoes]  itens do select
 * @property {boolean} [obrigatorio]
 * @property {boolean} [inteiro]   ocupa a largura toda
 * @property {*} [padrao]
 * @property {string} [unidade]
 * @property {string} [dica]
 */

/** Abre a janela. `enviar` pode lançar ErroRegra: a mensagem aparece no formulário e o campo recebe o foco. */
export function janela({ titulo, sub = "", corpo, ok = "Salvar", enviar, mudar, larga, extra = "" }) {
  const j = $("#janela");
  aoEnviar = enviar || null; aoMudar = mudar || null;
  j.className = larga ? "larga" : "";
  j.innerHTML = `<form method="dialog" novalidate>
    <header><div><h2>${titulo}</h2>${sub ? `<p>${sub}</p>` : ""}</div><button type="button" class="fechar" data-acao="fechar" aria-label="Fechar">×</button></header>
    <div class="corpo">${corpo}<p class="erro" role="alert" hidden></p></div>
    <footer>${extra}<span></span>${botao(enviar ? "Cancelar" : "Fechar", "fechar", "", "leve")}${enviar ? `<button type="submit" class="bt forte">${ok}</button>` : ""}</footer></form>`;
  if (!j.open) j.showModal();
  mudar?.(valores());
  j.querySelector(".corpo :is(input:not([type=hidden]), select), footer .forte")?.focus();
}
export const fechar = () => { if ($("#janela").open) $("#janela").close(); };
export const valores = () => Object.fromEntries(new FormData($("#janela form")));
export const confirmar = (titulo, texto, ok, enviar) => janela({ titulo, corpo: `<p>${texto}</p>`, ok, enviar });

function mostrarErro(texto, campo) {
  const p = $("#janela .erro");
  p.textContent = texto; p.hidden = false;
  p.scrollIntoView({ block: "nearest" });
  if (campo) $(`#janela [name="${campo}"]`)?.focus();
}

/** @param {Campo[]} lista */
export function campos(lista, dados = {}) {
  return `<div class="grade">${lista.map(c => {
    const valor = dados[c.chave] ?? c.padrao ?? "", atributos = `id="c-${c.chave}" name="${c.chave}" ${c.obrigatorio ? "required" : ""}`;
    const itens = typeof c.opcoes === "function" ? c.opcoes() : c.opcoes;
    const entrada = c.tipo === "select"
      ? `<select ${atributos}>${opcoes(itens, valor, c.obrigatorio && valor ? undefined : "Selecione")}</select>`
      : `<input ${atributos} type="${c.tipo === "numero" ? "number" : c.tipo || "text"}" value="${esc(valor)}" ${c.tipo === "numero" ? `min="0" step="${c.passo || 1}" inputmode="decimal"` : ""} placeholder="${esc(c.exemplo || "")}" autocomplete="off">`;
    return `<label class="campo ${c.inteiro ? "todo" : ""}" for="c-${c.chave}"><span>${c.rotulo}${c.unidade ? ` <small>(${c.unidade})</small>` : ""}${c.obrigatorio ? "" : " <small>opcional</small>"}</span>${entrada}${c.dica ? `<em>${c.dica}</em>` : ""}</label>`;
  }).join("")}</div>`;
}
/** Lança ErroRegra no primeiro campo obrigatório vazio. @param {Campo[]} lista */
export function exigir(lista, v) {
  const falta = lista.find(c => c.obrigatorio && (!String(v[c.chave] ?? "").trim() || (c.tipo === "numero" && !(+v[c.chave] > 0))));
  if (falta) throw new ErroRegra(`Preencha o campo "${falta.rotulo}".`, falta.chave);
}

/* Resumo calculado ao vivo, abaixo dos campos */
export const RESUMO = '<div id="resumo" class="calc" aria-live="polite"></div>';
export const resumir = (...linhas) => { $("#resumo").innerHTML = linhas.filter(Boolean).join(""); };
export const linha = (texto, valor, ruim) => `<p><span>${texto}</span><b class="${ruim ? "ruim" : ""}">${valor}</b></p>`;
export function trocarOpcoes(nome, lista) {
  const s = $(`#janela [name="${nome}"]`);
  s.innerHTML = opcoes(lista, s.value, "Selecione");
}
/** Itens de select para veículos, com motorista e capacidade. */
export const opcoesVeiculos = veiculos => veiculos.map(v => ({ id: v.id, nome: `${v.nome}, ${v.motorista} (${v.tipo}, ${numero(v.cap / 1000)} t)`, titulo: quilos(v.cap) }));

export function iniciarJanela() {
  const j = $("#janela");
  j.addEventListener("input", () => aoMudar?.(valores()));
  j.addEventListener("submit", ev => {
    ev.preventDefault();
    $("#janela .erro").hidden = true;
    try { aoEnviar?.(valores()); } catch (erro) {
      if (!(erro instanceof ErroRegra)) throw erro;
      mostrarErro(erro.message, erro.campo);
    }
  });
}
