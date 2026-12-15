# Auditoria Impeccable · Clube das Cores · Revisão 3

**17/20 · Bom.** A versão anterior recebeu 15/20. As três correções da rodada anterior passaram novamente. A integridade visual passou na inspeção manual, com os efeitos de carta e pote reservados às suas respectivas etapas.

| Dimensão | Nota | Evidência |
|---|---:|---|
| Acessibilidade | 3/4 | A sala conserva o foco durante a sincronização. A simulação responde a teclado, toque e movimento reduzido. |
| Desempenho | 4/4 | Uma consulta de sincronização por vez no cenário com resposta de 2,9 s. Os arquivos públicos somam cerca de 137 KiB sem compressão, antes das fontes externas. |
| Tematização | 3/4 | Ações, estados, erros e superfícies funcionais usam variáveis. Os materiais ilustrados mantêm gradientes próprios. |
| Responsividade | 4/4 | Seis larguras passaram sem rolagem horizontal no conteúdo padrão. A cor de 32 caracteres permaneceu inteiramente visível a 320 px. |
| Integridade | 3/4 | O sorteio completo passou em cinco sessões. Uma resposta pendente na revelação pode prolongar o estado de animação. |

## Achado desta rodada

**P2 · A mensagem de animação permanece após o papel abrir quando a resposta do sorteio demora.** Em 390 px, com a resposta ao pedido de revelar o nome retida por cerca de 8,5 segundos, a folha ficou aberta e vazia e o botão desabilitado continuou exibindo “Desamassando o papel…”. Nenhum aviso apareceu durante essa espera. Quando a resposta foi liberada, o nome apareceu. O POST não tem o prazo aplicado às consultas de sincronização.

- **Local** · `public/app.js:275`, `public/app.js:503` e `public/app.js:529`.
- **Impacto** · A participante não sabe se a animação segue em andamento ou se a sala aguarda a rede.
- **Ação proposta** · Ao terminar a animação com a resposta ainda pendente, mostrar “Aguardando o resultado…”. Aplicar um prazo de resposta e consultar o estado da sala antes de oferecer nova tentativa, pois o servidor pode ter concluído a revelação.
- **Comando sugerido** · `$impeccable harden`, seguido de `$impeccable polish` e nova auditoria.
- **Contagem** · 0 P0, 0 P1, 1 P2, 0 P3.

## Regressões verificadas

- Os 32 caracteres da cor de teste ficaram legíveis a 320 px, sem sobreposição da frente do envelope.
- Com falha simulada, a sala mostrou o aviso e manteve a última contagem visível. Após o retorno da conexão, a contagem foi atualizada, o aviso desapareceu e o foco ficou em “Convidar”.
- Com uma resposta demorando 2,9 segundos, o teste observou no máximo uma consulta de sincronização em andamento.
- A carta revelou a cor primeiro. O pote revelou o nome depois de o papel se desamassar. O teste de simulação verificou três larguras e a versão offline com movimento reduzido.
- Nas amostras de fundo sólido, o botão principal manteve contraste de 6,83:1 e o estado “Aguardando” manteve 5,35:1. Os botões medidos atingiram pelo menos 44 px de altura.

A avaliação usou inspeção de código, testes em Chromium, seis larguras entre 320 e 1.440 px e respostas de rede controladas. O detector e o armazenamento automático do Impeccable continuam indisponíveis neste ambiente. A nota não constitui certificação de acessibilidade.
