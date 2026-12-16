# Ativação de áudio — estado atual

A área Live da XCAPE está **em manutenção**. Não há evidência de um servidor de streaming ativo e nenhum host/porta/senha deve ser presumido operacional.

## Experiências de áudio existentes

- **GitHub Music:** arquivos MP3 em `public/music/`; cada visitante inicia sua própria reprodução. A fila passa automaticamente para a próxima faixa enquanto a página permanece aberta.
- **Playlists públicas:** links e embed do Spotify. A reprodução é controlada pelo Spotify e pode exigir login.
- **Live:** interface pronta como espaço de produto, mas sem stream até provisionar infraestrutura.

## Para ativar transmissão compartilhada

1. Contratar ou provisionar servidor de rádio compatível (por exemplo, AzuraCast em VPS com Icecast/Liquidsoap ou provedor Shoutcast com AutoDJ).
2. Criar estação, importar mídia e configurar rotação, programação e acesso de DJs.
3. Configurar URL HTTPS pública do stream e endpoint público Now Playing.
4. Testar em conexão externa, celular e desktop.
5. Integrar player e metadados na seção Live.
6. Atualizar este documento e o README com evidências de funcionamento, sem publicar credenciais.

## Segurança

Credenciais do servidor e chaves de API ficam em cofre privado/secrets do serviço. Não registrar senha, token ou API key em README, HTML, JavaScript, issues ou commits.
