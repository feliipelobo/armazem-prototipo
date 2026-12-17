/** Busca em toda a operação: placa, nota, ticket, cliente, navio ou D.I. Atalho Ctrl+K. */
import { db, ui } from "../dados/estado.js";
import { achar, nomeDe } from "../dominio/consultas.js";
import { dataBR, diaRelativo } from "../util/datas.js";
import { esc } from "./componentes.js";

const LIMITE = 8;
let achados = [];

const normal = t => String(t ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Cada resultado sabe para qual tela ir e qual filtro deixar preenchido. */
function procurar(termo) {
  const q = normal(termo).trim();
  if (q.length < 2) return [];
  const tem = (...v) => v.some(x => normal(x).includes(q));
  const r = [];
  for (const v of db.veiculos) if (tem(v.nome, v.motorista))
    r.push({ tipo: "Veículo", titulo: v.nome, detalhe: `${v.motorista}, ${v.tipo}`, rota: "carregamento", filtro: ["car", v.nome] });
  for (const c of db.clientes) if (tem(c.nome, c.doc))
    r.push({ tipo: "Cliente", titulo: c.nome, detalhe: c.cidade, rota: "expedicao", filtro: ["exp", c.nome] });
  for (const n of db.navios) if (tem(n.nome, n.imo))
    r.push({ tipo: "Navio", titulo: n.nome, detalhe: n.porto, rota: "navios/" + n.id });
  for (const d of db.dis) if (tem(d.nome))
    r.push({ tipo: "D.I.", titulo: d.nome, detalhe: nomeDe("navios", d.navioId), rota: "navios/" + d.navioId });
  for (const c of db.carregamentos) if (c.nf && tem(c.nf))
    r.push({ tipo: "Nota", titulo: "NF " + c.nf, detalhe: `${nomeDe("clientes", c.clienteId)}, ${dataBR(c.dataExp)}`, rota: "expedicao", filtro: ["exp", c.nf], periodo: c.dataExp });
  for (const d of db.descargas) if (d.status === "recebido" && tem(d.num))
    r.push({ tipo: "Ticket", titulo: "Ticket " + d.num, detalhe: `${nomeDe("veiculos", d.veiculoId)}, ${nomeDe("navios", achar("dis", d.diId)?.navioId)}`, rota: "entrada", filtro: ["ent", String(d.num)] });
  return r.slice(0, LIMITE);
}

export function caixaBusca() {
  const termo = ui.f.global || "";
  achados = procurar(termo);
  const lista = termo.trim().length < 2 ? "" : `<ul class="achados" role="listbox">${achados.length
    ? achados.map((a, i) => `<li><button type="button" data-acao="abrirAchado" data-id="${i}"><small>${a.tipo}</small><b>${esc(a.titulo)}</b><span>${esc(a.detalhe)}</span></button></li>`).join("")
    : `<li class="nada">Nada encontrado para "${esc(termo)}"</li>`}</ul>`;
  return `<div class="global"><input type="search" id="f-global" data-filtro="global" value="${esc(termo)}" placeholder="Buscar placa, nota, ticket, cliente..." autocomplete="off" aria-label="Busca geral"><kbd>Ctrl K</kbd>${lista}</div>`;
}

/** Abre o resultado escolhido com o filtro da tela já preenchido. */
export function abrirAchado(i) {
  const a = achados[+i];
  if (!a) return;
  ui.f.global = "";
  if (a.filtro) ui.f[a.filtro[0]] = a.filtro[1];
  // nota antiga: amplia o período da expedição para ela aparecer
  const desde = ui.f.expde ?? diaRelativo(-30).slice(0, 10);
  if (a.periodo && a.periodo.slice(0, 10) < desde) ui.f.expde = a.periodo.slice(0, 10);
  location.hash = "#/" + a.rota;
}
