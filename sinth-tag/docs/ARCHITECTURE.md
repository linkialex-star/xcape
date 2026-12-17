# Arquitetura — Sinth Tag

## Visão geral

Sinth Tag é um diretório público estático. O navegador recebe HTML, CSS, JavaScript e dados JSON publicados no GitHub Pages. A pesquisa, os filtros e a ordenação são executados localmente no navegador.

## Componentes

- `index.html`: estrutura semântica da página pública.
- `assets/css/styles.css`: identidade visual responsiva e estilos.
- `assets/js/app.js`: carregamento de dados, busca, filtros e renderização segura com `textContent`.
- `data/catalog.json`: registros públicos das ferramentas.
- `data/categories.json`: taxonomia do catálogo.
- `privacy.html`: política de privacidade.
- `CHANGELOG.md`: histórico de alterações.
- `.github/workflows/pages.yml`: validação básica e publicação no GitHub Pages.

## Decisões

1. Não há backend na primeira versão.
2. Não há contas de visitante, painel privado, formulários ou coleta própria de dados.
3. Não há chamadas de IA no navegador nem envio dos termos de pesquisa a terceiros.
4. Os registros são conteúdo editorial versionado.
5. Links externos são abertos em nova aba com `rel="noopener noreferrer"`.
6. O DOM recebe conteúdo textual via `textContent`, evitando interpretar descrições como HTML.

## Publicação

O workflow valida os arquivos JSON e a existência dos arquivos essenciais antes do deploy. No GitHub, a fonte de publicação do Pages deve estar configurada como **GitHub Actions** em Settings → Pages. O primeiro deploy deve ser conferido em Actions e no endereço atribuído ao projeto.

## Limites e evolução

Para autenticação administrativa, formulários, pagamentos, métricas próprias ou rotinas de servidor, será necessário avaliar um backend ou serviço separado. Qualquer adição deverá passar por revisão de segurança e privacidade e atualização da Política de Privacidade.
