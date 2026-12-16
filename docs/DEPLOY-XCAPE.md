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


## Login administrativo Google — proprietário XCAPE

Conta autorizada: `linkialex@gmail.com`. O frontend usa OAuth Google e rejeita qualquer outra conta. A Edge Function também verifica o e-mail autorizado antes de consultar o papel de usuário. A migration `202612160002_google_owner_auth.sql` promove essa conta para `owner` quando ela já existe ou quando fizer o primeiro login.

### Configuração obrigatória no Supabase

1. Aplicar as migrations em ordem, incluindo `202612160002_google_owner_auth.sql`.
2. Em **Authentication → Providers → Google**, habilitar Google e informar o OAuth Client ID e Client Secret criados no Google Cloud Console.
3. No Google Cloud Console, configurar a URI de redirecionamento autorizada exatamente como `https://<PROJECT_REF>.supabase.co/auth/v1/callback` (substituir pelo Project URL real do Supabase).
4. Em **Authentication → URL Configuration**, definir Site URL como `https://linkialex-star.github.io/xcape/` e adicionar a URL de redirecionamento `https://linkialex-star.github.io/xcape/**` (ou a URL exata do site e caminho de retorno permitido pelo projeto).
5. Em GitHub **Settings → Secrets and variables → Actions → Variables**, configurar `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com os valores públicos do projeto. Executar novamente o workflow Pages.
6. Testar login com `linkialex@gmail.com`; uma segunda conta Google deve ser recusada. A conta proprietária deve aparecer em `public.profiles` com role `owner`.

**Limite de segurança:** o repositório não contém nem deve conter Client Secret do Google, service role do Supabase ou API key AzuraCast. Esses segredos precisam ser inseridos diretamente nos painéis protegidos dos respectivos serviços. Não é possível ativar o provedor Google apenas pelo código do GitHub.


## Checklist operacional — Google OAuth e GitHub Pages

### Variáveis do build

Em GitHub → Settings → Secrets and variables → Actions → Variables, criar:

- `VITE_SUPABASE_URL`: Project URL do Supabase (formato `https://<PROJECT_REF>.supabase.co`).
- `VITE_SUPABASE_ANON_KEY`: chave pública publishable/anon do mesmo projeto.

O workflow `.github/workflows/pages.yml` injeta essas variáveis no passo de build. Não usar `service_role`, secret key ou Client Secret Google em variável `VITE_*`.

Também podem ser criadas as variáveis públicas opcionais `VITE_RADIO_STREAM_URL` e `VITE_AZURACAST_NOWPLAYING_URL`.

### Google Cloud Console

No OAuth Client ID do tipo Web, adicionar como **Authorized redirect URI** exatamente o callback do Supabase:

`https://<PROJECT_REF>.supabase.co/auth/v1/callback`

O domínio GitHub Pages não é o callback Google; é o destino final depois que o Supabase concluir o OAuth.

### Supabase Auth

Em Authentication → URL Configuration:
- Site URL: `https://linkialex-star.github.io/xcape/`
- Redirect URLs: `https://linkialex-star.github.io/xcape/` e `https://linkialex-star.github.io/xcape/**`

Em Authentication → Providers → Google:
- habilitar o provedor;
- informar Client ID e Client Secret do OAuth Web Client;
- salvar.

Aplicar as migrations na ordem documentada. A migration `202612160002_google_owner_auth.sql` promove `linkialex@gmail.com` a `owner`, mas não habilita o provedor OAuth por si só.

### Comportamento do frontend

- O retorno do OAuth usa a URL base de produção calculada a partir de `import.meta.env.BASE_URL`, preservando o caminho `/xcape/` e o hash `#admin`.
- Erros devolvidos pelo provedor são apresentados na tela de login.
- Falhas ao recuperar a sessão deixam de manter o painel preso no carregamento.
- A sessão de qualquer endereço diferente de `linkialex@gmail.com` é encerrada.

### Teste de aceite

1. Confirmar que as duas variáveis Supabase estão definidas no GitHub Actions.
2. Confirmar Google habilitado no Supabase e callback correto no Google Cloud.
3. Aguardar o workflow Pages terminar com sucesso.
4. Abrir `https://linkialex-star.github.io/xcape/#admin`, iniciar sessão Google e confirmar retorno ao painel.
5. Confirmar que uma conta Google diferente é recusada.

Se as variáveis Supabase não estiverem configuradas, o build ainda publica o site, mas o login mostrará que o Supabase não está conectado. O código não pode criar Client ID, Client Secret, habilitar o provedor ou configurar o projeto Supabase remotamente.
