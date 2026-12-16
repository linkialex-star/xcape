# XCAPE — Guia de contexto e continuidade do projeto

> **Objetivo:** permitir que qualquer assistente ou desenvolvedor entenda a XCAPE no primeiro acesso, localize o repositório, reconheça o estado do trabalho e continue sem reiniciar tarefas ou declarar funcionalidades não verificadas.

## Identificação

- Produto: XCAPE — Plataforma de Rádio Online 24H
- Repositório: https://github.com/linkialex-star/xcape
- Branch principal: `main`
- PR de deploy integrado: [#2](https://github.com/linkialex-star/xcape/pull/2)
- Issue operacional: [#1](https://github.com/linkialex-star/xcape/issues/1)
- Site pretendido: https://linkialex-star.github.io/xcape/
- Painel pretendido: https://linkialex-star.github.io/xcape/#admin

Os endereços são destinos pretendidos. Não afirmar que estão publicados ou funcionais sem testar HTTP e os fluxos reais.

## Objetivo final

Colocar a XCAPE no ar com:
1. Site público para ouvintes.
2. Painel administrativo protegido.
3. Biblioteca musical na nuvem.
4. Playlists e programação.
5. AutoDJ 24h real, independente do navegador e do computador do administrador.
6. Entrada de transmissão ao vivo por software externo.
7. Player público reproduzindo o stream real.
8. Estado, música atual, histórico e ouvintes baseados em dados reais.

**Critério de conclusão:** música sendo transmitida continuamente por infraestrutura de rádio independente, com player público conectado. Build ou site publicado, isoladamente, não concluem o projeto.

## Arquitetura obrigatória

- Frontend: React, TypeScript, Vite e Tailwind CSS.
- Backend da aplicação: Supabase Auth, Postgres, Storage e Edge Functions.
- Motor de rádio: AzuraCast + Liquidsoap + Icecast, hospedados fora do navegador.
- Vídeo ao vivo: WebRTC/LiveKit, etapa posterior.
- Integrações privilegiadas: APIs e funções backend seguras.

Fluxo de áudio:
`Supabase Storage/biblioteca → Edge Function → AzuraCast Media → Playlist/AutoDJ (Liquidsoap) → Icecast → Player XCAPE`

A fonte ao vivo poderá assumir a emissão conforme a configuração da estação e devolver o controle ao AutoDJ ao encerrar.

Nunca executar streaming contínuo dentro do frontend ou do GitHub Actions. Nunca expor API key do AzuraCast, senha de DJ, Supabase service role ou segredo LiveKit em variáveis `VITE_*`, código cliente ou commits.

## Identidade visual

Marca XCAPE. Interface escura, sofisticada e urbana; preto e grafite com detalhes roxo e azul elétrico; tipografia moderna, ícones minimalistas, animações discretas e layout responsivo.

## Funcionalidades esperadas

### Site público
- Player play/pause, volume e mute.
- Indicador AO VIVO somente quando confirmado pela estação.
- Música, artista e capa atuais.
- Programa e locutor quando houver dados.
- Histórico, programação semanal, informações e redes sociais.
- Reconexão automática e tratamento de falhas.

### Painel administrativo
Acesso via Supabase Auth e autorização por perfil. Módulos: Dashboard, Biblioteca, Pastas/Categorias, Playlists, AutoDJ, Programação, Transmissão ao vivo, Webcam, Conexão externa, Estatísticas, Usuários e Configurações.

### Biblioteca
Upload múltiplo, Storage privado, metadados, busca, filtros, organização, prévia, duplicados e exclusão. Upload no Supabase não basta: a mídia precisa ser enviada e identificada na biblioteca do AzuraCast.

### Playlists e AutoDJ
Criar/editar/excluir playlists, ordenar faixas, aleatoriedade, regras anti-repetição, intervalos entre artistas, vinhetas/comerciais, horários e transições. A automação deve ser configurada e executada no AzuraCast/Liquidsoap.

### Transmissão ao vivo
Permitir entrada por software externo (por exemplo SAM Broadcaster) com credenciais de DJ próprias fornecidas pelo AzuraCast. Não reutilizar senha de administrador. Webcam/LiveKit é etapa separada e não deve bloquear o AutoDJ de áudio.

## Estado do código conhecido em 15/12/2026

Revalidar tudo no GitHub antes de agir.

- Projeto React/TypeScript/Vite.
- `src/App.tsx` contém site, player, login e módulos administrativos iniciais.
- `src/lib/nowplaying.ts` consulta endpoint público Now Playing.
- `src/lib/supabase.ts` cria cliente com URL e anon key públicas.
- `supabase/migrations/202612150001_xcape_control_plane.sql` cria perfis, configurações, biblioteca, playlists, programação, eventos, papéis e bucket `xcape-audio`.
- `supabase/functions/xcape-radio/index.ts` implementa ponte autenticada para status, playlists, sincronização de arquivos e sincronização de playlists com AzuraCast.
- `docs/ATIVACAO-RADIO.md`, `docs/AZURACAST.md`, `docs/ARCHITECTURE.md`, `docs/DEPLOY-XCAPE.md` e `docs/LABORATORIO-WINDOWS-AZURACAST.md` contêm orientações operacionais.
- Variáveis públicas documentadas em `.env.example`: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_RADIO_STREAM_URL`, `VITE_RADIO_STATION_NAME`, `VITE_AZURACAST_NOWPLAYING_URL`.
- Segredos backend esperados na Edge Function: `AZURACAST_BASE_URL`, `AZURACAST_API_KEY`, `AZURACAST_STATION_ID`, `XCAPE_ALLOWED_ORIGIN`, além das variáveis Supabase fornecidas pelo ambiente.
- A função espera `AZURACAST_BASE_URL` incluindo o prefixo `/api`, conforme `docs/DEPLOY-XCAPE.md`.

### Deploy GitHub Pages

PR #2 foi integrado por squash em 15/12/2026. Commit resultante: `ccd30319ee8caccbb8fc55386790d60311c8b762`.

A branch de correção consolidou os workflows, manteve CI e Pages, adicionou as variáveis públicas no build e preservou rotas sob `/xcape/`. Antes da integração, build/lint e preview local haviam sido reportados como aprovados; isso não equivale a deploy publicado.

No último estado consultado, GitHub Actions retornava `action_required` sem jobs, e o repositório indicava `has_pages: false`. Portanto, ainda é necessário verificar se o proprietário aprovou os workflows e selecionou Settings → Pages → Build and deployment → Source → GitHub Actions. Não afirmar publicação sem execução bem-sucedida e URL testada.

### Infraestrutura de rádio

Nenhuma instância AzuraCast pública, estação, stream, endpoint Now Playing ou credencial foi confirmada no último diagnóstico. Sem isso, não há rádio online real. Supabase e GitHub não substituem o servidor de rádio.

## Roteiro obrigatório de primeiro acesso

1. Conferir branch `main`, commits, PRs e issue #1.
2. Inspecionar workflows, Pages e últimas execuções de Actions.
3. Ler `README.md`, `docs/ARCHITECTURE.md`, `docs/DEPLOY-XCAPE.md`, `docs/ATIVACAO-RADIO.md` e `docs/AZURACAST.md`.
4. Inspecionar `src/App.tsx`, `src/lib/*`, migrações e `supabase/functions/xcape-radio/index.ts`.
5. Separar o que está implementado no código, o que foi testado localmente e o que está efetivamente conectado em produção.
6. Não refazer integrações já existentes. Corrigir o que existe e registrar limitações reais.
7. Validar `npm ci`, `npm run lint`, `npm run build` e testes disponíveis.
8. Só então alterar código, preferencialmente em branch própria e com commits pequenos.

## Dependências externas que precisam ser confirmadas

- Projeto Supabase criado e acessível.
- Migração SQL aplicada.
- Auth configurado e primeira conta promovida a `owner`.
- Bucket Storage e políticas validadas.
- Edge Function `xcape-radio` publicada.
- Secrets da função configurados.
- VPS/servidor persistente para AzuraCast.
- Estação XCAPE criada e AutoDJ habilitado.
- Playlist de teste com áudio real.
- URL pública Icecast/mount e Now Playing.
- Domínio/HTTPS e conectividade externa.
- Teste de reprodução fora da rede do servidor.

Não inventar URLs, chaves, usuários, senhas, IDs de estação ou estado de serviços. Pedir ao proprietário apenas os dados indispensáveis que não estejam disponíveis por integração.

## Critérios de aceite

- [ ] GitHub Pages publicado e URL responde.
- [ ] Supabase Auth e autorização por perfil funcionam.
- [ ] Upload de áudio funciona no Storage.
- [ ] Edge Function autentica e autoriza operadores.
- [ ] Mídias são transferidas e identificadas no AzuraCast.
- [ ] Playlists XCAPE são sincronizadas com playlists reais do AzuraCast.
- [ ] AutoDJ toca faixas continuamente no servidor.
- [ ] Stream Icecast é acessível externamente.
- [ ] Player XCAPE toca o stream real em desktop e celular.
- [ ] Now Playing e histórico vêm da estação real.
- [ ] Entrada de DJ externo funciona e retorno ao AutoDJ é validado.
- [ ] Segredos não aparecem no frontend nem no Git.

## Princípios

- Continuidade: continuar de onde o projeto está; não reiniciar.
- Verificação: distinguir fato observado, relato anterior e hipótese.
- Operação real acima de telas demonstrativas.
- Segurança: privilégios e segredos apenas no backend.
- Transparência: não afirmar sucesso sem evidência.
- Economia: não duplicar workflows, componentes ou integrações.
- Autonomia: o rádio deve funcionar com o painel fechado e o computador do operador desligado.

## Primeira ação do agente

Antes de escrever código, produzir um diagnóstico curto do estado atual do deploy, Supabase, Edge Function, AzuraCast, Icecast e AutoDJ. Identificar o próximo bloqueio concreto. Priorizar colocar uma estação de teste tocando continuamente no AzuraCast e só depois validar o player público de ponta a ponta.


---

## Registro de continuidade — 16/12/2026

Esta seção registra o estado observado na retomada mais recente. Ela prevalece sobre qualquer status operacional anterior que esteja desatualizado.

### Commits mais recentes na branch main

- `c1604f1a86d1448bb678e8d64abc220066b3dd54` — ajuste do README para explicitar a rota hash do painel.
- `28a7d1139a365c4855ba03d04be8505630c1501f` — documentação de deploy com rota `/#admin`.
- `348f32270c1a7c9d1aadcf440b9d4fd491170687` — alinhamento do workflow de CI ao Node.js 22.
- HEAD observado na consulta: `348f32270c1a7c9d1aadcf440b9d4fd491170687`.

### Último estado do GitHub Actions

- Run [#32](https://github.com/linkialex-star/xcape/actions/runs/49681182099), push do commit `348f322`: instalação e build passaram; `Configure Pages` falhou; upload e deploy foram ignorados.
- Run [#30](https://github.com/linkialex-star/xcape/actions/runs/49681169957), push do commit `c1604f1`: instalação e build passaram; `Configure Pages` falhou; deploy ignorado.
- Run #31 foi cancelado por sobreposição de pushes.
- A API do repositório retornou `has_pages: false`.
- Diagnóstico atual: o pipeline chega até o build com sucesso. O bloqueio permanece na ativação/configuração administrativa do GitHub Pages. Não criar workaround que simule deploy ou oculte falha.

### Revisão de rotas/documentação

- A implementação de `src/App.tsx` identifica o painel pela hash `#admin` ou pelo sufixo `/admin`; a navegação do site usa `/#admin`.
- `docs/DEPLOY-XCAPE.md` já descreve `/#admin`.
- O README ainda contém uma ocorrência antiga de `/admin` na descrição do painel. Corrigir essa inconsistência na próxima edição do README.
- O endereço `https://linkialex-star.github.io/xcape/` continua sendo apenas o endereço esperado. Não foi validado como publicado.

### Próximas ações — ordem recomendada

1. Corrigir a ocorrência antiga de `/admin` no README para `/#admin`.
2. Inspecionar o log completo de `Configure Pages` no run #32 e confirmar que o erro continua sendo falta de ativação/permissão Pages.
3. Aguardar o proprietário habilitar **Settings → Pages → Build and deployment → Source → GitHub Actions**. Não alegar que o agente consegue alterar essa configuração com o token atual.
4. Após a ativação, disparar/acompanhar um workflow, confirmar build, upload de artifact e deploy concluídos.
5. Testar HTTP do site e abrir a rota `/#admin`; verificar o comportamento sem Supabase configurado.
6. Continuar a auditoria Supabase: migrations em ordem, compatibilidade com schema legado, RLS, Storage privado, criação do owner e deploy da Edge Function. Não aplicar migrations sem projeto Supabase identificado e acesso autorizado.
7. Continuar a integração AzuraCast: confirmar estação, ID, URL base/API, mount Icecast, endpoint Now Playing e secrets do backend. Não inventar valores.
8. Validar AutoDJ com uma faixa de teste real e reprodução externa contínua. Sem host persistente para AzuraCast/Liquidsoap/Icecast, não existe AutoDJ 24/7; GitHub Pages/Actions não substituem esse host.

---

## Atualização de continuidade — 16/12/2026

### Estado observado

- Branch de trabalho: `continuation-xcape`, baseada no `main` em `c134be0` (`docs: correct static admin route in README`); `origin/main` não avançou durante esta atualização.
- Correções de sincronização e documentação registradas no commit `cb6dd39` (`fix: report XCAPE radio sync failures`).
- O build de produção (`npm run build`) e o lint/typecheck (`npm run lint`) passaram localmente.
- A Edge Function `supabase/functions/xcape-radio/index.ts` passou por parse/transpile TypeScript via esbuild. Não há runtime Deno nem projeto Supabase vinculado, portanto a função não foi executada nem publicada.
- A lógica de sincronização agora reporta falhas ao validar permissões, persistir IDs e vincular faixas; preserva outras associações de playlist no AzuraCast e avisa que playlists vazias não terão áudio.

### Deploy revalidado

- A execução mais recente consultada foi a run `49681449916`, referente ao commit `c134be0`; build passou, mas `Configure Pages` falhou.
- `GET /repos/linkialex-star/xcape/pages` retornou `404`, confirmando que Pages continua desativado/não configurado.
- A tentativa HTTP para `https://linkialex-star.github.io/xcape/` não chegou ao site porque a resolução DNS falhou neste ambiente. O endereço permanece não verificado; não afirmar publicação.
- A próxima ação externa é o proprietário configurar **Settings → Pages → Build and deployment → Source → GitHub Actions**, depois acompanhar um deploy concluído e testar a URL.

### Backend e rádio

- A função de integração existe no repositório, mas depende de migrations aplicadas, Supabase Auth/Storage ativos, deploy da Edge Function e secrets server-side configurados.
- Nenhum projeto Supabase, estação AzuraCast, stream público ou endpoint Now Playing foi confirmado. Upload, sincronização de mídia, AutoDJ e reprodução real continuam sem validação de ponta a ponta.
- AutoDJ contínuo requer AzuraCast/Liquidsoap/Icecast em infraestrutura persistente. GitHub Pages e Actions não substituem esse servidor.

### Limites e critérios de relato

- Build aprovado não significa site publicado.
- Site publicado não significa Supabase operacional.
- Biblioteca/playlist cadastrada no banco não significa faixa sincronizada no AzuraCast.
- Tela AutoDJ não significa motor AutoDJ ativo.
- Somente marcar rádio no ar após stream real acessível e reprodução externa confirmada.
- Nunca inserir credenciais administrativas, tokens ou service role no repositório, frontend ou variáveis `VITE_*`.

