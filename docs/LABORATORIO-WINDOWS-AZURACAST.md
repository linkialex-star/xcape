# Laboratório XCAPE no Windows 10

Objetivo: executar uma instância de testes do AzuraCast no computador Windows, sem transformar essa máquina em servidor público permanente.

## Antes de instalar

O AzuraCast pode ser executado no Windows por Docker Desktop + WSL2. Confira a orientação oficial atual:
- https://www.azuracast.com/docs/getting-started/installation/windows/
- https://www.azuracast.com/docs/getting-started/requirements/

A compatibilidade depende da edição/build do Windows e da versão do Docker Desktop. Se o Docker Desktop atual não aceitar sua instalação do Windows 10, não force versões antigas: use Ubuntu/Linux nativo ou uma VPS.

O computador informado para o laboratório tem 12 GB de RAM e SSD de 120 GB. É suficiente para um teste pequeno, mas o espaço para músicas e imagens cresce rapidamente. Não use o SSD do sistema como arquivo musical definitivo.

## Etapa 1 — Verificar o Windows

Abra o PowerShell como Administrador e execute:

```powershell
winver
wsl --status
systeminfo
```

Se o WSL não estiver instalado, tente:

```powershell
wsl --install
```

Reinicie o computador quando solicitado. Depois, confira:

```powershell
wsl --set-default-version 2
wsl --list --verbose
```

Instale Ubuntu LTS pela Microsoft Store, se ainda não existir, e abra o Ubuntu uma vez para criar usuário e senha Linux.

## Etapa 2 — Docker Desktop

1. Instale uma versão do Docker Desktop compatível com a sua versão do Windows.
2. Durante a instalação, mantenha habilitado o backend WSL 2.
3. Em Docker Desktop > Settings > General, habilite o mecanismo baseado em WSL 2, se essa opção estiver disponível.
4. Em Settings > Resources > WSL Integration, habilite a integração com Ubuntu.
5. Inicie o Docker Desktop.

No Ubuntu, valide:

```bash
docker --version
docker compose version
```

Se esses comandos não funcionarem, pare aqui e corrija a integração do Docker antes de instalar o AzuraCast.

## Etapa 3 — Instalar AzuraCast

No terminal Ubuntu (não no PowerShell), execute:

```bash
sudo mkdir -p /var/azuracast
sudo chown -R "$USER":"$USER" /var/azuracast
cd /var/azuracast
curl -fsSL https://raw.githubusercontent.com/AzuraCast/AzuraCast/main/docker.sh -o docker.sh
chmod a+x docker.sh
./docker.sh install
```

Siga as perguntas do instalador. Não publique senhas, tokens ou chaves em commits, prints públicos ou arquivos do frontend.

Ao terminar, no próprio Windows, abra:

```text
http://localhost
```

Crie a conta de superadministrador. Guarde as credenciais em local seguro.

## Etapa 4 — Criar a estação XCAPE

No painel AzuraCast:

1. Crie a estação XCAPE.
2. Configure nome, descrição e fuso horário.
3. Habilite o AutoDJ.
4. Abra Media e envie algumas faixas de teste com direitos de uso.
5. Crie uma playlist e associe as faixas.
6. Confirme que a playlist está habilitada para o AutoDJ.
7. Verifique o áudio no player público da estação.

Não envie uma biblioteca inteira antes de validar o funcionamento com poucas faixas.

## Etapa 5 — Conectar o site XCAPE

Depois que a estação existir, obtenha no painel:
- URL pública do stream/mount para ouvintes.
- URL pública do endpoint Now Playing.

Preencha no ambiente de build do frontend:

```env
VITE_RADIO_STREAM_URL=
VITE_AZURACAST_NOWPLAYING_URL=
VITE_RADIO_STATION_NAME=XCAPE
```

As duas primeiras URLs são públicas. Não coloque API key do AzuraCast, senha de DJ, senha de administrador ou segredo do Supabase em variáveis VITE_*.

## Etapa 6 — Testar o SAM Broadcaster

Para transmissão ao vivo, crie/consulte no AzuraCast a conexão de DJ e use no SAM os dados fornecidos pela estação:
- servidor/host;
- porta;
- mount, se aplicável;
- usuário;
- senha;
- codec e bitrate compatíveis com a configuração da estação.

Não invente nem reutilize as credenciais administrativas do painel como credenciais de DJ. Teste a conexão depois que o AutoDJ estiver funcionando.

## Limites deste laboratório

- O stream em localhost só é acessível no próprio computador.
- Para ouvintes externos, será necessária infraestrutura de rede, domínio/HTTPS e portas adequadamente configuradas; para produção, prefira VPS.
- O computador precisa permanecer ligado durante o teste.
- Suspensão, reinicialização, queda de energia ou internet interrompem a transmissão.
- Faça backup da configuração e da biblioteca antes de qualquer migração.
- O GitHub guarda o código e a documentação; não é o armazenamento de áudio nem o servidor de streaming.

## Critério de conclusão do laboratório

- [ ] Docker e WSL2 funcionando.
- [ ] Painel AzuraCast acessível em localhost.
- [ ] Estação XCAPE criada.
- [ ] Playlist de teste tocando no AutoDJ.
- [ ] Stream reproduzindo no player local.
- [ ] SAM Broadcaster conectando como DJ.
- [ ] Site XCAPE exibindo a faixa atual e reproduzindo o stream.

