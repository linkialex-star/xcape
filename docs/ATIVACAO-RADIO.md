# Ativação operacional da XCAPE

## Provedor ativo
Listen2MyRadio — protocolo Shoutcast.

- Hostname: `uk15freenew.listen2myradio.com`
- IP: `37.157.242.101`
- Porta: `8131`
- Painel Shoutcast: http://uk15freenew.listen2myradio.com:8131/index.html

Páginas oficiais de audição:
- http://xcape.radio12345.com
- http://xcape.radiostream321.com
- http://xcape.radiostream123.com

## Operação
1. Confirmar que o servidor está ON no painel Listen2MyRadio.
2. Configurar um encoder compatível (por exemplo, SAM Broadcaster ou SHOUTcast DSP) com host, porta e senha de transmissão fornecidos pelo provedor.
3. Iniciar a transmissão no encoder e confirmar envio de dados/bytes.
4. Abrir as páginas oficiais de audição em uma conexão externa para validar a recepção.
5. Usar a página XCAPE `/adm.html` para chegar ao painel administrativo do provedor.

## Limites da conta gratuita
A documentação do provedor informa que a escuta gratuita deve acontecer nas páginas oficiais fornecidas por ele. O site XCAPE, portanto, abre essas páginas em nova aba; não incorpora o stream no próprio domínio.

AutoDJ, agendamento, FTP, API e sincronização de playlists não estão confirmados para a conta atual. Não prometer automação 24/7 até confirmar esses recursos no painel/contrato. Se não houver AutoDJ, a transmissão depende de um encoder conectado e em funcionamento.

## Segurança
As credenciais não devem ser registradas neste documento ou no repositório público. Guarde-as em gerenciador privado e altere senhas que tenham sido compartilhadas publicamente.
