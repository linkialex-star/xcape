# Publicação XCAPE

## GitHub Pages
- Build command: `npm run build`
- Output directory: `dist`
- Node: 22
- Página pública: `index.html`
- Página administrativa: `adm.html` (origem em `public/adm.html`)

O workflow `.github/workflows/pages.yml` publica automaticamente em pushes para `main`. Em Settings → Pages, a fonte deve estar configurada como **GitHub Actions**.

## Streaming
A transmissão é hospedada exclusivamente no Listen2MyRadio, usando Shoutcast. O site contém links para as páginas oficiais de escuta e para o painel administrativo.

A conta gratuita exige que os ouvintes escutem pelas páginas oficiais do provedor; não configurar um player HTML5 externo nem proxy. O GitHub Pages não recebe áudio, não executa encoder e não mantém AutoDJ.

## Segurança
Não versionar senhas ou credenciais. Guarde-as em um gerenciador privado e digite-as diretamente no painel oficial.
