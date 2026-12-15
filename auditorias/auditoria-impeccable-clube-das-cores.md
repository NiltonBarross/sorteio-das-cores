# Auditoria Impeccable · Clube das Cores

## Resultado

| Dimensão | Nota | Evidência principal |
|---|---:|---|
| Acessibilidade | 2/4 | Uma atualização de prontidão removeu o foco do botão selecionado. |
| Desempenho | 3/4 | Os arquivos iniciais são leves. O voo do papel anima coordenadas de layout. |
| Tematização | 2/4 | A paleta base usa variáveis, mas vários estados e superfícies têm valores locais. |
| Responsividade | 2/4 | As telas padrão se ajustaram em seis larguras. Um título válido produziu rolagem horizontal. |
| Integridade da implementação | 3/4 | Os componentes e os dois efeitos de revelação são coerentes com a dinâmica. |
| **Total** | **12/20** | **Aceitável, com correções importantes.** |

A integridade visual e funcional passa na inspeção manual. A carta revela a cor, o pote fica reservado para o nome e cada participante tem um resultado individual. A nota de integridade é manual porque o executável de contexto, detecção e armazenamento do plugin está indisponível neste ambiente.

Foram encontrados 6 pontos, com 0 P0, 2 P1, 4 P2 e 0 P3. A prioridade é preservar o foco na sala e permitir títulos longos em telas estreitas.

## Achados

| Prioridade | Achado e impacto | Correção proposta |
|---|---|---|
| **P1** | **A sincronização perde o foco do teclado.** Com o foco em “Convidar”, a contagem mudou de 0 para 1 pronta e o foco retornou ao corpo da página. O painel recria os controles a cada mudança de estado. Impacta a ordem de navegação, referência WCAG 2.4.3. Local: `public/app.js:238` e `public/app.js:490`. | Atualizar apenas os estados que mudaram ou preservar o foco no controle equivalente. Quando a próxima ação mudar, mover o foco de forma previsível. Usar `$impeccable harden`. |
| **P1** | **Um título aceito pelo sistema estoura a largura móvel.** Um nome de sala de 75 caracteres sem espaços gerou uma área de rolagem de 1.129 px em uma janela de 320 px. O cabeçalho da sala é conteúdo que deve se adaptar sem rolagem bidirecional, referência WCAG 1.4.10. Local: `public/app.js:76`, `public/style.css:4` e `server.js:36`. | Permitir que o grupo do título encolha, quebrar palavras longas e colocar o estado em outra linha quando faltar espaço. Usar `$impeccable adapt`. |
| **P2** | **Os botões de convite têm o mesmo nome acessível.** A árvore de acessibilidade mostrou os nomes das participantes como texto separado e dois botões chamados apenas “Copiar link”. Navegar diretamente pelos botões dificulta saber de quem é o convite. Local: `public/app.js:358`. | Nomear o controle por destinatária, por exemplo “Copiar link de Sara”. Usar `$impeccable clarify`. |
| **P2** | **Alguns alvos de toque ficam aquém de 44 px.** “Editar paleta” mediu 40 × 41 px e o botão da carta teve 41 px de altura. Os controles medidos passam o mínimo de 24 px da WCAG AA 2.5.8. A área maior favorece o uso com uma mão. Local: `public/style.css:3`. | Elevar a área dos controles principais e ícones para pelo menos 44 px no modo móvel. Usar `$impeccable adapt`. |
| **P2** | **O voo do papel altera coordenadas de layout.** Os quadros-chave variam `left` e `top`, além de `transform`. O navegador pode recalcular layout durante o efeito. Quedas de quadros em aparelho de entrada permanecem sem verificação. Local: `public/style.css:245`. | Manter a âncora fixa e desenhar o arco com `transform`. Medir antes e depois com limitação de CPU. Usar `$impeccable optimize`. |
| **P2** | **As cores funcionais têm fontes de verdade dispersas.** O CSS usa variáveis base, mas botões, estados e bordas também repetem valores locais. Foram contados 143 valores hexadecimais distintos na folha toda, incluindo tons e transparências legítimos da ilustração. Local: `public/style.css:1`. | Criar tokens semânticos para texto, borda, ação e estado. Preservar os gradientes específicos do pote, da carta e do papel. Usar `$impeccable document`. |

## O que funcionou

- As telas padrão abriram sem rolagem horizontal em 320, 390, 681, 768, 1.024 e 1.440 px.
- Em Chromium com toque emulado a 390 px, o toque abriu a carta e o teclado acionou o nome. O foco seguiu para “Revelar minha amiga” e “Sortear de novo”. O modo de movimento reduzido preservou as duas etapas. O diálogo de convites devolveu o foco a “Convidar” ao fechar com Escape.
- Nas amostras com fundo sólido, o contraste do botão principal foi de 6,83:1 e o do estado “Aguardando” foi de 5,35:1, acima dos 4,5:1 da WCAG AA para texto normal. Isso não certifica a página toda.
- Os quatro arquivos públicos somam cerca de 134 KiB sem compressão, antes das fontes externas. A ilustração WebP ocupa cerca de 86 KiB e os efeitos não exigem uma biblioteca de animação.

## Próximas ações

1. **P1** `$impeccable harden` para manter o foco durante a sincronização.
2. **P1/P2** `$impeccable adapt` para títulos longos e áreas de toque.
3. **P2** `$impeccable clarify` para identificar a destinatária de cada convite.
4. **P2** `$impeccable optimize` para medir e ajustar o voo do papel.
5. **P2** `$impeccable document` para consolidar os tokens funcionais.
6. `$impeccable polish` para revisar as alterações e `$impeccable audit` para medir novamente.

Escopo de verificação: inspeção de código, capturas de tela, árvore de acessibilidade e testes no Chromium com fonte de fallback. As atualizações de prontidão e o título extremo foram reproduzidos com respostas de sala controladas. Leituras com tecnologias assistivas, aparelhos físicos, outros navegadores e fontes externas ficaram fora desta rodada.
