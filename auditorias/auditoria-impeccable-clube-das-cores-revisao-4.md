# Clube das Cores · Auditoria e correções

**19/20 na verificação local, ante 17/20.** Nenhum defeito ficou aberto nos cenários reproduzidos. O ponto restante corresponde à verificação de acessibilidade com leitores de tela reais e outros navegadores, que esta rodada não cobriu. A pontuação é uma avaliação técnica local.

| Dimensão | Pontuação | Evidência |
|---|---:|---|
| Acessibilidade | 3/4 | O axe-core retornou zero violações nas dez combinações verificadas de tema e estado. O contraste inconclusivo no scanner passou na medição sobre a imagem renderizada. Foram exercitados teclado, foco e movimento reduzido. |
| Desempenho | 4/4 | As consultas automáticas de sala permanecem serializadas. Todas as chamadas têm limite de espera. A animação preserva o movimento reduzido e o voo permanece baseado em transformação e opacidade. |
| Tematização | 4/4 | Tema escuro acompanha a preferência do sistema. Foram verificados painel, formulário, simulação e as duas revelações nos temas claro e escuro. |
| Responsividade | 4/4 | Seis larguras testadas de 320 a 1.440 px. A carta exibe todos os caracteres de uma cor personalizada longa em 320 px. |
| Integridade | 4/4 | O painel, o sorteio com participantes independentes e a versão offline passaram. A interface distingue a animação já encerrada da espera pela rede. |

## Correções aplicadas e conferidas

- Quando a animação termina e o servidor ainda está respondendo, o botão passa a mostrar **Aguardando o resultado…**. Se a chamada vence o prazo, a aplicação consulta o estado da sala uma vez antes de permitir a nova tentativa. Os testes cobriram resposta lenta, resultado já salvo com resposta perdida e falha sem resultado salvo.
- A interface herda o tema do sistema. Os botões, campos, avisos e estados usam valores semânticos nos dois temas. As ilustrações mantêm as cores da carta, da fotografia e do pote.
- Na medição sobre o raster, as amostras inconclusivas do axe-core ficaram entre **4,99:1 e 11,21:1**. O resultado inclui o texto sobre o papel e as iniciais nas duas paletas. O botão principal na paleta clara manteve **6,83:1**.
- A verificação incluiu a atualização de prontidão com foco preservado, falha e recuperação de rede, nomes longos, alvos de toque de 44 px, a sequência das animações e a versão offline.

## Limites

Os testes rodaram em Chromium com dados de rede controlados, fontes de fallback e toque emulado. A revisão de contraste cobriu os pontos que pediam verificação manual, além das amostras das rodadas anteriores. O detector e o armazenamento do Impeccable continuam indisponíveis no ambiente. Foi usado axe-core 4.11.1 como complemento, sem adicionar uma dependência ao projeto. Uma confirmação de acessibilidade completa ainda exige leitores de tela e outros navegadores.
