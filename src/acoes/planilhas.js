/** Exportações. Cada planilha leva exatamente o que está filtrado na tela. */
import { achar, nomeBox, nomeDe } from "../dominio/consultas.js";
import { dataBR, mesNome } from "../util/datas.js";
import { milhares, numero } from "../util/formato.js";
import { baixarCSV } from "../ui/planilha.js";
import { movimentosFiltrados } from "../telas/estoque.js";
import { listaExpedicao } from "../telas/expedicao.js";
import { porCidade, porCliente } from "../telas/relatorios.js";

export const csvMov = () => baixarCSV("extrato-estoque",
  ["Data", "Tipo", "Documento", "Produto", "Embalagem", "Unidade", "Local", "Quantidade (kg)"],
  movimentosFiltrados().map(m => [dataBR(m.data), m.tipo, m.doc, nomeDe("produtos", m.produtoId), m.emb, nomeDe("filiais", m.filialId), nomeBox(m.filialId, m.boxId), m.kg]));

export const csvExp = () => baixarCSV("expedicao",
  ["Nota", "Saída", "Cliente", "Destino", "Produto", "Embalagem", "Placa", "Motorista", "Peso (kg)"],
  listaExpedicao().map(c => [c.nf, dataBR(c.dataExp), nomeDe("clientes", c.clienteId), c.cidade, nomeDe("produtos", c.produtoId), c.emb, nomeDe("veiculos", c.veiculoId), achar("veiculos", c.veiculoId)?.motorista, c.kg]));

export const csvCid = () => baixarCSV("expedicao-por-cidade",
  ["Cidade", "Cargas", "Toneladas", "Participação (%)"],
  porCidade().cid.map(c => [c.id, c.n, milhares(c.kg, 3), numero(c.p, 2)]));

export function csvCli() {
  const { meses, cli } = porCliente();
  baixarCSV("toneladas-por-cliente", ["Cliente", ...meses.map(mesNome), "Total (t)"],
    cli.map(c => [nomeDe("clientes", c.id), ...meses.map(m => milhares(c.m[m] || 0, 3)), milhares(c.kg, 3)]));
}
