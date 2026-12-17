/**
 * Operações do armazém: cada função valida a regra de negócio e só então altera a base.
 * Não conhece tela nem formulário. Quando algo não pode ser feito, lança ErroRegra.
 */
import { db } from "../dados/estado.js";
import { agora } from "../util/datas.js";
import { toneladas, quilos } from "../util/formato.js";
import { PESO_BAG, SITUACAO_CARGA } from "./constantes.js";
import { achar, boxAceita, disponivelEm, novoId, ocupacaoBox, posicao, proximoNumero, saldoDI, somaKg } from "./consultas.js";

export class ErroRegra extends Error {
  /** @param {string} mensagem texto mostrado ao usuário  @param {string} [campo] campo do formulário a corrigir */
  constructor(mensagem, campo) {
    super(mensagem);
    this.name = "ErroRegra";
    this.campo = campo;
  }
}
/** Interrompe a operação quando a condição é verdadeira. */
function impedir(condicao, mensagem, campo) {
  if (condicao) throw new ErroRegra(mensagem, campo);
}
const acharBox = (filialId, boxId) => achar("filiais", filialId)?.boxes.find(b => b.id === boxId);

/* ---------- porto ---------- */

/** Veículo sai do porto: o peso é abatido do saldo da D.I. */
export function registrarSaida({ diId, veiculoId, kg, data = agora() }) {
  const di = achar("dis", diId), veiculo = achar("veiculos", veiculoId);
  impedir(!(kg > 0), "Informe o peso.", "peso");
  impedir(kg > saldoDI(di).saldo, "O peso é maior que o saldo da D.I.", "peso");
  impedir(kg > veiculo.cap * 1.05, `O peso passa da capacidade do veículo (${quilos(veiculo.cap)}).`, "peso");
  const viagem = {
    id: novoId("X"), num: proximoNumero("descargas", 24000), diId, veiculoId, data,
    pesoPorto: kg, status: "transito", filialId: di.filialId
  };
  db.descargas.push(viagem);
  return viagem;
}

/** Veículo chega ao armazém: o peso da balança vira estoque contabilizado. */
export function receberVeiculo({ id, kg, boxId }) {
  const viagem = achar("descargas", id), box = acharBox(viagem.filialId, boxId);
  impedir(viagem.status !== "transito", "Este veículo já deu entrada.");
  impedir(!(kg > 0), "Informe o peso.", "peso");
  impedir(kg > viagem.pesoPorto * 1.02, "O peso está mais de 2% acima do registrado no porto.", "peso");
  impedir(!box || !boxAceita(viagem.filialId, boxId, achar("dis", viagem.diId).produtoId), "Este box já guarda outro produto.", "boxId");
  impedir(ocupacaoBox(viagem.filialId, boxId) + kg > box.cap, "Não cabe neste box. Escolha outro.", "boxId");
  return Object.assign(viagem, { status: "recebido", pesoAz: kg, boxId, dataEntrada: agora() });
}

/* ---------- inventário ---------- */

/** Lança no extrato a diferença entre o contado e o contabilizado. */
export function ajustarInventario({ filialId, boxId, produtoId, emb, kgContado, motivo }) {
  const atual = posicao(filialId, boxId, produtoId, emb), kg = kgContado - atual.kg, box = acharBox(filialId, boxId);
  impedir(!kg, "A contagem é igual ao estoque. Não há o que ajustar.");
  impedir(kgContado < atual.reservado, `Há ${toneladas(atual.reservado, 1)} reservadas. Cancele cargas antes de ajustar.`, "kg");
  impedir(emb === "Bag" && kgContado % PESO_BAG, "Informe um número inteiro de bags.", "kg");
  impedir(box && ocupacaoBox(filialId, boxId) + kg > box.cap, `Passa da capacidade do ${box?.nome}.`, "kg");
  const ajuste = { id: novoId("A"), data: agora(), filialId, boxId, produtoId, emb, kg, motivo };
  db.ajustes.push(ajuste);
  return ajuste;
}

/* ---------- produção ---------- */

