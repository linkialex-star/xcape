# XCAPE — publicação GitHub Pages e servidor Ubuntu local

## Frontend público

- Branch de produção: `main`.
- Workflow: `.github/workflows/pages.yml`.
- Build: `npm ci` e `npm run build`.
- Saída: `dist/`.
- URL: https://linkialex-star.github.io/xcape/

O workflow é acionado por push em `main` ou manualmente em Actions → XCAPE — build and deploy GitHub Pages.

## Servidor de rádio local

O motor de rádio roda no Ubuntu do operador usando Docker e AzuraCast. O instalador está em `scripts/install-azuracast.sh`.

No Ubuntu, dentro do clone:
```bash
git pull origin main
sudo bash scripts/install-azuracast.sh
```

O instalador não reinstala se encontrar configuração AzuraCast existente em `/var/azuracast`. Verificar:
```bash
cd /var/azuracast
sudo docker compose ps
```

Consulte [ATIVACAO-RADIO.md](ATIVACAO-RADIO.md) para configurar estação, AutoDJ, acesso externo e testes.

## Integração do player

Depois que o stream estiver acessível por HTTPS:
- criar variável Actions `VITE_RADIO_STREAM_URL` com a URL pública real;
- criar `VITE_AZURACAST_NOWPLAYING_URL` com endpoint público real;
- executar novamente o workflow Pages.

Essas variáveis são públicas e entram no bundle do site. Nunca incluir senha AzuraCast, API key privada ou token administrativo em `VITE_*`.

## Studio e segurança

O Studio GitHub existente usa token fornecido pelo operador no formulário e mantido apenas em memória durante a sessão. Não gravar token em localStorage, README ou código. Usar Fine-grained PAT restrito ao repositório e com permissões mínimas de Contents.

## Limites e estado

GitHub Pages e GitHub Actions não hospedam processo de rádio contínuo. Ubuntu local mantém AutoDJ somente enquanto computador, Docker e conexão estiverem ativos. Para ouvintes externos, é necessário configurar roteador/rede, IP público alcançável e HTTPS.

Docker local foi validado com `hello-world`; AzuraCast, estação, AutoDJ e stream público permanecem pendentes de teste.
