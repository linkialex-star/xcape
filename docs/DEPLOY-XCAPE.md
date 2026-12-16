# XCAPE — deploy GitHub Pages e infraestrutura Azure

## Site público

- Branch de produção: `main`.
- Workflow: `.github/workflows/pages.yml`.
- Build: `npm ci` e `npm run build`.
- Saída: `dist/`.
- Hospedagem: GitHub Pages.

Configure **Settings → Pages → Build and deployment → Source → GitHub Actions**. A URL esperada é `https://linkialex-star.github.io/xcape/`.

## AutoDJ persistente

O motor de rádio será hospedado em uma Azure Linux VM executando AzuraCast (Docker), Liquidsoap e Icecast. GitHub Pages e GitHub Actions não substituem um servidor persistente.

A infraestrutura será criada por IaC e workflow manual após:
1. confirmação da assinatura Azure, saldo e região;
2. escolha do tamanho da VM e disco;
3. configuração de identidade OIDC federada ao repositório;
4. definição de orçamento/alertas de custo.

O workflow deverá usar `azure/login` com OIDC e as GitHub Actions Variables `AZURE_CLIENT_ID`, `AZURE_TENANT_ID` e `AZURE_SUBSCRIPTION_ID`. Não armazenar senha da conta nem client secret. Não executar provisionamento antes da confirmação de custo.

## Integração do player

Depois de instalar e testar a estação:
- configurar `VITE_RADIO_STREAM_URL` com a URL pública HTTPS real;
- configurar `VITE_AZURACAST_NOWPLAYING_URL` com o endpoint público real;
- manter somente valores públicos no build do frontend;
- manter credenciais de administração no servidor.

## Studio

O painel administrativo existente deve permanecer protegido. O token GitHub usado pelo Studio não pode ser gravado em localStorage, README ou código. Restringir o escopo do token ao repositório e às permissões estritamente necessárias.

## Estado

A última execução verificada do Pages build compilou o projeto, mas falhou em uma checagem de texto obsoleta no README. A validação foi ajustada; é necessário confirmar uma nova execução bem-sucedida antes de declarar publicação atualizada.

Azure, VM, AzuraCast, AutoDJ e stream ainda não foram conectados/testados.
