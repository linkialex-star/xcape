#!/usr/bin/env bash
# XCAPE — instalação do motor de rádio no Ubuntu local (Docker).
set -Eeuo pipefail
LOG_FILE="${HOME}/xcape-azuracast-install.log"
exec > >(tee -a "$LOG_FILE") 2>&1
echo "== XCAPE / Ubuntu local: preparação do AutoDJ =="
if [[ $EUID -ne 0 ]]; then
  echo "Execute com: sudo bash scripts/install-azuracast.sh"
  exit 1
fi
if [[ ! -r /etc/os-release ]]; then echo "ERRO: distribuição não identificada."; exit 1; fi
. /etc/os-release
if [[ "${ID:-}" != "ubuntu" ]]; then
  echo "ERRO: esperado Ubuntu; encontrado: ${PRETTY_NAME:-desconhecido}"
  exit 1
fi
if ! command -v docker >/dev/null 2>&1; then echo "ERRO: Docker não encontrado."; exit 1; fi
if ! docker info >/dev/null 2>&1; then echo "ERRO: daemon Docker indisponível."; exit 1; fi
if ! docker compose version >/dev/null 2>&1; then echo "ERRO: plugin Docker Compose não encontrado."; exit 1; fi
INSTALL_DIR="/var/azuracast"
if [[ -f "$INSTALL_DIR/docker-compose.yml" || -f "$INSTALL_DIR/docker-compose.yaml" ]]; then
  echo "AzuraCast já detectado em $INSTALL_DIR; nenhuma alteração destrutiva foi feita."
  (cd "$INSTALL_DIR" && docker compose ps)
  exit 0
fi
export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y --no-install-recommends ca-certificates curl
install -d -m 0755 "$INSTALL_DIR"
cd "$INSTALL_DIR"
curl --fail --location --silent --show-error https://raw.githubusercontent.com/AzuraCast/AzuraCast/main/docker.sh --output docker.sh
chmod 0755 docker.sh
echo "O instalador oficial será iniciado. Responda às perguntas no terminal."
./docker.sh install
echo "== XCAPE: etapa de instalação concluída =="
echo "Verifique: cd $INSTALL_DIR && sudo docker compose ps"
echo "Log: $LOG_FILE"
echo "Estação, AutoDJ e stream ainda precisam ser configurados e testados."
