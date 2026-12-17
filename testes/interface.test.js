/** Percurso real na tela: abre o sistema em um quadro e usa botões e formulários como uma pessoa usaria. */
import { igual, teste, verdade } from "./executor.js";

const ROTAS = ["painel", "navios", "navios/N6", "navios/inexistente", "entrada", "estoque", "producao", "carregamento", "expedicao", "relatorios/mapa", "relatorios/clientes",
  ...["clientes", "filiais", "transportadoras", "veiculos", "dis", "navios", "produtos"].map(c => "cadastros/" + c)];
const erros = [];
let j, doc;
const espera = (ms = 30) => new Promise(r => setTimeout(r, ms));
const um = s => { const el = doc.querySelector(s); verdade(el, "não encontrei " + s); return el; };
const ir = async rota => { j.location.hash = "#/" + rota; await espera(); };
const clicar = async s => { um(s).click(); await espera(); };
function preencher(nome, valor) { const c = um(`#janela [name="${nome}"]`); c.value = valor; c.dispatchEvent(new j.Event("input", { bubbles: true })); }
const primeira = nome => [...um(`#janela [name="${nome}"]`).options].find(o => o.value).value;
const enviar = async () => { um("#janela [type=submit]").click(); await espera(); };
const base = () => JSON.parse(j.localStorage.getItem("armazem-demo-v1"));
const ultimo = l => l[l.length - 1];

teste("o sistema abre na escolha de perfil e entra", async () => {
  const q = document.createElement("iframe"); q.style.cssText = "width:1300px;height:800px"; q.src = "../index.html";
  sessionStorage.removeItem("perfil"); localStorage.removeItem("armazem-demo-v1");
  document.getElementById("quadro").append(q); await new Promise(r => { q.onload = r; }); await espera(400);
  j = q.contentWindow; doc = q.contentDocument;
  j.addEventListener("error", ev => erros.push(ev.message));
  await clicar('[data-id="adm"]'); igual(um("#tela h1").textContent, "Painel");
});
teste("todas as telas desenham em todas as unidades, sem erro nem texto quebrado", async () => {
  for (const unidade of ["", "F1", "F2"]) {
    const s = um("#f-unidade"); s.value = unidade; s.dispatchEvent(new j.Event("input", { bubbles: true }));
    for (const r of ROTAS) {
      await ir(r === j.location.hash.slice(2) ? "estoque" : r); await ir(r);
      const t = um("#tela").innerHTML; verdade(t.length > 60, "tela vazia em " + r);
      verdade(!/undefined|NaN|\[object|Infinity/.test(t), `texto quebrado em ${r}: ${t.match(/.{50}(undefined|NaN|\[object|Infinity).{20}/)?.[0]}`);
    }
  }
  const s = um("#f-unidade"); s.value = ""; s.dispatchEvent(new j.Event("input", { bubbles: true }));
});
teste("saída do porto, entrada e estoque pelo formulário", async () => {
  await ir("navios"); await clicar('.cab [data-acao="novaDescarga"]'); await enviar();
  verdade(!um("#janela .erro").hidden, "deveria exigir o veículo");
  preencher("veiculoId", "V1"); preencher("peso", 30000); await enviar();
  const v = ultimo(base().descargas); igual([v.status, v.pesoPorto], ["transito", 30000]);
  await ir("entrada"); await clicar(`[data-acao="darEntrada"][data-id="${v.id}"]`); preencher("peso", 29800);
  verdade(um("#resumo").textContent.includes("Acima da tolerância"), "deveria avisar a quebra"); await enviar();
  igual(base().descargas.find(x => x.id === v.id).pesoAz, 29800);
});
teste("carregamento do cadastro ao romaneio", async () => {
  await clicar('#menu a[href="#/painel"]'); await clicar('[data-acao="novoCarregamento"]');
  preencher("clienteId", "C4"); igual(um('#janela [name="cidade"]').value, "Passo Fundo/RS", "cidade sugerida");
  preencher("origem", primeira("origem")); preencher("veiculoId", "V1"); preencher("qtd", 30); await enviar();
  const c = ultimo(base().carregamentos); igual([c.status, c.kg], ["programado", 30000]); igual(j.location.hash, "#/carregamento");
  for (let i = 0; i < 3; i++) await clicar(`[data-acao="avancar"][data-id="${c.id}"]`);
  await enviar(); verdade(um(".romaneio").textContent.includes("30.000 kg"), "romaneio sem o peso");
  igual(base().carregamentos.find(x => x.id === c.id).status, "expedido"); await clicar('#janela footer [data-acao="fechar"]');
});
teste("mistura com três matérias-primas pelo formulário", async () => {
  await ir("producao"); await clicar('[data-acao="novaProducao"]'); preencher("tipo", "Mistura");
  const op = [...um('#janela [name="o1"]').options].filter(o => o.value).map(o => o.value);
  [1, 2, 3].forEach(n => { preencher("o" + n, op[n - 1]); preencher("q" + n, 10); }); await enviar();
  const p = ultimo(base().producoes); igual([p.insumos.length, p.kgPrev], [3, 30000]);
  await clicar(`[data-acao="iniciarOP"][data-id="${p.id}"]`); await clicar(`[data-acao="concluirOP"][data-id="${p.id}"]`); await enviar();
  igual(base().producoes.find(x => x.id === p.id).status, "concluida");
});
teste("cadastro inclui, trata texto perigoso e protege registro em uso", async () => {
  await ir("cadastros/clientes"); await clicar('[data-acao="novoCad"]');
  preencher("nome", "<img src=x onerror=alert(1)>"); preencher("doc", "1"); preencher("cidade", "Cascavel/PR"); await enviar();
  verdade(!doc.querySelector('#tela img[src="x"]'), "HTML do usuário foi interpretado"); igual(base().clientes.length, 11);
  await clicar('[data-acao="excluirCad"][data-id="clientes:C1"]'); igual(base().clientes.length, 11, "cliente em uso");
  for (const c of ["filiais:F1", "dis:D61", "veiculos:V1", "produtos:P1", "navios:N6", "transportadoras:T1"]) {
    await ir("cadastros/" + c.split(":")[0]); await clicar(`[data-acao="editarCad"][data-id="${c}"]`); await enviar();
    verdade(!um("#janela").open, `não salvou ${c}: ${doc.querySelector("#janela .erro")?.textContent}`);
  }
});
teste("nenhum erro de JavaScript durante o percurso", () => { igual(erros, []); localStorage.removeItem("armazem-demo-v1"); sessionStorage.removeItem("perfil"); });
