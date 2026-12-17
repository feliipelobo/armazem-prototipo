/** Gera seis meses de operação fictícia, sempre terminando hoje e sempre com os mesmos sorteios. */
import { CIDADES } from "./cidades.js";
import { diaRelativo, doisDigitos, hoje, iso } from "../util/datas.js";

export function gerarDemonstracao() {
  let s = 48271;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const entre = (a, b) => a + rnd() * (b - a);
  const inteiro = (a, b) => Math.floor(entre(a, b + 1));
  const um = l => l[Math.floor(rnd() * l.length)];
  const peso = l => { let t = l.reduce((a, x) => a + x[1], 0) * rnd(); for (const [v, p] of l) if ((t -= p) <= 0) return v; return l[0][0]; };
  const passo = (v, p) => Math.round(v / p) * p;

  const box = (id, nome, cap) => ({ id, nome, cap: cap * 1000 });
  const d = {
    gerado: hoje(), mexido: false, seq: 1000,
    filiais: [
      { id: "F1", nome: "Matriz Campo Mourão", tipo: "Matriz", cidade: "Campo Mourão/PR", cnpj: "00.000.000/0001-00", responsavel: "Gestor da matriz",
        boxes: [box("B1", "Box 1", 3000), box("B2", "Box 2", 3200), box("B3", "Box 3", 3000), box("B4", "Box 4", 2600), box("B5", "Box 5", 2800), box("B6", "Box 6", 2000)] },
      { id: "F2", nome: "Filial Xanxerê", tipo: "Filial", cidade: "Xanxerê/SC", cnpj: "00.000.000/0002-00", responsavel: "Gestor da filial",
        boxes: [box("B1", "Box 1", 3000), box("B2", "Box 2", 2500), box("B3", "Box 3", 2200), box("B4", "Box 4", 1800)] }
    ],
    produtos: [
      { id: "P1", nome: "MAP 11-52-00", sigla: "MAP", tipo: "Matéria-prima", ncm: "3105.40.00", cor: "#7C6B5A" },
      { id: "P2", nome: "Cloreto de Potássio 60%", sigla: "KCl", tipo: "Matéria-prima", ncm: "3104.20.90", cor: "#B4604A" },
      { id: "P3", nome: "Ureia 46%", sigla: "Ureia", tipo: "Matéria-prima", ncm: "3102.10.10", cor: "#8FA6BF" },
      { id: "P4", nome: "Sulfato de Amônio", sigla: "SAM", tipo: "Matéria-prima", ncm: "3102.21.00", cor: "#C2A86A" },
      { id: "P5", nome: "NP 08-40", sigla: "NP 08-40", tipo: "Matéria-prima", ncm: "3105.51.00", cor: "#5C7A99" },
      { id: "P6", nome: "NPS 01-34-00", sigla: "NPS 01-34", tipo: "Matéria-prima", ncm: "3105.59.00", cor: "#7E9B3C" },
      { id: "P7", nome: "NPK 12-15-15", sigla: "NPK 12-15-15", tipo: "Mistura", ncm: "3105.20.00", cor: "#8A6F8F" }
    ],
    clientes: [
      ["Cooperativa Vale Dourado", "Cascavel/PR", 10], ["Agro Três Rios", "Guarapuava/PR", 8], ["Fazenda Santa Helena", "Campo Mourão/PR", 6],
      ["Cooperativa Alto Planalto", "Passo Fundo/RS", 9], ["Sementes Boa Safra", "Campos Novos/SC", 7], ["Agrícola Pinheiral", "Lages/SC", 4],
      ["Grupo Terra Roxa", "Londrina/PR", 6], ["Agropecuária Rio Claro", "Chapecó/SC", 7], ["Fazendas Reunidas Ijuí", "Ijuí/RS", 4], ["Campo Forte Insumos", "Ponta Grossa/PR", 5]
    ].map(([nome, cidade, p], i) => ({ id: "C" + (i + 1), nome, doc: `00.000.${doisDigitos(i + 1)}0/0001-00`, cidade, contato: "Setor de compras", telefone: "(00) 5555-01" + doisDigitos(i + 1), _p: p })),
    transportadoras: ["Rodo Sul Cargas", "Expresso Araucária", "Transgrãos Paraná", "Rota Catarinense", "Frota própria"]
      .map((nome, i) => ({ id: "T" + (i + 1), nome, cnpj: `00.000.${doisDigitos(i + 1)}1/0001-00`, rntrc: "0000000" + (i + 1), cidade: um(["Campo Mourão/PR", "Xanxerê/SC", "Ponta Grossa/PR", "Chapecó/SC"]), telefone: "(00) 5555-02" + doisDigitos(i + 1) })),
    veiculos: [], navios: [], dis: [], descargas: [], carregamentos: [], producoes: [], ajustes: []
  };

  const TIPOS = { "Truck": 14000, "Carreta LS": 32000, "Bitrem": 37000, "Rodotrem": 49000 };
  const motoristas = ["Ademir S.", "Cláudio R.", "Edson M.", "Gilberto P.", "Ivo T.", "Jair B.", "Leandro C.", "Marcos V.", "Nelson F.", "Paulo H.", "Roberto K.", "Sandro L.", "Tiago N.", "Valmir D.", "Wagner O.", "Zeca A.", "Darci G.", "Fábio E."];
  const L = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  motoristas.forEach((motorista, i) => {
    const tipo = ["Bitrem", "Carreta LS", "Rodotrem", "Bitrem", "Carreta LS", "Truck"][i % 6];
    d.veiculos.push({ id: "V" + (i + 1), nome: `${um(L)}${um(L)}${um(L)}${inteiro(0, 9)}${um("ABCDEFGHIJ")}${inteiro(0, 9)}${inteiro(0, 9)}`, tipo, cap: TIPOS[tipo], tara: passo({ "Truck": 9000, "Carreta LS": 15500, "Bitrem": 20000, "Rodotrem": 25000 }[tipo] + entre(-400, 400), 20), motorista, transportadoraId: "T" + (i % 5 + 1) });
  });
  const grandes = d.veiculos.filter(v => v.tipo !== "Truck");

  const boxDe = { F1: { P1: "B1", P2: "B2", P3: "B3", P4: "B4", P5: "B5" }, F2: { P2: "B1", P3: "B2", P1: "B3", P6: "B4" } };
  const navios = [
    [-165, "MV Aurora do Sul", "São Francisco do Sul", "Panamá", "Marrocos", [["P1", 2900, "F1"], ["P2", 3300, "F1"], ["P3", 2400, "F1"]]],
    [-152, "MV Boreal Star", "Paranaguá", "Libéria", "Canadá", [["P2", 2900, "F2"], ["P3", 2300, "F2"], ["P1", 2100, "F2"], ["P6", 1500, "F2"]]],
    [-108, "MV Costa Serena", "São Francisco do Sul", "Ilhas Marshall", "China", [["P4", 2400, "F1"], ["P5", 2500, "F1"], ["P2", 2300, "F1"]]],
    [-80, "MV Delta Harvest", "Paranaguá", "Malta", "Rússia", [["P2", 2100, "F2"], ["P3", 1900, "F2"], ["P6", 1100, "F2"]]],
    [-47, "MV Estrela Polar", "São Francisco do Sul", "Panamá", "Egito", [["P1", 2600, "F1"], ["P3", 2300, "F1"], ["P1", 1500, "F2"]]],
    [-3, "MV Fortuna Bay", "Paranaguá", "Libéria", "Canadá", [["P2", 3600, "F1"], ["P5", 2200, "F1"], ["P3", 1700, "F2"]]],
    [6, "MV Golden Field", "São Francisco do Sul", "Singapura", "Marrocos", [["P1", 3200, "F1"], ["P6", 1400, "F2"]]],
    [19, "MV Horizonte Azul", "Paranaguá", "Grécia", "China", [["P4", 3000, "F1"]]]
  ];
  navios.forEach(([off, nome, porto, bandeira, origem, dis], i) => {
    const n = { id: "N" + (i + 1), nome, imo: "90000" + doisDigitos(i + 1), bandeira, porto: porto === "Paranaguá" ? "Paranaguá/PR" : "São Francisco do Sul/SC", berco: "Berço " + inteiro(101, 209), chegada: diaRelativo(off, 360) };
    d.navios.push(n);
    dis.forEach(([produtoId, t, filialId], j) => d.dis.push({ id: `D${i + 1}${j + 1}`, nome: `${diaRelativo(off - 5).slice(2, 4)}/${inteiro(1000000, 1999999)}-${inteiro(0, 9)}`, tipo: "D.I.", navioId: n.id, produtoId, qtd: t * 1000, origem, canal: peso([["Verde", 8], ["Amarelo", 2], ["Vermelho", 1]]), registro: diaRelativo(off - 5, 600).slice(0, 10), filialId, _off: off }));
  });

  // simulação dia a dia, com estoque corrente para nunca vender o que não existe
  const est = {}, chave = (f, p, e) => f + p + e, tem = (f, p, e) => est[chave(f, p, e)] || 0;
  const soma = (f, p, e, v) => est[chave(f, p, e)] = tem(f, p, e) + v;
  const chegando = [];
  const noBox = (f, p) => tem(f, p, "Granel") + chegando.reduce((a, [, f2, p2, kg]) => a + (f2 === f && p2 === p ? kg : 0), 0);
  const capacidade = (f, p) => d.filiais.find(x => x.id === f).boxes.find(b => b.id === boxDe[f][p]).cap;
  const minAgora = new Date().getHours() * 60 + new Date().getMinutes();
  const hora = (off, a, b) => diaRelativo(off, off === 0 ? Math.floor(entre(0.5, 1) * Math.max(1, Math.min(minAgora, b))) : inteiro(a, b));
  const restante = Object.fromEntries(d.dis.map(x => [x.id, x.qtd]));
  let ticket = 24100, nf = 10480, op = 310, num = 5200;
  const clientePor = f => peso(d.clientes.map(c => [c, c._p * ((c.cidade.endsWith("PR") ? f === "F1" : f === "F2") ? 5 : 1)]));

  for (let off = -165; off <= 0; off++) {
    while (chegando.length && chegando[0][0] < off) { const [, f, p, kg] = chegando.shift(); soma(f, p, "Granel", kg); }
    const sem = new Date(diaRelativo(off)).getDay(), util = off === 0 || (sem && sem !== 6);
    for (const di of d.dis) {
      if (di._off > off || restante[di.id] <= 0) continue;
      const viagens = off === 0 ? 5 : inteiro(8, 12);
      for (let k = 0; k < viagens && restante[di.id] > 0; k++) {
        const v = um(grandes), kg = Math.min(restante[di.id], passo(v.cap - entre(0, 900), 20));
        if (noBox(di.filialId, di.produtoId) + kg > capacidade(di.filialId, di.produtoId)) break; // box cheio: o navio espera
        restante[di.id] -= kg;
        const quebra = rnd() < .05 ? entre(.0026, .0042) : entre(0, .0017), emTransito = off === 0 && k >= 3;
        const saida = hora(off, 360, 900);
        const x = { id: "X" + (++ticket), num: ticket, diId: di.id, veiculoId: v.id, data: saida, pesoPorto: kg, status: emTransito ? "transito" : "recebido", filialId: di.filialId };
        if (!emTransito) {
          x.pesoAz = passo(kg * (1 - quebra), 10); x.boxId = boxDe[di.filialId][di.produtoId];
          const chega = new Date(new Date(saida).getTime() + entre(7, 11) * 36e5);
          x.dataEntrada = off === 0 ? saida : iso(chega);
          // só vira estoque disponível no dia em que o caminhão chega
          if (off === 0) soma(di.filialId, di.produtoId, "Granel", x.pesoAz); else chegando.push([off + 1, di.filialId, di.produtoId, x.pesoAz]);
        }
        d.descargas.push(x);
      }
    }
    if (!util) continue;
    for (const f of ["F1", "F2"]) {
      const prods = Object.keys(boxDe[f]);
      const bags = prods.reduce((a, p) => a + tem(f, p, "Bag"), 0);
      if (off < 0 && bags < 380000) {
        const p = prods.slice().sort((a, b) => tem(f, b, "Granel") - tem(f, a, "Granel"))[0];
        if (tem(f, p, "Granel") > 700000) {
          const kg = inteiro(10, 18) * 20000, kgFinal = Math.floor(kg * .998 / 1000) * 1000;
          const ini = hora(off, 420, 480);
          d.producoes.push({ id: "O" + (++op), num: op, tipo: "Ensaque", filialId: f, insumos: [{ produtoId: p, boxId: boxDe[f][p], kg }], produtoId: p, emb: "Bag", kgPrev: kg, kgFinal, status: "concluida", data: ini, dataFim: diaRelativo(off, inteiro(485, 500)) });
          soma(f, p, "Granel", -kg); soma(f, p, "Bag", kgFinal);
        }
      }
      const media = (f === "F1" ? 4.9 : 3.3) * (1 + .3 * Math.sin((off + 165) / 26));
      const cargas = off === 0 ? (f === "F1" ? 3 : 2) : Math.round(entre(.6, 1.4) * media);
      for (let k = 0; k < cargas; k++) {
        const emb = rnd() < .4 ? "Bag" : "Granel", v = um(d.veiculos);
        const kg = emb === "Bag" ? Math.floor(v.cap / 1000) * 1000 : passo(v.cap - entre(0, 700), 20);
        const reserva = emb === "Bag" ? 60000 : 380000;
        const op1 = prods.filter(p => tem(f, p, emb) - kg > reserva);
        if (!op1.length) continue;
        const p = peso(op1.map(p => [p, tem(f, p, emb)])), c = clientePor(f);
        const quando = hora(off, 510, 1050);
        d.carregamentos.push({ id: "G" + (++num), num, clienteId: c.id, produtoId: p, emb, kg, filialId: f, boxId: emb === "Bag" ? "BAG" : boxDe[f][p], veiculoId: v.id, cidade: rnd() < .72 ? c.cidade : um(CIDADES.filter(x => x.uf === c.cidade.slice(-2) && x.nome !== "Paranaguá" && x.nome !== "São Francisco do Sul")).id, status: "expedido", data: quando.slice(0, 10), dataExp: quando, tara: v.tara, nf: String(++nf) });
        soma(f, p, emb, -kg);
      }
    }
  }
  // agenda em aberto: uma carga por caminhão livre
  const livres = d.veiculos.slice(), agendados = new Set();
  [["F1", "programado", 0], ["F1", "patio", 0], ["F1", "carregando", 0], ["F2", "programado", 0], ["F2", "patio", 0], ["F1", "programado", 1], ["F2", "programado", 1], ["F1", "programado", 1], ["F2", "programado", 2]].forEach(([f, status, off]) => {
    const v = livres.splice(Math.floor(rnd() * livres.length), 1)[0], emb = rnd() < .45 ? "Bag" : "Granel";
    const kg = Math.floor(v.cap / 1000) * 1000;
    const op1 = Object.keys(boxDe[f]).filter(p => tem(f, p, emb) > kg * 1.5); if (!op1.length) return;
    const p = um(op1); let c; do c = clientePor(f); while (agendados.has(c.id)); agendados.add(c.id); soma(f, p, emb, -kg);
    d.carregamentos.push({ id: "G" + (++num), num, clienteId: c.id, produtoId: p, emb, kg, filialId: f, boxId: emb === "Bag" ? "BAG" : boxDe[f][p], veiculoId: v.id, cidade: c.cidade, status, data: diaRelativo(off).slice(0, 10) });
  });
  d.producoes.push({ id: "O" + (++op), num: op, tipo: "Mistura", filialId: "F1", insumos: [{ produtoId: "P1", boxId: "B1", kg: 60000 }, { produtoId: "P2", boxId: "B2", kg: 52000 }, { produtoId: "P4", boxId: "B4", kg: 88000 }], produtoId: "P7", emb: "Bag", kgPrev: 200000, status: "andamento", data: diaRelativo(0, Math.min(minAgora, 450)) });
  d.producoes.push({ id: "O" + (++op), num: op, tipo: "Ensaque", filialId: "F2", insumos: [{ produtoId: "P3", boxId: "B2", kg: 180000 }], produtoId: "P3", emb: "Bag", kgPrev: 180000, status: "aberta", data: diaRelativo(1, 480) });
  d.clientes.forEach(c => delete c._p); d.dis.forEach(x => delete x._off);
  return d;
}
