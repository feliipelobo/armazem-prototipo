# Gestão de armazém de fertilizantes (protótipo)

Controla o fertilizante do navio à expedição: descarga, saldo por D.I., entrada no armazém, estoque por box, produção, carregamento e relatórios.

**Demonstração:** https://feliipelobo.github.io/armazem-prototipo/

Clientes, veículos, navios e quantidades são fictícios. Os lançamentos ficam apenas no navegador de quem testa.

## Fluxo atendido

```
Navio e D.I. > Descarga (veículos) > Saldo > Entrada no armazém > Estoque contabilizado
                                                                        |
                                Expedição < Carregamento (bag ou granel) < Produção
```

| Área | O que faz |
| --- | --- |
| Painel | Posição de cada etapa, gráfico mensal, estoque por produto e avisos |
| Operação | Navios e descarga, entrada, estoque, produção, carregamento e expedição com romaneio |
| Relatórios | Mapa de expedição por cidade e toneladas por cliente e mês, com exportação para planilha |
| Cadastros | Clientes, matriz e filiais, transportadoras, veículos, D.I., navios e produtos |

## Como rodar

São módulos ES nativos, sem instalação nem compilação. Basta servir a pasta, por exemplo com a extensão Live Server do VS Code. Abrir o arquivo direto do disco não funciona, porque o navegador bloqueia módulos nesse modo.

Testes: abra `testes/` no mesmo servidor, ou [na demonstração](https://feliipelobo.github.io/armazem-prototipo/testes/).

A organização do código e as regras de negócio estão em [docs/ARQUITETURA.md](docs/ARQUITETURA.md).
