# SINTH TAG
### Intelligent Digital Discovery

**Versão:** 0.3.1  
**Status:** v0.3.1 publicada no GitHub Pages; experiência orbital interativa disponível  
**Nicho:** Ferramentas digitais, softwares, aplicativos e plataformas de IA  
**Infraestrutura inicial:** GitHub Pages e arquivos JSON  
**Inteligência artificial:** ChatGPT como apoio de pesquisa, curadoria e classificação

---

## 1. Apresentação

O **Sinth Tag** é um repositório público, elegante e inteligente de ferramentas úteis. Organiza softwares, aplicativos, plataformas de inteligência artificial, serviços online e recursos digitais para ajudar qualquer pessoa a descobrir soluções para necessidades reais.

O Sinth Tag é um catálogo de pesquisa pública: não exige cadastro, não oferece contas privadas e não mantém painel privado de usuários. A administração do conteúdo é feita por meio do próprio repositório GitHub e de processos de publicação controlados pelos mantenedores.

## 2. Objetivos

- Reunir ferramentas digitais úteis em um catálogo pesquisável.
- Facilitar descoberta, comparação e acesso às fontes oficiais.
- Apresentar informações claras sobre finalidade, recursos, plataformas e modelo de preço.
- Identificar fontes e datas de verificação dos registros.
- Utilizar IA como apoio à pesquisa e curadoria, com revisão e validação das informações.
- Manter uma arquitetura simples, modular, acessível e de baixo custo.
- Preparar o projeto para expansões sem comprometer sua independência.

## 3. Princípios editoriais

1. **Utilidade antes de quantidade:** priorizar ferramentas que resolvam problemas identificáveis.
2. **Fontes verificáveis:** preferir páginas oficiais e documentação primária.
3. **Transparência:** indicar quando uma informação não foi confirmada ou pode mudar.
4. **Neutralidade:** não tratar conteúdo patrocinado como recomendação editorial independente.
5. **Privacidade:** não exigir contas, perfis ou dados pessoais para pesquisar o catálogo.
6. **Acessibilidade:** interface responsiva, navegação por teclado e linguagem objetiva.
7. **Manutenção:** registrar alterações e datas de revisão.

## 4. Organograma funcional

```text
SINTH TAG — PLATAFORMA PÚBLICA
│
├── 01. EXPERIÊNCIA PÚBLICA
│   ├── Página inicial
│   ├── Pesquisa e filtros
│   ├── Categorias e tags
│   └── Fichas das ferramentas
│
├── 02. CATÁLOGO E DADOS
│   ├── Registro de ferramentas
│   ├── Categorias e taxonomia
│   ├── Fontes e datas de verificação
│   └── Validação de estrutura
│
├── 03. PESQUISA E CURADORIA
│   ├── Descoberta de ferramentas
│   ├── Consulta de fontes oficiais
│   ├── Classificação assistida por IA
│   └── Revisão editorial
│
├── 04. PUBLICAÇÃO E QUALIDADE
│   ├── Versionamento Git
│   ├── Verificação de links
│   ├── Testes de interface
│   └── Histórico de atualizações
│
└── 05. GOVERNANÇA
    ├── Documentação
    ├── Política de Privacidade
    ├── Conformidade LGPD
    └── Planejamento de evolução
```

## 5. Fluxo operacional

1. Identificar ferramenta relevante.
2. Consultar site oficial e documentação pública.
3. Coletar apenas informações necessárias à descrição do catálogo.
4. Organizar e classificar o registro, com apoio de IA quando útil.
5. Conferir links, fontes, afirmações e possíveis duplicidades.
6. Registrar data e estado da verificação.
7. Publicar a alteração por commit no GitHub.
8. Monitorar erros, links indisponíveis e informações desatualizadas.

A IA é uma ferramenta auxiliar. Não deve inventar preços, funcionalidades, avaliações, disponibilidade ou condições comerciais. Dados mutáveis devem ser apresentados com fonte e data de consulta.

## 6. Arquitetura técnica

### Front-end
- HTML5 semântico.
- CSS responsivo, sem dependência obrigatória de framework.
- JavaScript moderno, com módulos pequenos e funções separadas.

### Conteúdo e dados
- Arquivos JSON versionados no repositório.
- Identificadores estáveis para cada ferramenta.
- Categorias e tags mantidas separadamente.
- Campos de fonte, estado de verificação e data de revisão.

### Hospedagem e publicação
- GitHub como repositório e histórico de versões.
- GitHub Pages como hospedagem estática pública.
- GitHub Actions executa o build do repositório principal e publica a pasta isolada `sinth-tag/`.
- URL pública: https://linkialex-star.github.io/xcape/sinth-tag/.

