/** Carregamento, pesagem de saída e romaneio. */
import { opcoesCidades } from "../config/cadastros.js";
import { db } from "../dados/estado.js";
import { PESO_BAG, SITUACAO_CARGA } from "../dominio/constantes.js";
import { achar, disponivelEm, filiaisArmazem, nomeBox, nomeDe } from "../dominio/consultas.js";
import { avancarCarga, cancelarCarga as cancelar, expedirCarga, programarCarga } from "../dominio/operacoes.js";
import { dataBR, hoje } from "../util/datas.js";
import { kgDe, numero, quilos, toneladas } from "../util/formato.js";
import { $, botao, esc } from "../ui/componentes.js";
import { RESUMO, campos, confirmar, exigir, janela, linha, opcoesVeiculos, resumir, trocarOpcoes, valores } from "../ui/janela.js";
import { concluir, irPara, unidadePadrao } from "../app/ciclo.js";
import { lerCodigo, origensComSaldo } from "./estoque.js";

export function novoCarregamento() {
  const lista = [
    { chave: "clienteId", rotulo: "Cliente", tipo: "select", opcoes: db.clientes, obrigatorio: true },
    { chave: "cidade", rotulo: "Cidade de destino", tipo: "select", opcoes: opcoesCidades, obrigatorio: true },
    { chave: "filialId", rotulo: "Unidade de saída", tipo: "select", opcoes: filiaisArmazem(), padrao: unidadePadrao(), obrigatorio: true },
    { chave: "emb", rotulo: "Embalagem", tipo: "select", opcoes: ["Granel", "Bag"], padrao: "Granel", obrigatorio: true },
    { chave: "origem", rotulo: "Produto e local", tipo: "select", opcoes: [], obrigatorio: true, inteiro: true },
    { chave: "veiculoId", rotulo: "Veículo", tipo: "select", opcoes: opcoesVeiculos(db.veiculos), obrigatorio: true, inteiro: true },
    { chave: "qtd", rotulo: "Quantidade", unidade: "t", tipo: "numero", passo: "0.001", obrigatorio: true, dica: "Em bags, cada tonelada é um bag." },
    { chave: "data", rotulo: "Data prevista", tipo: "date", padrao: hoje(), obrigatorio: true }
  ];
  let clienteAnterior = "";
  janela({
    titulo: "Novo carregamento", sub: "A quantidade fica reservada no estoque.", corpo: campos(lista) + RESUMO, ok: "Programar carga", larga: true,
    mudar(v) {
      // ao trocar de cliente, sugere a cidade de entrega do cadastro
      if (v.clienteId && v.clienteId !== clienteAnterior) { $('#janela [name="cidade"]').value = achar("clientes", v.clienteId).cidade; clienteAnterior = v.clienteId; }
      trocarOpcoes("origem", origensComSaldo(v.filialId, v.emb));
      const { origem } = valores(); if (!origem) return resumir();
      const o = lerCodigo(origem), livre = disponivelEm(v.filialId, o.boxId, o.produtoId, o.emb), depois = livre - kgDe(v.qtd);
      resumir(linha("Disponível agora", toneladas(livre, 1)), linha("Disponível depois desta carga", toneladas(depois, 1), depois < 0));
    },
    enviar(v) {
      exigir(lista, v);
      const carga = programarCarga({ clienteId: v.clienteId, cidade: v.cidade, filialId: v.filialId, ...lerCodigo(v.origem), veiculoId: v.veiculoId, kg: kgDe(v.qtd), data: v.data });
      concluir(`Carga ${carga.num} programada.`);
      irPara("carregamento");
    }
  });
}

export function cancelarCarga(id) {
  const c = achar("carregamentos", id);
  confirmar("Cancelar carga", `A carga ${esc(c.num)} de ${esc(nomeDe("clientes", c.clienteId))} será removida e o estoque volta a ficar disponível.`, "Cancelar a carga", () => {
    cancelar(id); concluir("Carga cancelada.");
  });
}

