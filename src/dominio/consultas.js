/** Leituras da base: saldos, movimentações e posição de estoque. O estoque nunca é digitado, é a soma das movimentações. */
import { db } from "../dados/estado.js";
import { hoje } from "../util/datas.js";

export const achar = (tab, id) => db[tab].find(x => x.id === id);
export const nomeDe = (tab, id) => achar(tab, id)?.nome || "—";
export const filiaisArmazem = () => db.filiais.filter(f => f.boxes?.length);
export function nomeBox(filialId, boxId) {
  if (boxId === "BAG") return "Área de bags";
  return achar("filiais", filialId)?.boxes?.find(b => b.id === boxId)?.nome || "—";
}
export function novoId(pref) { db.seq = (db.seq || 1000) + 1; return pref + db.seq; }
export function proximoNumero(tab, ini) { return Math.max(ini, ...db[tab].map(x => +x.num || 0)) + 1; }

/* Saldo de uma D.I.: o que foi declarado menos o que já saiu do navio sobre caminhão */
export function saldoDI(di) {
  let saiu = 0, recebido = 0, pesoRec = 0, transito = 0, viagens = 0;
  for (const d of db.descargas) if (d.diId === di.id) {
    saiu += d.pesoPorto; viagens++;
    if (d.status === "recebido") { recebido += d.pesoAz; pesoRec += d.pesoPorto; } else transito += d.pesoPorto;
  }
  return { total: di.qtd, saiu, saldo: di.qtd - saiu, recebido, transito, viagens, quebra: pesoRec - recebido, pesoRec };
}
export function resumoNavio(n) {
  const dis = db.dis.filter(d => d.navioId === n.id).map(di => ({ di, ...saldoDI(di) }));
  const s = k => dis.reduce((a, d) => a + d[k], 0);
  const r = { dis, total: s("total"), saiu: s("saiu"), saldo: s("saldo"), recebido: s("recebido"), transito: s("transito"), viagens: s("viagens"), quebra: s("quebra"), pesoRec: s("pesoRec") };
  r.status = n.chegada.slice(0, 10) > hoje() && !r.saiu ? "esperado" : r.saldo > 0 || !dis.length ? "descarga" : "concluido";
  return r;
}

/* Livro de movimentações: tudo que entra e sai do armazém */
export function movimentos() {
  const m = [];
  for (const d of db.descargas) if (d.status === "recebido")
    m.push({ data: d.dataEntrada, tipo: "Entrada", doc: "Ticket " + d.num, filialId: d.filialId, boxId: d.boxId, produtoId: achar("dis", d.diId).produtoId, emb: "Granel", kg: d.pesoAz });
  for (const p of db.producoes) if (p.status === "concluida") {
    for (const i of p.insumos) m.push({ data: p.dataFim, tipo: "Consumo", doc: "OP " + p.num, filialId: p.filialId, boxId: i.boxId, produtoId: i.produtoId, emb: "Granel", kg: -i.kg });
    m.push({ data: p.dataFim, tipo: "Produção", doc: "OP " + p.num, filialId: p.filialId, boxId: p.emb === "Bag" ? "BAG" : p.boxId, produtoId: p.produtoId, emb: p.emb, kg: p.kgFinal });
  }
  for (const c of db.carregamentos) if (c.status === "expedido")
    m.push({ data: c.dataExp, tipo: "Expedição", doc: "NF " + c.nf, filialId: c.filialId, boxId: c.boxId, produtoId: c.produtoId, emb: c.emb, kg: -c.kg });
  for (const a of db.ajustes)
    m.push({ data: a.data, tipo: "Ajuste", doc: a.motivo, filialId: a.filialId, boxId: a.boxId, produtoId: a.produtoId, emb: a.emb, kg: a.kg });
  return m.sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : 0);
}

/* Posição de estoque por filial, box, produto e embalagem */
export function estoque(filialId = "") {
  const pos = new Map();
  const pega = x => {
    const k = [x.filialId, x.boxId, x.produtoId, x.emb].join("|");
    if (!pos.has(k)) pos.set(k, { k, filialId: x.filialId, boxId: x.boxId, produtoId: x.produtoId, emb: x.emb, kg: 0, reservado: 0 });
    return pos.get(k);
  };
  for (const m of movimentos()) pega(m).kg += m.kg;
  for (const c of db.carregamentos) if (c.status !== "expedido") pega(c).reservado += c.kg;
  for (const p of db.producoes) if (p.status !== "concluida")
    for (const i of p.insumos) pega({ filialId: p.filialId, boxId: i.boxId, produtoId: i.produtoId, emb: "Granel" }).reservado += i.kg;
  return [...pos.values()].filter(x => (x.kg || x.reservado) && (!filialId || x.filialId === filialId)).map(x => ({ ...x, disp: x.kg - x.reservado }));
}
export const daUnidade = (x, f) => !f || x.filialId === f;

export const somaKg = l => l.reduce((s, x) => s + x.kg, 0);
export const posicao = (filialId, boxId, produtoId, emb) => estoque(filialId).find(x => x.boxId === boxId && x.produtoId === produtoId && x.emb === emb);
export const disponivelEm = (...local) => posicao(...local)?.disp || 0;
export const ocupacaoBox = (filialId, boxId) => somaKg(estoque(filialId).filter(x => x.boxId === boxId));
/** Um box guarda um produto por vez. */
export const boxAceita = (filialId, boxId, produtoId) => estoque(filialId).filter(x => x.boxId === boxId && x.kg > 0).every(x => x.produtoId === produtoId);
