/** Regras de negócio, com uma base pequena e previsível. */
import { db, definirBase } from "../src/dados/estado.js";
import { gerarDemonstracao } from "../src/dados/demonstracao.js";
import { disponivelEm, estoque, movimentos, ocupacaoBox, posicao, resumoNavio, saldoDI } from "../src/dominio/consultas.js";
import {
  ajustarInventario, avancarCarga, cancelarCarga, concluirProducao, criarProducao, expedirCarga, iniciarProducao,
  programarCarga, receberVeiculo, registrarSaida, salvarCadastro
} from "../src/dominio/operacoes.js";
import { diaRelativo } from "../src/util/datas.js";
import { igual, recusa, teste, verdade } from "./executor.js";

function baseVazia() {
  definirBase({
    filiais: [{ id: "F1", nome: "Matriz", boxes: [{ id: "B1", nome: "Box 1", cap: 100000 }, { id: "B2", nome: "Box 2", cap: 50000 }, { id: "B3", nome: "Box 3", cap: 100000 }] }],
    produtos: [{ id: "P1", nome: "MAP", sigla: "MAP", tipo: "Matéria-prima" }, { id: "P2", nome: "KCl", sigla: "KCl", tipo: "Matéria-prima" }, { id: "P3", nome: "NPK", sigla: "NPK", tipo: "Mistura" }],
    clientes: [{ id: "C1", nome: "Cliente" }], transportadoras: [],
    veiculos: [{ id: "V1", nome: "ABC1D23", cap: 40000, tara: 15000 }],
    navios: [{ id: "N1", nome: "Navio", chegada: diaRelativo(-1) }],
    dis: [{ id: "D1", nome: "1", navioId: "N1", produtoId: "P1", qtd: 90000, filialId: "F1" }, { id: "D2", nome: "2", navioId: "N1", produtoId: "P2", qtd: 90000, filialId: "F1" }],
    descargas: [], carregamentos: [], producoes: [], ajustes: []
  });
}
function receber(diId, kg, boxId, pesoAz = kg) {
  const viagem = registrarSaida({ diId, veiculoId: "V1", kg });
  return receberVeiculo({ id: viagem.id, kg: pesoAz, boxId });
}
const carga = (extra = {}) => programarCarga({ clienteId: "C1", cidade: "Cascavel/PR", filialId: "F1", boxId: "B1", produtoId: "P1", emb: "Granel", veiculoId: "V1", kg: 20000, data: "2026-01-01", ...extra });
function levarAteBalanca(c) { avancarCarga(c.id); avancarCarga(c.id); }

