# Estrutura de dados — Sinth Tag

## Arquivos

- `data/catalog.json`: objeto com `schema_version` e array `items`.
- `data/categories.json`: array de categorias com `id`, `name` e `description`.

## Campos de um item

| Campo | Tipo | Uso |
|---|---|---|
| id | string | Identificador estável e único |
| name | string | Nome público da ferramenta |
| symbol | string | Monograma visual |
| category_id | string | Chave da categoria |
| category | string | Nome legível da categoria |
| tags | string[] | Termos de pesquisa |
| description | string | Descrição curta e objetiva |
| official_url | URL | Página oficial |
| pricing_label | string | Aviso para consultar preços oficiais |
| verification_status | string | Estado editorial da verificação |
| source_url | URL | Fonte consultada |
| last_verified | string ou null | Data de revisão AAAA-MM-DD |

## Estados editoriais

- `pending`: registro inicial, ainda sem revisão editorial completa.
- `verified`: fonte e informações essenciais conferidas.
- `needs_review`: informação precisa de nova conferência.
- `inactive`: ferramenta removida ou endereço indisponível.

Não marcar um item como verificado sem consultar a fonte primária. Preços e condições comerciais devem ser conferidos no momento da publicação.
