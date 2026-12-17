import { CADASTROS } from "../config/cadastros.js";
import { FLUXO, PERFIS, RELATORIOS, VERSAO } from "../config/navegacao.js";
import { ui } from "../dados/estado.js";
import { filiaisArmazem } from "../dominio/consultas.js";
import { caixaBusca } from "../ui/buscaGlobal.js";
import { esc, opcoes } from "../ui/componentes.js";
import { icone } from "../ui/icones.js";

export function telaPerfis() {
  return `<section class="capa"><img src="img/armazem.webp" alt=""><div class="capa-in">
      <img class="marca" src="img/logo-clara.svg" alt="Terratrade, Growing Together" width="260" height="50">
      <p>Gestão de Armazém<br><small>WMS ${VERSAO}, ambiente de homologação</small></p></div></section>
    <section class="escolha"><div><h2>Acessar como</h2>
      <div class="perfis">${PERFIS.map(p => `<button type="button" data-acao="perfil" data-id="${p.id}"><b>${p.nome}</b><span>${p.texto}</span></button>`).join("")}</div>
      <small>Homologação com dados fictícios. O controle de acesso por senha entra na versão de produção.</small></div></section>`;
}

const ICONE_ROTA = { painel: "painel", navios: "navio", entrada: "balanca", estoque: "estoque", producao: "producao", carregamento: "carregamento", expedicao: "expedicao", "relatorios/mapa": "mapa", "relatorios/clientes": "tabela" };
export function menu(rota) {
  const ativo = r => rota === r || rota.startsWith(r + "/") ? 'aria-current="page"' : "";
  const it = (r, t) => `<a href="#/${r}" ${ativo(r)}>${ICONE_ROTA[r] ? icone(ICONE_ROTA[r]) : ""}<span>${t}</span></a>`;
  return `<a class="marca" href="#/painel"><img src="img/logo-clara.svg" alt="Terratrade" width="190" height="37"></a>
    <nav aria-label="Principal">${it("painel", "Painel")}
    <h2>Operação</h2>${FLUXO.map(([r, t]) => it(r, t)).join("")}
    <h2>Relatórios</h2>${RELATORIOS.map(([r, t]) => it(r, t)).join("")}
    <h2>Cadastros</h2><div class="cads">${Object.entries(CADASTROS).map(([k, c]) => it("cadastros/" + k, c.nome)).join("")}</div></nav>
    <p class="versao">WMS ${VERSAO}</p>`;
}

const iniciais = nome => nome.split(" ").filter(p => p.length > 1).slice(0, 2).map(p => p[0]).join("").toUpperCase();
export function barra() {
  const nome = ui.perfil?.nome || "";
  return `<button type="button" class="abrir" data-acao="menu" aria-label="Abrir menu"><i></i><i></i><i></i></button>
    ${caixaBusca()}
    <label class="unidade"><span>Unidade</span><select id="f-unidade" data-filtro="unidade">${opcoes(filiaisArmazem(), ui.filial, "Todas as unidades")}</select></label>
    <details class="quem"><summary><b aria-hidden="true">${esc(iniciais(nome))}</b><span>${esc(nome)}</span></summary>
      <div><button type="button" data-acao="sair">${icone("sair")}Trocar de perfil</button><button type="button" data-acao="restaurar">${icone("restaurar")}Restaurar dados de homologação</button></div></details>`;
}
