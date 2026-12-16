# XCAPE Radio

Projeto da rádio XCAPE, publicado como site estático no GitHub Pages.

## Acessos

- **Site público:** https://linkialex-star.github.io/xcape/
- **Administração:** https://linkialex-star.github.io/xcape/adm.html
- **Repositório:** https://github.com/linkialex-star/xcape

## Diretriz atual de arquitetura

**Estado atual:** a edição local em IndexedDB descrita no histórico foi substituída pela arquitetura de servidor próprio documentada ao final deste README. O DJ e os ouvintes agora usam o mesmo endpoint de transmissão quando acessam o servidor XCAPE.

A operação não deve depender de Listen2MyRadio, AzuraCast, Azure, Icecast hospedado por terceiros ou qualquer outro provedor externo de rádio.

O GitHub Pages hospeda apenas arquivos estáticos. GitHub Actions executa tarefas temporárias de build/deploy; não é um processo contínuo de áudio. Portanto, nenhum desses serviços, isoladamente, mantém AutoDJ 24 horas, recebe transmissão ao vivo ou distribui áudio continuamente.

**Não anunciar a rádio como AO VIVO nem indicar AutoDJ ATIVO sem reprodução real verificada.** Não criar links externos de escuta como se fossem a transmissão XCAPE.

### O que está publicado e o que não está

- O repositório contém uma página HTML estática na raiz (index.html) e uma página administrativa estática em public/adm.html.
- Também há uma aplicação React em src/App.tsx, com dependências de Supabase e integração legada com AzuraCast. A página raiz atual não monta essa aplicação React: não contém o ponto de montagem nem importa src/main.tsx.
- A interface React, as tabelas do banco e as telas de AutoDJ não comprovam que exista uma estação ou motor de áudio funcionando.
- A configuração de Supabase/AzuraCast e as funções de integração são legado a revisar/remover na migração para uma arquitetura sem provedores externos.
- Não há, neste momento, evidência de um motor de rádio contínuo executando dentro do GitHub.

## Limite técnico e próximo desenho

Uma rádio 24/7 exige um processo de áudio persistente e um endpoint público de distribuição. GitHub Pages e GitHub Actions não oferecem esse runtime. Se a restrição for não usar nenhum servidor externo, as alternativas possíveis são:

1. **Site estático com player local:** reproduz arquivos escolhidos pelo usuário no navegador; só funciona enquanto a página e o dispositivo estiverem ativos. Não é uma rádio pública 24/7.
2. **Rádio 24/7:** requer hospedar o motor e a distribuição de áudio em uma máquina/infraestrutura persistente. Não é possível prometer essa função usando somente Pages.

A implementação deve respeitar a escolha de não usar provedores externos e não substituir essa decisão silenciosamente por outro serviço. Até existir um motor compatível com a restrição, manter o estado da transmissão como indisponível/em preparação.

## Desenvolvimento e publicação

Requisitos: Node.js 22 e npm.

```bash
npm ci
npm run lint
npm run build
npm run preview
```

O workflow .github/workflows/pages.yml constrói o projeto e publica o conteúdo de dist/ no GitHub Pages em pushes para main ou execução manual. O workflow .github/workflows/ci.yml valida pull requests.

## Segurança

- Nunca versionar senhas, tokens, chaves de API, service-role keys ou credenciais de transmissão.
- Não inserir segredos em HTML, JavaScript cliente, arquivos .env.example ou variáveis VITE_*.
- Como o repositório é público, qualquer segredo commitado deve ser considerado exposto e rotacionado.

## Registro de atualizações

### 16/12/2026 — publicação e revisão de arquitetura

- Confirmado o commit publicado na branch main: 98b1eb39e438e5d7fe8ba4d326fe816140597b7a.
- O workflow de publicação do GitHub Pages concluiu com sucesso: build, deploy e relatório de estado.
- Confirmado que a raiz ainda publica HTML estático e não inicializa a aplicação React em src/App.tsx.
- Identificada dependência legada do Listen2MyRadio no site e do AzuraCast/Supabase no código da aplicação.
- Nova diretriz: não usar nem introduzir servidores externos de rádio.
- Registrado o limite técnico: GitHub Pages/Actions não executam AutoDJ contínuo nem distribuem stream 24/7.
- Nenhum estado de transmissão ou AutoDJ foi declarado ativo sem prova de áudio real.
- Próxima etapa: integrar a experiência pública e administrativa ao mesmo app, remover referências e integrações externas legadas e implementar o modo de reprodução compatível com a restrição escolhida, sem simular rádio 24/7.

