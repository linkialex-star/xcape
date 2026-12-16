# XCAPE Radio

Plataforma web profissional para rádio online 24/7. O site público e o painel administrativo são construídos em React/TypeScript; a transmissão contínua é executada fora do navegador por AzuraCast, Liquidsoap e Icecast.

## Aplicação

- **Site do ouvinte:** player de rádio, controle de volume/mute, status, música atual, histórico de eventos e programação semanal.
- **Painel administrativo:** acesso por Supabase Auth em `/#admin`, com navegação para dashboard, biblioteca, playlists, AutoDJ, programação, transmissão, webcam, conexões, estatísticas, usuários e configurações. Dashboard, biblioteca, playlists, AutoDJ e configurações têm implementação funcional inicial; os demais módulos estão estruturados para a próxima etapa.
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

O workflow `.github/workflows/pages.yml` compila o React e publica o site no GitHub Pages a cada push em `main`. O painel administrativo é acessível pelo botão **Área administrativa** e pela rota `/#admin`, compatível com hospedagem estática.

Para ativar a publicação, em **Settings → Pages**, selecione **GitHub Actions** como fonte. Em **Settings → Secrets and variables → Actions → Variables**, configure os valores públicos necessários para o build:

- `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` para autenticação e dados do painel.
- `VITE_RADIO_STREAM_URL` com a URL HTTPS pública do mount point Icecast/AzuraCast.
- `VITE_AZURACAST_NOWPLAYING_URL` com o endpoint público Now Playing da estação.
- `VITE_RADIO_STATION_NAME` (opcional; padrão `XCAPE`).

Esses valores `VITE_*` são incluídos no JavaScript público. Use somente URLs e chaves públicas; nunca coloque chaves AzuraCast, `service_role`, senhas ou tokens administrativos nessas variáveis. Configure credenciais privadas como secrets no backend/Edge Function.

O workflow de Pages executa `npm ci` e `npm run build` a cada push em `main`, envia `dist/` como artefato e publica via GitHub Actions. Para receber deploy, **Settings → Pages → Build and deployment → Source** deve estar definido como **GitHub Actions**; o `GITHUB_TOKEN` do workflow não tem permissão administrativa para criar essa configuração. O workflow de validação roda em pull requests. A URL esperada é `https://linkialex-star.github.io/xcape/`.

Se uma execução aparecer como `action_required` sem jobs, revise a política de Actions e as regras do repositório; esse bloqueio ocorre antes do YAML e não pode ser contornado pelo workflow. Se `Configure Pages` responder `404`, habilite Pages com **GitHub Actions** em **Settings → Pages**. Essas configurações são controladas pelo repositório, não pelo YAML.

Para transmissão real, provisionar uma estação AzuraCast, configurar AutoDJ/Liquidsoap, enviar faixas e criar playlists, habilitar um mount point público HTTPS e usar suas URLs nos valores acima. GitHub Pages só hospeda arquivos estáticos e GitHub Actions executa tarefas temporárias; nenhum deles mantém um AutoDJ ou stream 24/7. Sem um host de rádio persistente e endpoint acessível, o player e os dados de transmissão permanecem indisponíveis. Sob a restrição de não usar VPS, máquina própria ou outro serviço de hospedagem, o AutoDJ contínuo não é tecnicamente realizável.

Leia [docs/DEPLOY-XCAPE.md](docs/DEPLOY-XCAPE.md) para a integração posterior com Supabase e AzuraCast.

Arquitetura: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Relatório técnico da continuidade — 16/12/2026

Esta seção registra o trabalho realizado e observado nesta rodada de continuidade. Ela não substitui a evidência de HTTP ou dos serviços externos.

### Alterações da integração

- A Edge Function `supabase/functions/xcape-radio/index.ts` passou a exigir um papel válido antes das operações administrativas e a tratar erros de consulta de perfil como falha explícita.
- Persistência de IDs de playlist e mídia no banco do XCAPE agora é verificada; falhas são retornadas ao operador em vez de serem omitidas.
- A sincronização de playlists verifica cada faixa, falha explicitamente quando a mídia não foi sincronizada e informa faixas parcialmente rejeitadas ou não vinculadas.
- Ao associar uma mídia no AzuraCast, a função consulta suas associações atuais e preserva playlists e pesos existentes antes de adicionar a playlist XCAPE.
- O CORS da Edge Function deixa de usar `*` por padrão e usa `https://linkialex-star.github.io` como origem XCAPE; um domínio próprio pode ser definido por `XCAPE_ALLOWED_ORIGIN`.
- `docs/AZURACAST.md` e `INSTRUCOES_XCAPE.md` foram atualizados com os critérios honestos de sucesso, limitações e pendências.

### Commits e revisão

- Branch: `continuation-xcape`.
- Commits desta rodada:
  - `cb6dd39` — `fix: report XCAPE radio sync failures`.
  - `08dea67` — `docs: record XCAPE sync verification`.
- Pull request aberta: [#3](https://github.com/linkialex-star/xcape/pull/3), baseada em `main`.
- O PR não foi integrado à `main` nesta rodada.

### Verificações realizadas

- `npm run build`: aprovado; Vite produziu `dist/` e os assets de produção.
- `npm run lint`: aprovado (`tsc -b --pretty`).
- Parse/transpilação da Edge Function com esbuild: aprovado.
- Parse YAML de `.github/workflows/ci.yml` e `.github/workflows/pages.yml`: aprovado.
- `git diff --check`: aprovado.
- Varredura local de padrões comuns de credenciais nos arquivos alterados: sem correspondências.
- A API de secret scanning foi chamada, mas o GitHub recusou o acesso da integração com `403`.

### Estado real do GitHub Pages

- O workflow `.github/workflows/pages.yml` executa build corretamente em `main`.
- A última execução revalidada foi a run `49681449916`; checkout, instalação e build passaram, mas `Configure Pages` falhou.
- O log confirmou `Get Pages site failed` / `Not Found`, e `GET /repos/linkialex-star/xcape/pages` também retornou `404`.
- Isso indica que Pages não está habilitado ou configurado com GitHub Actions. O workflow não pode criar essa configuração administrativa com o token disponível.
- A URL esperada é `https://linkialex-star.github.io/xcape/`; o painel seria `https://linkialex-star.github.io/xcape/#admin`.
- Nenhuma das duas URLs foi confirmada por HTTP nesta rodada. A tentativa pública falhou na resolução DNS neste ambiente.

### Estado real do backend e da rádio

- Não foi localizado um projeto Supabase ativo para esta execução. Portanto, migrations não foram aplicadas, a Edge Function não foi publicada e o login real não foi testado.
- Não foi localizado um servidor AzuraCast, mount público ou endpoint Now Playing ativo. Upload real, sincronização de mídia, playlists no servidor, AutoDJ, histórico e stream não foram validados.
- GitHub Pages e GitHub Actions não executam um rádio 24/7. A continuação requer infraestrutura persistente para AzuraCast/Liquidsoap/Icecast e não pode ser concluída por serviços gratuitos estáticos dentro das restrições atuais.
- Nenhuma credencial de administração foi adicionada ao código, ao frontend ou a variáveis `VITE_*`.

## Limite operacional transparente

O código do site e a integração estão versionados neste repositório. A rádio só entra efetivamente no ar após conectar um projeto Supabase e uma estação AzuraCast hospedada. A interface não inventa status online quando o motor não está conectado.
