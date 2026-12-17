/** Quebra de peso aceita entre o porto e o armazém, em %. */
export const TOLERANCIA = 0.25;

/** Peso de um bag, em kg. */
export const PESO_BAG = 1000;

/** Disponível abaixo deste peso (kg) gera aviso de estoque baixo no painel. */
export const ESTOQUE_MINIMO = 450000;

export const SITUACAO_CARGA = Object.freeze({
  PROGRAMADO: "programado", PATIO: "patio", CARREGANDO: "carregando", EXPEDIDO: "expedido"
});

/** Etapas da carga, na ordem em que acontecem. */
export const ETAPAS = Object.freeze({
  programado: "Programado", patio: "No pátio", carregando: "Carregando", expedido: "Expedido"
});
