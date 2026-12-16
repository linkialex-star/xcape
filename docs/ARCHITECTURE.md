# Arquitetura XCAPE — GitHub-native primeiro

## Objetivo da primeira versão

Entregar uma experiência de escuta funcional com catálogo de áudio estático publicado no GitHub Pages. O navegador do ouvinte executa a sequência de faixas. Esta arquitetura não é um stream linear compartilhado nem um AutoDJ 24/7 no servidor.

## Componentes

- **GitHub Repository:** código, manifesto JSON, playlists e arquivos de áudio autorizados.
- **GitHub Pages:** entrega do site e dos arquivos estáticos publicados.
- **GitHub Actions:** build, validação de manifesto/arquivos e deploy.
- **React/HTMLAudioElement:** player, controles e sequência local de reprodução.
- **Supabase/AzuraCast:** integração legada; fora do caminho crítico da primeira prova de áudio.

## Fluxo de reprodução MVP

`public/music/<arquivo>` + `public/music/catalog.json` → GitHub Pages (`/xcape/music/...`) → player XCAPE → `HTMLAudioElement` do ouvinte.

O catálogo tem uma propriedade `tracks`, que é uma lista de objetos com `id`, `title`, `artist`, `file` e `duration_seconds` opcional. O campo `file` é relativo à base do site e deve apontar para um arquivo sob `public/music/`, por exemplo `music/minha-faixa.mp3`.

O player respeita o `BASE_URL` do Vite, inicia somente após ação explícita do ouvinte, avança em sequência por padrão e permite modo aleatório. No aleatório, evita a faixa atual e as últimas faixas reproduzidas sempre que houver outras opções. Ao chegar ao fim da sequência linear, recomeça do início.

`npm run validate:music` verifica o esquema e se todos os caminhos correspondem a arquivos regulares dentro de `public/`; `npm test` cobre a validação do catálogo e a seleção de faixas. O catálogo vazio é válido no CI, mas mantém os controles desabilitados e a interface informa que não há músicas para tocar.

Cada navegador carrega e reproduz sua própria sequência. O avanço automático ocorre somente enquanto a página estiver aberta e o navegador permitir reprodução. O usuário precisa iniciar a primeira reprodução por gesto explícito.

## Limites que não podem ser mascarados

- GitHub Pages entrega arquivos estáticos; não executa Liquidsoap, Icecast ou um processo de áudio.
- GitHub Actions executa jobs temporários; não deve ser usado para manter um stream 24/7.
- O navegador de cada ouvinte não é um servidor de rádio e não transmite áudio para os demais ouvintes.
- Não há sincronização global de faixa, contagem confiável de ouvintes ou histórico central sem backend.
- Repositórios Git não são CDN de áudio. Observar limites de tamanho, tráfego, cache e políticas do GitHub; não usar Git LFS como substituto de streaming.
- O repositório ainda não inclui faixas autorizadas. Até que sejam adicionadas ao catálogo, não haverá áudio para reproduzir.

## Segurança e direitos

- Nunca guardar segredos no frontend, em arquivos versionados ou em variáveis `VITE_*`.
- Publicar somente músicas próprias, licenciadas ou autorizadas.
- Não permitir que nomes/URLs de faixas no manifesto executem HTML ou scripts.
- Validar metadados obrigatórios, extensões permitidas, caminhos relativos, existência e tamanho dos arquivos no workflow. Cada faixa pode ter até 50 MiB e não pode estar vazia. A primeira versão não inspeciona o conteúdo MIME por assinatura.

## Evolução

1. Adicionar faixas próprias/licenciadas ao catálogo e confirmar a reprodução no Pages.
2. Fluxo de contribuição de músicas via GitHub e validação Actions.
3. Métricas reais e histórico compartilhado, se houver backend apropriado.
4. Avaliação separada de transmissão linear persistente caso seja requisito inegociável.
