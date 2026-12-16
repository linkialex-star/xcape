# XCAPE Radio

Projeto da rádio XCAPE, publicado como site estático no GitHub Pages.

## Acessos

- **Site público:** https://linkialex-star.github.io/xcape/
- **Painel administrativo (rota da aplicação):** https://linkialex-star.github.io/xcape/#admin
- **Repositório:** https://github.com/linkialex-star/xcape

## Diretriz atual de arquitetura

A operação não deve depender de Listen2MyRadio, AzuraCast, Azure, Icecast hospedado por terceiros ou qualquer outro provedor externo de rádio.

O GitHub Pages hospeda apenas arquivos estáticos. GitHub Actions executa tarefas temporárias de build/deploy; não é um processo contínuo de áudio. Portanto, nenhum desses serviços, isoladamente, mantém AutoDJ 24 horas, recebe transmissão ao vivo ou distribui áudio continuamente.

**Não anunciar a rádio como AO VIVO nem indicar AutoDJ ATIVO sem reprodução real verificada.** Não criar links externos de escuta como se fossem a transmissão XCAPE.

### O que está publicado e o que não está

- O repositório contém uma página HTML estática na raiz (index.html) e uma página administrativa estática em public/adm.html.
- Também há uma aplicação React em src/App.tsx, com dependências de Supabase e integração legada com AzuraCast. A página raiz atual não monta essa aplicação React: não contém o ponto de montagem nem importa src/main.tsx.
- A interface React, as tabelas do banco e as telas de AutoDJ não comprovam que exista uma estação ou motor de áudio funcionando.
- A configuração de Supabase/AzuraCast e as funções de integração são legado a revisar/remover na migração para uma arquitetura sem provedores externos.
- Não há, neste momento, evidência de um motor de rádio contínuo executando dentro do GitHub.

## Limite técnico e próximo desenho

Uma rádio 24/7 exige um processo de áudio persistente e um endpoint público de distribuição. GitHub Pages e GitHub Actions não oferecem esse runtime. Se a restrição for não usar nenhum servidor externo, as alternativas possíveis são:

1. **Site estático com player local:** reproduz arquivos escolhidos pelo usuário no navegador; só funciona enquanto a página e o dispositivo estiverem ativos. Não é uma rádio pública 24/7.
2. **Rádio 24/7:** requer hospedar o motor e a distribuição de áudio em uma máquina/infraestrutura persistente. Não é possível prometer essa função usando somente Pages.

A implementação deve respeitar a escolha de não usar provedores externos e não substituir essa decisão silenciosamente por outro serviço. Até existir um motor compatível com a restrição, manter o estado da transmissão como indisponível/em preparação.

## Desenvolvimento e publicação

Requisitos: Node.js 22 e npm.

```bash
npm ci
npm run lint
npm run build
npm run preview
```

O workflow .github/workflows/pages.yml constrói o projeto e publica o conteúdo de dist/ no GitHub Pages em pushes para main ou execução manual. O workflow .github/workflows/ci.yml valida pull requests.

## Segurança

- Nunca versionar senhas, tokens, chaves de API, service-role keys ou credenciais de transmissão.
- Não inserir segredos em HTML, JavaScript cliente, arquivos .env.example ou variáveis VITE_*.
- Como o repositório é público, qualquer segredo commitado deve ser considerado exposto e rotacionado.

## Registro de atualizações

### 16/12/2026 — publicação e revisão de arquitetura

- Confirmado o commit publicado na branch main: 98b1eb39e438e5d7fe8ba4d326fe816140597b7a.
- O workflow de publicação do GitHub Pages concluiu com sucesso: build, deploy e relatório de estado.
- Confirmado que a raiz ainda publica HTML estático e não inicializa a aplicação React em src/App.tsx.
- Identificada dependência legada do Listen2MyRadio no site e do AzuraCast/Supabase no código da aplicação.
- Nova diretriz: não usar nem introduzir servidores externos de rádio.
- Registrado o limite técnico: GitHub Pages/Actions não executam AutoDJ contínuo nem distribuem stream 24/7.
- Nenhum estado de transmissão ou AutoDJ foi declarado ativo sem prova de áudio real.
- Próxima etapa: integrar a experiência pública e administrativa ao mesmo app, remover referências e integrações externas legadas e implementar o modo de reprodução compatível com a restrição escolhida, sem simular rádio 24/7.

### Histórico anterior

As integrações com Listen2MyRadio e AzuraCast descritas em versões anteriores foram descontinuadas como diretriz de arquitetura. Não devem ser tratadas como configuração atual nem como dependência obrigatória.

### 16/12/2026 — retirada dos provedores externos das páginas

- A página pública deixou de exibir links de escuta do Listen2MyRadio e agora informa com transparência que o player próprio está em preparação.
- A página administrativa deixou de direcionar para painéis de terceiros e informa que autenticação, biblioteca e automação ainda não estão conectadas a um backend próprio.
- Commit da página pública: 135ec3073273483c078104b5f6341a73c490c3d0.
- Commit da página administrativa: 10b2bafea80e2b32607a2526175e23be81d3e22b.
- O deploy e o build desses commits ainda estavam em execução no momento deste registro; verificar o resultado do GitHub Actions antes de declarar a publicação das alterações concluída.
