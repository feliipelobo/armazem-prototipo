/** Ciclo da tela: rota na URL, desenho e gravação. */
import { GRUPO_DA_TELA } from "../config/navegacao.js";
import { db, salvar, ui } from "../dados/estado.js";
import { filiaisArmazem } from "../dominio/consultas.js";
import { $, aviso } from "../ui/componentes.js";
import { texturas } from "../ui/desenhos.js";
import { fechar } from "../ui/janela.js";
import { barra, menu, telaPerfis } from "../telas/moldura.js";
import { telaCadastro } from "../telas/cadastros.js";
import { telaCarregamento } from "../telas/carregamento.js";
import { telaEntrada } from "../telas/entrada.js";
import { telaEstoque } from "../telas/estoque.js";
import { telaExpedicao } from "../telas/expedicao.js";
import { telaNavio, telaNavios } from "../telas/navios.js";
import { telaPainel } from "../telas/painel.js";
import { telaProducao } from "../telas/producao.js";
import { telaClientesMes, telaMapa } from "../telas/relatorios.js";

/** Primeira parte da rota escolhe a tela; a segunda é o parâmetro. Ex.: #/navios/N6 */
const TELAS = new Map(Object.entries({
  painel: telaPainel,
  navios: id => id ? telaNavio(id) : telaNavios(),
  entrada: telaEntrada,
  estoque: telaEstoque,
  producao: telaProducao,
  carregamento: telaCarregamento,
  expedicao: telaExpedicao,
  relatorios: qual => qual === "clientes" ? telaClientesMes() : telaMapa(),
  cadastros: telaCadastro
}));

export const rotaAtual = () => location.hash.replace(/^#\/?/, "") || "painel";
export const irPara = rota => { location.hash = "#/" + rota; };
export const unidadePadrao = () => ui.filial || filiaisArmazem()[0]?.id;
export function guardarPerfil(id) {
  try { id ? sessionStorage.setItem("perfil", id) : sessionStorage.removeItem("perfil"); } catch { /* segue sem lembrar */ }
}

export function desenhar() {
  $("#entrada").hidden = !!ui.perfil;
  $("#sistema").hidden = !ui.perfil;
  if (!ui.perfil) { $("#entrada").innerHTML = telaPerfis(); return; }

  const rota = rotaAtual(), [tela, parametro] = rota.split("/"), foco = guardarFoco(), rolagem = $("#menu").scrollTop;
  ui.trilha = GRUPO_DA_TELA[tela] || "";
  $("#texturas").innerHTML = texturas();
  $("#menu").innerHTML = menu(rota);
  $("#barra").innerHTML = barra();
  $("#menu").scrollTop = rolagem;
  $("#tela").innerHTML = (TELAS.get(tela) || telaPainel)(parametro);
  foco();
}
/** O filtro em uso continua com o foco e o cursor no lugar depois do redesenho. */
function guardarFoco() {
  const { id, type, selectionStart } = document.activeElement || {};
  if (!id?.startsWith("f-")) return () => {};
  return () => {
    const campo = document.getElementById(id);
    campo?.focus();
    if (type === "search") campo?.setSelectionRange(selectionStart, selectionStart);
  };
}

/** Encerra um lançamento: grava, fecha a janela, redesenha e confirma. */
export function concluir(mensagem) {
  db.mexido = true;
  salvar(); fechar(); desenhar();
  if (mensagem) aviso(mensagem, "ok");
}
