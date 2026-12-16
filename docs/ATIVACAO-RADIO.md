# Ativação operacional da XCAPE

Este documento separa o que já existe no repositório do que depende de infraestrutura externa.

## O que o GitHub faz

- Mantém o código-fonte, histórico e automações de build.
- Permite revisar e publicar o site da XCAPE.
- Não mantém um processo de rádio 24/7, não recebe a transmissão do SAM Broadcaster e não substitui o armazenamento de mídia do AutoDJ.

Com as restrições atuais (sem VPS, máquina própria ou hospedagem externa), não há um host persistente para executar AzuraCast/Liquidsoap/Icecast. GitHub Pages é estático e os runners do Actions são efêmeros; não podem substituir um servidor de streaming contínuo.

## Arquitetura de produção

1. **Site XCAPE (frontend):** player público e páginas da estação.
2. **AzuraCast (servidor de rádio):** biblioteca de áudio, playlists, AutoDJ, agendamento e entrada de transmissão ao vivo.
3. **Liquidsoap/Icecast (incluídos pelo AzuraCast):** automação e distribuição do áudio.
4. **SAM Broadcaster 2025.3:** fonte externa para programas ao vivo, conectada ao endereço/porta/mount e credenciais de DJ fornecidos pelo AzuraCast.
5. **Supabase (opcional nesta etapa):** autenticação e dados próprios do site; não substitui a biblioteca de mídia do AzuraCast.

## Como as músicas entrarão no AutoDJ

Depois que a estação AzuraCast estiver instalada e acessível:

1. Abrir o painel web do AzuraCast.
2. Entrar na estação XCAPE.
3. Abrir **Media / Media Manager** e enviar arquivos de áudio pelo navegador ou SFTP.
4. Criar uma ou mais playlists.
5. Associar as músicas enviadas às playlists.
6. Configurar a playlist para tocar no AutoDJ e ajustar o agendamento/regras.
7. Verificar o áudio no mount público e conferir o endpoint de now-playing.

**Importante:** enviar uma música para a biblioteca não basta. O AutoDJ só a seleciona automaticamente quando ela está associada a pelo menos uma playlist habilitada. Consulte a documentação oficial de gerenciamento de mídia.

## Configuração que o site precisa receber

Quando o AzuraCast estiver instalado, configurar no ambiente de build do frontend:

- `VITE_RADIO_STREAM_URL`: URL pública de ouvinte (mount Icecast), não a conexão de DJ.
- `VITE_AZURACAST_NOWPLAYING_URL`: endpoint público now-playing da estação, por exemplo `https://radio.exemplo.com/api/nowplaying/1`.
- `VITE_RADIO_STATION_NAME`: XCAPE.

Essas variáveis são públicas. **Nunca** colocar API key do AzuraCast, senha de DJ, senha de administrador ou Supabase service-role em variáveis `VITE_*`, no código ou em commits.

## O que falta para a rádio ficar realmente no ar

- [ ] Escolher onde o AzuraCast será executado: VPS para operação contínua ou PC local apenas para testes.
- [ ] Instalar AzuraCast e criar a estação XCAPE.
- [ ] Configurar domínio/HTTPS e portas de stream.
- [ ] Criar playlists e ativar o AutoDJ.
- [ ] Testar a entrada do SAM Broadcaster com as credenciais de DJ do AzuraCast.
- [ ] Configurar as URLs públicas do stream e now-playing no deploy do site.
- [ ] Fazer um teste externo, usando uma conexão fora da rede do servidor.
- [ ] Configurar backup da biblioteca musical e dos dados da estação.

## Recomendação para o primeiro teste

Um computador com Docker Desktop + WSL2 pode servir apenas como laboratório enquanto estiver ligado. Para transmissão pública contínua é necessário permitir um host de rádio persistente (VPS/servidor ou serviço de streaming); sem essa infraestrutura, mantenha o player em estado sem stream e não anuncie transmissão ativa.

A instalação oficial e os requisitos são mantidos pela equipe AzuraCast:
- https://www.azuracast.com/docs/getting-started/requirements/
- https://www.azuracast.com/docs/getting-started/installation/
- https://www.azuracast.com/docs/user-guide/media-management/
