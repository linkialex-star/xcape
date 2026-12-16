# XCAPE — diagnóstico técnico e evolução do projeto

**Data do registro:** 16/12/2026  
**Escopo:** repositório GitHub, aplicação web, integração Supabase/AzuraCast e evidências operacionais informadas pelo operador.  
**Método:** inspeção estática dos arquivos versionados e análise dos resultados compartilhados do Azure Run Command. Não houve acesso direto à VM, ao painel Azure, ao Supabase ou ao painel AzuraCast.

## 1. Resumo executivo

A XCAPE evoluiu de uma interface/protótipo para uma arquitetura dividida em três camadas:

1. **GitHub Pages:** entrega do site público React/Vite.
2. **Supabase:** autenticação, dados da biblioteca/playlists e função backend de integração.
3. **Azure + AzuraCast:** infraestrutura persistente pretendida para estação, Liquidsoap/AutoDJ e Icecast.

O operador informou que criou a conta no painel AzuraCast e criou a estação XCAPE. A URL do painel foi acessada por HTTPS no IP público da VM. A saída de diagnóstico também mostra processos `docker-proxy` escutando nas portas 80, 443 e em várias portas da faixa 8000–8096.

**Conclusão:** painel acessível e estação criada conforme relato; há evidência de encaminhamento de portas Docker. Ainda não há evidência suficiente para declarar AutoDJ ativo, stream público reproduzindo ou integração do site concluída.

## 2. Inventário técnico observado no GitHub

### Frontend

- React 18, TypeScript, Vite 6 e Tailwind.
- Build definido como `tsc -b && vite build`.
- Base do Vite configurada para `/xcape/`, compatível com GitHub Pages.
- A aplicação principal é montada por `index.html` e `src/main.tsx`.
- O site público concentra-se no player, identidade Pop/Urban, histórico, programação e atalhos externos de rankings. Spotify não é usado como fonte de áudio.

### Player e Now Playing

- O player React usa `VITE_RADIO_STREAM_URL` ou `station_settings.stream_url`.
- O Now Playing usa `VITE_AZURACAST_NOWPLAYING_URL` ou `station_settings.nowplaying_url`.
- A consulta é repetida a cada 15 segundos.
- O parser `src/lib/nowplaying.ts` reconhece status da estação, faixa atual, ouvintes, estado Live e histórico.
- A interface prevê reconexão quando o elemento de áudio sinaliza erro, interrupção ou fim do stream.

**Dependência:** as URLs reais ainda precisam ser obtidas no AzuraCast e configuradas no build/Supabase. Não há evidência no repositório de que esses valores públicos já estejam configurados no ambiente de produção.

### Administração e segurança

- A rota administrativa é `/#admin`.
- O frontend usa Supabase Auth com Google OAuth e restringe a conta proprietária autorizada.
- A Edge Function `supabase/functions/xcape-radio` valida a sessão, verifica o e-mail autorizado e confere o papel em `profiles`.
- A função atua como ponte servidor-servidor com a API AzuraCast; a API key não deve ir para o navegador.
- A função prevê consulta de status e playlists, sincronização de mídia, sincronização e exclusão de playlists.
- Secrets esperados no backend incluem `AZURACAST_BASE_URL`, `AZURACAST_API_KEY` e `AZURACAST_STATION_ID`, além das variáveis padrão do Supabase.

**Pendente de comprovação:** aplicação das migrations no projeto Supabase, ativação do provedor Google, deploy da Edge Function e configuração dos secrets. A presença do código no GitHub não executa essas etapas automaticamente.

### CI/CD e arquivos legados