### Histórico anterior

As integrações com Listen2MyRadio e AzuraCast descritas em versões anteriores foram descontinuadas como diretriz de arquitetura. Não devem ser tratadas como configuração atual nem como dependência obrigatória.

### 16/12/2026 — retirada dos provedores externos das páginas

- A página pública deixou de exibir links de escuta do Listen2MyRadio e agora informa com transparência que o player próprio está em preparação.
- A página administrativa deixou de direcionar para painéis de terceiros e informa que autenticação, biblioteca e automação ainda não estão conectadas a um backend próprio.
- Commit da página pública: 135ec3073273483c078104b5f6341a73c490c3d0.
- Commit da página administrativa: 10b2bafea80e2b32607a2526175e23be81d3e22b.
- O deploy e o build desses commits ainda estavam em execução no momento deste registro; verificar o resultado do GitHub Actions antes de declarar a publicação das alterações concluída.

## Plataforma funcional — modo local (16/12/2026)

A primeira versão operacional da XCAPE foi implementada sem provedores externos:

- Site público com player HTML5: reproduzir, pausar, faixa anterior/próxima, volume, progresso, seleção de faixa, aleatório e repetição.
- Administração em /adm.html, com importação por seletor de arquivos ou arrastar-e-soltar, busca e exclusão de faixas.
- Biblioteca persistida no IndexedDB do navegador; arquivos de áudio não são enviados ao GitHub.
- AutoDJ local: sequência automática e repetição/aleatório enquanto a página administrativa ou pública que iniciou a reprodução permanecer aberta.
- Monitor de áudio no painel administrativo.
- Interface compartilhada entre a página pública e o painel no mesmo navegador/dispositivo, pois ambas leem o mesmo IndexedDB da origem GitHub Pages.

### Como usar

1. Abra https://linkialex-star.github.io/xcape/adm.html no navegador/dispositivo onde fará a operação.
2. Importe arquivos de áudio. A biblioteca fica salva no armazenamento local desse navegador.
3. Abra https://linkialex-star.github.io/xcape/ no mesmo navegador e dispositivo para reproduzir a biblioteca.
4. Use os controles do player ou inicie o AutoDJ no painel.

### Limites operacionais explícitos

- Esta edição é um player/AutoDJ local, não uma rádio de internet pública. Outro ouvinte em outro aparelho não recebe os arquivos armazenados no navegador do administrador.
- O AutoDJ não continua após fechar o navegador, desligar o dispositivo ou suspender a página.
- O painel estático não possui autenticação real nem sincronização multiusuário. Não é um sistema de administração seguro para dados sensíveis.
- O armazenamento IndexedDB tem limites variáveis por navegador/dispositivo e pode ser apagado pelo usuário ou pelo sistema.
- O GitHub Pages serve apenas os arquivos estáticos do app; não executa um processo de áudio persistente. Para rádio pública 24/7, será indispensável um motor de transmissão e distribuição persistente. Nenhum serviço externo foi adicionado nesta implementação.

### Arquivos adicionados/alterados

- radio.js e public/radio.js: motor local, IndexedDB, fila e controles de reprodução.
- radio.css e public/radio.css: identidade visual responsiva.
- index.html: player público funcional.
- public/adm.html: painel administrativo publicado no artefato do Pages.
- adm.html: cópia de acesso direto no repositório.

### Registro técnico — 16/12/2026

- Implementado player de áudio local com fila, controles, aleatório, repetição e estado de reprodução.
- Implementada biblioteca local com upload múltiplo, arrastar-e-soltar, busca e exclusão.
- Implementado AutoDJ local e monitor de reprodução no painel.
- Removidas dependências de streaming externo da experiência operacional; nenhuma credencial ou segredo foi incluído.
- A biblioteca persiste no navegador por IndexedDB e é compartilhada entre as páginas públicas/admin no mesmo navegador e origem.
- O build e o deploy do GitHub Actions foram concluídos com sucesso no commit `3205cdfd`; isso confirma a publicação do artefato, mas não substitui o teste de reprodução com arquivos reais em cada navegador.


