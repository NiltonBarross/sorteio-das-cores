# Clube das Cores

Sorteio de cores com salas compartilhadas, convites individuais reutilizáveis, confirmação de prontidão e revelação animada. O pote mistura os papéis, a tampa abre e o papel sai e desamassa mostrando **a cor**. Cada participante recebe uma cor diferente e vê apenas seu próprio resultado.

## Sorteio de nomes desativado

O sorteio de nomes está **oculto e desativado no frontend e na API**. Novas salas não geram destinatárias. A animação da carta e o fluxo de nomes continuam no código para permitir reativação futura.

Para reativar, altere `NAME_DRAW_ENABLED` para `true` em **server.js e public/app.js**, execute `npm run build`, teste os dois passos e publique novamente. Crie uma **nova sala**: salas criadas com nomes desativados permanecem somente com cores. Não force essa opção em salas já iniciadas, pois elas não possuem destinatárias sorteadas. A simulação offline é regenerada automaticamente pelo build.

## Convites e conexão entre aparelhos

1. A administradora cria a sala e guarda seu link de administração em **Meu acesso de administração**.
2. Em **Convidar**, copie e envie o link de cada participante em particular. **Copiar link pode ser usado quantas vezes for necessário**, inclusive depois que ela entrou.
3. Cada convite pode ser reaberto em outro aparelho, sem invalidar o acesso anterior. Ele dá acesso à mesma participante e ao mesmo resultado; mantenha-o privado.
4. Todas entram e marcam **Estou pronta**. A administradora inicia e cada uma usa **Sortear minha cor**.
5. Depois do início, a administradora ainda pode acessar **Links das participantes** para reenviar os convites.

A sala sincroniza a cada 2,2 segundos enquanto a página está visível. A prontidão, os acessos e os resultados ficam no servidor. Fechar e reabrir a página ou trocar de aparelho não refaz o sorteio. Para salas antigas, abrir os convites restaura links reutilizáveis sem desconectar os acessos existentes.

## Rodar no computador

Use Node.js 24:

```sh
npm ci
npm start
```

Abra `http://localhost:3000`. Para outros aparelhos na mesma rede, use `http://IP-DO-PC:3000` **também no PC antes de copiar os convites**, para que os links contenham o IP acessível. O servidor escuta em `0.0.0.0`; permita o Node.js no firewall. O banco SQLite local (`rooms.sqlite`) é criado pela migração e não vai para o Git.

## Publicação na Vercel

O projeto está preparado para importar este repositório na Vercel, com Node.js 24, `npm run build:vercel`, saída estática em `public/` e API em `api/rooms.js`. `vercel.json` configura as rotas e a região São Paulo (`gru1`).

As salas publicadas usam um **Vercel Blob privado**, conectado ao projeto por `BLOB_READ_WRITE_TOKEN`. A variável fica apenas no servidor e nunca deve entrar no Git. Configure-a nos ambientes de produção e preview antes de publicar. O SQLite local e o banco da Vercel são independentes: salas locais não são migradas automaticamente.

O adaptador `lib/blob-store.js` lê o estado atual sem cache e usa ETags em gravações condicionais para impedir que duas participantes sobrescrevam alterações simultâneas. A API não entrega os arquivos privados do armazenamento ao navegador. Uso do Blob e das funções segue a franquia e os limites do plano Vercel contratado.

Para testar sem servidor nem conexão entre aparelhos, abra `simulacao-clube-das-cores.html` ou `/?modo=simulacao`. A simulação usa resultados ilustrativos e permite repetir.

## Validação e arquivos

- `npm test`: convites reutilizáveis, entradas simultâneas, prontidão, cores exclusivas, bloqueio de nomes e compatibilidade com convites antigos.
- `npm run test:e2e`: fluxo no Chrome com quatro sessões independentes, cópia repetida de links, resultado persistente e capturas desktop/mobile. Requer Google Chrome instalado. Para testar uma publicação, defina `E2E_BASE_URL` com a URL do site.
- `npm run build`: atualiza a simulação offline e gera o Worker legado em `dist/server/index.js`.
- `public/`: interface, estilos, imagem e animações.
- `server.js`: regras compartilhadas entre a API Vercel, o servidor local e o Worker legado.
- `dev.js` e `migrations/`: servidor local e SQLite.
- `api/rooms.js`, `lib/blob-store.js` e `vercel.json`: hospedagem Vercel e persistência compartilhada.
- `.openai/hosting.json`: configuração histórica do Codex Sites; não é usada pela Vercel.
- `auditorias/`: relatórios históricos do Impeccable; podem descrever o fluxo anterior.