- `.github/workflows/pages.yml` executa `npm ci`, `npm run build`, valida alguns assets e publica `dist/` no GitHub Pages.
- O workflow ainda verifica `public/radio.js`, `radio.js`, `dist/radio.js`, `dist/radio.css` e o HTML de stand-by.
- Os arquivos `radio.js` e `public/radio.js` contêm uma implementação antiga baseada em biblioteca MP3 no próprio GitHub e API de conteúdo. O próprio código reconhece que GitHub Pages não é servidor de AutoDJ.
- O frontend React é a aplicação principal atual; a implementação antiga deve ser tratada como legado e não como motor de rádio.
- `public/adm.html` redireciona para `/#admin`; o `adm.html` da raiz mantém uma página de stand-by. O workflow testa o asset público copiado para `dist`.

**Comentário técnico:** manter dois caminhos de player/biblioteca e assets legados aumenta a possibilidade de divergência e confusão durante manutenção. Recomenda-se escolher formalmente o React como única aplicação ativa e, em uma etapa própria, remover ou arquivar o player legado depois de confirmar que nenhum deploy depende dele.

## 3. Evidências do servidor Azure compartilhadas em 16/12/2026

### Evidência de acesso

- O operador informou acesso ao painel em HTTPS pelo IP público da VM e criação da conta inicial.
- O operador informou que a estação XCAPE foi criada no painel.

### Portas observadas

A saída de `ss -tulpn` mostra listeners associados a `docker-proxy`, incluindo:

- TCP 80 e 443;
- TCP 8000;
- várias portas adicionais entre 8005 e 8096.

Isso demonstra que o Docker publicou encaminhamentos de portas no host. Não identifica, por si só, o estado saudável de cada container, o mount point ativo ou o estado do AutoDJ.

A saída apresentada não incluiu a listagem completa de `docker ps -a` nem o estado do Docker Compose; por isso, a saúde dos containers não foi validada individualmente.

### Disco

- Partição raiz: 29 GB.
- Uso informado: 5,8 GB.
- Livre: 23 GB.
- Ocupação aproximada: 21%.

Há espaço livre neste momento. O armazenamento deve ser monitorado conforme a biblioteca musical, gravações e backups crescerem.

### Rede e portas

A documentação oficial do AzuraCast descreve HTTP/HTTPS nas portas 80/443 e a faixa padrão de portas de estação a partir de 8000, com atribuição automática normalmente entre 8000 e 8499. O AzuraCast também oferece proxy de rádio por HTTP/HTTPS, permitindo que ouvintes usem as portas web quando a configuração correspondente está ativa.

**Recomendação:** não criar regras de entrada para cada porta exibida pelo `ss`. Manter apenas 80/443 para painel/proxy e liberar a porta direta da estação somente se o método de reprodução escolhido exigir acesso direto. Confirmar a porta/mount point na página da estação antes de alterar o NSG.

## 4. Diagnóstico por camada

| Camada | Estado | Diagnóstico |
|---|---|---|
| Repositório GitHub | Implementado | Código, documentação e workflow presentes. |
| Site React/Vite | Implementado no código | Build/deploy mais recente precisa ser conferido em Actions. |
| Painel AzuraCast | Acessível conforme relato | Conta criada pelo operador. |
| Estação XCAPE | Criada conforme relato | Ainda falta validar perfil, mount point e estado da estação. |
| Docker | Portas publicadas | Listeners docker-proxy observados; saúde dos containers não confirmada. |
| AutoDJ/Liquidsoap | Não confirmado | Verificar estado do AutoDJ e reprodução automática de uma faixa. |
| Icecast/stream público | Não confirmado | Obter URL pública e testar de fora da VM. |
| Now Playing | Não conectado/comprovado | Obter endpoint público da estação e testar JSON. |
| Supabase Auth/OAuth | Código presente | Configuração externa e teste real pendentes. |
| Edge Function | Código presente | Deploy e secrets pendentes de comprovação. |
| Sincronização de mídia/playlists | Implementada parcialmente no backend | Requer Supabase, API AzuraCast, IDs e testes de upload/sincronização. |
| Site público conectado à rádio | Pendente | Falta configurar URLs reais e publicar novo build. |

## 5. Riscos e observações técnicas

