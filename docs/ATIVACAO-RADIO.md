# Ativação do AutoDJ XCAPE — Ubuntu local

## Arquitetura aprovada

- GitHub guarda o código e publica o frontend pelo GitHub Pages.
- Ubuntu local executa Docker e AzuraCast.
- AzuraCast gerencia a estação XCAPE, biblioteca e playlists.
- Liquidsoap executa o AutoDJ e Icecast entrega o áudio aos ouvintes.

Não utilizar Azure nem criar VM em nuvem para esta arquitetura.

## 1. Preparar o Ubuntu

No terminal Ubuntu, confirmar:
```bash
docker version
docker compose version
docker run --rm hello-world
```

Se Docker exigir sudo, usar `sudo` até reabrir a sessão após inclusão do usuário no grupo docker. Não alterar permissões do socket manualmente.

## 2. Clonar/atualizar o repositório

```bash
git clone https://github.com/linkialex-star/xcape.git
cd xcape
git pull origin main
```

Se o diretório já existir, entrar nele e executar apenas `git pull origin main`.

## 3. Instalar AzuraCast

```bash
sudo bash scripts/install-azuracast.sh
```

O script verifica Ubuntu, Docker, Docker Compose e instalação preexistente. Se encontrar AzuraCast em `/var/azuracast`, não sobrescreve os arquivos e apenas mostra o estado dos containers.

A instalação oficial pode solicitar confirmação no terminal. Não interromper o processo.

## 4. Verificar containers

```bash
cd /var/azuracast
sudo docker compose ps
sudo docker compose logs --tail=100
```

## 5. Configurar a estação

No painel AzuraCast:
1. criar estação XCAPE;
2. habilitar AutoDJ;
3. criar playlist POP e definir reprodução contínua;
4. importar somente arquivos autorizados;
5. confirmar que a playlist está ativa e que a faixa atual avança;
6. registrar endereço público do stream e endpoint Now Playing.

## 6. Conectar o site

No GitHub → Settings → Secrets and variables → Actions → Variables, definir valores públicos:
- `VITE_RADIO_STREAM_URL`: URL HTTPS pública do stream.
- `VITE_AZURACAST_NOWPLAYING_URL`: URL pública do endpoint Now Playing.

Depois, executar o workflow GitHub Pages. Não colocar senha, token administrativo ou chave privada nessas variáveis.

## 7. Acesso público e WSL2

Acesso local ao painel não garante acesso externo. Para ouvintes fora da rede:
- configurar encaminhamento das portas necessárias no roteador/Windows para Ubuntu;
- garantir IP público alcançável e ausência de CGNAT impeditivo;
- configurar domínio e HTTPS válido;
- testar stream por outra rede, como dados móveis.

Não publicar portas administrativas desnecessárias. A configuração depende do roteador, versão do WSL e provedor de internet.

## Critérios de aceite

- containers AzuraCast saudáveis;
- estação XCAPE online;
- AutoDJ toca playlist POP sem depender de navegador;
- Now Playing corresponde à faixa transmitida;
- dois dispositivos externos recebem o mesmo áudio;
- stream funciona por HTTPS;
- reprodução continua após fechar navegador e painel.

## Estado conhecido

Docker Engine no Ubuntu/WSL executou `docker run hello-world` com sucesso. Ainda não há confirmação de AzuraCast instalado, estação criada, AutoDJ configurado, stream HTTPS público ou operação contínua.

Computador desligado/suspenso ou conexão indisponível interrompe a transmissão. GitHub não substitui o host local.
