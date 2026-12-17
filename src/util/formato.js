/** Formatação em português do Brasil. Pesos sempre em kg inteiros. */
export const numero = (v, d = 0) => (Object.is(v, -0) ? 0 : v).toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
export const toneladas = (kg, d = 0) => numero(kg / 1000, d) + " t";
export const milhares = (kg, d = 0) => numero(kg / 1000, d);
export const quilos = kg => numero(kg) + " kg";
export const percentual = (a, b) => b ? a / b * 100 : 0;
export const kgDe = t => Math.round(+t * 1000);
