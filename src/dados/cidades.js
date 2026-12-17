/** Cidades atendidas, com coordenadas para o mapa. */
export const CIDADES = [
  ["Campo Mourão","PR",-24.05,-52.38],["Cascavel","PR",-24.96,-53.46],["Toledo","PR",-24.72,-53.74],
  ["Maringá","PR",-23.42,-51.94],["Londrina","PR",-23.31,-51.16],["Guarapuava","PR",-25.39,-51.46],
  ["Ponta Grossa","PR",-25.10,-50.16],["Castro","PR",-24.79,-50.01],["Pato Branco","PR",-26.23,-52.67],
  ["Paranaguá","PR",-25.52,-48.51],["Xanxerê","SC",-26.88,-52.40],["Chapecó","SC",-27.10,-52.62],
  ["Campos Novos","SC",-27.40,-51.22],["Lages","SC",-27.82,-50.33],["Curitibanos","SC",-27.28,-50.58],
  ["Canoinhas","SC",-26.18,-50.39],["São Miguel do Oeste","SC",-26.73,-53.52],["Concórdia","SC",-27.23,-52.03],
  ["São Francisco do Sul","SC",-26.24,-48.64],["Passo Fundo","RS",-28.26,-52.41],["Erechim","RS",-27.63,-52.27],
  ["Três Palmeiras","RS",-27.62,-52.84],["Cruz Alta","RS",-28.64,-53.61],["Ijuí","RS",-28.39,-53.91],
  ["Santa Maria","RS",-29.68,-53.81],["Vacaria","RS",-28.51,-50.93],["Carazinho","RS",-28.28,-52.79]
].map(([nome, uf, lat, lon]) => ({ id: nome + "/" + uf, nome, uf, lat, lon }));
