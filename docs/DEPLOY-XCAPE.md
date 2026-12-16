# XCAPE — publicação e operação GitHub-native

## Objetivo atual

Publicar uma primeira versão de escuta usando GitHub Pages para entregar site e arquivos estáticos. O player deverá tocar uma lista de faixas sequencialmente no navegador do ouvinte.

**Isso não equivale a um stream de rádio 24/7.** Cada ouvinte toca sua própria sequência; não existe um sinal central compartilhado nem reprodução quando o navegador está fechado.

## GitHub Pages

O workflow `.github/workflows/pages.yml` compila o frontend e publica em `main`. Na primeira ativação, o proprietário do repositório deve abrir **Settings → Pages → Build and deployment → Source → GitHub Actions**. Depois, acompanhar o workflow na aba **Actions**.

URL esperada: https://linkialex-star.github.io/xcape/

A URL só deve ser divulgada como ativa depois de uma execução Pages concluída e teste real no navegador.

## Catálogo de áudio

O catálogo ativo está em `public/music/catalog.json`; os arquivos de áudio versionados devem ficar em `public/music/`. Cada faixa deve ser não vazia e pode ter até 50 MiB. O manifesto tem a forma:

```json
{
  "tracks": [
    {
      "id": "identificador-unico",
      "title": "Título da faixa",
      "artist": "Artista",
      "file": "music/nome-do-arquivo.mp3",
      "duration_seconds": 180
    }
  ]
}
```

`duration_seconds` é opcional. `file` é um caminho relativo à base do site e precisa apontar para um arquivo real em `public/`. O workflow verifica metadados, extensões, caminhos e existência dos arquivos. Para validar localmente, rode `npm run validate:music`, `npm test` e `npm run build`.

O catálogo inicial está vazio, pois ainda não há faixas autorizadas no repositório. Um catálogo vazio é válido, mas o player fica indisponível e informa como adicionar áudio; não há música de demonstração fictícia.

Publique apenas músicas próprias ou com licença/autorização para redistribuição pública. Prefira MP3 para compatibilidade ampla e mantenha os arquivos pequenos: GitHub Pages serve arquivos estáticos e não é uma CDN especializada para áudio. Cada navegador baixa e reproduz os arquivos por conta própria.

## GitHub Actions

Actions deve ser usado para:
- instalar dependências e executar build/typecheck;
- executar testes de lógica do player;
- validar formato e referências do catálogo;
- impedir publicação de manifesto quebrado;
- publicar o site via Pages.

Actions não deve manter Icecast/Liquidsoap nem qualquer processo de áudio em execução permanente.

## Painel e backend legado

O painel atual foi construído com Supabase Auth, Postgres, Storage e Edge Function para integração AzuraCast. Essas dependências não são necessárias para a prova inicial do player estático. Não configurar ou solicitar credenciais Supabase/AzuraCast para a Etapa 1.

A integração existente deve ser preservada sem ser tratada como operacional até que um projeto Supabase e uma estação de rádio reais sejam configurados e testados. Nunca expor service role, API keys ou tokens em variáveis `VITE_*`.

## AutoDJ do navegador

O player sequencial/aleatório funciona individualmente em cada navegador, somente após gesto explícito do ouvinte e enquanto a página está aberta. Ele não cria uma transmissão linear compartilhada, não sincroniza os ouvintes e não continua quando a página é fechada. Com catálogo vazio, não há áudio para reproduzir.

## Teste de aceite da primeira versão

1. A validação do catálogo, os testes e o build passam no GitHub Actions.
2. O site abre por HTTPS.
3. Com pelo menos uma faixa autorizada cadastrada, o usuário inicia a reprodução manualmente.
4. A faixa toca até o fim, a próxima começa automaticamente e o título/artista acompanham a reprodução.
5. Próxima faixa, play/pause, volume, mute e modo aleatório funcionam; erros de arquivo e catálogo vazio são reportados.
6. O teste é repetido em Android e desktop.

## Requisito de rádio linear 24/7

Se o requisito for um stream único, compartilhado e contínuo, será necessária uma infraestrutura de áudio persistente. GitHub Pages e Actions não oferecem essa função. Não declarar a rádio 24/7 no ar com base apenas no player local.