/** Cria a ordem e reserva as matérias-primas até a conclusão. */
export function criarProducao({ tipo, filialId, insumos, produtoId, emb }) {
  const mistura = tipo === "Mistura", total = somaKg(insumos);
  impedir(!insumos.length, "Escolha a matéria-prima e a quantidade.", "o1");
  impedir(mistura && insumos.length < 2, "Uma mistura precisa de pelo menos duas matérias-primas.", "o2");
  impedir(new Set(insumos.map(i => i.boxId + i.produtoId)).size < insumos.length, "A mesma matéria-prima foi escolhida duas vezes.");
  impedir(mistura && !produtoId, "Cadastre um produto do tipo Mistura antes.");
  insumos.forEach((insumo, n) => {
    const livre = disponivelEm(filialId, insumo.boxId, insumo.produtoId, "Granel");
    impedir(insumo.kg > livre, `Só há ${toneladas(livre, 1)} de ${achar("produtos", insumo.produtoId).sigla} disponíveis.`, "q" + (n + 1));
  });
  const saida = mistura ? emb : "Bag", produtoFinal = mistura ? produtoId : insumos[0].produtoId;
  let boxId;
  if (saida === "Bag") impedir(total < PESO_BAG, "O mínimo para ensaque é 1 t.", "q1");
  else {
    boxId = achar("filiais", filialId).boxes.find(b => boxAceita(filialId, b.id, produtoFinal) && ocupacaoBox(filialId, b.id) + total <= b.cap)?.id;
    impedir(!boxId, "Não há box livre para a mistura a granel. Escolha saída em bag.", "emb");
  }
  const ordem = {
    id: novoId("O"), num: proximoNumero("producoes", 300), tipo, filialId, insumos, produtoId: produtoFinal, emb: saida, boxId,
    kgPrev: saida === "Bag" ? Math.floor(total / PESO_BAG) * PESO_BAG : total, status: "aberta", data: agora()
  };
  db.producoes.push(ordem);
  return ordem;
}
export function iniciarProducao(id) {
  const ordem = achar("producoes", id);
  impedir(ordem.status !== "aberta", "Esta ordem já foi iniciada.");
  ordem.status = "andamento";
}
export function cancelarProducao(id) {
  impedir(achar("producoes", id).status !== "aberta", "Só é possível cancelar ordens que ainda não começaram.");
  db.producoes = db.producoes.filter(p => p.id !== id);
}
/** Baixa as matérias-primas e dá entrada no produto final. */
export function concluirProducao(id, kgFinal) {
  const ordem = achar("producoes", id), consumo = somaKg(ordem.insumos);
  impedir(ordem.status === "concluida", "Esta ordem já foi concluída.");
  impedir(!(kgFinal > 0), "Informe a quantidade produzida.", "q");
  impedir(kgFinal > consumo, "A produção não pode ser maior que a matéria-prima consumida.", "q");
  if (ordem.emb === "Bag") impedir(kgFinal % PESO_BAG, "Informe um número inteiro de bags.", "q");
  else {
    const box = acharBox(ordem.filialId, ordem.boxId);
    impedir(!boxAceita(ordem.filialId, box.id, ordem.produtoId) || ocupacaoBox(ordem.filialId, box.id) + kgFinal > box.cap,
      `O ${box.nome} foi ocupado depois que a ordem foi criada. Libere o box para concluir.`);
  }
  return Object.assign(ordem, { status: "concluida", kgFinal, dataFim: agora() });
}

/* ---------- carregamento e expedição ---------- */

