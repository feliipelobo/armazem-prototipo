/** Lançamentos do porto e da balança de entrada. */
import { db } from "../dados/estado.js";
import { TOLERANCIA } from "../dominio/constantes.js";
import { achar, boxAceita, nomeDe, ocupacaoBox, resumoNavio, saldoDI } from "../dominio/consultas.js";
import { receberVeiculo, registrarSaida } from "../dominio/operacoes.js";
import { agora } from "../util/datas.js";
import { numero, percentual, quilos, toneladas } from "../util/formato.js";
import { aviso, esc } from "../ui/componentes.js";
import { RESUMO, campos, exigir, janela, linha, opcoesVeiculos, resumir } from "../ui/janela.js";
import { concluir } from "../app/ciclo.js";

export function novaDescarga(navioId) {
  const dis = db.dis.filter(d => (!navioId || d.navioId === navioId) && saldoDI(d).saldo > 0 && resumoNavio(achar("navios", d.navioId)).status === "descarga");
  if (!dis.length) return aviso("Nenhuma D.I. com saldo em navio atracado.");
  const itens = dis.map(d => ({ id: d.id, nome: `${achar("produtos", d.produtoId).sigla}, ${nomeDe("navios", d.navioId)}, D.I. ${d.nome}` }));
  const lista = [
    { chave: "diId", rotulo: "D.I. e produto", tipo: "select", opcoes: itens, padrao: itens[0].id, obrigatorio: true, inteiro: true },
    { chave: "veiculoId", rotulo: "Veículo", tipo: "select", opcoes: opcoesVeiculos(db.veiculos), obrigatorio: true, inteiro: true },
    { chave: "peso", rotulo: "Peso líquido no porto", unidade: "kg", tipo: "numero", obrigatorio: true },
    { chave: "data", rotulo: "Saída do porto", tipo: "datetime-local", padrao: agora(), obrigatorio: true }
  ];
  janela({
    titulo: "Saída de veículo do porto", sub: "O peso é abatido do saldo do navio.", corpo: campos(lista) + RESUMO, ok: "Registrar saída",
    mudar(v) {
      const { saldo } = saldoDI(achar("dis", v.diId)), depois = saldo - v.peso;
      resumir(linha("Saldo atual", quilos(saldo)), linha("Saldo depois desta viagem", quilos(depois), depois < 0));
    },
    enviar(v) {
      exigir(lista, v);
      const viagem = registrarSaida({ diId: v.diId, veiculoId: v.veiculoId, kg: Math.round(+v.peso), data: v.data });
      concluir(`Ticket ${viagem.num} registrado. Veículo a caminho do armazém.`);
    }
  });
}

export function darEntrada(id) {
  const viagem = achar("descargas", id), { produtoId } = achar("dis", viagem.diId), filial = achar("filiais", viagem.filialId);
  // boxes que já têm o produto aparecem primeiro
  const boxes = filial.boxes.filter(b => boxAceita(filial.id, b.id, produtoId))
    .map(b => ({ id: b.id, ocupado: ocupacaoBox(filial.id, b.id), box: b })).sort((a, b) => b.ocupado - a.ocupado)
    .map(b => ({ id: b.id, nome: `${b.box.nome} (cabem mais ${toneladas(b.box.cap - b.ocupado)})` }));
  if (!boxes.length) return aviso("Nenhum box livre para este produto.", "ruim");
  const lista = [
    { chave: "peso", rotulo: "Peso líquido na balança", unidade: "kg", tipo: "numero", padrao: viagem.pesoPorto, obrigatorio: true },
    { chave: "boxId", rotulo: "Box de destino", tipo: "select", opcoes: boxes, padrao: boxes[0].id, obrigatorio: true, dica: "Só aparecem boxes livres ou com o mesmo produto." }
  ];
  janela({
    titulo: "Entrada no armazém", sub: `${esc(nomeDe("veiculos", viagem.veiculoId))}, ${esc(nomeDe("produtos", produtoId))}, ticket ${esc(viagem.num)}`,
    corpo: campos(lista) + RESUMO, ok: "Contabilizar entrada",
    mudar(v) {
      const quebra = viagem.pesoPorto - v.peso, p = percentual(quebra, viagem.pesoPorto), alta = p > TOLERANCIA;
      resumir(
        linha("Peso no porto", quilos(viagem.pesoPorto)),
        linha("Quebra de peso", `${quilos(quebra)} (${numero(p, 2)}%)`, alta),
        alta && `<p class="ruim">Acima da tolerância de ${numero(TOLERANCIA, 2)}%. Confira a pesagem antes de contabilizar.</p>`
      );
    },
    enviar(v) {
      exigir(lista, v);
      const { pesoAz, boxId } = receberVeiculo({ id, kg: Math.round(+v.peso), boxId: v.boxId });
      concluir(`${quilos(pesoAz)} contabilizados no ${filial.boxes.find(b => b.id === boxId).nome}.`);
    }
  });
}
