# XCAPE — Instruções atuais

A documentação operacional vigente foi consolidada no [README.md](README.md).

## Estado publicado

- Site público: https://linkialex-star.github.io/xcape/
- Studio protegido: https://linkialex-star.github.io/xcape/adm.html
- Repositório de mídia: `public/music/`
- Player de arquivos: reprodução local em cada navegador.
- Playlists externas: Spotify.
- Live: em manutenção, aguardando servidor de streaming.

## Importante

Não considerar ativo nenhum servidor Listen2MyRadio, Shoutcast ou AzuraCast até que host, porta, credenciais privadas, AutoDJ e sinal sejam configurados e testados no próprio provedor. Não inserir senhas, tokens ou chaves neste repositório.

GitHub Pages e GitHub Actions não são servidor de áudio contínuo. O AutoDJ da biblioteca GitHub avança arquivos apenas na sessão local do navegador. Para uma transmissão compartilhada será necessário contratar/configurar uma infraestrutura de streaming.

Para publicar alterações, use o fluxo GitHub Actions documentado no README. Para upload de MP3, use o Studio e um Fine-grained PAT restrito ao repositório com Contents: Read and write.
