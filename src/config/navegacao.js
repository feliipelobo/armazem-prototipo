/** Menu, relatórios e perfis de acesso. */
export const FLUXO = [
  ["navios", "Navios e descarga"], ["entrada", "Entrada no armazém"], ["estoque", "Estoque"],
  ["producao", "Produção"], ["carregamento", "Carregamento"], ["expedicao", "Expedição"]
];
export const VERSAO = "v0.9.0";
export const RELATORIOS = [["relatorios/mapa", "Expedição por cidade"], ["relatorios/clientes", "Toneladas por cliente"]];
export const PERFIS = [
  { id: "adm", nome: "Administrador", texto: "Visão completa da operação", inicio: "painel" },
  { id: "porto", nome: "Porto e descarga", texto: "Navios, D.I. e saída de veículos", inicio: "navios" },
  { id: "balanca", nome: "Balança", texto: "Entrada e pesagem no armazém", inicio: "entrada" },
  { id: "exp", nome: "Expedição", texto: "Carregamentos e romaneios", inicio: "carregamento" }
];

/** Grupo mostrado acima do título de cada tela. */
export const GRUPO_DA_TELA = Object.freeze({
  navios: "Operação", entrada: "Operação", estoque: "Operação", producao: "Operação", carregamento: "Operação", expedicao: "Operação",
  relatorios: "Relatórios", cadastros: "Cadastros"
});