### Inteligência artificial
- ChatGPT pode apoiar pesquisa, síntese, classificação, normalização e revisão.
- A operação pública do catálogo não depende de uma chamada de IA por visitante.
- Uma integração automatizada via API poderá ser avaliada futuramente; ela não é requisito da primeira versão e pode gerar custos.

### Limites da arquitetura estática
GitHub Pages entrega arquivos estáticos. Não é banco de dados transacional nem servidor privado. Autenticação, processamento de pagamentos, segredos, formulários com dados pessoais ou rotinas server-side exigiriam serviços complementares e avaliação própria de segurança e privacidade. Não fazem parte do escopo atual.

## 7. Estrutura planejada de diretórios

```text
sinth-tag/
├── README.md
├── index.html
├── privacy.html
├── CHANGELOG.md
├── assets/
│   ├── css/styles.css
│   ├── js/app.js
│   └── images/
├── data/
│   ├── catalog.json
│   ├── categories.json
│   └── tags.json
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DATA_STRUCTURE.md
│   └── ROADMAP.md
└── .github/workflows/
    └── pages.yml
```

A estrutura será ampliada conforme as funcionalidades forem implementadas. Não criar pastas vazias sem necessidade.

## 8. Modelo de dados

Cada item do catálogo deverá conter, quando aplicável:

- `id`: identificador estável.
- `name`: nome da ferramenta.
- `category`: categoria principal.
- `tags`: termos de descoberta.
- `description`: descrição editorial objetiva.
- `official_url`: endereço oficial.
- `pricing_model`: gratuito, freemium, teste, pago ou não confirmado.
- `platforms`: plataformas compatíveis confirmadas.
- `features`: funcionalidades verificadas.
- `pros` e `limitations`: vantagens e limitações documentadas.
- `source_url`: fonte primária usada na revisão.
- `verification_status`: estado da verificação.
- `last_verified`: data da última conferência (AAAA-MM-DD).

Exemplo ilustrativo:

```json
{
  "id": "tool-0001",
  "name": "Nome da ferramenta",
  "category": "Inteligência Artificial",
  "tags": ["IA", "Produtividade"],
  "description": "Descrição objetiva e verificável.",
  "official_url": "https://example.com",
  "pricing_model": "Não confirmado",
  "platforms": ["Web"],
  "features": [],
  "pros": [],
  "limitations": [],
  "source_url": "https://example.com",
  "verification_status": "pending",
  "last_verified": null
}
```

## 9. Etapas do projeto

### Fase 1 — Fundação
- [x] Confirmar repositório público.
- [x] Criar documentação inicial.
- [x] Definir escopo de pesquisa pública.
- [x] Definir princípios editoriais e de privacidade.

### Fase 2 — Primeira experiência pública
- [x] Criar página inicial funcional.
- [x] Criar pesquisa, categorias e filtros.
- [x] Criar fichas de ferramentas.
- [x] Criar página de Política de Privacidade.
- [x] Confirmar deploy no GitHub Pages (workflow principal concluído com sucesso em 2026-12-17).

### Fase 3 — Catálogo e qualidade
- [ ] Revisar manualmente cada registro e marcar estado de verificação.
- [ ] Validar estrutura JSON automaticamente.
- [ ] Adicionar verificação periódica de links.
- [ ] Melhorar comparação e acessibilidade.

### Fase 4 — Curadoria assistida
- [ ] Definir fluxo de pesquisa e revisão assistida por IA.
- [ ] Criar padrões de qualidade editorial.
- [ ] Avaliar automações sem expor credenciais.

### Fase 5 — Evolução
- [ ] Avaliar métricas agregadas com privacidade por padrão.
- [ ] Estudar integrações externas necessárias.
- [ ] Avaliar monetização somente após validar utilidade e audiência.

## 10. Privacidade e LGPD

O Sinth Tag é concebido como catálogo público de consulta, sem cadastro de visitantes, contas pessoais, área de membros ou painel privado de usuários.

A Política de Privacidade está publicada em [`privacy.html`](privacy.html). Ela descreve o escopo atual, os limites do GitHub Pages e os cuidados aplicáveis a links externos.

Antes de adicionar analytics, publicidade, formulários, cookies não essenciais, APIs de terceiros ou recursos que tratem dados pessoais, será necessária nova avaliação de finalidade, base legal, transparência, minimização, retenção, segurança e direitos dos titulares. A política deverá ser atualizada antes da ativação dessas funcionalidades.

## 11. Critérios de qualidade da primeira versão

