# Sinth WebOS

**Versão:** 1.0.0-beta.1 — Desktop Web Workspace  
**Data:** 18/12/2026

## Objetivo
Desktop web funcional, simples e sofisticado, com janelas independentes, barra de tarefas, menu de aplicativos e ferramentas integradas.

## Arquitetura em camadas
1. **Sinth Shell:** HTML/CSS/JavaScript hospedável como site estático no GitHub Pages.
2. ****Aplicativos web:** Documentos/Lixeira (workspace virtual), Writer, Calc, Excel compatível, Navegador externo, Paint, Notas, Calculadora e Painel de Controle. Persistência local no navegador.
3. **Linux Runtime (próxima fase):** kernel Linux convidado executado no navegador via emulador x86/WebAssembly.
4. **Persistência e segurança:** armazenamento local no protótipo; integração futura opcional, sem permissões implícitas ao computador.

## Kernel Linux: decisão técnica
A interface gráfica não é um kernel. Para executar Linux real sem instalar nada no PC, a próxima camada será uma VM/emulador no navegador.

- [v86](https://github.com/copy/v86): emulador x86/WebAssembly de código aberto. Executa kernels Linux, principalmente 32-bit; Alpine Linux e Buildroot são opções de guest. Licença BSD-2-Clause.
- [WebVM](https://github.com/leaningtech/webvm): ambiente Linux no navegador baseado em CheerpX; revisar condições de uso/licença do runtime antes de adotar.
- [v86_64](https://github.com/portlandhodl/v86_64): projeto experimental para kernels de 64 bits; avaliar maturidade antes de depender dele.

**Escolha inicial para prova de conceito:** v86 + imagem mínima Alpine Linux 32-bit, servida como asset versionado/release ou hospedagem compatível. Kernel e disco virtual são uma camada separada do shell. Navegador impõe limites de CPU, memória, rede e armazenamento; a VM deve permanecer isolada.

Referências: [v86](https://github.com/copy/v86), [WebVM](https://github.com/leaningtech/webvm), [v86_64](https://github.com/portlandhodl/v86_64).

## Estado do preview
- [x] Desktop e wallpaper.
- [x] Ícones com duplo clique.
- [x] Janelas móveis, foco, minimizar, maximizar e fechar.
- [x] Barra de tarefas e alternância entre janelas.
- [x] Menu iniciar e pesquisa.
- [x] Notas com salvamento automático no navegador.
- [x] Calculadora.
- [x] Terminal demonstrativo com comandos locais limitados.
- [x] Configurações de aparência.\n- [x] Menu compacto com programas, Documentos, Configurações e encerramento de sessão.\n- [x] Bandeja com estado de conexão e atalhos de aplicativos em segundo plano.\n- [x] Writer web simplificado com salvamento local.\n- [x] Calc e Excel web simplificados com planilhas locais.\n- [x] Navegador experimental com opção de abrir em nova aba.\n- [x] Paint com desenho e exportação PNG.\n- [x] Documentos e Lixeira virtuais.
- [ ] Kernel Linux real inicializando no navegador.
- [ ] Terminal conectado ao shell Linux convidado.
- [ ] Sistema de arquivos virtual Linux persistente.
- [ ] Rede da VM e testes de desempenho.


## Versão 0.9.0 — Enterprise Web Workspace

### Direção de produto
Sinth WebOS é, nesta fase, um workspace web instalável (PWA), não um sistema operacional nativo. A estratégia segue a evolução do desktop corporativo como camada de acesso a aplicações, com atenção a identidade, governança, experiência digital, segurança e resiliência. A referência competitiva inclui Windows 11/Windows 365, ChromeOS Enterprise e desktops Linux; não implica copiar marcas ou declarar paridade de recursos.

### Implementações 0.9
- Landing page redesenhada com identidade Sinth escura, contraste e responsividade.
- Manifesto PWA, ícone vetorial próprio e Service Worker.
- Cache offline restrito aos arquivos locais do shell, manifesto e wallpaper; navegação online-first com fallback para a landing page.
- Instalação oferecida apenas quando o navegador dispara `beforeinstallprompt`.
- App Integridade do Sistema executa testes de leitura/gravação no localStorage, Blob URL, Canvas 2D, estado de rede, contexto seguro, gravação de tela, clipboard, Service Worker e métrica de memória quando disponível.
- Diagnóstico não transmite resultados. O último relatório fica no localStorage.
- Foco visível para teclado, redução de animações conforme preferência do sistema.
- Testes Node integrados ao GitHub Actions para sintaxe JS, manifesto, cache de ativos, diagnóstico e controles de janela.

### Limites e controles enterprise
- Sem SSO, RBAC, diretório corporativo, gestão central de dispositivos, políticas de endpoint, telemetria ou auditoria de servidor.
- Não usar o workspace para dados corporativos sensíveis até existir autenticação, criptografia adequada, gestão de sessão, backup e controles organizacionais.
- Dados e documentos continuam locais ao perfil do navegador. Limpar dados do navegador pode removê-los.
- O Service Worker não armazena em cache sites de terceiros, APIs, documentos externos nem conteúdo dinâmico.
- Diagnósticos indicam disponibilidade de APIs; não são uma avaliação de segurança do dispositivo.
- Ferramentas Writer/Calc/Excel/Paint são aplicações web próprias. Compatibilidade integral de DOCX/ODT/XLSX requer testes com arquivos reais em suítes de destino.
- O módulo Navegador abre páginas no navegador instalado no dispositivo; não incorpora Firefox.
- Não há kernel Linux nem acesso ao shell do sistema hospedeiro.

### Plano técnico posterior
1. Testes E2E reais com Chromium, Firefox e WebKit, incluindo fluxo de edição, salvamento, importação, exportação e recuperação.
2. Migrar persistência estruturada de localStorage para IndexedDB, com migração versionada, exportação de backup e restauração.
3. Definir threat model, CSP, Trusted Types quando compatível, validação de entrada, proteção contra XSS e política de dependências.
4. Backend opcional com OIDC/SSO, RBAC, tenant isolation, audit log append-only e criptografia em trânsito/repouso.
5. Integração de gestão corporativa apenas quando houver infraestrutura, contratos de API e testes de autorização.
6. Linux runtime isolado como projeto separado; não acoplar kernel experimental ao shell principal.

### Matriz de validação
| Camada | Verificação | Estado |
|---|---|---|
| JavaScript | Parser Node nos scripts inline e Service Worker | Aguardando workflow |
| PWA | Manifesto, start_url, scope e ativos de cache | Aguardando workflow |
| Diagnóstico | Presença do app e dos checks | Aguardando workflow |
| Navegadores | Chromium, Firefox, WebKit reais | Pendente |
| Office | Abrir DOCX/ODT/XLSX em suítes de destino | Pendente |
| Segurança | CSP, XSS, isolamento de tenant, SSO/RBAC | Fora do escopo atual |
| Performance | Lighthouse, memória e interação em dispositivos reais | Pendente |


## Como abrir
Abra `sinth-webos/index.html` no navegador ou publique a pasta no GitHub Pages. Para testes locais, sirva por HTTP.

## Segurança e limites
- O terminal desta versão é demonstrativo; não executa comandos do host.
- A interface não instala software nem acessa arquivos do PC automaticamente.
- Notas ficam no armazenamento local do navegador.
- Não inserir credenciais ou segredos no frontend.
- A futura VM Linux deverá usar imagem confiável e isolamento de host.

## Histórico

### 17/12/2026 — Sinth WebOS 0.1.0
- Criado primeiro desktop web em arquivo independente.
- Implementados janelas, taskbar, menu, notas, calculadora, terminal demonstrativo e configurações.
- Registrada arquitetura para evoluir até um Linux guest real.
- Kernel Linux ainda não integrado; esta versão não deve ser anunciada como distribuição Linux completa.

### Modelo de registro
~~~md
### DD/MM/AAAA — versão
- Funcionalidades:
- Arquivos alterados:
- Testes:
- Resultado:
- Pendências:
- Commit:
~~~

### 17/12/2026 — direção visual clássica colorida
- Reorientada a interface para referências visuais de diferentes gerações de desktops: azul vivo e verde do período XP, transparência e brilho Aero associados ao Windows 7, e organização em blocos e menu de aplicativos inspirados no Windows 10.
- Barra inferior azul translúcida, botão Iniciar verde em formato de orb, menu em duas áreas, janelas claras com moldura azul e controles destacados.
- Wallpaper original em CSS com céu azul e paisagem verde; ícones com cores e volumes próprios.
- Referência estética e de interação, sem logotipos, wallpapers, ícones ou arquivos de marca copiados.

### Diretriz de identidade visual aberta
- A referência a Windows XP, Windows 7 e Windows 10 é estética e funcional: paletas vivas, céu azul/verde, brilho, transparência, botões com volume, janelas claras, barra de tarefas, menu e blocos de aplicativos.
- Não reproduzir logotipos, nomes de produto na interface, wallpapers, fontes ou arquivos gráficos oficiais. A implementação usa CSS, tipografia de sistema e componentes próprios.
- Cores, formas, janelas, barras, menus e padrões genéricos de desktop são convenções amplamente utilizadas e não devem ser artificialmente vetadas.

### Página de entrada e avaliação — 0.1
- `sinth-webos/index.html` é a página pública de apresentação, avaliação e acesso à versão.
- `sinth-webos/desktop.html` contém o ambiente desktop executável.
- A página inicial descreve recursos disponíveis, itens demonstrativos, limitações e próximos passos.

 
### 18/12/2026 — Sinth WebOS 0.2.0
- Landing page e desktop atualizados para uma identidade visual clássica mais expressiva: céu azul, paisagem verde, superfícies claras, molduras azuis, botão Iniciar verde e barra translúcida.
- Revisão final aplicada após as camadas anteriores de CSS, substituindo visualmente a direção escura/grafite.
- Metadados, títulos e documentação atualizados para 0.2.0.
- Aplicativos e limitações técnicas permanecem conforme estado real do protótipo; terminal ainda demonstrativo e kernel Linux não integrado.


## Responsividade — versão 0.3.0

O shell apresenta três composições responsivas:

- **Telefone (até 640 px):** aplicativos em área de trabalho móvel, menu compacto, barra inferior com rolagem horizontal, controles de toque e respeito às áreas seguras do aparelho.
- **Tablet (641–1024 px):** janelas intermediárias, controles ampliados e organização de ícones e menu para interação tátil.
- **Desktop (acima de 1024 px):** experiência de janelas livres, arraste com mouse, barra de tarefas e menu completo.

A adaptação também responde à rotação e ao redimensionamento da janela. XP Luna, Windows 7 Aero e Windows 10 Tiles continuam selecionáveis em qualquer dispositivo. O comportamento depende do espaço de viewport e da capacidade de toque, não apenas do nome comercial do aparelho.


## Versão 0.4.0 — organização do desktop e aplicativos

### Menu e área de trabalho
- Menu Iniciar compacto, com lista pesquisável de programas e coluna de acesso a Documentos, Programas, Configurações e Finalizar sessão.
- Área de trabalho reduzida a três atalhos: Documentos, Lixeira e Programa.
- Bandeja direita da barra de tarefas: estado online/offline informado pelo navegador, relógio e atalhos para apps abertos em segundo plano.

### Aplicativos incluídos
- **LibreOffice Writer (adaptado):** editor de texto no navegador, com salvamento local.
- **LibreOffice Calc (adaptado):** planilha editável no navegador.
- **Excel (compatibilidade visual):** segunda planilha local, independente do Calc.
- **Firefox (atalho de navegação):** campo de endereço, pesquisa e atalhos; abre a página em nova aba do navegador instalado no dispositivo. Não incorpora o motor Firefox.
- **Paint:** tela de desenho, cor, espessura do pincel, limpeza e exportação PNG.
- **Documentos e Lixeira:** estrutura virtual local, com criação de pastas/itens, exclusão e restauração.

### Limites conhecidos
Esses aplicativos são implementações web simplificadas com identidade própria. Não são os pacotes oficiais instalados. A grade de planilha ainda não importa/exporta ODS/XLSX nem calcula fórmulas; o Writer ainda não exporta ODT/DOCX. O módulo de navegação não é um navegador completo nem incorpora o motor Firefox; delega a abertura de páginas ao navegador do dispositivo. O workspace não tem acesso irrestrito aos arquivos físicos do aparelho.


## Correções 0.4.1

- Firefox: retirado o iframe que falhava em sites com bloqueio de incorporação. A janela agora usa nova aba do navegador do dispositivo e apresenta estado de abertura.
- Corrigido o falso alerta de bloqueio de pop-up.
- Atalhos de desktop abrem com um toque/clique.
- Seletor de sessão dinâmico corrigido nas Configurações.
- Writer passa a salvar texto simples e permite baixar TXT.
- Paint preserva desenho no armazenamento local e exporta PNG.
- Calculadora usa parser aritmético seguro, sem avaliação dinâmica de JavaScript.
- Explorador ajustado: Documentos permite criar itens e pastas; Lixeira concentra restauração e esvaziamento.

### Limitações confirmadas
- O módulo Firefox é um lançador web; a navegação ocorre no browser externo do dispositivo.
- Calc/Excel ainda não calculam fórmulas nem importam/exportam ODS/XLSX.
- Writer não exporta ODT/DOCX.
- Arquivos são registros virtuais armazenados no navegador, não arquivos reais do sistema.


## Versão 0.5.0 — estado funcional e limites

### Shell e interface
- Identidade Sinth Dark em preto/grafite, azul-claro para foco, seleção e ações; linhas retas e maior contraste.
- Wallpaper JPG cósmico com wafer de silício, núcleo luminoso e sobreposições visuais em CSS.
- Apresentação inicial de três segundos; depois o desktop é exibido.
- Área de ícones isolada da área de janelas; no celular, janelas abrem abaixo dos atalhos.
- Menu Iniciar com animação e botão circular com árvore.
- Painel de Controle em ícone próprio no desktop, sem painel persistente ocupando a tela.
- Animações de abertura, minimização, maximização e fechamento.

### Painel de Controle
- Aparência e cor de destaque.
- Idioma PT-BR padrão e English (US), com seletor PT/US na bandeja.
- Relógio com seleção de fuso horário e formato de 12/24 horas.
- Volume dos elementos de áudio/vídeo da página e teste sonoro.
- Gravação de tela via MediaDevices/MediaRecorder, sujeita às permissões do navegador.

### Ferramentas
- **Sinth Writer:** formatação básica, listas, alinhamento, links, desfazer/refazer e salvamento local; exporta TXT, HTML, RTF, DOCX e ODT.
- **Sinth Calc / Excel:** grade editável, fórmulas aritméticas e funções SUM, AVERAGE, MIN, MAX e COUNT; importa CSV e exporta CSV, TSV e XLSX.
- **Sinth Paint:** lápis, borracha, linha, retângulo, elipse, texto, importação de imagem, desfazer, persistência local e exportação PNG.
- **Navegador:** campo de endereço e pesquisa funcional, abre destinos em nova aba usando o navegador do dispositivo.

### Limitações
- Não é um sistema operacional instalado, não controla o volume global do dispositivo e não acessa livremente os arquivos físicos.
- A gravação exige contexto seguro (HTTPS), permissão do usuário e suporte do navegador.
- O módulo Navegador não incorpora o motor Firefox.
- Os editores são ferramentas web simplificadas. Exportações DOCX/ODT/XLSX fornecem interoperabilidade básica, não substituem os pacotes oficiais.
- O fundo cósmico é desenhado proceduralmente em CSS; não é uma fotografia incorporada ao repositório.
- Dados permanecem no armazenamento local do navegador.


## Versão 0.10.0 — persistência e extensibilidade

- sinth-storage.js: ponte IndexedDB, migração inicial e espelhamento de chaves sinth-*, com fallback localStorage.
- Backup JSON local com validação, limite de tamanho e restauração confirmada.
- Sinth Studio com editor HTML/CSS/JS e preview isolado por iframe sandbox.
- Explorador com CRUD básico de documentos e pastas virtuais, Lixeira e restauração.
- Service Worker inclui o módulo de armazenamento no cache offline do shell.

IndexedDB recebe um espelho dos dados Sinth; localStorage permanece como camada síncrona de compatibilidade. A migração completa dos aplicativos para operações assíncronas será gradual. Nenhum dado é enviado a servidores.

Perfis autenticados, marketplace remoto, FTP/rede, sincronização entre dispositivos e controle corporativo exigem backend e não fazem parte desta edição estática.


## 1.0.0-beta.1 — desktop ampliado

O desktop passa a incluir Terminal Sinth (shell virtual limitado ao workspace), Gerenciador de Tarefas (janelas do próprio shell), Calendário/Agenda com persistência local e Informações do Sistema baseadas nas APIs do navegador. Os quatro aplicativos estão no menu Iniciar e no catálogo Programas. O terminal não executa comandos do host; métricas privilegiadas de processos não são expostas pela Web Platform. A versão é `1.0.0-beta.1`.

A validação é dividida em duas etapas: (1) testes estáticos e análise sintática; (2) E2E em Chromium cobrindo comandos virtuais, CRUD, calendário, processos, armazenamento e ausência de erros de runtime. A aprovação do CI não substitui teste manual em Android, Firefox ou Safari.