1. **HTTPS por IP:** o acesso por IP foi relatado como funcional no navegador. Ainda é necessário validar a cadeia/cobertura do certificado e a experiência sem aviso de segurança. Para produção, recomenda-se domínio próprio com certificado válido.
2. **Portas em excesso:** a presença de listeners 80xx não significa que todas devam ser expostas no NSG. Preferir proxy HTTPS do AzuraCast quando compatível.
3. **Integração não é automática:** a estação criada no AzuraCast não alimenta por si só o site React. É necessário configurar stream URL, Now Playing e, para operações administrativas, secrets e Edge Function.
4. **AutoDJ não equivale a painel online:** só declarar transmissão 24/7 depois de observar faixa atual, AutoDJ ativo, áudio em dispositivo externo e continuidade após fechar o painel.
5. **Segredos:** IP público, senhas, API keys, tokens, service role e chaves privadas não devem ser gravados neste repositório.
6. **Arquivos legados:** a biblioteca GitHub antiga não deve ser confundida com a biblioteca AzuraCast/Supabase da arquitetura atual.
7. **Custo Azure:** monitorar tamanho da VM, disco, IP e tráfego em Cost Management. O uso contínuo da VM pode gerar custo mesmo sem ouvintes.

## 6. Plano técnico de evolução

### Fase A — validar o motor AzuraCast

1. Abrir a estação XCAPE e verificar se o status está online.
2. Confirmar o estado do AutoDJ e do software de transmissão.
3. Enviar faixas autorizadas à biblioteca da estação.
4. Criar playlist POP e habilitar sua inclusão na automação.
5. Confirmar que a faixa avança automaticamente.
6. Copiar a URL pública de reprodução e o endpoint Now Playing.

### Fase B — testar o stream externamente

1. Abrir a URL de reprodução em celular usando rede móvel, não apenas a rede do servidor.
2. Confirmar áudio contínuo, metadados e resposta Now Playing.
3. Testar a URL HTTPS e o certificado.
4. Se a URL direta usar uma porta 8000+, decidir se será mantida a porta no NSG ou se será usado o proxy HTTPS do AzuraCast.

### Fase C — conectar o site e o Studio

1. Configurar `VITE_RADIO_STREAM_URL` e `VITE_AZURACAST_NOWPLAYING_URL` nas GitHub Actions Variables.
2. Configurar `AZURACAST_BASE_URL`, `AZURACAST_API_KEY` e `AZURACAST_STATION_ID` nos secrets da Edge Function.
3. Confirmar migrations, Google OAuth e deploy da função no Supabase.
4. Testar upload Supabase Storage → Edge Function → AzuraCast.
5. Testar sincronização de playlist e associação de faixas.
6. Publicar o site e conferir o player público e o monitor administrativo.

### Fase D — aceite de operação 24/7

A XCAPE só deve ser marcada como operacional quando:
- o stream toca em dois dispositivos externos;
- Now Playing mostra a faixa real;
- o AutoDJ avança faixas sem intervenção;
- a reprodução continua com o Studio e os navegadores fechados;
- os dados persistem após reinicialização controlada;
- o site público e o monitor administrativo ouvem o mesmo stream;
- nenhuma credencial privada aparece no frontend ou no repositório.

## 7. Próxima evidência necessária

No painel AzuraCast, abrir a página de perfil da estação XCAPE e conferir os indicadores de **AutoDJ** e **Broadcasting/Stream**. Em seguida, abrir a área de reprodução/visão pública da estação e testar o áudio.

Para diagnóstico de infraestrutura mais profundo, executar pelo Azure Run Command e compartilhar a saída sem segredos:

```bash
sudo docker ps -a --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
cd /var/azuracast && sudo docker compose ps
```

Se o caminho não existir, não criar nem reinstalar nada; primeiro localizar a instalação e verificar o serviço Docker.

---
**Estado final deste relatório:** infraestrutura AzuraCast acessível e estação criada conforme relato do operador; operação AutoDJ, stream público, Now Playing, integração Supabase e publicação final ainda aguardam testes objetivos.
