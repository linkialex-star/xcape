# XCAPE Radio

Projeto de rádio online com site público, player, biblioteca musical, playlists, painel administrativo e automação de programação. A prioridade atual é provar uma primeira experiência de escuta usando somente recursos do GitHub, antes de investir no layout completo.

## 1. Conceito de produto

A XCAPE deve permitir que o operador publique músicas e organize a programação sem depender de um painel de terceiros para a operação cotidiana.

### Primeira versão: rádio GitHub-native

- **GitHub Repository:** código-fonte, catálogo musical versionado, playlists e histórico de alterações.
- **GitHub Pages:** hospedagem do site e dos arquivos públicos de áudio que forem publicados no diretório estático.
- **GitHub Actions:** validação do catálogo, build e publicação automática do site.
- **Player XCAPE:** reprodução das faixas publicadas, com avanço automático, controles e identificação da faixa.
- **AutoDJ inicial no navegador:** cada ouvinte recebe a playlist e seu navegador toca as faixas em sequência enquanto a página estiver aberta.

Essa primeira versão é uma experiência de rádio baseada em playlist, não uma emissora com um único sinal de áudio compartilhado. Cada navegador executa sua própria sequência. Não há sincronização de faixa entre ouvintes, contagem central confiável, transmissão contínua sem ouvintes ou operação quando a página está fechada.

### O que significa “rádio 24/7”

Uma transmissão linear real precisa de um processo de áudio que permaneça ligado, gere um único stream e distribua esse stream aos ouvintes. GitHub Pages é hospedagem estática e GitHub Actions executa tarefas temporárias; não são um daemon de streaming 24/7. Não vamos apresentar o AutoDJ do navegador como se fosse uma transmissão contínua.

## 2. Etapas de execução

### Etapa 1 — Fundamento GitHub

1. Catálogo público versionado em `public/music/catalog.json`, servido junto ao site.
2. Player HTML5 que carrega faixas do catálogo, avança automaticamente e exibe título/artista.
3. Controles de play/pause, próxima faixa, volume, mute e modo aleatório com prevenção básica de repetição.
4. Validação de metadados, caminhos e existência de cada arquivo; testes do catálogo e da seleção de faixas.
5. Catálogo inicial vazio: nenhuma música foi adicionada sem evidência de licença/autorização.

### Como adicionar músicas autorizadas

1. Adicione um arquivo de áudio próprio/licenciado em `public/music/` (MP3 é o formato de maior compatibilidade; observe tamanho e tráfego do repositório).
2. Inclua uma entrada em `public/music/catalog.json`:

   ```json
   {
     "tracks": [
       {
         "id": "identificador-unico",
         "title": "Título da faixa",
         "artist": "Artista",
         "file": "music/nome-do-arquivo.mp3",
         "duration_seconds": 180
       }
     ]
   }
   ```

3. `duration_seconds` é opcional. O caminho `file` é relativo à base do site e deve apontar para um arquivo real em `public/music/`.
4. Execute `npm run validate:music`, `npm test` e `npm run build`; o GitHub Actions faz as mesmas verificações.
5. Envie a alteração pela PR. O deploy do Pages só ocorre após merge em `main` e configuração administrativa do Pages.

### Etapa 3 — Rádio linear

Avaliar uma arquitetura de transmissão contínua somente se a exigência de um stream único 24/7 permanecer. Antes de implementar, comparar alternativas realmente compatíveis com a restrição de custo. Não prometer que Pages, Actions, Releases ou Git LFS sejam servidores de streaming.

### Etapa 3 — Produto completo

Após a prova de áudio: identidade visual final, programação, histórico compartilhado, estatísticas reais, autenticação, permissões, painel administrativo e recursos ao vivo.

## 3. Notas técnicas — implementação GitHub-native

- O projeto usa React 18 + TypeScript + Vite. O player público lê `public/music/catalog.json`; cada arquivo de áudio deve estar versionado em `public/music/`.
- `src/lib/browser-autodj.js` implementa validação de metadados e seleção sequencial/aleatória. `scripts/validate-music-catalog.mjs` valida também a existência dos arquivos locais.
- `npm test` executa testes Node.js integrados para catálogo e seleção. `npm run validate:music` aceita um catálogo vazio (com aviso) e rejeita caminhos inválidos ou arquivos ausentes.
- O painel Supabase/AzuraCast permanece no código como integração legada; não é necessário para o caminho crítico da escuta GitHub-native.
- O workflow `.github/workflows/pages.yml` publica o frontend em `main`; o Pages precisa estar habilitado em **Settings → Pages → Build and deployment → Source → GitHub Actions**.
- O catálogo é carregado sob `import.meta.env.BASE_URL`, compatível com o prefixo `/xcape/` do Vite/GitHub Pages.
- O navegador exige gesto do usuário para iniciar áudio. Erros de carregamento são expostos no player e o ouvinte pode pular a faixa.
- Áudio no repositório/Pages consome armazenamento e tráfego. Não usar Git LFS como se fosse CDN de streaming; observe tamanho e tráfego antes de publicar um catálogo grande.
- Não colocar senhas, tokens, chaves privadas ou credenciais em arquivos do repositório, no manifesto ou em variáveis `VITE_*`.
- Nenhuma faixa comercial deve ser publicada sem autorização/licença adequada.

## 4. Notas do GitHub — estado observado

- Repositório público: https://github.com/linkialex-star/xcape
- Branch de trabalho: `continuation-xcape`.
- PR de continuidade: https://github.com/linkialex-star/xcape/pull/3
- A PR #3 está aberta, não integrada; confira o head atual diretamente no GitHub antes de continuar.
- O workflow Pages já existe, mas a execução registrada no relatório anterior falhou ao configurar Pages porque a API de Pages retornou `404`. O proprietário precisa habilitar Pages nas configurações do repositório.
- Build, lint, testes e validação local do catálogo não confirmam deploy público nem reprodução de áudio sem faixas autorizadas.
- Actions pode automatizar validação e publicação de arquivos estáticos; não mantém um processo de rádio permanentemente ativo.
- Alterações desta rodada devem entrar na PR #3. Não fazer merge nem declarar site publicado sem confirmação de execução e teste HTTP.

## 5. Critério de aceite

Uma pessoa abre o site publicado, toca em “Ouvir agora”, escuta uma faixa real autorizada, a faixa seguinte começa automaticamente e o player informa título/artista. Se o catálogo estiver vazio ou a faixa falhar, a interface informa isso sem simular transmissão ao vivo.

---

## Histórico técnico anterior

A PR #3 também contém correções na integração legada com Supabase/AzuraCast: validação de permissões, persistência de IDs, reporte de falhas de sincronização e CORS restrito. Essas alterações foram verificadas por build/typecheck e análise estática, mas não comprovam funcionamento de backend ou rádio ao vivo. A integração AzuraCast deixa de ser o caminho principal desta fase, conforme a nova decisão de produto.
