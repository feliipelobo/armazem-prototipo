/** Perfil, menu e manutenção da demonstração. */
import { PERFIS } from "../config/navegacao.js";
import { restaurar as restaurarBase, ui } from "../dados/estado.js";
import { aviso } from "../ui/componentes.js";
import { confirmar, fechar } from "../ui/janela.js";
import { desenhar, guardarPerfil, irPara } from "../app/ciclo.js";

export { fechar };
export function perfil(id) {
  ui.perfil = PERFIS.find(p => p.id === id);
  guardarPerfil(id);
  irPara(ui.perfil.inicio);
  desenhar(); scrollTo(0, 0);
}
export function sair() { ui.perfil = null; guardarPerfil(null); desenhar(); scrollTo(0, 0); }
export const menu = () => document.body.classList.toggle("menu-aberto");
export function mais(tabela) { ui.mais[tabela] = (ui.mais[tabela] || 0) + 25; desenhar(); }
export function restaurar() {
  confirmar("Restaurar demonstração", "Tudo que foi lançado neste navegador volta ao estado inicial.", "Restaurar", () => {
    restaurarBase(); fechar(); desenhar(); aviso("Demonstração restaurada.", "ok");
  });
}