- Página pública carrega sem autenticação.
- Pesquisa e filtros funcionam no navegador.
- Conteúdo vem de dados estruturados e não de textos duplicados no código.
- Links externos são identificados e abrem com proteção adequada.
- Layout funciona em dispositivos móveis e desktop.
- Navegação básica é acessível por teclado.
- Política de Privacidade está acessível no rodapé.
- Não há credenciais, senhas ou dados privados no repositório.
- Alterações relevantes são documentadas no CHANGELOG.

## 12. Estado da implementação

A versão 0.3.1 está publicada em https://linkialex-star.github.io/xcape/sinth-tag/. O workflow `XCAPE — build and deploy GitHub Pages` concluiu com sucesso no commit `a0265c5415f4c21b118a260da475df74c065ac9e` em 2026-12-17. A interface inclui universo orbital interativo, catálogo alternativo em lista, pesquisa textual, filtros, ordenação, fichas resumidas e links oficiais. O catálogo contém 22 ferramentas em sete categorias. Os registros adicionados nesta ampliação permanecem com revisão manual pendente; não devem ser apresentados como preços ou condições comerciais definitivamente verificados. A Política de Privacidade está disponível em `privacy.html`.

## 13. Notas de atualização

As alterações relevantes devem ser registradas em [`CHANGELOG.md`](CHANGELOG.md), incluindo data, versão, arquivos alterados, testes e pendências.

## 14. Identidade

**SINTH TAG — Find the right digital tool.**

Um repositório elegante e inteligente de ferramentas úteis.

## 15. Experiência principal — Universo orbital

A navegação principal evolui de uma grade convencional para um sistema orbital interativo:
- A Sinth Tag ocupa o núcleo visual.
- As categorias são organizadas em órbitas concêntricas; as ferramentas são nós selecionáveis.
- O sistema possui rotação contínua com opção de pausar/retomar, zoom por controle e roda do mouse, arraste para girar e comando de centralização.
- Selecionar um nó abre uma ficha lateral com finalidade, categoria, condição de acesso, plataformas e link oficial.
- A listagem textual permanece como alternativa acessível, pesquisável e utilizável sem depender do canvas.
- O mapa é uma metáfora de navegação; distância e posição não significam qualidade, ranking, patrocínio ou relação entre fornecedores.

A implementação usa Canvas 2D e JavaScript nativo, sem bibliotecas externas, contas, APIs pagas ou rastreamento. Em telas pequenas, a ficha se move abaixo do mapa e os controles permanecem acessíveis.

## 16. Curadoria de acesso gratuito e qualidade

A curadoria prioriza:
1. Gratuito de forma permanente ou software livre; em seguida, freemium com plano gratuito funcional.
2. Produtos consolidados e amplamente conhecidos, com utilidade clara.
3. Site oficial e documentação primária como fonte de descrição e preço.
4. Limitações do plano gratuito declaradas de forma explícita.
5. Revisão manual antes de mudar o estado editorial para verificado.

**Importante:** “plano gratuito” não significa recursos ilimitados. Testes temporários não serão classificados como gratuitos permanentes. A posição no mapa não é ranking. O catálogo atual é uma seleção inicial curada e ainda requer conferência individual de condições e disponibilidade.


## 17. Publicação e operação

- **Site público:** https://linkialex-star.github.io/xcape/sinth-tag/
- **Diretório no repositório:** `sinth-tag/` (mantido independente dos projetos XCAPE, Model-Skinner e One Product).
- **Workflow de publicação:** `.github/workflows/pages.yml` na raiz do repositório XCAPE.
- **Último deploy validado:** 2026-12-17, execução concluída com sucesso.
- **Commit publicado:** `a0265c5415f4c21b118a260da475df74c065ac9e`.

A publicação é estática. Atualizações em `sinth-tag/` são incorporadas pelo workflow central do repositório e não exigem um workflow independente dentro da pasta do projeto. O README, CHANGELOG e documentação do Sinth Tag permanecem nesta pasta; não devem ser mesclados com o README principal do XCAPE.

### Critério de conclusão da versão 0.3.1

- [x] Catálogo público sem autenticação.
- [x] Universo orbital com rotação, pausa, zoom, arraste e seleção.
- [x] Ficha contextual e acesso ao site oficial da ferramenta.
- [x] Busca, filtros e listagem convencional como alternativa ao mapa.
- [x] Documentação e histórico de alterações separados.
- [x] Deploy do GitHub Pages concluído com sucesso.
- [ ] Revisão manual individual de todos os planos gratuitos, preços, plataformas e links.
- [ ] Auditoria prática de acessibilidade em dispositivos móveis e com leitor de tela.

A versão está publicada e utilizável. As duas últimas tarefas são manutenção editorial e de qualidade contínua, não bloqueios para a publicação inicial.
