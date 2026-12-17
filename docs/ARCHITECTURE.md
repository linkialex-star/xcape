# Arquitetura XCAPE — GitHub + Ubuntu local

## Decisão vigente

A arquitetura de produção do XCAPE passa a utilizar somente:
1. **GitHub:** repositório oficial, histórico, código, documentação e GitHub Actions.
2. **GitHub Pages:** hospedagem do frontend público estático.
3. **Ubuntu local:** computador do operador executa Docker e o motor de rádio.
4. **AzuraCast:** painel da estação, biblioteca, playlists e AutoDJ; utiliza Liquidsoap e Icecast para transmissão.

Azure e qualquer VM em nuvem estão fora do escopo vigente. Documentos antigos que mencionam Azure são históricos e não devem orientar novas instalações.

## Separação de responsabilidades

- GitHub Pages entrega HTML, CSS e JavaScript; não mantém processos de áudio.
- GitHub Actions compila e publica o site; não é servidor contínuo de rádio.
- Ubuntu local mantém os containers do AzuraCast ativos enquanto o computador e a conexão estiverem ligados.
- O player público consome a URL HTTPS do stream e o endpoint Now Playing configurados no build.

## Requisitos operacionais

- Docker Engine e Docker Compose funcionais no Ubuntu.
- AzuraCast instalado em `/var/azuracast`.
- Estação XCAPE criada e AutoDJ habilitado.
- Playlist POP com arquivos que o operador tem direito de transmitir.
- Stream e Now Playing acessíveis pela internet.
- Para ouvintes fora da rede local: conectividade de entrada, encaminhamento de portas no roteador, IP público alcançável e HTTPS válido. CGNAT pode impedir conexões de entrada.
- Em WSL2, o encaminhamento de portas do Windows/WSL e a inicialização automática do ambiente precisam ser configurados; Docker funcionando não publica o serviço na internet.

## Segurança

- Não versionar senhas, tokens, chaves privadas ou API keys.
- Não colocar credenciais de administração em variáveis `VITE_*` ou no frontend.
- Não expor o painel AzuraCast diretamente sem HTTPS e proteção de acesso.
- Usar apenas faixas autorizadas para transmissão pública.
- Não reinstalar sobre `/var/azuracast` existente sem backup e diagnóstico.

## Limites

Ubuntu/WSL local não é hospedagem independente: desligar o computador, suspender o Windows, encerrar o ambiente Linux ou perder a internet interrompe a rádio. GitHub Pages continua servindo o site, mas o stream fica indisponível.

## Estado

Docker local foi validado por `docker run hello-world`. Isso comprova o funcionamento básico do Docker, não a instalação do AzuraCast, a criação da estação, a transmissão ou disponibilidade pública 24/7.
