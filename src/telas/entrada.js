import { db, filtro, ui } from "../dados/estado.js";
import { TOLERANCIA } from "../dominio/constantes.js";
import { achar, daUnidade, nomeBox, nomeDe } from "../dominio/consultas.js";
import { botao, busca, cabeca, casa, esc, motorista, placa, produto, selo, tabela, vazio } from "../ui/componentes.js";
import { dataHora } from "../util/datas.js";
import { numero, percentual, quilos, toneladas } from "../util/formato.js";

export function telaEntrada() {
  const b = filtro("ent"), diDe = d => achar("dis", d.diId), q = d => percentual(d.pesoPorto - d.pesoAz, d.pesoPorto);
  const t = db.descargas.filter(d => d.status === "transito" && daUnidade(d, ui.filial)).sort((a, c) => a.data < c.data ? -1 : 1);
  const r = db.descargas.filter(d => d.status === "recebido" && daUnidade(d, ui.filial) && casa(b, d.num, achar("veiculos", d.veiculoId)?.nome, achar("produtos", diDe(d).produtoId)?.sigla, nomeDe("navios", diDe(d).navioId))).sort((a, c) => a.dataEntrada < c.dataEntrada ? 1 : -1);
  return cabeca("Entrada no armazém", "Pese o veículo na chegada e escolha o box. O estoque é contabilizado na hora.") +
    `<section class="bloco"><header><h2>A caminho do armazém</h2><span class="nota">${t.length} veículos, ${toneladas(t.reduce((s, d) => s + d.pesoPorto, 0), 1)}</span></header>${t.length ? `<div class="fila">${t.map(d => `<article><header>${placa(d.veiculoId)}<span>${motorista(d.veiculoId)}</span></header><p>${produto(diDe(d).produtoId)} <b>${quilos(d.pesoPorto)}</b></p><p class="nota">${esc(nomeDe("navios", diDe(d).navioId))}, saiu ${dataHora(d.data)}<br>Destino: ${esc(nomeDe("filiais", d.filialId))}</p>${botao("Dar entrada", "darEntrada", d.id, "forte")}</article>`).join("")}</div>` : vazio("Nenhum veículo a caminho.", botao("Registrar saída de veículo", "novaDescarga", "", "leve"))}</section>
    <section class="bloco"><header><h2>Entradas recebidas</h2>${busca("ent", "Placa, ticket, navio ou produto")}</header>${tabela("ent", [
      { titulo: "Ticket", celula: d => esc(d.num) },
      { titulo: "Entrada", celula: d => dataHora(d.dataEntrada) },
      { titulo: "Placa", celula: d => placa(d.veiculoId) },
      { titulo: "Produto", celula: d => produto(diDe(d).produtoId) },
      { titulo: "Navio", celula: d => esc(nomeDe("navios", diDe(d).navioId)) },
      { titulo: "Box", celula: d => esc(nomeBox(d.filialId, d.boxId)) },
      { titulo: "Peso no porto", numerico: true, celula: d => quilos(d.pesoPorto) },
      { titulo: "Peso no armazém", numerico: true, celula: d => quilos(d.pesoAz) },
      { titulo: "Quebra", numerico: true, celula: d => q(d) > TOLERANCIA ? selo(numero(q(d), 2) + "% acima", "ambar") : numero(q(d), 2) + "%" }], r)}</section>`;
}
