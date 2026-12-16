# Arquitetura XCAPE — vigente

Consulte o [README.md](../README.md) para o estado operacional completo.

## Componentes ativos

1. **GitHub Pages:** entrega o site estático.
2. **GitHub Actions:** build e deploy de `dist`.
3. **GitHub Music:** MP3 públicos em `public/music/`; player HTML5 local no navegador.
4. **Public playlists:** curadoria e embed externo do Spotify.
5. **Studio:** interface administrativa em `public/adm.html`, liberada após validação de token GitHub com permissão Contents: Read and write.
6. **Live Broadcast:** espaço de interface reservado, atualmente em manutenção.

## Não implementado / não presumir ativo

- Não existe daemon AutoDJ no GitHub Pages.
- Não existe stream central compartilhado.
- Não existe sincronização de faixa entre ouvintes.
- Não há servidor AzuraCast, Icecast, Liquidsoap ou Shoutcast configurado pelo site.
- Não há credenciais de servidor versionadas.

## Próxima etapa para Live

Escolher e provisionar um servidor de streaming com AutoDJ; configurar mount/URL pública e endpoint de metadados; validar transmissão externa e somente então habilitar o player Live. Manter chaves de API e senhas em secrets do provedor, nunca em assets públicos.
