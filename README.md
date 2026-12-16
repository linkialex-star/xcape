# XCAPE Radio

Plataforma web profissional para rádio online 24/7. O site público e o painel administrativo são construídos em React/TypeScript; a transmissão contínua é executada fora do navegador por AzuraCast, Liquidsoap e Icecast.

## Aplicação

- **Site do ouvinte:** player de rádio, controle de volume/mute, status, música atual, histórico de eventos e programação semanal.
- **Painel administrativo:** acesso por Supabase Auth em `/admin`, com navegação para dashboard, biblioteca, playlists, AutoDJ, programação, transmissão, webcam, conexões, estatísticas, usuários e configurações. Dashboard, biblioteca, playlists, AutoDJ e configurações têm implementação funcional inicial; os demais módulos estão estruturados para a próxima etapa.
- **Biblioteca:** upload múltiplo para Supabase Storage privado, metadados no Postgres e sincronização de arquivos para a estação AzuraCast pela Edge Function.
- **AutoDJ:** execução 24 horas no AzuraCast/Liquidsoap. Fechar o painel ou desligar o computador do operador não interrompe a automação no servidor.
- **Segurança:** API key do AzuraCast e Supabase service role ficam nos secrets da Edge Function, nunca no frontend.

## Stack

- React 18 + TypeScript + Vite
- Tailwind CSS + lucide-react
- Supabase Auth, Postgres, Storage e Edge Functions
- AzuraCast + Liquidsoap + Icecast
- LiveKit/WebRTC previsto para a camada de vídeo ao vivo

## Desenvolvimento

1. Node.js 20+
2. `cp .env.example .env.local`
3. Preencha as variáveis públicas do Supabase e do stream.
4. `npm ci`
5. `npm run dev`

Sem credenciais, a interface abre, mas não há transmissão real nem dados persistidos.

## Publicação pelo próprio GitHub

O workflow `.github/workflows/pages.yml` compila o React e publica o site no GitHub Pages a cada push em `main`. O painel administrativo é acessível pelo botão **Área administrativa** e usa rota por hash, compatível com hospedagem estática.

Para ativar a publicação, em **Settings → Pages**, selecione **GitHub Actions** como fonte. Em **Settings → Secrets and variables → Actions → Variables**, configure os valores públicos necessários para o build:

- `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` para autenticação e dados do painel.
- `VITE_RADIO_STREAM_URL` com a URL HTTPS pública do mount point Icecast/AzuraCast.
- `VITE_AZURACAST_NOWPLAYING_URL` com o endpoint público Now Playing da estação.
- `VITE_RADIO_STATION_NAME` (opcional; padrão `XCAPE`).

Esses valores `VITE_*` são incluídos no JavaScript público. Use somente URLs e chaves públicas; nunca coloque chaves AzuraCast, `service_role`, senhas ou tokens administrativos nessas variáveis. Configure credenciais privadas como secrets no backend/Edge Function.

O workflow de Pages executa `npm ci` e `npm run build` a cada push em `main`, envia `dist/` como artefato e publica via GitHub Actions. Para receber deploy, **Settings → Pages → Build and deployment → Source** deve estar definido como **GitHub Actions**; o `GITHUB_TOKEN` do workflow não tem permissão administrativa para criar essa configuração. O workflow de validação roda em pull requests. A URL esperada é `https://linkialex-star.github.io/xcape/`.

Se uma execução aparecer como `action_required` sem jobs, a política de aprovação do GitHub está bloqueando o workflow antes de iniciar; um administrador precisa aprovar a execução em **Actions**. Se `Configure Pages` responder `404`, habilite Pages com **GitHub Actions** em **Settings → Pages**. Essas aprovações/configurações são controladas pelo repositório, não pelo YAML.

Para transmissão real, provisionar uma estação AzuraCast, configurar AutoDJ/Liquidsoap, enviar faixas e criar playlists, habilitar um mount point público HTTPS e usar suas URLs nos valores acima. GitHub Pages só hospeda arquivos estáticos e GitHub Actions executa tarefas temporárias; nenhum deles mantém um AutoDJ ou stream 24/7. Sem um host de rádio persistente e endpoint acessível, o player e os dados de transmissão permanecem indisponíveis. Sob a restrição de não usar VPS, máquina própria ou outro serviço de hospedagem, o AutoDJ contínuo não é tecnicamente realizável.

Leia [docs/DEPLOY-XCAPE.md](docs/DEPLOY-XCAPE.md) para a integração posterior com Supabase e AzuraCast.

Arquitetura: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Limite operacional transparente

O código do site e a integração estão versionados neste repositório. A rádio só entra efetivamente no ar após conectar um projeto Supabase e uma estação AzuraCast hospedada. A interface não inventa status online quando o motor não está conectado.
