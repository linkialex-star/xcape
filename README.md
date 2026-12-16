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

### Etapa 1 — Fundamento GitHub (agora)

1. Organizar a experiência pública e o repositório.
2. Definir um catálogo público de faixas e playlists versionadas.
3. Implementar o player para ler o catálogo publicado no GitHub Pages.
4. Implementar avanço automático, tratamento de erro, pausa, volume e estado de reprodução.
5. Validar com arquivos de áudio de teste autorizados.
6. Publicar pelo GitHub Actions e testar em celular e computador.

### Etapa 2 — Operação musical

1. Criar fluxo simples para adicionar/remover músicas pelo próprio GitHub.
2. Validar formatos, tamanho, metadados e direitos de uso.
3. Permitir playlists, ordem aleatória e prevenção básica de repetição.
4. Criar uma rotina Actions para validar o catálogo a cada alteração.
5. Só então ampliar o painel administrativo.

### Etapa 3 — Rádio linear

Avaliar uma arquitetura de transmissão contínua somente se a exigência de um stream único 24/7 permanecer. Antes de implementar, comparar alternativas realmente compatíveis com a restrição de custo. Não prometer que Pages, Actions, Releases ou Git LFS sejam servidores de streaming.

### Etapa 4 — Produto completo

Após a prova de áudio: identidade visual final, programação, histórico compartilhado, estatísticas reais, autenticação, permissões, painel administrativo e recursos ao vivo.

## 3. Notas técnicas — análise desta continuidade

- O projeto atual é React 18 + TypeScript + Vite. O player público em `src/App.tsx` foi construído em torno de uma URL de stream única (`VITE_RADIO_STREAM_URL`) e consulta Now Playing de um endpoint externo.
- O painel atual depende de Supabase Auth, Postgres, Storage e Edge Function. Isso não é necessário para provar o primeiro player com catálogo estático e adiciona dependências antes da validação principal.
- O workflow `.github/workflows/pages.yml` publica o frontend em `main`; o Pages precisa estar habilitado em **Settings → Pages → Build and deployment → Source → GitHub Actions**.
- A proposta GitHub-native muda o papel do player: ele deverá carregar um manifesto JSON de músicas e tocar arquivos públicos do próprio Pages. Cada navegador será um cliente AutoDJ independente.
- Áudio no repositório/Pages consome armazenamento, tráfego e tempo de download. Não usar Git LFS como se fosse CDN de streaming. Manter faixas de teste pequenas e medir a experiência antes de publicar um catálogo grande.
- O autoplay com som pode ser bloqueado pelo navegador; a primeira reprodução deve ser iniciada pelo usuário.
- Não colocar senhas, tokens, chaves privadas ou credenciais em arquivos do repositório, no manifesto ou em variáveis `VITE_*`.
- Nenhuma faixa comercial deve ser publicada sem autorização/licença adequada.

## 4. Notas do GitHub — estado observado

- Repositório público: https://github.com/linkialex-star/xcape
- Branch de trabalho: `continuation-xcape`.
- PR de continuidade: https://github.com/linkialex-star/xcape/pull/3
- A PR #3 está aberta, não integrada, e seu head observado é `6f5b4ad`.
- O workflow Pages já existe, mas a execução registrada no relatório anterior falhou ao configurar Pages porque a API de Pages retornou `404`. O proprietário precisa habilitar Pages nas configurações do repositório.
- A execução anterior confirmou build e lint, mas não confirmou deploy público, backend Supabase ou transmissão real.
- Actions pode automatizar validação e publicação de arquivos estáticos; não mantém um processo de rádio permanentemente ativo.
- Alterações desta rodada devem entrar na PR #3. Não fazer merge nem declarar site publicado sem confirmação de execução e teste HTTP.

## 5. Quando pedir a próxima execução ao GitHub

Peça ao agente do GitHub para implementar a Etapa 1 somente depois de revisar este plano. A tarefa deve ser objetiva: criar o catálogo/manifests, adaptar o player existente para reprodução sequencial de arquivos estáticos, adicionar músicas de demonstração livres de direitos ou placeholders válidos, criar validação automatizada e testar build/lint. Não redesenhar o site inteiro nesta etapa.

**Critério de aceite:** uma pessoa abre o site publicado, toca em “Ouvir agora”, escuta uma faixa real autorizada, a faixa seguinte começa automaticamente e o player informa corretamente o estado. Se o catálogo estiver vazio ou a faixa falhar, a interface informa isso sem simular transmissão ao vivo.

---

## Histórico técnico anterior

A PR #3 também contém correções na integração legada com Supabase/AzuraCast: validação de permissões, persistência de IDs, reporte de falhas de sincronização e CORS restrito. Essas alterações foram verificadas por build/typecheck e análise estática, mas não comprovam funcionamento de backend ou rádio ao vivo. A integração AzuraCast deixa de ser o caminho principal desta fase, conforme a nova decisão de produto.
