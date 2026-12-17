/** Ponto de entrada: liga os eventos da página às ações. */
import * as cadastros from "../acoes/cadastros.js";
import * as estoque from "../acoes/estoque.js";
import * as expedicao from "../acoes/expedicao.js";
import * as planilhas from "../acoes/planilhas.js";
import * as porto from "../acoes/porto.js";
import * as sistema from "../acoes/sistema.js";
import { PERFIS } from "../config/navegacao.js";
import { carregar, ui } from "../dados/estado.js";
import { ErroRegra } from "../dominio/operacoes.js";
import { abrirAchado } from "../ui/buscaGlobal.js";
import { $, aviso } from "../ui/componentes.js";
import { iniciarDicas } from "../ui/dicas.js";
import { iniciarJanela } from "../ui/janela.js";
import { desenhar } from "./ciclo.js";

/** Todo botão declara data-acao="nome" e, se precisar, data-id="registro". */
const ACOES = { abrirAchado, ...sistema, ...porto, ...estoque, ...expedicao, ...cadastros, ...planilhas };

document.addEventListener("click", ev => {
  const alvo = ev.target.closest("[data-acao]");
  if (alvo) {
    try { ACOES[alvo.dataset.acao]?.(alvo.dataset.id); } catch (erro) {
      if (!(erro instanceof ErroRegra)) throw erro;
      aviso(erro.message, "ruim");
    }
    return;
  }
  // clique fora fecha a busca geral e o menu do usuário
  if (ui.f.global && !ev.target.closest(".global")) { ui.f.global = ""; desenhar(); }
  if (!ev.target.closest(".quem")) document.querySelector(".quem[open]")?.removeAttribute("open");
  if (ev.target.closest("#menu a") || !ev.target.closest("#menu")) document.body.classList.remove("menu-aberto");
});
document.addEventListener("input", ev => {
  const chave = ev.target.dataset.filtro;
  if (!chave) return;
  if (chave === "unidade") ui.filial = ev.target.value; else ui.f[chave] = ev.target.value;
  ui.mais = {};
  desenhar();
});
document.addEventListener("keydown", ev => {
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "k" && ui.perfil) { ev.preventDefault(); $("#f-global").focus(); }
  if (ev.key === "Escape" && ui.f.global) { ui.f.global = ""; desenhar(); }
  if (ev.key === "Enter" && ev.target.id === "f-global") document.querySelector(".achados button")?.click();
});
addEventListener("hashchange", () => {
  ui.mais = {};
  desenhar(); scrollTo(0, 0);
  if (ui.perfil) $("#tela").focus({ preventScroll: true });
});

function perfilInicial() {
  let id = new URLSearchParams(location.search).get("perfil");
  try { id ||= sessionStorage.getItem("perfil"); } catch { /* começa pela escolha de perfil */ }
  return PERFIS.find(p => p.id === id) || null;
}

carregar();
ui.perfil = perfilInicial();
iniciarDicas();
iniciarJanela();
desenhar();
