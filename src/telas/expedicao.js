import { db, filtro, ui } from "../dados/estado.js";
import { achar, daUnidade, nomeDe, somaKg } from "../dominio/consultas.js";
import { botao, busca, cabeca, casa, esc, placa, produto, selFiltro, tabela } from "../ui/componentes.js";
import { dataHora, diaRelativo, hoje } from "../util/datas.js";
import { numero, quilos, toneladas } from "../util/formato.js";

export const expDe = () => filtro("expde", diaRelativo(-30).slice(0, 10)), expAte = () => filtro("expate", hoje());
export function listaExpedicao() {
  const b = filtro("exp"), de = expDe(), ate = expAte(), emb = filtro("expemb");
  return db.carregamentos.filter(c => c.status === "expedido" && daUnidade(c, ui.filial) && (!emb || c.emb === emb) && (!de || c.dataExp.slice(0, 10) >= de) && (!ate || c.dataExp.slice(0, 10) <= ate)
    && casa(b, c.nf, c.num, nomeDe("clientes", c.clienteId), achar("veiculos", c.veiculoId)?.nome, c.cidade, achar("produtos", c.produtoId)?.sigla)).sort((x, y) => x.dataExp < y.dataExp ? 1 : -1);
}
export function telaExpedicao() {
  const l = listaExpedicao();
  return cabeca("Expedição", "Tudo que já saiu do armazém, com nota e romaneio.", botao("Exportar planilha", "csvExp", "", "leve")) +
    `<section class="bloco"><div class="flts"><label class="flt"><span>De</span><input type="date" id="f-expde" data-filtro="expde" value="${esc(expDe())}"></label><label class="flt"><span>Até</span><input type="date" id="f-expate" data-filtro="expate" value="${esc(expAte())}"></label>${selFiltro("expemb", "Embalagem", ["Granel", "Bag"], "Todas")}${busca("exp", "Cliente, nota, placa ou cidade")}</div>
    <p class="resumo"><b>${toneladas(somaKg(l), 1)}</b> em ${numero(l.length)} cargas: ${toneladas(somaKg(l.filter(c => c.emb === "Granel")), 1)} a granel e ${toneladas(somaKg(l.filter(c => c.emb === "Bag")), 1)} em bags</p>
    ${tabela("exp", [
      { titulo: "Nota", celula: c => esc(c.nf) },
      { titulo: "Saída", celula: c => dataHora(c.dataExp) },
      { titulo: "Cliente", celula: c => `<b>${esc(nomeDe("clientes", c.clienteId))}</b>` },
      { titulo: "Destino", celula: c => esc(c.cidade) },
      { titulo: "Produto", celula: c => produto(c.produtoId, c.emb) },
      { titulo: "Placa", celula: c => placa(c.veiculoId) },
      { titulo: "Peso", numerico: true, celula: c => quilos(c.kg) },
      { titulo: "Romaneio", celula: c => botao("Abrir", "romaneio", c.id, "leve mini") }], l)}</section>`;
}
