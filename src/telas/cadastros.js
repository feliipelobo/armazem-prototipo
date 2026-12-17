import { CADASTROS } from "../config/cadastros.js";
import { db, filtro } from "../dados/estado.js";
import { saldoDI } from "../dominio/consultas.js";
import { TOM_CANAL, botao, busca, cabeca, casa, corProd, esc, placa, selo, tabela, vazio } from "../ui/componentes.js";
import { numero } from "../util/formato.js";

export function telaCadastro(k) {
  const c = CADASTROS[k];
  if (!c) return vazio("Cadastro não encontrado.");
  const ver = (f, x) => f.ver ? f.ver(x[f.chave]) : f.emToneladas ? numero(x[f.chave] / 1000, 1) : f.tipo === "numero" ? numero(x[f.chave]) : x[f.chave];
  const nome = x => k === "produtos" ? `<span class="prod"><i style="background:${corProd(x.id)}"></i><b>${esc(x.nome)}</b></span>` : k === "veiculos" ? placa(x.id) : `<b>${esc(x.nome)}</b>`;
  const cols = c.campos.filter(f => !f.foraDaLista).map(f => ({
    titulo: f.rotulo + (f.unidade ? ` (${f.unidade})` : ""), numerico: f.tipo === "numero",
    celula: x => f.chave === "nome" ? nome(x) : f.chave === "canal" ? selo(x.canal, TOM_CANAL[x.canal]) : esc(ver(f, x) || "—")
  }));
  if (k === "filiais") cols.push({ titulo: "Boxes", numerico: true, celula: x => numero(x.boxes?.length || 0) });
  if (k === "dis") cols.push({ titulo: "Saldo (t)", numerico: true, celula: x => `<b>${numero(saldoDI(x).saldo / 1000, 1)}</b>` });
  cols.push({ titulo: "Ações", celula: x => `<div class="par">${botao("Editar", "editarCad", k + ":" + x.id, "leve mini")}${botao("Excluir", "excluirCad", k + ":" + x.id, "leve mini")}</div>` });
  // navios e D.I. mais recentes primeiro
  const registros = ["dis", "navios"].includes(k) ? db[k].slice().reverse() : db[k];
  const l = registros.filter(x => casa(filtro("cad-" + k), ...c.campos.map(f => ver(f, x))));
  return cabeca(c.nome, `${db[k].length} ${db[k].length === 1 ? "registro" : "registros"}`, botao(c.novo, "novoCad", k, "forte")) +
    `<section class="bloco"><div class="flts">${busca("cad-" + k, "Digite para filtrar")}</div>${tabela("cad-" + k, cols, l)}</section>`;
}
