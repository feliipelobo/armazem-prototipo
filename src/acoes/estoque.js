/** Inventário e ordens de produção. */
import { db } from "../dados/estado.js";
import { PESO_BAG } from "../dominio/constantes.js";
import { achar, estoque, filiaisArmazem, nomeBox, posicao, somaKg } from "../dominio/consultas.js";
import { ErroRegra, ajustarInventario, cancelarProducao, concluirProducao, criarProducao, iniciarProducao } from "../dominio/operacoes.js";
import { kgDe, numero, percentual, quilos, toneladas } from "../util/formato.js";
import { $, esc, opcoes } from "../ui/componentes.js";
import { RESUMO, campos, confirmar, exigir, janela, linha, resumir, trocarOpcoes, valores } from "../ui/janela.js";
import { concluir, irPara, unidadePadrao } from "../app/ciclo.js";

/** Posição de estoque como valor de select: "box|produto|embalagem". */
const codigo = x => [x.boxId, x.produtoId, x.emb].join("|");
export const lerCodigo = texto => { const [boxId, produtoId, emb] = texto.split("|"); return { boxId, produtoId, emb }; };
export const origensComSaldo = (filialId, emb) => estoque(filialId).filter(x => x.disp > 0 && x.emb === emb).sort((a, b) => b.disp - a.disp)
  .map(x => ({ id: codigo(x), nome: `${achar("produtos", x.produtoId)?.sigla}, ${nomeBox(filialId, x.boxId)}: ${toneladas(x.disp)} disponíveis` }));

export function novoAjuste() {
  const lista = [
    { chave: "filialId", rotulo: "Unidade", tipo: "select", opcoes: filiaisArmazem(), padrao: unidadePadrao(), obrigatorio: true, inteiro: true },
    { chave: "origem", rotulo: "Produto e local", tipo: "select", opcoes: [], obrigatorio: true, inteiro: true },
    { chave: "kg", rotulo: "Quantidade contada", unidade: "t", tipo: "numero", passo: "0.001", obrigatorio: true },
    { chave: "motivo", rotulo: "Motivo", exemplo: "Inventário mensal", obrigatorio: true }
  ];
  const itens = filialId => estoque(filialId).filter(x => x.kg > 0).map(x => ({ id: codigo(x), nome: `${achar("produtos", x.produtoId)?.sigla} ${x.emb.toLowerCase()}, ${nomeBox(filialId, x.boxId)}` }));
  janela({
    titulo: "Ajustar inventário", sub: "Informe o que foi contado. O sistema lança a diferença.", corpo: campos(lista) + RESUMO, ok: "Lançar ajuste",
    mudar(v) {
      trocarOpcoes("origem", itens(v.filialId));
      const { origem } = valores(); if (!origem) return resumir();
      const o = lerCodigo(origem), atual = posicao(v.filialId, o.boxId, o.produtoId, o.emb);
      resumir(linha("Contabilizado", quilos(atual.kg)), v.kg && linha("Diferença", quilos(kgDe(v.kg) - atual.kg)));
    },
    enviar(v) {
      exigir(lista, v);
      ajustarInventario({ filialId: v.filialId, ...lerCodigo(v.origem), kgContado: kgDe(v.kg), motivo: v.motivo.trim() });
      concluir("Ajuste lançado no extrato.");
    }
  });
}

/* ---------- produção ---------- */
const INSUMOS = [1, 2, 3];
const campoInsumo = n => `<label class="campo" for="c-o${n}"><span>Matéria-prima ${n}</span><select id="c-o${n}" name="o${n}"></select></label>
  <label class="campo" for="c-q${n}"><span>Quantidade <small>(t)</small></span><input id="c-q${n}" name="q${n}" type="number" min="0" step="0.001" inputmode="decimal"></label>`;
