import { db, filtro, ui } from "../dados/estado.js";
import { daUnidade, estoque, filiaisArmazem, movimentos, nomeBox, nomeDe, somaKg } from "../dominio/consultas.js";
import { botao, cabeca, esc, produto, selFiltro, selo, tabela } from "../ui/componentes.js";
import { desenhoBox } from "../ui/desenhos.js";
import { dataHora } from "../util/datas.js";
import { numero, percentual, quilos, toneladas } from "../util/formato.js";

export function movimentosFiltrados() {
  const p = filtro("mprod"), t = filtro("mtipo");
  return movimentos().filter(m => daUnidade(m, ui.filial) && (!p || m.produtoId === p) && (!t || m.tipo === t)).reverse();
}
export function telaEstoque() {
  const est = estoque(ui.filial), s = k => est.reduce((a, x) => a + x[k], 0);
  const box = (f, b) => {
    const l = est.filter(x => x.filialId === f.id && x.boxId === b.id && x.kg > 0), kg = somaKg(l);
    return `<article><header><h3>${esc(b.nome)}</h3>${l[0] ? produto(l[0].produtoId) : '<span class="nota">Livre</span>'}</header>${desenhoBox(l[0]?.produtoId, kg / b.cap)}<p><b>${toneladas(kg)}</b><span>${numero(percentual(kg, b.cap))}% de ${toneladas(b.cap)}</span></p></article>`;
  };
  return cabeca("Estoque", "Calculado a partir de cada entrada, produção e expedição.", botao("Ajustar inventário", "novoAjuste", "", "leve") + botao("Nova produção", "novaProducao", "", "forte")) +
    `<dl class="trio"><div><dt>Contabilizado</dt><dd>${toneladas(s("kg"), 1)}</dd></div><div><dt>Reservado</dt><dd>${toneladas(s("reservado"), 1)}</dd></div><div><dt>Disponível para venda</dt><dd>${toneladas(s("disp"), 1)}</dd></div></dl>` +
    filiaisArmazem().filter(f => !ui.filial || f.id === ui.filial).map(f => `<section class="bloco"><header><h2>${esc(f.nome)}</h2><span class="nota">${toneladas(somaKg(est.filter(x => x.filialId === f.id)), 1)} em estoque</span></header>
      <div class="boxes">${f.boxes.map(b => box(f, b)).join("")}</div>${bags(f, est)}</section>`).join("") +
    `<section class="bloco"><header><h2>Extrato de movimentações</h2><div class="flts">${selFiltro("mprod", "Produto", db.produtos, "Todos")}${selFiltro("mtipo", "Tipo", ["Entrada", "Consumo", "Produção", "Expedição", "Ajuste"], "Todos")}${botao("Exportar planilha", "csvMov", "", "leve")}</div></header>${tabela("mov", [
      { titulo: "Data", celula: m => dataHora(m.data) },
      { titulo: "Tipo", celula: m => selo(m.tipo, { Entrada: "verde", Produção: "verde", Expedição: "azul", Ajuste: "ambar" }[m.tipo] || "") },
      { titulo: "Documento", celula: m => esc(m.doc) },
      { titulo: "Produto", celula: m => produto(m.produtoId, m.emb) },
      { titulo: "Local", celula: m => esc(nomeDe("filiais", m.filialId) + ", " + nomeBox(m.filialId, m.boxId)) },
      { titulo: "Quantidade", numerico: true, celula: m => `<b>${m.kg > 0 ? "+" : "−"}${quilos(Math.abs(m.kg))}</b>` }], movimentosFiltrados(), { limite: 15 })}</section>`;
}
export function bags(f, est) {
  const l = est.filter(x => x.filialId === f.id && x.boxId === "BAG" && x.kg > 0);
  return `<div class="bags"><h3>Área de bags <small>bags de 1 t</small></h3>${l.length ? `<ul>${l.map(x => `<li>${produto(x.produtoId)}<b>${numero(x.kg / 1000)} bags</b><span>${numero(x.disp / 1000)} disponíveis</span></li>`).join("")}</ul>` : '<p class="nota">Nenhum bag em estoque.</p>'}</div>`;
}
