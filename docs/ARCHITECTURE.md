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

Arquivos de áudio versionados → manifesto JSON publicado → player XCAPE → HTMLAudioElement do ouvinte.

Cada navegador carrega e reproduz sua própria sequência. O avanço automático ocorre somente enquanto a página estiver aberta e o navegador permitir reprodução. O usuário precisa iniciar a primeira reprodução por gesto explícito.

## Limites que não podem ser mascarados

- GitHub Pages entrega arquivos estáticos; não executa Liquidsoap, Icecast ou um processo de áudio.
- GitHub Actions executa jobs temporários; não deve ser usado para manter um stream 24/7.
- O navegador de cada ouvinte não é um servidor de rádio e não transmite áudio para os demais ouvintes.
- Não há sincronização global de faixa, contagem confiável de ouvintes ou histórico central sem backend.
- Repositórios Git não são CDN de áudio. Observar limites de tamanho, tráfego, cache e políticas do GitHub; não usar Git LFS como substituto de streaming.

## Segurança e direitos

- Nunca guardar segredos no frontend, em arquivos versionados ou em variáveis `VITE_*`.
- Publicar somente músicas próprias, licenciadas ou autorizadas.
- Não permitir que nomes/URLs de faixas no manifesto executem HTML ou scripts.
- Validar extensão, tipo, tamanho, URL relativa e existência de cada arquivo no workflow.

## Evolução

1. Catálogo JSON e player sequencial.
2. Playlists, aleatoriedade e anti-repetição no cliente.
3. Fluxo de contribuição de músicas via GitHub e validação Actions.
4. Métricas reais e histórico compartilhado, se houver backend apropriado.
5. Avaliação separada de transmissão linear persistente caso seja requisito inegociável.
