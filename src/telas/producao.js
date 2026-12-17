import { db, ui } from "../dados/estado.js";
import { daUnidade, nomeBox, nomeDe, somaKg } from "../dominio/consultas.js";
import { botao, cabeca, esc, produto, selo, tabela, vazio } from "../ui/componentes.js";
import { dataHora } from "../util/datas.js";
import { numero, percentual, toneladas } from "../util/formato.js";

export function telaProducao() {
  const ab = db.producoes.filter(p => p.status !== "concluida" && daUnidade(p, ui.filial));
  const fim = db.producoes.filter(p => p.status === "concluida" && daUnidade(p, ui.filial)).sort((a, b) => a.dataFim < b.dataFim ? 1 : -1);
  return cabeca("Produção", "Ensaque do granel em bags ou mistura de matérias-primas.", botao("Nova produção", "novaProducao", "", "forte")) +
    `<div class="ops">${ab.map(p => `<article class="bloco"><header><h2>OP ${esc(p.num)}: ${esc(p.tipo.toLowerCase())}</h2>${p.status === "andamento" ? selo("Em produção", "azul") : selo("Programada")}</header><p class="nota">${esc(nomeDe("filiais", p.filialId))}, ${dataHora(p.data)}</p>
      <div class="receita"><ul>${p.insumos.map(i => `<li>${produto(i.produtoId)}<span>${esc(nomeBox(p.filialId, i.boxId))}</span><b>${toneladas(i.kg, 1)}</b></li>`).join("")}</ul><div class="seta" aria-hidden="true"></div>
      <div class="saida">${produto(p.produtoId, p.emb)}<strong>${toneladas(p.kgPrev)}</strong><span>${p.emb === "Bag" ? numero(p.kgPrev / 1000) + " bags de 1 t" : esc(nomeBox(p.filialId, p.boxId))}</span></div></div>
      <footer>${p.status === "aberta" ? botao("Cancelar", "cancelarOP", p.id, "leve") + botao("Iniciar produção", "iniciarOP", p.id, "forte") : botao("Concluir produção", "concluirOP", p.id, "forte")}</footer></article>`).join("") || vazio("Nenhuma ordem em aberto.", botao("Nova produção", "novaProducao", "", "leve"))}</div>
    <section class="bloco"><header><h2>Ordens concluídas</h2></header>${tabela("ops", [
      { titulo: "Ordem", celula: p => "OP " + esc(p.num) },
      { titulo: "Conclusão", celula: p => dataHora(p.dataFim) },
      { titulo: "Tipo", celula: p => esc(p.tipo) },
      { titulo: "Unidade", celula: p => esc(nomeDe("filiais", p.filialId)) },
      { titulo: "Produto final", celula: p => produto(p.produtoId, p.emb) },
      { titulo: "Consumido", numerico: true, celula: p => toneladas(somaKg(p.insumos), 1) },
      { titulo: "Produzido", numerico: true, celula: p => toneladas(p.kgFinal, 1) },
      { titulo: "Perda", numerico: true, celula: p => numero(percentual(somaKg(p.insumos) - p.kgFinal, somaKg(p.insumos)), 2) + "%" }], fim, { limite: 12 })}</section>`;
}
