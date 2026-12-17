> **ARQUIVO HISTÓRICO — NÃO EXECUTAR.** Em 16/12/2026, a arquitetura vigente do XCAPE foi alterada para GitHub + Ubuntu local. Azure e VM em nuvem foram removidos do escopo. Consulte [ATIVACAO-RADIO.md](ATIVACAO-RADIO.md) e [ARCHITECTURE.md](ARCHITECTURE.md) para as instruções atuais.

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


## Registro de validação operacional — 16/12/2026

O operador informou que:
- acessou o painel AzuraCast por HTTPS no IP público da VM;
- criou a conta inicial;
- criou a estação XCAPE.

A saída compartilhada do Azure Run Command mostrou listeners `docker-proxy` em 80, 443, 8000 e várias portas adicionais entre 8005 e 8096. O disco raiz apresentou 29 GB totais, 5,8 GB usados e 23 GB livres.

**Interpretação:** a interface web está acessível e há encaminhamento de portas Docker no host. Isso não comprova, isoladamente, a saúde de todos os containers nem a execução do AutoDJ ou a disponibilidade do stream.

### Próxima verificação

No painel, abrir a página da estação XCAPE e conferir o estado do AutoDJ e do software de transmissão. Carregar faixas autorizadas, criar uma playlist POP e verificar se a automação inicia e avança as músicas.

Para confirmar os containers via Azure Run Command, executar:

```bash
sudo docker ps -a --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
cd /var/azuracast && sudo docker compose ps
```

Se `/var/azuracast` não existir, não reinstalar; primeiro localizar a instalação.

### Nota de rede

Não abrir individualmente todas as portas 80xx exibidas por `ss`. Confirmar o mount point/porta efetiva da estação. Preferir o proxy HTTPS do AzuraCast quando aplicável; abrir a porta direta da estação somente se a URL escolhida exigir isso. A documentação oficial informa HTTP/HTTPS em 80/443 e faixa padrão de portas de estação de 8000 a 8499. Consulte a seção de portas do [guia Docker oficial](https://azuracast.com/docs/administration/docker/) e as [configurações oficiais do AzuraCast](https://azuracast.com/docs/getting-started/settings/).
