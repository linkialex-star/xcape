# AppWeb — acesso remoto ao Windows

**Registro inicial:** 17/12/2026  
**Objetivo:** portal web para autenticar um usuário e permitir acesso remoto autorizado à área de trabalho de um PC Windows.

> AppWeb é um projeto separado documentado dentro do repositório XCAPE. Não altera a função da rádio XCAPE.

## 1. Visão do produto

1. O usuário abre o portal AppWeb.
2. Autentica-se com uma conta autorizada.
3. O sistema verifica a permissão para o computador cadastrado.
4. O usuário abre o Desktop remoto no navegador.
5. O acesso pode ser encerrado e revogado.

O PC precisa estar ligado, conectado à internet e com o serviço/agente remoto em execução.

## 2. Decisão técnica inicial

### Motor remoto: MeshCentral

Adotar **MeshCentral** como primeira opção. É software livre e de código aberto, com servidor web, contas, agentes Windows e acesso remoto pelo navegador (desktop, terminal e transferência de arquivos). Evita desenvolver protocolo remoto e agente Windows do zero.

Documentação oficial:
- [Guia MeshCentral](https://docs.meshcentral.com/meshcentral/)
- [Instalação no Windows](https://docs.meshcentral.com/install/windows/)
- [Quickstart](https://docs.meshcentral.com/install/quickstart/)
- [Segurança](https://docs.meshcentral.com/meshcentral/security/)
- [Arquitetura](https://docs.meshcentral.com/design/)

### Papel do GitHub

- GitHub: código, documentação, histórico e backup versionado.
- GitHub Pages: hospedagem gratuita da página estática AppWeb.
- GitHub Actions: validação e publicação do frontend.
- MeshCentral: autenticação operacional e sessões remotas.
- Windows: computador-alvo com agente instalado.
- Servidor MeshCentral: precisa ser um processo persistente. GitHub Pages e Actions não hospedam servidor 24/7.

### Limite de autenticação

Uma página estática no GitHub Pages não pode, sozinha, validar credenciais privadas, emitir tokens seguros ou manter segredos. A primeira entrega deve usar AppWeb como página de entrada e encaminhar o usuário à tela HTTPS autenticada do MeshCentral.

O MeshCentral permite incorporação por iframe com login token de curta duração. Isso exige backend confiável para emitir o token, autenticar a identidade e conferir permissões. **Nunca** gerar tokens administrativos no JavaScript público, armazenar senhas no navegador ou ativar allowLoginToken/allowFraming sem backend e políticas adequadas. A incorporação fica para uma fase posterior.

## 3. Arquitetura de referência

~~~text
Navegador do usuário
       |
       v
AppWeb (GitHub Pages / HTTPS)
       |
       | link para serviço remoto protegido
       v
MeshCentral (servidor persistente / HTTPS)
       |
       | conexão autenticada do agente
       v
Mesh Agent (Windows autorizado)
       |
       v
Desktop remoto no navegador
~~~

**Modo inicial recomendado — acesso privado:** executar MeshCentral em ambiente controlado e usar uma rede privada como Tailscale para que somente dispositivos autorizados alcancem o painel. O usuário também precisará estar autorizado na rede privada. A disponibilidade externa depende da rede e do PC estarem ligados.

**Modo público futuro:** hospedar MeshCentral em servidor persistente com domínio e TLS válidos, firewall restritivo, atualizações e backups. Não expor RDP/3389 diretamente à internet. O agente MeshCentral estabelece conexão de saída com o servidor.

## 4. Etapas do projeto

### Etapa 1 — Construir a arquitetura AppWeb

- [x] Registrar escopo, arquitetura e decisões técnicas.
- [ ] Criar interface responsiva AppWeb (apresentação, login/entrada e estado da conexão).
- [ ] Criar navegação para o serviço remoto HTTPS.
- [ ] Definir identidade visual e política de privacidade.
- [ ] Decidir se o acesso será de um operador ou múltiplos usuários.
- [ ] Implementar backend de autenticação/autorizações se for necessária autenticação unificada.
- [ ] Implementar logs mínimos de acesso sem armazenar conteúdo da tela remota.

**Critério de aceite:** usuário abre o portal e segue para autenticação segura; nenhuma senha ou token fica no frontend público.

### Etapa 2 — Configurar o PC Windows

- [ ] Confirmar edição e versão do Windows e se o PC será servidor MeshCentral, computador-alvo ou ambos.
- [ ] Instalar MeshCentral Server em host persistente, se o PC também hospedar o servidor.
- [ ] Criar conta administrativa forte e ativar autenticação em dois fatores.
- [ ] Criar grupo de dispositivos e gerar o agente oficial para Windows.
- [ ] Instalar o Mesh Agent no PC-alvo e confirmar que aparece online.
- [ ] Configurar inicialização automática e impedir suspensão durante uso remoto.
- [ ] Ativar firewall e permitir somente o tráfego estritamente necessário.
- [ ] Configurar acesso privado (preferencialmente Tailscale no piloto) ou hospedagem HTTPS pública segura.
- [ ] Testar acesso local antes do acesso externo.

**Critério de aceite:** PC aparece online no MeshCentral e o Desktop remoto funciona a partir de outro dispositivo autorizado.

### Etapa 3 — Integrar AppWeb com o PC

- [ ] Configurar URL HTTPS do MeshCentral.
- [ ] Adicionar no AppWeb botão de acesso ao painel remoto autenticado.
- [ ] Testar autorização com usuário permitido e negar usuário não autorizado.
- [ ] Testar logout, revogação de sessão e indisponibilidade do PC.
- [ ] Testar em desktop e celular.
- [ ] Avaliar incorporação via iframe com token de curta duração emitido pelo backend.
- [ ] Documentar recuperação, atualização e backup do servidor.

**Critério de aceite:** usuário autenticado e autorizado acessa somente o dispositivo permitido; usuários sem autorização não obtêm sessão nem token.

## 5. Segurança obrigatória

- Não abrir RDP/3389 para a internet.
- Não usar credenciais padrão ou senhas compartilhadas.
- Ativar MFA/2FA e limitar contas administrativas.
- Usar HTTPS com certificado válido; não aceitar certificado autoassinado em produção.
- Não armazenar senha, cookie, chave privada, token ou segredo em HTML, JavaScript, GitHub Pages, commits ou Issues.
- Não colocar tokens de sessão em URLs permanentes, logs ou parâmetros públicos.
- Não desativar autenticação para facilitar iframe.
- Restringir dispositivos, grupos e permissões ao mínimo necessário.
- Manter Windows, MeshCentral e agente atualizados.
- Fazer backup protegido e testar restauração.
- Registrar data, usuário e resultado do acesso sem capturar indevidamente tela ou arquivos pessoais.
- Acesso remoto somente em computador próprio ou com autorização explícita do responsável.

## 6. Custos e disponibilidade

O código AppWeb, GitHub Pages e MeshCentral são gratuitos. O custo de operação não é automaticamente zero: depende de domínio, servidor persistente, internet e energia. O piloto no PC existente reduz dependência de hospedagem paga, mas o computador precisa permanecer ligado e a rede precisa permitir a conexão.

GitHub Pages serve arquivos estáticos; não executa MeshCentral nem mantém sessão remota.

## 7. Backups e versionamento

- Este documento é o registro principal de arquitetura e execução.
- Cada mudança deve ser registrada no histórico abaixo e em commit GitHub.
- Nunca salvar banco de dados, configurações com segredos, certificados privados, cookies ou credenciais no repositório público.
- Fazer backup criptografado e separado das pastas MeshCentral 'meshcentral-data' e 'meshcentral-files'; proteger especialmente certificados e chaves.
- Manter procedimento de restauração e validar periodicamente.

## 8. Histórico de atualizações

### 17/12/2026 — Registro inicial

- Definido objetivo: portal web com autenticação e acesso remoto Desktop ao Windows.
- Definidas as três etapas: arquitetura web, configuração do PC e integração.
- Selecionado MeshCentral como motor remoto inicial.
- Definido GitHub Pages como hospedagem estática gratuita, não como servidor remoto.
- Definido piloto privado como caminho inicial mais simples e seguro.
- Integração unificada por token/iframe condicionada a backend seguro.
- **Estado:** documentação inicial registrada; interface, servidor, agente e conexão ainda não implantados.

### Modelo para próximas atualizações

~~~md
### DD/MM/AAAA — Título da alteração
- Alteração realizada:
- Arquivos/serviços afetados:
- Teste executado:
- Resultado observado:
- Pendências:
- Commit:
~~~

## 9. Próxima ação

Antes de instalar componentes, confirmar a função do PC e o cenário de acesso. Não executar instalação remota ou abrir portas automaticamente sem essa confirmação.
