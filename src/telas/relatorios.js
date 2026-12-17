import { db, filtro, ui } from "../dados/estado.js";
import { daUnidade, nomeDe, somaKg } from "../dominio/consultas.js";
import { botao, cabeca, esc, opcoes, selFiltro, tabela, vazio } from "../ui/componentes.js";
import { mapa } from "../ui/graficos.js";
import { mesNome, ultimosMeses } from "../util/datas.js";
import { milhares, numero, percentual, toneladas } from "../util/formato.js";

export const PERIODOS = [{ id: "1", nome: "Este mês" }, { id: "3", nome: "Últimos 3 meses" }, { id: "6", nome: "Últimos 6 meses" }];
export const ESTADOS = { PR: "Paraná", SC: "Santa Catarina", RS: "Rio Grande do Sul" };
export function expedicoesDoPeriodo() {
  const meses = ultimosMeses(+filtro("rper", "6")), p = filtro("rprod"), em = filtro("remb");
  return { meses, l: db.carregamentos.filter(c => c.status === "expedido" && daUnidade(c, ui.filial) && meses.includes(c.dataExp.slice(0, 7)) && (!p || c.produtoId === p) && (!em || c.emb === em)) };
}
export const filtrosRel = csv => `<div class="flts"><label class="flt"><span>Período</span><select id="f-rper" data-filtro="rper">${opcoes(PERIODOS, filtro("rper", "6"))}</select></label>${selFiltro("rprod", "Produto", db.produtos, "Todos")}${selFiltro("remb", "Embalagem", ["Granel", "Bag"], "Todas")}${botao("Exportar planilha", csv, "", "leve")}</div>`;
export function porCidade() {
  const { l } = expedicoesDoPeriodo(), tot = somaKg(l), g = {};
  for (const c of l) { const x = g[c.cidade] ??= { id: c.cidade, kg: 0, n: 0 }; x.kg += c.kg; x.n++; }
  return { tot, n: l.length, cid: Object.values(g).map(x => ({ ...x, p: percentual(x.kg, tot) })).sort((a, b) => b.kg - a.kg) };
}
export function telaMapa() {
  const { tot, n, cid } = porCidade();
  return cabeca("Expedição por cidade", tot ? `${toneladas(tot)} em ${numero(n)} cargas para ${cid.length} cidades` : "Nenhuma expedição com estes filtros") + filtrosRel("csvCid") +
    (tot ? `<div class="col2 m"><section class="bloco">${mapa(cid)}</section><section class="bloco">
      <dl class="trio dentro">${Object.entries(ESTADOS).map(([u, nome]) => `<div><dt>${nome}</dt><dd>${toneladas(somaKg(cid.filter(c => c.id.endsWith("/" + u))))}</dd></div>`).join("")}</dl>
      ${tabela("cid", [
        { titulo: "Cidade", celula: c => `<b>${esc(c.id)}</b>` },
        { titulo: "Cargas", numerico: true, celula: c => numero(c.n) },
        { titulo: "Toneladas", numerico: true, celula: c => milhares(c.kg, 1) },
        { titulo: "Participação", classe: "mini-b", celula: c => `<div class="trilho"><i style="width:${c.p / cid[0].p * 100}%"></i></div><span>${numero(c.p, 1)}%</span>` }], cid, { limite: 14 })}</section></div>`
      : `<section class="bloco">${vazio("Mude o período ou o produto para ver resultados.")}</section>`);
}
export function porCliente() {
  const { l, meses } = expedicoesDoPeriodo(), g = {};
  for (const c of l) { const x = g[c.clienteId] ??= { id: c.clienteId, m: {}, kg: 0 }, k = c.dataExp.slice(0, 7); x.m[k] = (x.m[k] || 0) + c.kg; x.kg += c.kg; }
  return { meses, cli: Object.values(g).sort((a, b) => b.kg - a.kg) };
}
export function telaClientesMes() {
  const { meses, cli } = porCliente(), max = Math.max(1, ...cli.flatMap(c => Object.values(c.m))), tot = somaKg(cli);
  const cel = kg => { const t = kg / max; return `<span class="calor ${t > .75 ? "esc" : ""}" style="background:rgba(45,82,134,${kg ? (.07 + t * .85).toFixed(2) : 0})">${kg ? milhares(kg) : "–"}</span>`; };
  const rodape = `<tfoot><tr><td data-l="Cliente">Total</td>${meses.map(m => `<td class="n" data-l="${mesNome(m)}">${milhares(cli.reduce((a, c) => a + (c.m[m] || 0), 0))}</td>`).join("")}<td class="n" data-l="Total">${milhares(tot)}</td><td class="n" data-l="Participação">100%</td></tr></tfoot>`;
  return cabeca("Toneladas por cliente", cli.length ? `${esc(nomeDe("clientes", cli[0].id))} lidera com ${numero(percentual(cli[0].kg, tot), 1)}% do volume` : "Nenhuma expedição com estes filtros") + filtrosRel("csvCli") +
    `<section class="bloco"><header><h2>Toneladas por mês</h2><span class="nota">Quanto mais escuro, maior o volume</span></header>${tabela("cli", [
      { titulo: "Cliente", celula: c => `<b>${esc(nomeDe("clientes", c.id))}</b>` },
      ...meses.map(m => ({ titulo: mesNome(m), numerico: true, classe: "cq", celula: c => cel(c.m[m] || 0) })),
      { titulo: "Total", numerico: true, celula: c => `<b>${milhares(c.kg)}</b>` },
      { titulo: "Participação", numerico: true, celula: c => numero(percentual(c.kg, tot), 1) + "%" }], cli, { limite: 50, rodape })}</section>`;
}
