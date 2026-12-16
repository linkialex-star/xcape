#!/usr/bin/env bash
# XCAPE — instalação inicial do AzuraCast em Ubuntu 24.04 LTS no Azure.
# Executar pelo Azure Portal > VM > Operações > Executar comando > RunShellScript.
set -Eeuo pipefail

LOG_FILE="/var/log/xcape-azuracast-install.log"
exec > >(tee -a "$LOG_FILE") 2>&1

echo "== XCAPE: preparação do servidor AzuraCast =="

if [[ ! -r /etc/os-release ]]; then
  echo "ERRO: não foi possível identificar o sistema operacional."
  exit 1
fi
. /etc/os-release
if [[ "${ID:-}" != "ubuntu" ]]; then
  echo "ERRO: esta instalação foi preparada para Ubuntu; encontrado: ${PRETTY_NAME:-desconhecido}"
  exit 1
fi

if [[ -f /var/azuracast/docker-compose.yml || -f /var/azuracast/docker-compose.yaml ]]; then
  echo "AzuraCast já possui configuração em /var/azuracast. Nenhuma alteração destrutiva foi feita."
  exit 0
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y --no-install-recommends ca-certificates curl git

install -d -m 0755 /var/azuracast
cd /var/azuracast

curl --fail --location --silent --show-error \
  https://raw.githubusercontent.com/AzuraCast/AzuraCast/main/docker.sh \
  --output docker.sh
chmod 0755 docker.sh

echo "Iniciando instalador oficial do AzuraCast (modo não interativo)."
yes '' | ./docker.sh install

echo "== XCAPE: instalador finalizado =="
echo "Consulte o painel da VM e teste http://IP_PUBLICO/ antes de criar a estação."
echo "Log: $LOG_FILE"
