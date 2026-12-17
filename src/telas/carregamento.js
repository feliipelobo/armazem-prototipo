import { db, filtro, ui } from "../dados/estado.js";
import { ETAPAS } from "../dominio/constantes.js";
import { achar, daUnidade, nomeBox, nomeDe, somaKg } from "../dominio/consultas.js";
import { botao, busca, cabeca, casa, esc, motorista, placa, produto, selo } from "../ui/componentes.js";
import { dataBR, hoje } from "../util/datas.js";
import { toneladas } from "../util/formato.js";

export const PROX = { programado: "Chegou no pátio", patio: "Iniciar carregamento", carregando: "Pesar e expedir" };
export function telaCarregamento() {
  const b = filtro("car"), h = hoje();
  const l = db.carregamentos.filter(c => daUnidade(c, ui.filial) && casa(b, c.num, nomeDe("clientes", c.clienteId), achar("veiculos", c.veiculoId)?.nome, c.cidade, achar("produtos", c.produtoId)?.sigla));
  const quando = (x, k) => k === "expedido" ? x.dataExp.slice(11, 16) : x.data === h ? "Hoje" : dataBR(x.data).slice(0, 5);
  const cartao = (x, k) => `<article><header><b>${esc(nomeDe("clientes", x.clienteId))}</b>${k !== "expedido" && x.data < h ? selo("Atrasada", "verm") : `<span class="nota">${quando(x, k)}</span>`}</header>
    <p>${produto(x.produtoId, x.emb)} <b>${toneladas(x.kg, x.kg % 1000 ? 1 : 0)}</b></p><p class="nota">${placa(x.veiculoId)} ${motorista(x.veiculoId)}<br>Destino: ${esc(x.cidade)}<br>Origem: ${esc(nomeBox(x.filialId, x.boxId))}, ${esc(achar("filiais", x.filialId)?.cidade)}</p>
    <footer>${k === "expedido" ? botao("Romaneio", "romaneio", x.id, "leve") : (k === "programado" ? botao("Cancelar", "cancelarCarga", x.id, "leve") : "") + botao(PROX[k], "avancar", x.id, k === "carregando" ? "forte" : "medio")}</footer></article>`;
  return cabeca("Carregamento", `${l.filter(x => x.status !== "expedido").length} cargas em aberto`, botao("Novo carregamento", "novoCarregamento", "", "forte")) +
    `<div class="flts">${busca("car", "Cliente, placa, cidade ou produto")}</div><div class="quadro">${Object.entries(ETAPAS).map(([k, t]) => {
      const c = l.filter(x => x.status === k && (k !== "expedido" || x.dataExp.slice(0, 10) === h)).sort((x, y) => x.data < y.data ? -1 : x.data > y.data ? 1 : x.num - y.num);
      return `<section><header><h2>${k === "expedido" ? "Expedido hoje" : t}</h2><span>${c.length} ${c.length === 1 ? "carga" : "cargas"}, ${toneladas(somaKg(c))}</span></header>${c.map(x => cartao(x, k)).join("") || '<p class="nada">Nenhuma carga nesta etapa.</p>'}</section>`;
    }).join("")}</div>`;
}