### Correção operacional — 16/12/2026

- Corrigida a inicialização do painel: os controles de reproduzir/pausar, faixa anterior/próxima, volume e progresso agora também são conectados na página administrativa.
- Removido o acionamento programático duplicado do seletor de arquivos dentro do rótulo de upload, que podia abrir o seletor de forma inconsistente em alguns navegadores.
- Definido volume inicial de 72% no player público quando ainda não há preferência salva.
- Sincronizados os arquivos-fonte `radio.js` e `public/radio.js`.
- O workflow anterior confirmou build e deploy bem-sucedidos; a nova correção aguarda a execução do workflow após este commit.
- Limitação mantida: o AutoDJ iniciado no painel toca na própria aba/dispositivo. O player público é uma segunda instância local; isso não distribui áudio para ouvintes remotos nem mantém transmissão 24/7.


# Arquitetura atual — transmissão compartilhada XCAPE

## Funcionamento

A operação foi alterada para usar **um único motor de rádio no computador do responsável pela estação**:

1. O DJ acessa `/adm.html` e envia arquivos MP3 para o servidor.
2. O servidor guarda os arquivos em `data/music/`, monta uma fila única e executa a faixa atual.
3. O servidor publica um único fluxo contínuo em `/stream`.
4. O player público em `/` conecta-se a esse fluxo. Todos os ouvintes conectados recebem o áudio da mesma transmissão, não cópias independentes da biblioteca do navegador.
5. O painel controla iniciar, pausar, avançar, voltar e repetir a fila. O player público apenas ouve a transmissão.

## Executar no computador da rádio

Requisitos: Node.js 22 ou superior. Não é necessário Azure, AzuraCast, Listen2MyRadio, Icecast hospedado ou outro provedor de rádio.

No Windows PowerShell, dentro da pasta do projeto:

```powershell
npm ci
$env:ADMIN_PASSWORD = "TROQUE-POR-UMA-SENHA-FORTE-COM-16-CARACTERES-OU-MAIS"
$env:PORT = "8787"
npm start
```

Não use a senha de exemplo. Escolha uma senha longa, exclusiva e não a salve no repositório.

Acesse no próprio computador:

- Player público: `http://localhost:8787/`
- Painel do DJ: `http://localhost:8787/adm.html`

No painel, informe a senha definida em `ADMIN_PASSWORD`, envie os arquivos MP3 e pressione **INICIAR AUTODJ**. O player público conectado ao mesmo servidor recebe a transmissão do DJ.

## Disponibilizar para ouvintes pela internet

O servidor é executado no computador do usuário, não no GitHub Pages. Para que ouvintes fora da rede local acessem a rádio:

- manter o computador ligado, conectado e sem suspensão;
- reservar um endereço IP local para esse computador no roteador;
- configurar o encaminhamento TCP da porta escolhida (por padrão 8787) para o computador;
- configurar DNS ou um domínio para apontar ao endereço público;
- configurar HTTPS com certificado válido antes de expor o painel à internet.

O servidor aceita certificado TLS por variáveis de ambiente `TLS_CERT` e `TLS_KEY` (caminhos dos arquivos PEM). Sem essas duas variáveis, inicia em HTTP: use HTTP apenas em localhost/rede privada. **Não encaminhe a porta HTTP para a internet**, pois a senha administrativa trafegaria sem criptografia. A configuração de domínio, certificado e roteador depende da rede do local e ainda não foi feita neste repositório.

O endereço do GitHub Pages continua sendo apenas a hospedagem estática da interface. Ele não executa o motor e não é o endereço de escuta da transmissão. O endereço público real será o domínio/IP configurado para o computador que executa `server.mjs`.

## Formatos e limites desta versão

- Upload: MP3, limite de 100 MB por arquivo.
- A transmissão é um fluxo contínuo de áudio MPEG produzido pelo servidor Node.js.
- Biblioteca: arquivos no disco local em `data/music/`; essa pasta está no `.gitignore` e não deve ser enviada ao GitHub.
- AutoDJ: a fila é executada pelo processo do servidor. O processo e o computador precisam permanecer ativos.
- O servidor não converte outros formatos; converta WAV/M4A/OGG para MP3 antes de enviar.
- Não há transcodificação, normalização de volume, agendamento, locução ou automação de vinhetas nesta etapa.
- A autenticação protege comandos e uploads do painel. A transmissão e a lista de faixas são públicas.