teste("a saída do porto abate o saldo da D.I., mas ainda não vira estoque", () => {
  baseVazia(); registrarSaida({ diId: "D1", veiculoId: "V1", kg: 30000 });
  const s = saldoDI(db.dis[0]);
  igual([s.saldo, s.transito], [60000, 30000]); igual(estoque().length, 0, "posições");
});
teste("não sai do navio mais do que o saldo nem mais do que o veículo carrega", () => {
  baseVazia(); registrarSaida({ diId: "D1", veiculoId: "V1", kg: 40000 }); registrarSaida({ diId: "D1", veiculoId: "V1", kg: 40000 });
  recusa(() => registrarSaida({ diId: "D1", veiculoId: "V1", kg: 10001 }), "maior que o saldo");
  recusa(() => registrarSaida({ diId: "D2", veiculoId: "V1", kg: 42001 }), "capacidade");
});
teste("o estoque entra pelo peso da balança e a diferença vira quebra", () => {
  baseVazia(); receber("D1", 30000, "B1", 29950);
  igual(disponivelEm("F1", "B1", "P1", "Granel"), 29950); igual(saldoDI(db.dis[0]).quebra, 50);
});
teste("um veículo não dá entrada duas vezes", () => {
  baseVazia(); const v = receber("D1", 30000, "B1");
  recusa(() => receberVeiculo({ id: v.id, kg: 30000, boxId: "B1" }), "já deu entrada");
});
teste("um box não mistura produtos nem passa da capacidade", () => {
  baseVazia(); receber("D1", 30000, "B2");
  recusa(() => receber("D2", 10000, "B2"), "outro produto"); recusa(() => receber("D1", 30000, "B2"), "Não cabe");
});
teste("o navio conclui quando o saldo zera", () => {
  baseVazia(); for (const d of ["D1", "D2"]) for (const kg of [40000, 40000, 10000]) registrarSaida({ diId: d, veiculoId: "V1", kg });
  igual(resumoNavio(db.navios[0]).status, "concluido");
});
teste("carga programada reserva, cancelada devolve", () => {
  baseVazia(); receber("D1", 30000, "B1"); const c = carga();
  igual(disponivelEm("F1", "B1", "P1", "Granel"), 10000); recusa(() => carga(), "Não há estoque");
  cancelarCarga(c.id); igual(disponivelEm("F1", "B1", "P1", "Granel"), 30000);
});
teste("granel baixa pelo peso da balança", () => {
  baseVazia(); receber("D1", 30000, "B1"); const c = carga(); levarAteBalanca(c);
  expedirCarga({ id: c.id, tara: 15000, bruto: 35100, nf: "1" });
  igual(posicao("F1", "B1", "P1", "Granel").kg, 9900);
});
teste("a expedição exige pesagem coerente e nota inédita", () => {
  baseVazia(); receber("D1", 40000, "B1"); const a = carga(), b = carga();
  recusa(() => expedirCarga({ id: a.id, tara: 15000, bruto: 35000, nf: "1" }), "não está em carregamento");
  levarAteBalanca(a); levarAteBalanca(b);
  recusa(() => expedirCarga({ id: a.id, tara: 15000, bruto: 45000, nf: "1" }), "mais de 5%");
  expedirCarga({ id: a.id, tara: 15000, bruto: 35000, nf: "1" });
  recusa(() => expedirCarga({ id: b.id, tara: 15000, bruto: 35000, nf: "1" }), "Já existe");
});
teste("o ensaque troca granel por bags e registra a perda", () => {
  baseVazia(); receber("D1", 30000, "B1");
  const op = criarProducao({ tipo: "Ensaque", filialId: "F1", insumos: [{ boxId: "B1", produtoId: "P1", kg: 20000 }] });
  igual(disponivelEm("F1", "B1", "P1", "Granel"), 10000, "reserva"); iniciarProducao(op.id);
  recusa(() => concluirProducao(op.id, 21000), "não pode ser maior"); concluirProducao(op.id, 19000);
  igual([posicao("F1", "B1", "P1", "Granel").kg, posicao("F1", "BAG", "P1", "Bag").kg], [10000, 19000]);
  recusa(() => concluirProducao(op.id, 19000), "já foi concluída");
});
teste("bag só em número inteiro e baixa pela contagem", () => {
  baseVazia(); receber("D1", 30000, "B1");
  concluirProducao(criarProducao({ tipo: "Ensaque", filialId: "F1", insumos: [{ boxId: "B1", produtoId: "P1", kg: 20000 }] }).id, 20000);
  recusa(() => carga({ boxId: "BAG", emb: "Bag", kg: 1500 }), "inteiro"); const c = carga({ boxId: "BAG", emb: "Bag", kg: 10000 });
  levarAteBalanca(c); expedirCarga({ id: c.id, tara: 15000, bruto: 25080, nf: "1" });
  igual(posicao("F1", "BAG", "P1", "Bag").kg, 10000);
});
teste("a mistura consome as matérias-primas e, a granel, ocupa um box livre", () => {
  baseVazia(); receber("D1", 30000, "B1"); receber("D2", 30000, "B2");
  recusa(() => criarProducao({ tipo: "Mistura", filialId: "F1", produtoId: "P3", emb: "Bag", insumos: [{ boxId: "B1", produtoId: "P1", kg: 1000 }] }), "pelo menos duas");
  const op = criarProducao({ tipo: "Mistura", filialId: "F1", produtoId: "P3", emb: "Granel", insumos: [{ boxId: "B1", produtoId: "P1", kg: 10000 }, { boxId: "B2", produtoId: "P2", kg: 5000 }] });
  igual(op.boxId, "B3"); concluirProducao(op.id, 15000); igual(ocupacaoBox("F1", "B3"), 15000);
});
teste("o inventário lança só a diferença e respeita as reservas", () => {
  baseVazia(); receber("D1", 30000, "B1"); carga(); const local = { filialId: "F1", boxId: "B1", produtoId: "P1", emb: "Granel", motivo: "Contagem" };
  recusa(() => ajustarInventario({ ...local, kgContado: 19000 }), "reservadas"); igual(ajustarInventario({ ...local, kgContado: 29000 }).kg, -1000);
});
teste("cadastro não duplica nome nem reduz a D.I. abaixo do que já saiu", () => {
  baseVazia(); receber("D1", 30000, "B1");
  recusa(() => salvarCadastro("clientes", "C", undefined, { nome: "CLIENTE" }), "Já existe");
  recusa(() => salvarCadastro("dis", "D", "D1", { ...db.dis[0], qtd: 20000 }), "Já saíram");
});
/** Executa com o relógio adiantado em alguns dias. */
function emOutraData(dias, fn) {
  const Original = Date, avanco = dias * 864e5;
  globalThis.Date = class extends Original { constructor(...a) { a.length ? super(...a) : super(Original.now() + avanco); } };
  try { fn(); } finally { globalThis.Date = Original; }
}
teste("a demonstração fecha em qualquer data: sem estoque negativo, sem box estourado, um navio em descarga", () => {
  for (let dias = 0; dias < 60; dias++) emOutraData(dias, () => {
    definirBase(gerarDemonstracao()); const saldo = {};
    const caps = Object.fromEntries(db.filiais.flatMap(f => f.boxes.map(b => [f.id + b.id, b.cap])));
    for (const m of movimentos()) {
      const k = [m.filialId, m.boxId, m.produtoId, m.emb].join(); saldo[k] = (saldo[k] || 0) + m.kg;
      verdade(saldo[k] >= 0 && saldo[k] <= (caps[m.filialId + m.boxId] ?? Infinity), `daqui a ${dias} dias, ${k} chega a ${saldo[k]} em ${m.data}`);
    }
    verdade(estoque().every(x => x.disp >= 0), `daqui a ${dias} dias há reserva maior que o estoque`);
    igual(db.navios.map(n => resumoNavio(n).status).join(), "concluido,concluido,concluido,concluido,concluido,descarga,esperado,esperado", `navios daqui a ${dias} dias`);
  });
});
