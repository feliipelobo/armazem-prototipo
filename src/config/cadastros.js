/** Definição dos cadastros: a tela, o formulário e a exclusão são montados a partir daqui. */
import { CIDADES } from "../dados/cidades.js";
import { db } from "../dados/estado.js";
import { achar, filiaisArmazem, nomeDe } from "../dominio/consultas.js";
import { dataBR, dataHora } from "../util/datas.js";

export const opcoesCidades = () => CIDADES.map(c => ({ id: c.id, nome: c.id })).sort((a, b) => a.nome.localeCompare(b.nome));
export const CADASTROS = {
  clientes: { nome: "Clientes", novo: "Novo cliente", um: "cliente", pref: "C", campos: [
    { chave: "nome", rotulo: "Nome ou razão social", obrigatorio: true, inteiro: true },
    { chave: "doc", rotulo: "CNPJ ou CPF", obrigatorio: true },
    { chave: "cidade", rotulo: "Cidade de entrega", tipo: "select", opcoes: opcoesCidades, obrigatorio: true },
    { chave: "contato", rotulo: "Contato" },
    { chave: "telefone", rotulo: "Telefone" }],
    usos: id => db.carregamentos.some(c => c.clienteId === id) },
  filiais: { nome: "Matriz e filiais", novo: "Nova unidade", um: "unidade", pref: "F", campos: [
    { chave: "nome", rotulo: "Nome da unidade", obrigatorio: true, inteiro: true },
    { chave: "tipo", rotulo: "Tipo", tipo: "select", opcoes: ["Matriz", "Filial"], obrigatorio: true },
    { chave: "cidade", rotulo: "Cidade", tipo: "select", opcoes: opcoesCidades, obrigatorio: true },
    { chave: "cnpj", rotulo: "CNPJ", obrigatorio: true },
    { chave: "responsavel", rotulo: "Responsável" }],
    usos: id => ["dis", "descargas", "carregamentos", "producoes", "ajustes"].some(t => db[t].some(x => x.filialId === id)) },
  transportadoras: { nome: "Transportadoras", novo: "Nova transportadora", um: "transportadora", pref: "T", campos: [
    { chave: "nome", rotulo: "Nome", obrigatorio: true, inteiro: true },
    { chave: "cnpj", rotulo: "CNPJ", obrigatorio: true },
    { chave: "rntrc", rotulo: "RNTRC (ANTT)" },
    { chave: "cidade", rotulo: "Cidade", tipo: "select", opcoes: opcoesCidades },
    { chave: "telefone", rotulo: "Telefone" }],
    usos: id => db.veiculos.some(v => v.transportadoraId === id) },
  veiculos: { nome: "Veículos", novo: "Novo veículo", um: "veículo", pref: "V", campos: [
    { chave: "nome", rotulo: "Placa", obrigatorio: true, exemplo: "ABC1D23" },
    { chave: "tipo", rotulo: "Tipo", tipo: "select", opcoes: ["Truck", "Carreta LS", "Bitrem", "Rodotrem"], obrigatorio: true },
    { chave: "cap", rotulo: "Capacidade", unidade: "kg", tipo: "numero", obrigatorio: true },
    { chave: "tara", rotulo: "Tara", unidade: "kg", tipo: "numero", obrigatorio: true },
    { chave: "motorista", rotulo: "Motorista", obrigatorio: true },
    { chave: "transportadoraId", rotulo: "Transportadora", tipo: "select", opcoes: () => db.transportadoras, obrigatorio: true, ver: v => nomeDe("transportadoras", v) }],
    usos: id => db.descargas.some(x => x.veiculoId === id) || db.carregamentos.some(x => x.veiculoId === id) },
  dis: { nome: "D.I.", novo: "Nova D.I.", um: "D.I.", pref: "D", campos: [
    { chave: "tipo", rotulo: "Documento", tipo: "select", opcoes: ["D.I.", "DUIMP"], obrigatorio: true, foraDaLista: true, padrao: "D.I." },
    { chave: "nome", rotulo: "Número", obrigatorio: true, exemplo: "26/0000000-0" },
    { chave: "navioId", rotulo: "Navio", tipo: "select", opcoes: () => db.navios, obrigatorio: true, ver: v => nomeDe("navios", v) },
    { chave: "produtoId", rotulo: "Produto", tipo: "select", opcoes: () => db.produtos.filter(p => p.tipo !== "Mistura"), obrigatorio: true, ver: v => achar("produtos", v)?.sigla },
    { chave: "qtd", rotulo: "Quantidade declarada", unidade: "t", tipo: "numero", passo: "0.001", obrigatorio: true, emToneladas: true },
    { chave: "filialId", rotulo: "Armazém de destino", tipo: "select", opcoes: () => filiaisArmazem(), obrigatorio: true, ver: v => nomeDe("filiais", v) },
    { chave: "origem", rotulo: "País de origem", foraDaLista: true },
    { chave: "canal", rotulo: "Canal", tipo: "select", opcoes: ["Verde", "Amarelo", "Vermelho"], obrigatorio: true },
    { chave: "registro", rotulo: "Data de registro", tipo: "date", obrigatorio: true, foraDaLista: true, ver: v => dataBR(v) }],
    usos: id => db.descargas.some(x => x.diId === id) },
  navios: { nome: "Navios", novo: "Novo navio", um: "navio", pref: "N", campos: [
    { chave: "nome", rotulo: "Nome do navio", obrigatorio: true, inteiro: true },
    { chave: "imo", rotulo: "Número IMO" },
    { chave: "bandeira", rotulo: "Bandeira" },
    { chave: "porto", rotulo: "Porto", tipo: "select", opcoes: ["São Francisco do Sul/SC", "Paranaguá/PR", "Rio Grande/RS", "Imbituba/SC", "Itajaí/SC"], obrigatorio: true },
    { chave: "berco", rotulo: "Berço" },
    { chave: "chegada", rotulo: "Chegada ou previsão", tipo: "datetime-local", obrigatorio: true, ver: v => dataHora(v) }],
    usos: id => db.dis.some(x => x.navioId === id) },
  produtos: { nome: "Produtos", novo: "Novo produto", um: "produto", pref: "P", campos: [
    { chave: "nome", rotulo: "Nome do produto", obrigatorio: true, inteiro: true },
    { chave: "sigla", rotulo: "Nome curto", obrigatorio: true },
    { chave: "tipo", rotulo: "Tipo", tipo: "select", opcoes: ["Matéria-prima", "Mistura"], obrigatorio: true },
    { chave: "ncm", rotulo: "NCM" },
    { chave: "cor", foraDaLista: true, rotulo: "Cor nas telas", tipo: "color", obrigatorio: true, padrao: "#35619e" }],
    usos: id => db.dis.some(x => x.produtoId === id) || db.carregamentos.some(x => x.produtoId === id) || db.producoes.some(x => x.produtoId === id || x.insumos.some(i => i.produtoId === id)) }
};