export function avancar(id) {
  if (achar("carregamentos", id).status === SITUACAO_CARGA.CARREGANDO) return pesarSaida(id);
  const carga = avancarCarga(id);
  concluir(carga.status === SITUACAO_CARGA.PATIO ? "Veículo no pátio." : "Carregamento iniciado.");
}

function pesarSaida(id) {
  const carga = achar("carregamentos", id), veiculo = achar("veiculos", carga.veiculoId);
  const proximaNota = Math.max(10000, ...db.carregamentos.map(c => +c.nf || 0)) + 1;
  const lista = [
    { chave: "tara", rotulo: "Tara", unidade: "kg", tipo: "numero", padrao: veiculo.tara, obrigatorio: true },
    { chave: "bruto", rotulo: "Peso bruto na saída", unidade: "kg", tipo: "numero", padrao: veiculo.tara + carga.kg, obrigatorio: true },
    { chave: "nf", rotulo: "Número da nota", padrao: proximaNota, obrigatorio: true, inteiro: true }
  ];
  janela({
    titulo: "Pesar e expedir", sub: `Carga ${esc(carga.num)}, ${esc(nomeDe("clientes", carga.clienteId))}, ${esc(veiculo.nome)}`, corpo: campos(lista) + RESUMO, ok: "Expedir carga",
    mudar(v) {
      const liquido = v.bruto - v.tara;
      resumir(
        linha("Peso líquido", quilos(liquido), liquido <= 0), linha("Diferença para o programado", quilos(liquido - carga.kg)),
        carga.emb === "Bag" && `<p class="nota">O estoque baixa pela contagem: ${numero(carga.kg / PESO_BAG)} bags.</p>`
      );
    },
    enviar(v) {
      exigir(lista, v);
      expedirCarga({ id, tara: +v.tara, bruto: +v.bruto, nf: v.nf });
      concluir("Carga expedida. Romaneio pronto.");
      romaneio(id);
    }
  });
}

export function romaneio(id) {
  const c = achar("carregamentos", id), cliente = achar("clientes", c.clienteId), veiculo = achar("veiculos", c.veiculoId), produto = achar("produtos", c.produtoId);
  const liquido = c.balanca || c.kg, item = (t, x) => `<div><dt>${t}</dt><dd>${esc(x || "—")}</dd></div>`;
  const embalagem = c.emb === "Bag" ? `bag (${numero(c.kg / PESO_BAG)} bags)` : "granel";
  janela({
    titulo: `Romaneio ${esc(c.num)}`, larga: true, extra: botao("Imprimir ou salvar em PDF", "imprimir", "", "forte"),
    corpo: `<div class="romaneio"><header><img src="img/logo.svg" alt="Terratrade" width="210" height="40"><div><b>Romaneio ${esc(c.num)}</b><span>Nota ${esc(c.nf)}, ${dataBR(c.dataExp)} ${c.dataExp.slice(11, 16)}</span></div></header>
      <dl>${item("Cliente", cliente.nome)}${item("CNPJ ou CPF", cliente.doc)}${item("Destino", c.cidade)}${item("Origem", `${nomeDe("filiais", c.filialId)}, ${nomeBox(c.filialId, c.boxId)}`)}
        ${item("Veículo", `${veiculo.nome} (${veiculo.tipo})`)}${item("Motorista", veiculo.motorista)}${item("Transportadora", nomeDe("transportadoras", veiculo.transportadoraId))}${item("Produto", `${produto.nome}, ${embalagem}`)}</dl>
      <dl class="pesos">${item("Tara", quilos(c.tara))}${item("Peso bruto", quilos(c.tara + liquido))}${item("Peso líquido", quilos(liquido))}</dl>
      <div class="assina"><span>Conferente</span><span>Motorista</span></div><small>Documento de demonstração, sem valor fiscal.</small></div>`
  });
}
export const imprimir = () => print();
