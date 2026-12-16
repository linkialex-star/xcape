# XCAPE — ativação do servidor Azure e AzuraCast

**Estado em 16/12/2026:** o usuário informou que iniciou a implantação de uma VM Ubuntu 24.04 LTS em Brazil South. O grupo de recursos informado na tela é `Xperia`, a VM aparece como `xcape` e o IP público como `xcape-ip`. A conclusão da implantação, o IP atribuído e o tamanho final ainda precisam ser confirmados no portal.

## 1. Confirmar a VM

No portal Azure, abra **Máquinas virtuais → xcape → Visão geral** e confirme:
- Estado: **Em execução**.
- Sistema operacional: Ubuntu 24.04 LTS.
- Tamanho e memória.
- Endereço IPv4 público.
- Grupo de recursos: `Xperia`.

Não publique chaves SSH, senhas ou tokens.

## 2. Instalar AzuraCast pelo portal

O caminho não exige SSH nem configuração de GitHub OIDC nesta primeira instalação:

1. Na página da VM `xcape`, abra **Operações → Executar comando**.
2. Selecione **RunShellScript**.
3. Cole o conteúdo do script `scripts/install-azuracast.sh` deste repositório (abra o arquivo no GitHub e copie o conteúdo completo).
4. Execute e aguarde a conclusão. A instalação pode levar alguns minutos.
5. Consulte a saída do comando e, se necessário, o log `/var/log/xcape-azuracast-install.log`.

O script verifica se o sistema é Ubuntu, instala dependências e chama o instalador oficial do AzuraCast em modo não interativo. Se já existir uma configuração AzuraCast, ele não a sobrescreve.

Documentação oficial: [instalação Docker do AzuraCast](https://azuracast.com/docs/getting-started/installation/docker/) e [requisitos](https://azuracast.com/docs/getting-started/requirements/).

## 3. Regras de entrada da rede

Em **Rede → Grupo de segurança de rede → Regras de segurança de entrada**, configurar somente depois de confirmar o serviço:
- TCP 80: interface web inicial (HTTP).
- TCP 443: interface web segura (HTTPS), após configurar domínio/certificado.
- TCP 8000–8500: portas de transmissão atribuídas às estações pelo AzuraCast.

Não deixar SSH (TCP 22) aberto para qualquer origem. Restringir a origem ao IP público atual do operador ou usar acesso administrativo pelo portal Azure. Não abrir faixas adicionais sem necessidade.

## 4. Primeiro acesso

Depois de a instalação concluir e as regras de rede estarem aplicadas:
- Abrir `http://IP_PUBLICO/` no navegador.
- Criar o primeiro usuário administrador diretamente na página inicial do AzuraCast.
- Guardar a senha num gerenciador seguro; nunca no README, GitHub, frontend ou conversa.
- Criar uma estação chamada XCAPE e ativar AutoDJ.
- Configurar playlist POP, carregar apenas músicas para as quais a estação tenha autorização de execução/transmissão.

Não declarar a rádio operacional até confirmar o player externo e o endpoint Now Playing.

## 5. Custos e operação

A VM informada anteriormente foi cotada em US$ 0,153/hora (aprox. US$ 111,69 por 730 horas), sem incluir discos, IP, tráfego e outros encargos. Confirmar o tamanho efetivamente criado e consultar Cost Management antes de manter a VM ligada continuamente. Créditos promocionais podem ter regras e validade próprias. Configurar alerta de orçamento; alerta não é desligamento automático.

## 6. Próximas integrações

Após a instalação e a confirmação do IP:
- configurar HTTPS e domínio para o painel/stream;
- configurar o site GitHub Pages com URL pública do stream e endpoint Now Playing;
- integrar a biblioteca e playlists do painel XCAPE somente depois de validar a API do AzuraCast;
- manter o painel administrativo XCAPE em stand-by até autenticação e integração serem testadas.

GitHub Actions/OIDC pode automatizar atualizações futuras. Não é necessário armazenar senha Azure ou chave privada SSH no repositório para a instalação inicial via **Executar comando**.
