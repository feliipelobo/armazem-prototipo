/** Executor mínimo de testes: sem dependência, roda em qualquer navegador. */
const testes = [];
export const teste = (nome, fn) => testes.push({ nome, fn });

export function igual(recebido, esperado, sobre = "valor") {
  const a = JSON.stringify(recebido), b = JSON.stringify(esperado);
  if (a !== b) throw new Error(`${sobre}: esperava ${b}, recebeu ${a}`);
}
export function verdade(condicao, sobre) { if (!condicao) throw new Error(sobre); }
/** A função precisa lançar um erro cuja mensagem contenha o trecho. */
export function recusa(fn, trecho) {
  let erro = null;
  try { fn(); } catch (x) { erro = x; }
  if (!erro) throw new Error(`deveria recusar com "${trecho}"`);
  if (!erro.message.includes(trecho)) throw new Error(`esperava "${trecho}", recebeu "${erro.message}"`);
}

export async function executar() {
  const lista = document.getElementById("lista"), total = document.getElementById("total");
  let falhas = 0;
  for (const { nome, fn } of testes) {
    const li = document.createElement("li");
    try { await fn(); li.textContent = "Passou: " + nome; li.className = "ok"; } catch (erro) {
      falhas++; li.textContent = `FALHOU: ${nome}. ${erro.message}`; li.className = "falha"; console.error(nome, erro);
    }
    lista.append(li);
  }
  total.textContent = falhas ? `${falhas} de ${testes.length} testes falharam` : `${testes.length} testes passaram`;
  document.title = total.textContent;
}
