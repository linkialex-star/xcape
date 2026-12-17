# XCAPE — Instruções atuais

A arquitetura vigente é **GitHub + Ubuntu local**, sem Azure.

- Site público: https://linkialex-star.github.io/xcape/
- Repositório: https://github.com/linkialex-star/xcape
- Servidor de rádio: Ubuntu/WSL local com Docker e AzuraCast.
- Instalador: `scripts/install-azuracast.sh`
- Guia operacional: [docs/ATIVACAO-RADIO.md](docs/ATIVACAO-RADIO.md)
- Arquitetura: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## Estado conhecido

Docker Engine foi validado no Ubuntu/WSL com `docker run hello-world`. AzuraCast, estação XCAPE, AutoDJ, stream HTTPS público e player conectado ainda precisam ser configurados e testados.

GitHub Pages publica apenas o site estático. A transmissão depende do Ubuntu local permanecer ligado e conectado à internet. Para ouvintes externos, será necessário configurar encaminhamento de portas, IP público alcançável e HTTPS válido.

Não utilizar instruções Azure antigas. Não versionar senhas, tokens, API keys ou chaves privadas.