/** Linhas preenchidas do formulário. Linha pela metade é erro, não é ignorada. */
function lerInsumos(v, estrito) {
  return INSUMOS.slice(0, v.tipo === "Mistura" ? 3 : 1).flatMap(n => {
    const origem = v["o" + n], kg = kgDe(v["q" + n]);
    if (estrito && !!origem !== kg > 0) throw new ErroRegra(`Complete a matéria-prima ${n}: produto e quantidade.`, (origem ? "q" : "o") + n);
    if (!origem || !(kg > 0)) return [];
    const { boxId, produtoId } = lerCodigo(origem);
    return [{ boxId, produtoId, kg }];
  });
}
export function novaProducao() {
  const misturas = db.produtos.filter(p => p.tipo === "Mistura");
  const lista = [
    { chave: "tipo", rotulo: "Tipo", tipo: "select", opcoes: ["Ensaque", "Mistura"], padrao: "Ensaque", obrigatorio: true },
    { chave: "filialId", rotulo: "Unidade", tipo: "select", opcoes: filiaisArmazem(), padrao: unidadePadrao(), obrigatorio: true }
  ];
  const corpo = `${campos(lista)}<div class="grade">${campoInsumo(1)}</div>
    <div class="grade so-mistura">${campoInsumo(2)}${campoInsumo(3)}
      <label class="campo" for="c-produtoId"><span>Produto final</span><select id="c-produtoId" name="produtoId">${opcoes(misturas, misturas[0]?.id, misturas.length ? undefined : "Cadastre uma mistura")}</select></label>
      <label class="campo" for="c-emb"><span>Saída em</span><select id="c-emb" name="emb">${opcoes(["Bag", "Granel"], "Bag")}</select></label></div>${RESUMO}`;
  janela({
    titulo: "Nova produção", sub: "As matérias-primas ficam reservadas até a conclusão.", corpo, ok: "Criar ordem", larga: true,
    mudar(v) {
      for (const n of INSUMOS) trocarOpcoes("o" + n, origensComSaldo(v.filialId, "Granel"));
      $(".so-mistura").hidden = v.tipo !== "Mistura";
      const insumos = lerInsumos(valores()), total = somaKg(insumos), emBag = v.tipo === "Ensaque" || v.emb === "Bag";
      if (!total) return resumir();
      resumir(
        linha("Total da ordem", toneladas(total, 1) + (emBag ? `, ${numero(Math.floor(total / PESO_BAG))} bags de 1 t` : "")),
        ...(v.tipo === "Mistura" ? insumos.map(i => linha(esc(achar("produtos", i.produtoId).sigla), numero(percentual(i.kg, total), 1) + "%")) : [])
      );
    },
    enviar(v) {
      const ordem = criarProducao({ tipo: v.tipo, filialId: v.filialId, insumos: lerInsumos(v, true), produtoId: v.produtoId, emb: v.emb });
      concluir(`OP ${ordem.num} criada.`);
      irPara("producao");
    }
  });
}
export function iniciarOP(id) { iniciarProducao(id); concluir("Produção iniciada."); }
export function cancelarOP(id) {
  confirmar("Cancelar produção", `A OP ${esc(achar("producoes", id).num)} será removida e a matéria-prima volta a ficar disponível.`, "Cancelar a ordem", () => {
    cancelarProducao(id); concluir("Ordem cancelada.");
  });
}
export function concluirOP(id) {
  const ordem = achar("producoes", id), consumo = somaKg(ordem.insumos), emBag = ordem.emb === "Bag";
  const lista = [{ chave: "q", rotulo: emBag ? "Bags produzidos" : "Quantidade produzida", unidade: emBag ? "bags de 1 t" : "t", tipo: "numero", passo: emBag ? 1 : "0.001", padrao: ordem.kgPrev / 1000, obrigatorio: true, inteiro: true }];
  janela({
    titulo: `Concluir OP ${esc(ordem.num)}`, sub: "O estoque é atualizado ao concluir.", corpo: campos(lista) + RESUMO, ok: "Concluir produção",
    mudar(v) {
      const perda = consumo - kgDe(v.q);
      resumir(linha("Matéria-prima consumida", toneladas(consumo, 1)), linha("Perda no processo", `${toneladas(perda, 1)} (${numero(percentual(perda, consumo), 2)}%)`, perda < 0));
    },
    enviar(v) { exigir(lista, v); concluirProducao(id, kgDe(v.q)); concluir("Produção concluída e estoque atualizado."); }
  });
}
