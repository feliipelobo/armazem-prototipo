/** Exportação para planilha (CSV que o Excel abre direto). */
import { aviso } from "./componentes.js";

export function baixarCSV(nome, cab, linhas) {
  // apóstrofo evita que o Excel execute texto digitado como fórmula
  const cel = v => { let t = String(v ?? ""); if (/^[=+@\t\r-]/.test(t) && !/^-?[\d.,]+$/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; };
  const b = new Blob(["\ufeff" + [cab, ...linhas].map(l => l.map(cel).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = nome + ".csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  aviso("Planilha gerada: " + nome + ".csv");
}