/** Programa a carga e reserva o estoque. */
export function programarCarga({ clienteId, cidade, filialId, boxId, produtoId, emb, veiculoId, kg, data }) {
  const veiculo = achar("veiculos", veiculoId);
  impedir(!(kg > 0), "Informe a quantidade.", "qtd");
  impedir(kg > disponivelEm(filialId, boxId, produtoId, emb), "Não há estoque disponível para esta quantidade.", "qtd");
  impedir(emb === "Bag" && kg % PESO_BAG, "Informe um número inteiro de bags.", "qtd");
  impedir(kg > veiculo.cap, `Este veículo carrega até ${toneladas(veiculo.cap)}.`, "qtd");
  const carga = {
    id: novoId("G"), num: proximoNumero("carregamentos", 5200), clienteId, cidade, filialId, boxId, produtoId, emb, veiculoId, kg,
    status: SITUACAO_CARGA.PROGRAMADO, data
  };
  db.carregamentos.push(carga);
  return carga;
}
/** Programado, no pátio, carregando. A última etapa exige pesagem: use expedirCarga. */
export function avancarCarga(id) {
  const carga = achar("carregamentos", id);
  const proxima = { [SITUACAO_CARGA.PROGRAMADO]: SITUACAO_CARGA.PATIO, [SITUACAO_CARGA.PATIO]: SITUACAO_CARGA.CARREGANDO }[carga.status];
  impedir(!proxima, "Esta carga precisa ser pesada para avançar.");
  carga.status = proxima;
  return carga;
}
export function cancelarCarga(id) {
  impedir(achar("carregamentos", id).status !== SITUACAO_CARGA.PROGRAMADO, "Só é possível cancelar cargas programadas.");
  db.carregamentos = db.carregamentos.filter(c => c.id !== id);
}
/** Pesa, emite e baixa o estoque. Granel baixa pelo peso da balança; bag baixa pela contagem. */
export function expedirCarga({ id, tara, bruto, nf }) {
  const carga = achar("carregamentos", id), liquido = Math.round(bruto - tara), nota = String(nf).trim();
  impedir(carga.status !== SITUACAO_CARGA.CARREGANDO, "Esta carga não está em carregamento.");
  impedir(!(liquido > 0), "O peso bruto precisa ser maior que a tara.", "bruto");
  impedir(Math.abs(liquido - carga.kg) > carga.kg * .05, "O peso difere mais de 5% do programado. Confira a pesagem.", "bruto");
  impedir(carga.emb === "Granel" && liquido - carga.kg > disponivelEm(carga.filialId, carga.boxId, carga.produtoId, "Granel"), "Não há estoque para o peso excedente.", "bruto");
  impedir(!nota, "Informe o número da nota.", "nf");
  impedir(db.carregamentos.some(c => String(c.nf) === nota), "Já existe uma expedição com esta nota.", "nf");
  return Object.assign(carga, {
    status: SITUACAO_CARGA.EXPEDIDO, tara: Math.round(tara), balanca: liquido,
    kg: carga.emb === "Bag" ? carga.kg : liquido, nf: nota, dataExp: agora()
  });
}

/* ---------- cadastros ---------- */

/** Inclui ou altera um registro, protegendo o que já tem movimentação. */
export function salvarCadastro(tabela, prefixo, id, dados) {
  const atual = id ? achar(tabela, id) : null;
  impedir(db[tabela].some(x => x.id !== id && x.nome.toLowerCase() === dados.nome.toLowerCase()), "Já existe um registro com este nome ou número.", "nome");
  if (tabela === "dis" && atual) {
    const s = saldoDI(atual);
    impedir(dados.qtd < s.saiu, `Já saíram ${toneladas(s.saiu, 1)} desta D.I. A quantidade não pode ser menor.`, "qtd");
    impedir(s.viagens && ["produtoId", "filialId", "navioId"].some(c => dados[c] !== atual[c]), "Esta D.I. já tem viagens. Navio, produto e destino não podem mudar.");
  }
  if (tabela === "filiais") {
    impedir(dados.boxes.some(b => !b.nome || !(b.cap > 0)), "Informe nome e capacidade de cada box.");
    const cheio = atual && dados.boxes.find(b => ocupacaoBox(atual.id, b.id) > b.cap);
    impedir(cheio, `O ${cheio?.nome} tem mais produto que a capacidade informada.`);
  }
  if (atual) return Object.assign(atual, dados);
  const novo = { id: novoId(prefixo), ...dados };
  db[tabela].push(novo);
  return novo;
}
