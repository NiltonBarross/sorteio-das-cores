# Clube das Cores

Site de amiga secreta das cores, com criação de sala, convites individuais, confirmação de prontidão e revelação animada. A carta revela a cor e o pote revela o nome. A paleta e as participantes iniciais podem ser alteradas em **Nova sala**.

## Abrir a simulação offline

Abra `simulacao-clube-das-cores.html` em um navegador. O arquivo inclui os estilos, a imagem e as animações, e funciona sem servidor.

## Rodar o site completo no computador

1. Extraia o ZIP e instale o **Node.js 24** se precisar.
2. Abra um terminal na pasta `clube-das-cores`.
3. Rode `npm start`.
4. Abra [http://localhost:3000](http://localhost:3000). Para a simulação, use [http://localhost:3000/?modo=simulacao](http://localhost:3000/?modo=simulacao).

O projeto usa o SQLite integrado ao Node.js e não tem dependências npm para instalar. A primeira execução cria `rooms.sqlite` com base na migração em `migrations/`. O ZIP inclui o esquema do banco e inicia com dados de sala vazios.

Para usar o sistema com participantes em outros aparelhos, hospede o site completo em um endereço HTTPS acessível a todas e configure o acesso à hospedagem. O endereço `localhost` serve para testar no próprio computador.

## Arquivos

- `public/` tem o HTML, o JavaScript, o CSS e a imagem usados pelo site.
- `dev.js`, `server.js` e `migrations/` implementam o servidor local, a API e a persistência.
- `build.js` gera `dist/server/index.js` com `npm run build`. O Worker incluído usa Cloudflare D1 com o vínculo `DB`.
- `.openai/hosting.json` registra a configuração original do Codex Sites. Caso publique como outro projeto, use a identidade e a configuração desse projeto.
- `auditorias/` reúne os relatórios do Impeccable, incluindo a rodada mais recente.
