# XCAPE Radio

Site público da XCAPE conectado ao servidor de transmissão **Shoutcast do Listen2MyRadio**. Este projeto não utiliza AzuraCast.

## Páginas

- **Rádio / ouvinte:** [https://linkialex-star.github.io/xcape/](https://linkialex-star.github.io/xcape/)
- **Administração:** [https://linkialex-star.github.io/xcape/adm.html](https://linkialex-star.github.io/xcape/adm.html)
- **Repositório:** https://github.com/linkialex-star/xcape

A página principal apresenta a marca XCAPE e abre uma das páginas oficiais de audição do Listen2MyRadio. A página administrativa oferece acesso ao painel Shoutcast e à conta do provedor.

## Servidor de transmissão

- **Provedor:** Listen2MyRadio
- **Protocolo:** Shoutcast
- **Hostname:** `uk15freenew.listen2myradio.com`
- **IP:** `37.157.242.101`
- **Porta:** `8131`
- **Painel Shoutcast:** http://uk15freenew.listen2myradio.com:8131/index.html
- **Links oficiais de escuta:**
  - http://xcape.radio12345.com
  - http://xcape.radiostream321.com
  - http://xcape.radiostream123.com

## Credenciais e segurança

Este repositório é público. **Senhas de transmissão e de administração não podem ser gravadas no README, HTML, JavaScript, arquivos de configuração versionados, issues ou histórico Git.** Isso exporia o controle da estação a qualquer pessoa na internet.

As credenciais devem ficar em um gerenciador de senhas privado do operador e ser digitadas diretamente nos painéis oficiais. Como as senhas foram compartilhadas em uma conversa, altere-as no painel do Listen2MyRadio antes de operar a rádio publicamente. O README registra os endereços e parâmetros não secretos, mas não credenciais.

## Limite importante do plano gratuito

A documentação oficial do Listen2MyRadio informa que contas gratuitas só podem ser ouvidas nas páginas fornecidas pelo próprio serviço. Players externos e links diretos de escuta são bloqueados/restritos; a reprodução deve permanecer no site do provedor. Por esse motivo:

- A XCAPE não tenta incorporar o áudio diretamente em um elemento HTML5.
- Os botões de escuta abrem as páginas oficiais do provedor em outra aba.
- Não há proxy, iframe ou mecanismo para contornar a restrição.
- Para player embutido no domínio XCAPE, o provedor precisa autorizar expressamente esse recurso em um plano compatível.

Referências oficiais:
- [Tutorial Shoutcast — escuta no serviço gratuito](https://mobile.listen2myradio.com/tutorials/Free%20Service%20-%20Broadcasting%20with%20Shoutcast%20DSP%20plugin.pdf)
- [Suporte Listen2MyRadio](https://www.listen2myradio.com/support.php)
- [Termos de uso](https://www.listen2myradio.com/company-terms-of-use.php)

## Transmissão e AutoDJ

O servidor Shoutcast recebe o áudio de um encoder/cliente de transmissão compatível, como SAM Broadcaster ou SHOUTcast DSP, conforme as configurações apresentadas pelo provedor. O computador/encoder precisa permanecer conectado para manter uma transmissão ao vivo contínua.

**AutoDJ:** os dados de host, porta e senha de transmissão não comprovam que o plano atual tenha AutoDJ, agendamento, API, FTP ou gestão remota de playlists. Esses recursos precisam ser confirmados no painel/contrato do Listen2MyRadio. O site não anuncia AutoDJ ativo nem sincronização automática de biblioteca enquanto isso não estiver comprovado.

A biblioteca musical, playlists e funções de automação antigas que dependiam de outro motor de rádio não fazem parte da operação atual da XCAPE. O único provedor de streaming adotado nesta configuração é Listen2MyRadio.

## Desenvolvimento e publicação

- React/Vite permanece no repositório como base histórica da aplicação.
- A página pública publicada é o `index.html` na raiz.
- A página administrativa publicada é `adm.html` em `public/`, copiada para a raiz de `dist/` pelo Vite.
- GitHub Pages hospeda somente as páginas estáticas; não transmite nem executa AutoDJ.
- O workflow `.github/workflows/pages.yml` faz build e deploy em pushes para `main`.

Para testar localmente:

```bash
npm ci
npm run build
npm run preview
```

## Estado da entrega

- [x] Página pública XCAPE em `index.html`.
- [x] Página administrativa em `public/adm.html`.
- [x] Links oficiais de audição Listen2MyRadio.
- [x] Acesso ao painel Shoutcast.
- [x] Remoção das variáveis de build AzuraCast do workflow.
- [x] Documentação operacional e de segurança.
- [ ] Confirmar no painel se o servidor está ON e recebendo áudio.
- [ ] Testar a escuta pública nos três links oficiais.
- [ ] Confirmar disponibilidade de AutoDJ no plano contratado.
- [x] Build Vite/TypeScript validado no GitHub Actions (etapa Build XCAPE concluída com sucesso).
- [ ] Habilitar GitHub Pages em Settings → Pages → Build and deployment → Source: GitHub Actions. A etapa Configure Pages falhou porque o Pages ainda não está habilitado; sem essa configuração, o site não é publicado.

**Nota:** o código e as páginas estão preparados no repositório. A confirmação de transmissão real depende de o servidor estar ligado e um encoder enviar áudio. O deploy também depende de GitHub Pages estar habilitado em Settings → Pages → GitHub Actions.
