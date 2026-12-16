# XCAPE — publicação e operação GitHub-native

## Objetivo atual

Publicar uma primeira versão de escuta usando GitHub Pages para entregar site e arquivos estáticos. O player deverá tocar uma lista de faixas sequencialmente no navegador do ouvinte.

**Isso não equivale a um stream de rádio 24/7.** Cada ouvinte toca sua própria sequência; não existe um sinal central compartilhado nem reprodução quando o navegador está fechado.

## GitHub Pages

O workflow `.github/workflows/pages.yml` compila o frontend e publica em `main`. Na primeira ativação, o proprietário do repositório deve abrir **Settings → Pages → Build and deployment → Source → GitHub Actions**. Depois, acompanhar o workflow na aba **Actions**.

URL esperada: https://linkialex-star.github.io/xcape/

A URL só deve ser divulgada como ativa depois de uma execução Pages concluída e teste real no navegador.

## Catálogo de áudio

A implementação GitHub-native deverá usar um manifesto JSON versionado e arquivos de áudio públicos no diretório publicado. Cada item do manifesto deve ter identificador, título, artista e caminho relativo do arquivo. O player deve validar o manifesto, carregar as faixas e avançar automaticamente quando uma terminar.

Não publicar músicas sem licença/autorização. Não colocar arquivos grandes em massa no Git antes de avaliar armazenamento e tráfego. GitHub Pages é hospedagem estática, não uma CDN especializada para áudio.

## GitHub Actions

Actions deve ser usado para:
- instalar dependências e executar build/typecheck;
- validar formato e referências do catálogo;
- impedir publicação de manifesto quebrado;
- publicar o site via Pages.

Actions não deve manter Icecast/Liquidsoap nem qualquer processo de áudio em execução permanente.

## Painel e backend legado

O painel atual foi construído com Supabase Auth, Postgres, Storage e Edge Function para integração AzuraCast. Essas dependências não são necessárias para a prova inicial do player estático. Não configurar ou solicitar credenciais Supabase/AzuraCast para a Etapa 1.

A integração existente deve ser preservada sem ser tratada como operacional até que um projeto Supabase e uma estação de rádio reais sejam configurados e testados. Nunca expor service role, API keys ou tokens em variáveis `VITE_*`.

## Teste de aceite da primeira versão

1. O workflow Pages conclui sem erro.
2. O site abre por HTTPS.
3. O usuário inicia a reprodução manualmente.
4. Uma faixa autorizada toca até o fim.
5. A próxima faixa começa automaticamente.
6. Título/artista acompanham a faixa atual.
7. Falhas de carregamento e catálogo vazio são informados claramente.
8. O teste é repetido em Android e desktop.

## Requisito de rádio linear 24/7

Se o requisito for um stream único, compartilhado e contínuo, será necessária uma infraestrutura de áudio persistente. GitHub Pages e Actions não oferecem essa função. Não declarar a rádio 24/7 no ar com base apenas no player local.
