/** Datas no fuso do navegador. Formato interno: AAAA-MM-DDTHH:mm. */
export const doisDigitos = n => String(n).padStart(2, "0");
export const iso = d => `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}T${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}`;
export const agora = () => iso(new Date());
export const hoje = () => agora().slice(0, 10);
export function diaRelativo(off, min = 480) {
  const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + off); d.setMinutes(min); return iso(d);
}

export const dataBR = s => s ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : "—";
export const dataHora = s => s ? `${s.slice(8, 10)}/${s.slice(5, 7)}${s.length > 10 ? " " + s.slice(11, 16) : ""}` : "—";
export const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const mesNome = m => MESES[+m.slice(5, 7) - 1] + "/" + m.slice(2, 4);
export function ultimosMeses(n) {
  const d = new Date(); d.setDate(1); const r = [];
  for (let i = 0; i < n; i++) { r.unshift(`${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}`); d.setMonth(d.getMonth() - 1); }
  return r;
}
