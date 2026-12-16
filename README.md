# XCAPE — Independent Digital Radio

**Identidade:** pop / urban / conceitual.  
**Site público:** https://linkialex-star.github.io/xcape/  
**Studio administrativo:** https://linkialex-star.github.io/xcape/adm.html  
**Repositório:** https://github.com/linkialex-star/xcape

## Estado real do projeto

A página inicial começa com um seletor compacto de três experiências: playlist pronta, músicas salvas e Live. O Studio também apresenta o seletor operacional da fonte. A escolha direciona o ouvinte para a experiência escolhida; não transforma Spotify ou arquivos GitHub em transmissão simultânea.\n\nA XCAPE é uma rádio-modelo digital com três experiências de áudio independentes:

| Área | Implementação | Estado |
|---|---|---|
| **GitHub Music** | Biblioteca de MP3 em `public/music/`, player HTML5 e fila local com próxima faixa automática | Disponível quando houver MP3 publicados |
| **Playlists públicas** | Curadoria externa via Spotify (Today's Top Hits, Rock Classics e busca 90s Rock) | Links e embed disponíveis; reprodução sujeita ao Spotify |
| **Live Broadcast** | Espaço reservado para stream compartilhado, metadados e programação ao vivo | **Em manutenção — servidor ainda não configurado** |

### Limite arquitetural essencial

GitHub Pages é hospedagem estática. O GitHub armazena e distribui os arquivos da biblioteca, mas **não executa um AutoDJ central, não mantém um stream 24/7 e não sincroniza o áudio entre ouvintes**. A reprodução da biblioteca é local e independente em cada navegador; a sequência avança automaticamente enquanto a página permanece aberta.

A área Live fica visível, identificada como manutenção e sem simular um sinal ativo. Para ativá-la será necessário contratar/configurar um servidor de streaming compatível (por exemplo, AzuraCast em VPS com Icecast/Liquidsoap, ou um provedor Shoutcast com AutoDJ habilitado) e então configurar URL do stream e endpoint público de metadados. Não há credenciais de servidor no repositório.

## Arquitetura publicada

- **GitHub Pages + GitHub Actions:** build e publicação do site.
- **Vite:** processa o `index.html`; assets estáticos de produção ficam em `public/`.
- **`public/radio.js`:** consulta a API pública do GitHub, monta a biblioteca, controla player/fila e autentica o Studio.
- **`public/radio.css`:** sistema visual responsivo pop/urban.
- **`public/adm.html`:** painel Studio separado, com autenticação por token GitHub antes de revelar as ferramentas.
- **`public/music/`:** arquivos MP3 públicos.
- **Spotify:** serviço externo para playlists públicas. O Spotify mantém suas próprias regras, login, cookies e disponibilidade regional.

O código React legado em `src/` e integrações antigas não são a camada ativa do site estático publicado. Não usar as telas antigas como evidência de que há um servidor de rádio configurado.

## Studio / acesso administrativo

1. Gere um **Fine-grained personal access token** em https://github.com/settings/personal-access-tokens/new.
2. Selecione somente o repositório `linkialex-star/xcape`.
3. Conceda **Repository permissions → Contents → Read and write**.
4. Abra o Studio e cole o token. A página valida o token consultando o repositório e verifica permissão de escrita.
5. O token fica somente na memória da página; não é persistido em cookies, localStorage, código ou README. Use **Desconectar** ao terminar.
6. O painel permite listar, pré-visualizar, enviar e excluir MP3. Cada envio/exclusão cria um commit e inicia o workflow de publicação.

**Segurança:** não coloque senha ou token no código, em issue, commit, README ou arquivo de configuração. Se um token for exposto, revogue-o imediatamente. Prefira tokens com validade curta e escopo mínimo.

### Limites da biblioteca GitHub

- Formato aceito no Studio: MP3.
- Limite do Studio: 20 MB por arquivo.
- O conteúdo em `public/music/` é público; não envie música protegida sem autorização/licença.
- Uploads criam commits e acionam deploys. Excluir o arquivo da branch não apaga cópias do histórico Git.
- Para catálogo grande, tráfego elevado ou reprodução profissional, use armazenamento/CDN e streaming dedicados em vez de transformar o repositório Git em servidor de mídia.

## Site público e conteúdo editorial

O portal reúne:
- Player da biblioteca GitHub;
- Playlists públicas de pop e rock;
- Área Live em manutenção;
- Curiosidades e arquivo editorial de música;
- Portal de entretenimento com links para veículos externos;
- Quem somos;
- Aviso de privacidade e transparência LGPD.

O conteúdo editorial é apresentado como material de referência/curadoria, não como feed automático de notícias. Links externos seguem as políticas dos respectivos provedores.

## Privacidade e LGPD

O site público não oferece cadastro nem formulário de ouvinte e não mantém banco de perfis. O player consulta a API pública do GitHub e os arquivos de áudio do repositório. A hospedagem GitHub Pages registra endereços IP para fins de segurança, conforme a política do GitHub. O embed do Spotify, as fontes carregadas do Google Fonts e links externos podem transmitir dados técnicos diretamente aos respectivos serviços.

A área administrativa recebe um token pessoal do GitHub digitado pelo operador. O token é mantido em memória JavaScript apenas durante a sessão da página e enviado diretamente à API oficial do GitHub para autenticação e operações autorizadas. Não é salvo no navegador. Esta descrição deve ser revisada se forem adicionados analytics, formulários, cookies próprios, cadastro, publicidade ou outros fornecedores.

Solicitações sobre o projeto podem ser encaminhadas pelo repositório público: https://github.com/linkialex-star/xcape.

## Desenvolvimento, testes e publicação

Requisitos: Node.js 22 e npm.

```bash
npm ci
npm run lint
npm run build
npm run preview
```

O workflow `.github/workflows/pages.yml` executa instalação, verificação TypeScript/build e publicação do diretório `dist` no GitHub Pages a cada push em `main`. O deploy só deve ser considerado concluído quando o workflow terminar com sucesso e a URL pública carregar os assets.

### Checklist de validação

- [ ] GitHub Pages abre o site público sem 404.
- [ ] CSS e JavaScript carregam em `/xcape/radio.css` e `/xcape/radio.js`.
- [ ] Biblioteca lista MP3 existentes em `public/music/`.
- [ ] Play, pause, volume, anterior, próxima e aleatório funcionam com arquivo válido.
- [ ] Playlist pública abre no Spotify; embed pode exigir login.
- [ ] Live exibe manutenção e não finge estar transmitindo.
- [ ] `/xcape/adm.html` mostra somente a tela de autenticação antes de token válido.
- [ ] Token sem permissão de escrita é recusado; token válido com Contents read/write acessa o Studio.
- [ ] Upload e exclusão são testados somente com arquivos autorizados.
- [ ] Layout é legível em celular e desktop.
- [ ] Aviso de privacidade e seção Quem Somos estão acessíveis.

## Histórico técnico / decisões

- A antiga arquitetura Listen2MyRadio/Shoutcast e a proposta AzuraCast foram mantidas como opções de infraestrutura futura, não como serviços ativos. Nenhum servidor/AutoDJ foi confirmado nesta publicação.
- O painel antigo baseado em armazenamento local foi substituído por um Studio autenticado que gerencia arquivos diretamente no repositório.
- O player público foi separado do Studio e não expõe controles administrativos.
- As três áreas de áudio permanecem explícitas: biblioteca GitHub, playlists públicas e Live em manutenção.
- O nome do estado da reprodução local é **preview/player local**, nunca “transmissão ao vivo”.


## Seletor de fonte de áudio

- **Playlist pronta:** abre as playlists públicas do Spotify para reprodução direta no serviço.
- **Músicas salvas:** usa o player da biblioteca MP3 pública do repositório; a reprodução é local no navegador.
- **Live:** mostra o estado de manutenção até existir servidor de streaming.

O seletor do Studio orienta para a experiência escolhida. Não há retransmissão do Spotify nem AutoDJ central enquanto a XCAPE estiver hospedada apenas no GitHub Pages.