## Validação e estado real

O código do servidor e a integração da interface foram adicionados ao repositório, mas ainda dependem de execução em um computador Windows/Linux com Node.js, envio de MP3 real e teste com dois dispositivos. O GitHub Actions consegue construir o site estático; não consegue iniciar o servidor persistente nem verificar a transmissão externa.

Não declarar a rádio no ar antes de:
1. iniciar `npm start` com senha configurada;
2. enviar um MP3 pelo painel;
3. iniciar o AutoDJ;
4. ouvir o mesmo áudio no player público em outro dispositivo;
5. testar a conectividade externa e HTTPS após configurar rede, domínio e certificado.

## Registro de implementação — 16/12/2026

- Adicionado `server.mjs`: servidor Node.js sem dependências de streaming externas, API administrativa autenticada, biblioteca local em disco e endpoint único `/stream`.
- Implementado fluxo MP3 compartilhado: o servidor lê a faixa atual uma vez e distribui os mesmos blocos de áudio aos players conectados.
- Painel atualizado para autenticar, enviar MP3 ao servidor, controlar AutoDJ, avançar/voltar e repetir a fila.
- Player público atualizado para receber o fluxo do servidor; removidos controles de fila independentes do ouvinte.
- Adicionado comando `npm start`.
- Pasta `data/` ignorada pelo Git para impedir publicação acidental de músicas.
- Adicionada opção TLS via `TLS_CERT` e `TLS_KEY`; HTTP deve ficar restrito a localhost/rede privada.
- Segurança: rotas estáticas em lista permitida; comandos e upload exigem senha de pelo menos 16 caracteres; tamanho máximo de upload 100 MB.
- Não foram adicionadas credenciais, senhas ou serviços externos ao repositório.
- Pendente: teste real do servidor, reprodução em segundo dispositivo, HTTPS, encaminhamento de porta e disponibilidade pública. Não afirmar transmissão ao vivo até concluir esses testes.


## Atualização da experiência pública — 16/12/2026

### Playlist temporária de pop

**Regra de prioridade do player:** a playlist do Spotify funciona somente como alternativa enquanto o AutoDJ próprio da XCAPE não estiver transmitindo. Assim que o servidor XCAPE confirmar que o AutoDJ foi iniciado e há áudio disponível em `/stream`, o site do ouvinte deve dar prioridade ao stream próprio: interromper/remover o player incorporado do Spotify e apresentar/reproduzir o AutoDJ. Se o AutoDJ parar ou o stream ficar indisponível, a playlist poderá voltar a ser exibida como alternativa.

Essa troca deve depender do estado real do servidor e da disponibilidade do fluxo, não apenas de um clique no painel ou de uma indicação visual. Não misturar as duas fontes de áudio nem tocar Spotify e AutoDJ simultaneamente. O Spotify não é fonte do AutoDJ e não deve ser retransmitido pelo servidor XCAPE.

**Estado da implementação:** esta regra fica registrada como comportamento desejado. A página pública documentada nesta atualização ainda evita consultar o servidor enquanto exibe o Spotify; portanto, a troca automática Spotify → AutoDJ precisa ser implementada e testada no código antes de ser considerada funcional. Não declarar essa alternância como concluída apenas por esta nota.

- Incorporada à página inicial a playlist pública **TOP POP 2026**, do Spotify:
  https://open.spotify.com/playlist/37i9dQZF1DX2vTOtsQ5Isl
- O visitante reproduz a seleção diretamente no player incorporado do Spotify, dentro da página da XCAPE.
- A seleção é mantida pelo Spotify e pode mudar conforme a curadoria da plataforma.
- A incorporação não baixa, armazena, retransmite nem injeta as músicas no motor próprio da XCAPE. A reprodução no site é independente do endpoint `/stream` e não deve ser anunciada como transmissão AutoDJ própria.
- A reprodução depende das condições, disponibilidade regional, conta e limitações definidas pelo Spotify. O visitante precisa iniciar o áudio no player incorporado.

### Limpeza do site público

