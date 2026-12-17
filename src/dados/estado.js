/**
 * Estado da aplicação e persistência no navegador.
 * Ao trocar o protótipo pelo sistema real, este é o módulo que passa a falar com a API.
 */
import { hoje } from "../util/datas.js";
import { gerarDemonstracao } from "./demonstracao.js";

const CHAVE = "armazem-demo-v1";

/** Base em memória. Os demais módulos leem esta referência; só definirBase a substitui. */
export let db = null;
export function definirBase(base) { db = base; }

/** Preferências da tela: unidade escolhida, perfil, filtros e linhas extras das tabelas. */
export const ui = { filial: "", perfil: null, f: {}, mais: {} };
export const filtro = (chave, padrao = "") => ui.f[chave] ?? padrao;

export function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(db)); } catch { /* sem armazenamento: segue só em memória */ }
}
/** A demonstração acompanha a data atual: base de outro dia que ninguém alterou é gerada de novo. */
export function carregar() {
  let base = null;
  try { base = JSON.parse(localStorage.getItem(CHAVE)); } catch { /* base ilegível: gera outra */ }
  if (base && (base.mexido || base.gerado === hoje())) definirBase(base);
  else restaurar();
}
export function restaurar() {
  definirBase(gerarDemonstracao());
  Object.assign(ui, { filial: "", f: {}, mais: {} });
  salvar();
}
