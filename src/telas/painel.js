import { db, ui } from "../dados/estado.js";
import { ESTOQUE_MINIMO, ETAPAS, TOLERANCIA } from "../dominio/constantes.js";
import { daUnidade, estoque, nomeDe, resumoNavio, saldoDI, somaKg } from "../dominio/consultas.js";
import { cartaoNavio } from "./navios.js";
import { TOM_ETAPA, botao, cabeca, esc, produto, selo, vazio } from "../ui/componentes.js";
import { icone } from "../ui/icones.js";
import { barrasEstoque, colunas, legenda } from "../ui/graficos.js";
import { agora, dataBR, diaRelativo, hoje, mesNome, ultimosMeses } from "../util/datas.js";
import { milhares, numero, percentual, toneladas } from "../util/formato.js";

const ICONES = ["navio", "balanca", "estoque", "carregamento", "expedicao"];

export function telaPainel() {
  const f = ui.filial, est = estoque(f), h = hoje(), mes = h.slice(0, 7);
  const emDesc = db.navios.map(n => ({ n, r: resumoNavio(n) })).filter(a => a.r.status === "descarga" && a.r.dis.some(d => daUnidade(d.di, f)));
  const saldoNavios = emDesc.flatMap(a => a.r.dis).filter(d => daUnidade(d.di, f)).reduce((s, d) => s + d.saldo, 0);
  const trans = db.descargas.filter(d => d.status === "transito" && daUnidade(d, f));
  const aberto = db.carregamentos.filter(c => c.status !== "expedido" && daUnidade(c, f));
  const exp = db.carregamentos.filter(c => c.status === "expedido" && daUnidade(c, f));
  const noMes = exp.filter(c => c.dataExp.startsWith(mes));
  const passos = [
    ["navios", "A descarregar", saldoNavios, emDesc.length === 1 ? "1 navio no porto" : emDesc.length + " navios no porto"],
    ["entrada", "A caminho", trans.reduce((s, d) => s + d.pesoPorto, 0), `${trans.length} veículos na estrada`],
    ["estoque", "Em estoque", somaKg(est), `${toneladas(est.reduce((s, x) => s + x.disp, 0))} disponíveis`],
    ["carregamento", "A carregar", somaKg(aberto), `${aberto.length} cargas na agenda`],
    ["expedicao", "Expedido no mês", somaKg(noMes), `${noMes.length} cargas em ${mesNome(mes)}`]
  ];
  const meses = ultimosMeses(6).map(m => {
    const l = exp.filter(c => c.dataExp.startsWith(m));
    return { rot: mesNome(m), Granel: somaKg(l.filter(c => c.emb === "Granel")), Bag: somaKg(l.filter(c => c.emb === "Bag")) };
  });
  const porProd = db.produtos.map(p => {
    const l = est.filter(x => x.produtoId === p.id);
    return { nome: p.nome, sigla: p.sigla, kg: somaKg(l), reservado: l.reduce((s, x) => s + x.reservado, 0), disp: l.reduce((s, x) => s + x.disp, 0) };
  }).filter(x => x.kg > 0).sort((a, b) => b.kg - a.kg);
  const ordem = Object.keys(ETAPAS), deHoje = aberto.filter(c => c.data <= h).sort((a, b) => ordem.indexOf(b.status) - ordem.indexOf(a.status));
  const al = alertas(f, porProd);
  return cabeca("Painel", `Atualizado em ${dataBR(h)}, ${agora().slice(11, 16)}`, botao("Novo carregamento", "novoCarregamento", "", "forte")) +
    `<section class="faixa" aria-label="Fluxo da operação">${passos.map(([r, t, kg, s], i) => `<a href="#/${r}">${icone(ICONES[i])}<span>${t}</span><strong>${milhares(kg)}<small> t</small></strong><em>${s}</em></a>`).join("")}</section>
    <div class="col2 a">
      <section class="bloco"><header><h2>Toneladas expedidas por mês</h2>${legenda()}</header>${colunas(meses)}</section>
      <section class="bloco"><header><h2>Estoque por produto</h2><a href="#/estoque">Ver boxes</a></header>${porProd.length ? barrasEstoque(porProd) : vazio("Sem estoque nesta unidade.")}</section>
    </div>
    <div class="col2 b">
      <section class="bloco"><header><h2>Navio em descarga</h2><a href="#/navios">Ver navios</a></header>${emDesc.length ? cartaoNavio(emDesc[0].n, emDesc[0].r) : vazio("Nenhum navio em descarga agora.")}</section>
      <div class="pilha">
        <section class="bloco"><header><h2>Pendências</h2>${al.length ? `<span class="contador">${al.length}</span>` : ""}</header>${al.length ? `<ul class="alertas">${al.map(a => `<li><a href="#/${a.r}">${selo(a.s, a.tom)}<span>${a.t}</span></a></li>`).join("")}</ul>` : vazio("Nada pendente.")}</section>
        <section class="bloco"><header><h2>Agenda de hoje</h2><a href="#/carregamento">Ver agenda</a></header>${deHoje.length ? `<ul class="lista">${deHoje.map(c => `<li><div><b>${esc(nomeDe("clientes", c.clienteId))}</b><span>${produto(c.produtoId, c.emb)} ${toneladas(c.kg)}</span></div>${selo(ETAPAS[c.status], TOM_ETAPA[c.status])}</li>`).join("")}</ul>` : vazio("Nenhuma carga em aberto para hoje.")}</section>
      </div>
    </div>`;
}
export function alertas(f, porProd) {
  const l = [], lim = diaRelativo(-7);
  for (const c of db.carregamentos) if (c.status !== "expedido" && c.data < hoje() && daUnidade(c, f))
    l.push({ s: "Atrasada", tom: "verm", r: "carregamento", t: `Carga ${esc(c.num)} estava prevista para ${dataBR(c.data)}` });
  for (const d of db.dis) if (d.canal === "Vermelho" && saldoDI(d).saldo > 0 && daUnidade(d, f))
    l.push({ s: "Canal vermelho", tom: "verm", r: "navios/" + esc(d.navioId), t: `D.I. ${esc(d.nome)} do ${esc(nomeDe("navios", d.navioId))}` });
  const q = db.descargas.filter(d => d.status === "recebido" && d.dataEntrada >= lim && daUnidade(d, f) && percentual(d.pesoPorto - d.pesoAz, d.pesoPorto) > TOLERANCIA);
  if (q.length) l.push({ s: "Quebra", tom: "ambar", r: "entrada", t: `${q.length} ${q.length > 1 ? "entradas" : "entrada"} acima de ${numero(TOLERANCIA, 2)}% nos últimos 7 dias` });
  for (const p of porProd) if (p.disp < ESTOQUE_MINIMO) l.push({ s: "Estoque baixo", tom: "ambar", r: "estoque", t: `${esc(p.sigla)} com ${toneladas(p.disp)} disponíveis` });
  return l.slice(0, 5);
}
