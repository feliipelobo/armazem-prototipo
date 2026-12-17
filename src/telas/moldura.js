import { CADASTROS } from "../config/cadastros.js";
import { FLUXO, PERFIS, RELATORIOS } from "../config/navegacao.js";
import { ui } from "../dados/estado.js";
import { filiaisArmazem } from "../dominio/consultas.js";
import { botao, esc, opcoes } from "../ui/componentes.js";

export function telaPerfis() {
  return `<section class="capa"><img src="img/armazem.webp" alt=""><div class="capa-in">
      <img class="marca" src="img/logo-clara.svg" alt="Terratrade, Growing Together" width="260" height="50">
      <div><h1>Do navio à expedição, com o saldo sempre certo.</h1><p>Protótipo do sistema de gestão de armazém de fertilizantes.</p></div></div></section>
    <section class="escolha"><div><h2>Com qual perfil você quer entrar?</h2><p>Cada perfil abre na tela que mais usa no dia a dia.</p>
      <div class="perfis">${PERFIS.map(p => `<button type="button" data-acao="perfil" data-id="${p.id}"><b>${p.nome}</b><span>${p.texto}</span></button>`).join("")}</div>
      <small>Ambiente de demonstração com dados fictícios. Não é preciso senha.</small></div></section>`;
}
export function menu(rota) {
  const it = (r, t) => `<a href="#/${r}" ${rota === r || rota.startsWith(r + "/") ? 'aria-current="page"' : ""}>${t}</a>`;
  return `<a class="marca" href="#/painel"><img src="img/logo-clara.svg" alt="Terratrade" width="190" height="37"></a>
    <nav aria-label="Principal">${it("painel", "Painel")}
    <h2>Operação</h2><div class="fluxo">${FLUXO.map(([r, t], i) => it(r, `<i style="--d:${7 + i * 1.8}px"></i>${t}`)).join("")}</div>
    <h2>Relatórios</h2>${RELATORIOS.map(([r, t]) => it(r, t)).join("")}
    <h2>Cadastros</h2>${Object.entries(CADASTROS).map(([k, c]) => it("cadastros/" + k, c.nome)).join("")}</nav>`;
}
export function barra() {
  return `<button type="button" class="abrir" data-acao="menu" aria-label="Abrir menu"><i></i><i></i><i></i></button>
    <label class="unidade"><span>Unidade</span><select id="f-unidade" data-filtro="unidade">${opcoes(filiaisArmazem(), ui.filial, "Todas as unidades")}</select></label>
    <div class="quem">${botao("Restaurar demonstração", "restaurar", "", "leve")}<button type="button" class="bt leve" data-acao="sair" title="Trocar de perfil">${esc(ui.perfil?.nome)}</button></div>`;
}
