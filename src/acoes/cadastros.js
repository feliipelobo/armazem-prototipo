/** Inclusão, edição e exclusão. Os campos vêm de config/cadastros.js. */
import { CADASTROS } from "../config/cadastros.js";
import { db } from "../dados/estado.js";
import { achar } from "../dominio/consultas.js";
import { salvarCadastro } from "../dominio/operacoes.js";
import { hoje } from "../util/datas.js";
import { kgDe } from "../util/formato.js";
import { $, aviso, botao, esc } from "../ui/componentes.js";
import { campos, confirmar, exigir, janela } from "../ui/janela.js";
import { concluir, rotaAtual } from "../app/ciclo.js";

const CAPACIDADE_NOVO_BOX = 2000000;
const linhaBox = b => `<div class="lbox"><input type="hidden" name="bid" value="${esc(b.id || "")}">
  <label><span>Nome</span><input name="bnome" value="${esc(b.nome)}"></label>
  <label><span>Capacidade (t)</span><input name="bcap" type="number" min="1" step="1" value="${b.cap / 1000}"></label></div>`;

function lerBoxes(atuais) {
  const f = new FormData($("#janela form")), ids = f.getAll("bid"), capacidades = f.getAll("bcap");
  let ultimo = Math.max(0, ...atuais.map(b => +b.id.slice(1)));
  return f.getAll("bnome").map((nome, i) => ({ id: ids[i] || "B" + (++ultimo), nome: nome.trim(), cap: kgDe(capacidades[i]) }));
}
/** Texto do formulário para o formato da base: kg inteiros, placa sem traço. */
function converter(tabela, lista, v) {
  const r = Object.fromEntries(lista.map(c => [c.chave, c.emToneladas ? kgDe(v[c.chave]) : c.tipo === "numero" ? Math.round(+v[c.chave]) : v[c.chave].trim()]));
  if (tabela === "veiculos") r.nome = r.nome.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return r;
}
function editar(tabela, id) {
  const def = CADASTROS[tabela], atual = id ? achar(tabela, id) : null, iniciais = { ...atual };
  for (const c of def.campos) if (c.emToneladas && atual) iniciais[c.chave] = atual[c.chave] / 1000;
  if (!atual && tabela === "dis") {
    const [tela, navioId] = rotaAtual().split("/");
    if (tela === "navios" && navioId) iniciais.navioId = navioId;
    iniciais.registro = hoje();
  }
  const boxes = tabela === "filiais" ? `<h3 class="sub">Boxes de armazenagem</h3><div id="lbox">${(atual?.boxes || []).map(linhaBox).join("")}</div>${botao("Adicionar box", "maisBox", "", "leve")}` : "";
  janela({
    titulo: atual ? `Editar ${def.um}` : def.novo, corpo: campos(def.campos, iniciais) + boxes, larga: true,
    enviar(v) {
      exigir(def.campos, v);
      const dados = converter(tabela, def.campos, v);
      if (tabela === "filiais") dados.boxes = lerBoxes(atual?.boxes || []);
      salvarCadastro(tabela, def.pref, id, dados);
      concluir("Cadastro salvo.");
    }
  });
}

export const novoCad = tabela => editar(tabela);
export const editarCad = ref => editar(...ref.split(":"));
export function excluirCad(ref) {
  const [tabela, id] = ref.split(":"), r = achar(tabela, id);
  if (CADASTROS[tabela].usos(id)) return aviso(`${r.nome} já está em uso e não pode ser excluído.`, "ruim");
  confirmar("Excluir registro", `${esc(r.nome)} será removido do cadastro.`, "Excluir", () => {
    db[tabela] = db[tabela].filter(x => x.id !== id);
    concluir("Registro excluído.");
  });
}
export function maisBox() {
  const l = $("#lbox");
  l.insertAdjacentHTML("beforeend", linhaBox({ nome: "Box " + (l.children.length + 1), cap: CAPACIDADE_NOVO_BOX }));
}
