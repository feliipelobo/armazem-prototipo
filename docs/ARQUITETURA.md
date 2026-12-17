# Arquitetura

## Camadas

```
src/
  app/       ponto de entrada, rotas e ciclo de desenho
  acoes/     botões e formulários: leem a tela e chamam o domínio
  telas/     cada tela transforma a base em HTML, sem alterar nada
  ui/        peças comuns: tabela, janela, gráficos, desenhos, exportação
  config/    menu, perfis e definição dos cadastros
  dominio/   regras de negócio, sem conhecer a tela
  dados/     estado, persistência, demonstração e mapa
  util/      datas e formatação
  estilos/   CSS por responsabilidade
testes/      regras de negócio e percurso completo na interface
```

Só `dominio/operacoes.js` grava lançamentos. Quando uma regra impede a operação, ele lança `ErroRegra` com a mensagem e o campo, e a janela mostra o erro no lugar certo.

## Regras de negócio

- Pesos são guardados em kg inteiros.
- O estoque não é digitado. Ele é a soma de entradas, produção, expedição e ajustes (`movimentos()`).
- Saldo da D.I. = quantidade declarada menos o peso que saiu do porto.
- O estoque entra pelo peso da balança do armazém. A diferença para o peso do porto é a quebra, com tolerância de 0,25%.
- Um box guarda um produto por vez e não passa da capacidade.
- Carga programada e ordem de produção reservam estoque. Disponível = contabilizado menos reservado.
- Granel baixa pelo peso da balança. Bag baixa pela contagem (1 bag = 1 t).
- Na saída, o peso não pode diferir mais de 5% do programado, e a nota não se repete.

Tolerância, peso do bag e estoque mínimo ficam em `dominio/constantes.js`. Os valores atuais são suposições do protótipo, a confirmar com o cliente.

## Do protótipo para o sistema real

1. Trocar `dados/estado.js` por chamadas a uma API com banco de dados.
2. Validar `dominio/operacoes.js` também no servidor. Os testes servem de especificação.
3. Acrescentar login com senha e permissões: hoje o perfil só define a tela inicial.
4. Avaliar integração com balança e emissão de NF-e. Hoje o peso e o número da nota são digitados.
