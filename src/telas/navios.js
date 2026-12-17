import { db, ui } from "../dados/estado.js";
import { achar, nomeDe, resumoNavio } from "../dominio/consultas.js";
import { ST_NAVIO, TOM_CANAL, botao, cabeca, corProd, esc, motorista, placa, produto, selo, tabela, vazio } from "../ui/componentes.js";
import { desenhoNavio } from "../ui/desenhos.js";
import { dataBR, dataHora } from "../util/datas.js";
import { numero, percentual, quilos, toneladas } from "../util/formato.js";

export function cartaoNavio(n, r, completo) {
  const [t, tom] = ST_NAVIO[r.status];
  return `<article class="cnavio"><header><div><h3><a href="#/navios/${esc(n.id)}">${esc(n.nome)}</a></h3><p>${esc(n.porto)}, ${r.status === "esperado" ? "previsto para" : "chegou em"} ${dataBR(n.chegada)}</p></div>${selo(t, tom)}</header>
    ${desenhoNavio(r.dis.map(d => ({ produtoId: d.di.produtoId, p: d.saldo / d.total })))}
    <ul class="saldos">${r.dis.map(d => `<li>${produto(d.di.produtoId)}<div class="trilho"><i style="width:${percentual(d.saldo, d.total)}%;background:${corProd(d.di.produtoId)}"></i></div><span><b>${toneladas(d.saldo)}</b> de ${toneladas(d.total)}</span></li>`).join("") || "<li>Nenhuma D.I. vinculada.</li>"}</ul>
    ${completo ? "" : `<footer><span>Saldo a descarregar: <b>${toneladas(r.saldo, 1)}</b></span>${r.status === "descarga" && r.saldo > 0 ? botao("Registrar saída de veículo", "novaDescarga", n.id, "forte") : `<a class="bt leve" href="#/navios/${esc(n.id)}">Abrir navio</a>`}</footer>`}</article>`;
}
export function telaNavios() {
  const l = db.navios.map(n => ({ n, r: resumoNavio(n) })).filter(a => !ui.filial || !a.r.dis.length || a.r.dis.some(d => d.di.filialId === ui.filial));
  const ord = { descarga: 0, esperado: 1 };
  const at = l.filter(a => a.r.status !== "concluido").sort((a, b) => ord[a.r.status] - ord[b.r.status] || (a.n.chegada < b.n.chegada ? -1 : 1));
  const fim = l.filter(a => a.r.status === "concluido").sort((a, b) => a.n.chegada < b.n.chegada ? 1 : -1);
  return cabeca("Navios e descarga", "O saldo diminui a cada veículo que sai do porto.", botao("Novo navio", "novoCad", "navios", "leve") + botao("Registrar saída de veículo", "novaDescarga", "", "forte")) +
    `<div class="navios">${at.map(a => cartaoNavio(a.n, a.r)).join("") || vazio("Nenhum navio ativo.")}</div>
    <section class="bloco"><header><h2>Navios concluídos</h2></header>${tabela("navfim", [
      { titulo: "Navio", celula: a => `<a href="#/navios/${esc(a.n.id)}">${esc(a.n.nome)}</a>` },
      { titulo: "Porto", celula: a => esc(a.n.porto) },
      { titulo: "Chegada", celula: a => dataBR(a.n.chegada) },
      { titulo: "Declarado", numerico: true, celula: a => toneladas(a.r.total) },
      { titulo: "Recebido", numerico: true, celula: a => toneladas(a.r.recebido, 1) },
      { titulo: "Quebra", numerico: true, celula: a => `${toneladas(a.r.quebra, 1)} (${numero(percentual(a.r.quebra, a.r.pesoRec), 2)}%)` },
      { titulo: "Viagens", numerico: true, celula: a => numero(a.r.viagens) }], fim)}</section>`;
}
export function telaNavio(id) {
  const n = achar("navios", id);
  if (!n) return vazio("Navio não encontrado.", '<a class="bt leve" href="#/navios">Voltar</a>');
  const r = resumoNavio(n), ids = r.dis.map(d => d.di.id), v = db.descargas.filter(d => ids.includes(d.diId)).sort((a, b) => a.data < b.data ? 1 : -1);
  const li = (t, x, c = "") => `<div class="${c}"><dt>${t}</dt><dd>${x}</dd></div>`;
  return `<a class="volta" href="#/navios">Voltar para navios</a>` +
    cabeca(esc(n.nome), `${esc(n.porto)}, ${esc(n.berco || "berço a definir")}. IMO ${esc(n.imo || "não informado")}, bandeira ${esc(n.bandeira || "não informada")}`, botao("Editar navio", "editarCad", "navios:" + n.id, "leve") + (r.status === "descarga" && r.saldo > 0 ? botao("Registrar saída de veículo", "novaDescarga", n.id, "forte") : "")) +
    `<div class="col2 a"><section class="bloco">${cartaoNavio(n, r, true)}</section>
    <section class="bloco"><header><h2>Resumo da descarga</h2></header><dl class="dados">${li("Declarado nas D.I.", toneladas(r.total, 1))}${li("Saiu do porto", toneladas(r.saiu, 1))}${li("Saldo no navio", toneladas(r.saldo, 1), "dest")}${li("A caminho do armazém", toneladas(r.transito, 1))}${li("Recebido no armazém", toneladas(r.recebido, 1))}${li("Quebra de peso", `${toneladas(r.quebra, 2)} (${numero(percentual(r.quebra, r.pesoRec), 2)}%)`)}</dl></section></div>
    <section class="bloco"><header><h2>D.I. deste navio</h2>${botao("Nova D.I.", "novoCad", "dis", "leve")}</header>${tabela("dinav", [
      { titulo: "Número", celula: d => esc(d.di.nome) },
      { titulo: "Produto", celula: d => produto(d.di.produtoId) },
      { titulo: "Canal", celula: d => selo(d.di.canal, TOM_CANAL[d.di.canal]) },
      { titulo: "Destino", celula: d => esc(nomeDe("filiais", d.di.filialId)) },
      { titulo: "Declarado", numerico: true, celula: d => toneladas(d.total, 1) },
      { titulo: "Saldo", numerico: true, celula: d => `<b>${toneladas(d.saldo, 1)}</b>` }], r.dis, { semDados: "Nenhuma D.I. vinculada a este navio." })}</section>
    <section class="bloco"><header><h2>Viagens</h2></header>${tabela("viag", [
      { titulo: "Ticket", celula: d => esc(d.num) },
      { titulo: "Saída do porto", celula: d => dataHora(d.data) },
      { titulo: "Placa", celula: d => placa(d.veiculoId) },
      { titulo: "Motorista", celula: d => motorista(d.veiculoId) },
      { titulo: "Produto", celula: d => produto(achar("dis", d.diId).produtoId) },
      { titulo: "Peso no porto", numerico: true, celula: d => quilos(d.pesoPorto) },
      { titulo: "Peso no armazém", numerico: true, celula: d => d.pesoAz ? quilos(d.pesoAz) : "—" },
      { titulo: "Situação", celula: d => d.status === "transito" ? selo("A caminho", "ambar") : selo("Recebido", "verde") }], v, { limite: 12, semDados: "Nenhum veículo saiu deste navio ainda." })}</section>`;
}
