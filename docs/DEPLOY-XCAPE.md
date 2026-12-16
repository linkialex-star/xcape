# XCAPE — deploy e publicação (arquitetura vigente)

A referência operacional atual é o [README.md](../README.md).

## Publicação

- Branch de produção: `main`.
- Workflow: `.github/workflows/pages.yml`.
- Build: `npm ci` e `npm run build`.
- Saída: `dist/`.
- Hospedagem: GitHub Pages.

Os assets estáticos do site estão em `public/` e são copiados pelo Vite para a publicação. O site público usa `index.html`; o Studio fica em `public/adm.html`.

## Áreas de áudio

1. GitHub Music: MP3 públicos em `public/music/`, player local HTML5.
2. Public playlists: links/iframe Spotify.
3. Live: interface presente, mas em manutenção até provisionar um servidor de rádio.

## Limite de infraestrutura

GitHub Pages não é servidor de áudio. Não mantém AutoDJ central, stream 24/7, metadados sincronizados ou ouvintes simultâneos. A reprodução de arquivos do GitHub é independente em cada navegador.

Para ativar Live, provisionar serviço compatível com streaming e AutoDJ, configurar endpoint HTTPS do stream e Now Playing, testar externamente e somente então ligar o player. Nenhuma URL de servidor ou credencial deve ser inventada.

## Studio

O painel `/xcape/adm.html` exige Fine-grained Personal Access Token limitado ao repositório `linkialex-star/xcape`, com Contents: Read and write. O token é validado pela API GitHub e permanece somente na memória da página. O painel permite consultar, pré-visualizar, enviar e excluir MP3 em `public/music/`.

A biblioteca é pública. Não enviar material protegido sem autorização. O limite atual do painel é 20 MB por arquivo.

## Segurança e privacidade

- Nunca versionar tokens, senhas, API keys ou secrets.
- Revogar imediatamente qualquer token exposto.
- O site público não cria conta de ouvinte nem banco de perfis.
- Embeds e links externos obedecem às políticas dos respectivos provedores.
- Atualizar o aviso de privacidade sempre que forem incluídos analytics, formulários, cookies próprios ou novos fornecedores.

## Histórico

A integração AzuraCast/Supabase descrita em versões anteriores foi descontinuada da camada de produção atual. Não executar nem presumir serviços dessas instruções antigas como ativos. A documentação de ativação futura do canal Live está em [ATIVACAO-RADIO.md](ATIVACAO-RADIO.md).
