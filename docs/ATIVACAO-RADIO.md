# Ativação do AutoDJ XCAPE — Azure

## Arquitetura aprovada

- GitHub é a fonte do código e da automação.
- GitHub Pages hospeda o site público.
- Azure Linux VM hospeda o AzuraCast em Docker.
- Liquidsoap executa o AutoDJ de forma persistente.
- Icecast entrega o stream HTTPS aos ouvintes.

## Pré-requisitos antes de provisionar

- Assinatura Azure ativa com créditos disponíveis.
- Região e SKU de VM escolhidas conforme disponibilidade e orçamento.
- Disco persistente dimensionado para a biblioteca de áudio.
- Orçamento e alerta de gastos configurados.
- Identidade de automação Azure com federação OIDC para o repositório GitHub.

Não pedir nem versionar senha da conta Azure. Não usar client secret de longa duração se OIDC estiver disponível.

## Configuração GitHub OIDC

Configurar em **Settings → Secrets and variables → Actions → Variables**:
- `AZURE_CLIENT_ID`
- `AZURE_TENANT_ID`
- `AZURE_SUBSCRIPTION_ID`

A identidade federada deve confiar no subject do repositório e branch de produção `repo:linkialex-star/xcape:ref:refs/heads/main`, com permissões mínimas para o grupo de recursos dedicado.

## Provisionamento e instalação

1. Criar um resource group dedicado.
2. Provisionar VM Linux, IP público estável e disco persistente.
3. Restringir SSH por IP do operador.
4. Instalar Docker e AzuraCast conforme documentação oficial vigente.
5. Criar estação XCAPE, importar arquivos autorizados e configurar playlist/AutoDJ.
6. Configurar Icecast e URL pública HTTPS.
7. Configurar Now Playing e integrar o player do site.
8. Testar reprodução em redes/dispositivos distintos, avanço automático e recuperação após reinício.

## Critérios de aceite

- O áudio continua com navegador/painel fechados.
- Dois dispositivos recebem a mesma programação.
- A troca de faixa é automática.
- O estado Now Playing corresponde à faixa real.
- Reinício do host/serviços não perde a biblioteca ou playlists.
- O stream funciona externamente por HTTPS.

## Estado

A conta Azure foi informada pelo operador, mas ainda não está conectada. Não há evidência de VM, AzuraCast, AutoDJ ou stream ativos. O provisionamento aguarda a configuração OIDC e a confirmação de região/SKU/orçamento.
