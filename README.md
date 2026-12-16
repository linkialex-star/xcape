# XCAPE Radio

Rádio pop com site público e painel de administração, hospedados no próprio GitHub.

## Arquitetura atual — GitHub Edition

- **GitHub Repository:** guarda os arquivos MP3 em `public/music/` e o código do projeto.
- **GitHub Pages:** publica o site do ouvinte e o painel administrativo.
- **GitHub Actions:** executa o build e publica automaticamente as alterações feitas na branch `main`.
- **AutoDJ no navegador:** cada visitante reproduz a fila de arquivos diretamente no próprio navegador. Depois do primeiro clique em Play, a próxima faixa começa automaticamente quando a anterior termina.

### Limite fundamental

Esta versão **não é uma transmissão de rádio ao vivo compartilhada**. Não há servidor de áudio, processo persistente, sincronização de faixa entre ouvintes, contagem de ouvintes simultâneos ou reprodução quando o navegador está fechado. Cada pessoa ouve uma reprodução local e independente. O navegador pode bloquear autoplay até o visitante tocar em Play.

O GitHub hospeda e distribui arquivos, mas GitHub Pages/Actions não são um serviço de streaming contínuo 24/7. Esta arquitetura elimina a necessidade de manter um computador pessoal ligado, com a contrapartida acima.

## Site e painel

- Ouvinte: https://linkialex-star.github.io/xcape/
- Administração: https://linkialex-star.github.io/xcape/adm.html
- Repositório: https://github.com/linkialex-star/xcape

## Upload de músicas

1. Abra a página Administração.
2. Crie um **Fine-grained personal access token** no GitHub, limitado somente ao repositório `linkialex-star/xcape`.
3. Conceda somente a permissão de repositório **Contents: Read and write**.
4. Cole o token no campo de acesso do painel e conecte.
5. Envie arquivos MP3. O painel grava cada arquivo em `public/music/` pela API oficial do GitHub.
6. O push dispara o workflow do GitHub Actions; após o deploy, a música fica disponível no site público.

O token é mantido somente na memória da aba e não é escrito no código, README, repositório ou armazenamento local do navegador. Desconecte ao terminar. Não compartilhe o token.

### Limites operacionais

- Somente MP3.
- Até 20 MB por arquivo no painel.
- Limite operacional da biblioteca: 500 MB.
- A biblioteca é pública, pois o repositório e o site são públicos. Não envie material protegido sem autorização.
- Cada upload gera commit e inicia um novo build/deploy.
- Excluir um arquivo remove-o da versão atual, mas não apaga automaticamente o arquivo do histórico Git.

O GitHub bloqueia arquivos individuais acima de 100 MiB e recomenda manter repositórios pequenos. GitHub Pages tem limite publicado de 1 GB e limite flexível de banda de 100 GB/mês. A biblioteca deve permanecer pequena e moderada; para catálogo grande ou muitos ouvintes, será necessário serviço próprio de armazenamento/distribuição de mídia. Consulte os [limites de arquivos do GitHub](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github) e os [limites do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## Segurança

- Nunca inserir token ou senha no código-fonte, HTML, JavaScript, README ou workflow.
- Usar token fine-grained limitado a este repositório, com Contents read/write.
- O token é digitado manualmente e fica somente em memória durante a sessão da página.
- Como o repositório é público, todas as músicas em `public/music/` ficam acessíveis publicamente.
- Se o token for exposto, revogue-o imediatamente nas configurações do GitHub.

## Layout administrativo

O painel segue uma organização inspirada em softwares de playout como SAM Broadcaster: deck, biblioteca, fila, controles de reprodução e AutoDJ. Nesta edição, os controles operam a reprodução local da aba administrativa; não comandam os navegadores dos visitantes.

## Arquivos principais

- `index.html`: site do ouvinte e player.
- `public/adm.html`: painel administrativo.
- `public/radio.js`: leitura da biblioteca GitHub, upload e reprodução local.
- `radio.css`: identidade visual.
- `.github/workflows/pages.yml`: build e publicação do GitHub Pages.
- `public/music/`: biblioteca pública de áudio.

## Histórico arquitetural

A implementação anterior baseada em `server.mjs`, `data/music/`, endpoint `/stream`, senha de servidor e execução via `npm start` foi descontinuada e removida. Instruções antigas sobre computador ligado, portas, TLS, IP ou servidor local não se aplicam à GitHub Edition.
