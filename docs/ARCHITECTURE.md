# Arquitetura XCAPE

## Arquitetura ativa
- **Site XCAPE:** páginas estáticas de apresentação e acesso do ouvinte.
- **Listen2MyRadio:** hospedagem do stream e servidor Shoutcast.
- **Páginas oficiais do provedor:** reprodução dos ouvintes, conforme a modalidade gratuita.
- **Página administrativa XCAPE:** central de links para o painel oficial Shoutcast e a conta do provedor.
- **GitHub Pages:** hospedagem estática do site; não transmite áudio nem executa AutoDJ.

## Fluxo de áudio
SAM Broadcaster / encoder compatível → servidor Shoutcast Listen2MyRadio → páginas oficiais de audição do provedor.

A modalidade gratuita não permite incorporar o áudio em um player próprio no domínio XCAPE. A aplicação direciona o ouvinte às páginas oficiais e não tenta contornar esse bloqueio.

## Segurança
- Senhas e credenciais administrativas não são armazenadas no repositório público.
- Não colocar senhas, tokens ou chaves privadas em HTML, JavaScript ou variáveis públicas.
- Operadores acessam o painel do provedor e inserem as credenciais diretamente nele.

## Limites conhecidos
- AutoDJ, API, FTP, playlists remotas e sincronização de mídia não foram confirmados para a conta atual.
- O site não deve exibir estado de transmissão ou AutoDJ ativo sem confirmação no provedor.
- Player embutido exige autorização expressa/plano compatível do Listen2MyRadio.
