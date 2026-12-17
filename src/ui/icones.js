/** Ícones de linha (24×24, traço 1,75), desenhados para o sistema. */
const TRACOS = {
  painel: "M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z",
  navio: "M3 14h18l-2.5 5.5h-13zM6 14V9h7v5M13 11h4v3M8 9V6h3v3",
  balanca: "M3 18h18M5 18v-3h14v3M7 15v-4h6l3 4M9 8h6",
  estoque: "M3 20V9.5L12 4l9 5.5V20M7 20v-7h10v7M7 16.5h10",
  producao: "M8 4h8l2 4.5V20H6V8.5zM6 8.5h12M10 12.5h4",
  carregamento: "M2 7h11v9H2zM13 10h4l3.5 3.5V16H13M6 19.5a1.6 1.6 0 1 0 0-.1M17 19.5a1.6 1.6 0 1 0 0-.1",
  expedicao: "M4 12h11M11 7l5 5-5 5M20 4v16",
  mapa: "M12 21s-6-5.6-6-10.5a6 6 0 0 1 12 0C18 15.4 12 21 12 21zM12 12.5a2 2 0 1 0 0-.1",
  tabela: "M4 5h16v14H4zM4 10h16M10 10v9",
  busca: "M10.5 17a6.5 6.5 0 1 0 0-.1M15.5 15.5 20 20",
  sair: "M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9",
  restaurar: "M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"
};
export const icone = (nome, cls = "ico") =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${TRACOS[nome]}"/></svg>`;
