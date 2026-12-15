# XCAPE — publicação e operação

## O que está no repositório

- Site público responsivo com player HTML5, volume/mute e metadados Now Playing.
- Painel administrativo em `/admin`, protegido por Supabase Auth.
- Biblioteca de áudio no Supabase Storage, metadados no Postgres e ação de sincronização para AzuraCast.
- Gestão inicial de playlists e tela de operação AutoDJ.
- Edge Function `xcape-radio` para consultar o AzuraCast e enviar arquivos do Storage para a biblioteca de mídia da estação.
- O motor de áudio é externo: AzuraCast + Liquidsoap + Icecast. O painel não mantém streaming no navegador.

## Publicação pelo GitHub Pages

O workflow `.github/workflows/pages.yml` faz build e deploy do frontend a cada push em `main`. Na primeira ativação, configure **Settings → Pages → Build and deployment → Source: GitHub Actions**. Acompanhe o resultado na aba **Actions**. A rota administrativa usa hash (`/#admin`) para funcionar em hospedagem estática.

O site publicado pelo GitHub Pages é uma camada frontend. Sem Supabase, login, biblioteca persistente, upload e dados administrativos reais permanecem indisponíveis. Sem AzuraCast, não existe AutoDJ nem transmissão contínua. GitHub Actions executa builds/deploys curtos; não é um servidor de rádio 24 horas.

Para outros hosts compatíveis com Vite, configure as variáveis públicas:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_RADIO_STREAM_URL` (fallback público; pode ser configurado também no painel)
- `VITE_AZURACAST_NOWPLAYING_URL` (fallback público; pode ser configurado também no painel)

Não coloque API keys do AzuraCast nem `SUPABASE_SERVICE_ROLE_KEY` em variáveis `VITE_*`.

## Preparar Supabase

1. Crie um projeto Supabase.
2. Execute `supabase/migrations/202612150001_xcape_control_plane.sql` no SQL Editor ou aplique com Supabase CLI.
3. Configure Auth por e-mail/senha.
4. Crie a primeira conta de operador pelo Auth.
5. No SQL Editor, promova essa conta para proprietária:

```sql
update public.profiles
set role = 'owner'
where id = '<UUID_DA_CONTA_AUTH>';
```

6. Faça deploy da Edge Function `xcape-radio`:

```bash
supabase functions deploy xcape-radio
```

7. Configure os secrets da função:

```bash
supabase secrets set AZURACAST_BASE_URL=https://SEU_HOST_AZURACAST/api
supabase secrets set AZURACAST_API_KEY=CHAVE_DA_API
supabase secrets set AZURACAST_STATION_ID=ID_DA_ESTACAO
supabase secrets set XCAPE_ALLOWED_ORIGIN=https://SEU_SITE
```

O ambiente Supabase fornece `SUPABASE_URL`, `SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` à Edge Function.

## Preparar AzuraCast / AutoDJ

1. Hospede o AzuraCast em VPS ou serviço dedicado com armazenamento persistente.
2. Crie a estação XCAPE e habilite AutoDJ.
3. Configure playlists, rotação, ordem aleatória, regras anti-repetição, crossfade e Liquidsoap no painel AzuraCast.
4. Copie o ID da estação e crie uma API key com as permissões necessárias para consultar a estação e gerenciar arquivos.
5. No painel XCAPE, configure a URL pública do mount de áudio e o endpoint Now Playing.
6. Envie músicas na Biblioteca XCAPE. Use o botão de sincronização da faixa para transferir o arquivo do Supabase Storage para a biblioteca de mídia do AzuraCast.
7. Na Biblioteca XCAPE, escolha uma playlist no seletor da faixa para associá-la.
8. Em Playlists, use **Sincronizar com AutoDJ**. A função cria a playlist correspondente no AzuraCast (se ainda não existir) e associa as faixas sincronizadas.
9. Confirme no AzuraCast que a playlist está habilitada e que o AutoDJ da estação está ativo.

**Importante:** criar uma playlist no painel XCAPE ainda registra a organização no banco da aplicação. A configuração de rotação e agendamento do AutoDJ é executada pelo AzuraCast. A integração sincroniza os arquivos de áudio, cria playlists de rotação geral e vincula as faixas marcadas. Agendamentos avançados por horário, grupos de playlists, blocos comerciais e regras especiais ainda devem ser ajustados no AzuraCast.

## Segurança e limites

- O frontend usa somente a chave pública anon do Supabase.
- A Edge Function valida a sessão e o papel do usuário antes de usar a API do AzuraCast.
- A chave administrativa do AzuraCast e a service role do Supabase ficam exclusivamente no servidor.
- O upload no bucket privado tem limite padrão de 50 MB por arquivo; ajuste a política se precisar de arquivos maiores.
- Configure CORS para o domínio real do site em produção.
- Use HTTPS no site, stream e endpoint Now Playing.
- O painel fechado não interrompe a rádio: quem mantém a programação contínua é o AutoDJ no servidor AzuraCast.

## Verificação

O workflow do GitHub Actions está configurado para executar `npm ci` e `npm run build` em cada push/PR, validando TypeScript e o build do frontend.