- A navegação pública mantém o acesso ao conteúdo e um único link de Administração na barra superior.
- Removidos da página inicial os atalhos de gerenciamento, os links administrativos duplicados, a seção de recursos operacionais e os avisos técnicos/de desenvolvimento.
- A página pública agora apresenta a marca XCAPE e a playlist em destaque, sem expor instruções internas de operação.
- O JavaScript público não consulta repetidamente a API do servidor quando a página está usando o player incorporado do Spotify.
- A página administrativa permanece separada em `/adm.html`; suas funções não são exibidas na página do ouvinte.

### Arquivos alterados nesta atualização

- `index.html`: nova apresentação pública e player incorporado da playlist.
- `radio.js`: evita inicializar a consulta ao servidor de áudio na página que usa a playlist externa.
- `README.md`: registro da alteração, origem da playlist e limites de funcionamento.

### Estado e distinção operacional

A playlist do Spotify é uma programação temporária incorporada ao site, não uma fonte de áudio do AutoDJ e não uma transmissão própria da XCAPE. O motor Node.js documentado neste README continua sendo uma operação separada, executada no computador que hospeda o servidor. Não declarar transmissão própria ao vivo com base apenas na reprodução do Spotify.

### Regra de alternância Spotify / AutoDJ — 16/12/2026

- Enquanto o AutoDJ próprio não estiver ativo e o endpoint `/stream` não disponibilizar áudio, manter a playlist do Spotify como alternativa.
- Quando o servidor confirmar AutoDJ ativo e fluxo de áudio disponível, o player público deverá interromper e retirar o embed do Spotify e assumir a reprodução do stream XCAPE.
- Não reproduzir as duas fontes ao mesmo tempo.
- Se o AutoDJ parar ou o stream ficar indisponível, permitir o retorno à playlist como alternativa.
- A troca precisa ser acionada pelo estado real do servidor/stream, não por uma simples alteração visual no painel.
- **Pendente de implementação e teste:** a página pública ainda está documentada como evitando a consulta ao servidor quando exibe o Spotify. Esta nota especifica a regra funcional, mas não comprova que a alternância automática já esteja codificada.

A playlist do Spotify é uma programação temporária incorporada ao site, não uma fonte de áudio do AutoDJ e não uma transmissão própria da XCAPE. O motor Node.js documentado neste README continua sendo uma operação separada, executada no computador que hospeda o servidor. Não declarar transmissão própria ao vivo com base apenas na reprodução do Spotify.


### Correção do upload e redesign do painel — 16/12/2026

- Redesenhada a página `public/adm.html` como uma central de playout inspirada na organização de softwares de rádio como SAM Broadcaster: visão geral da estação, métricas, deck principal, biblioteca, upload, AutoDJ e fila.
- O painel agora permite configurar o endereço do servidor de rádio. No GitHub Pages, o endereço inicial sugerido é `http://localhost:8787`, para operação no mesmo computador em que o servidor Node.js está rodando. O endereço pode ser alterado para outro host que execute o `server.mjs`.
- Corrigido o fluxo de upload no cliente: exige autenticação antes do envio, valida extensão MP3 e limite de 100 MB, informa progresso por arquivo em mensagens e separa quantidade enviada de falhas. O painel atualiza a biblioteca após o envio e apresenta erros de conexão/HTTP com mais clareza.
- O servidor passou a responder a requisições CORS e preflight `OPTIONS`, permitindo que a interface estática no domínio GitHub Pages se conecte ao servidor configurado em outro endereço.
- Os arquivos de interface publicados são `public/adm.html`, `public/radio.js` e `public/radio.css`; o motor e as regras de upload ficam em `server.mjs`.
- **Como operar:** iniciar o servidor no computador da rádio com `npm start`, abrir a página Administração, confirmar o endereço do servidor, autenticar com a senha definida em `ADMIN_PASSWORD` e então enviar arquivos MP3. O computador servidor deve permanecer ligado.
- **Limite importante:** GitHub Pages não recebe nem armazena as músicas e não executa o AutoDJ. O upload é enviado diretamente ao computador/servidor configurado no painel. Para conectar pela internet, o servidor precisa de endereço alcançável e HTTPS; não expor o painel em HTTP público.
- Esta atualização altera a interface e a comunicação com o servidor, mas ainda exige teste operacional com um arquivo MP3 real e conferência do recebimento no diretório `data/music/`. Não considerar o upload validado apenas pelo commit ou pelo build.
