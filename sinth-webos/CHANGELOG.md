# Sinth WebOS — histórico de versões

## 0.1.0 — primeira versão pública

- Direção visual revisada: referências estéticas a Windows XP, Windows 7 e Windows 10 — paleta azul/verde viva, brilho Aero, janelas claras, botão Iniciar verde, barra azul translúcida e menu de aplicativos em blocos.
- Wallpaper e ícones estilizados construídos no próprio projeto com CSS e caracteres; sem uso de ativos oficiais ou logotipos.
- Desktop web inicial com área de trabalho e identidade visual própria Sinth.
- Janelas com foco, movimentação, minimização, maximização e fechamento.
- Barra de tarefas e menu de aplicativos.
- Aplicativos iniciais: Arquivos (demonstração), Notas com persistência local, Terminal demonstrativo, Calculadora, Configurações e Sobre.
- Interface visual original inspirada em convenções de desktops clássicos; sem ativos oficiais de terceiros.

### Limitações conhecidas

- Esta versão é um shell de desktop executado no navegador, não uma distribuição Linux nem um kernel Linux em execução.
- O Terminal é demonstrativo e não executa comandos do sistema hospedeiro.
- O Explorador de Arquivos ainda usa conteúdo de demonstração; operações reais de arquivos e armazenamento virtual persistente estão no roadmap.

 
## 0.2.0 — identidade visual clássica e landing page renovada

- Reformulada a página pública com linguagem visual azul/céu/verde, tipografia Segoe UI, cartões claros e preview alinhado ao desktop.
- Atualizada a identidade do desktop: wallpaper original com céu azul e colinas verdes, janelas claras, molduras azuladas, controles com volume, barra Aero azul e botão Iniciar verde.
- Atualizados título, metadados, textos de versão e apresentação para 0.2.0.
- Preservados os aplicativos existentes e suas limitações documentadas.
- Não foram copiados logotipos, wallpapers ou ícones oficiais de terceiros.

### Limitações mantidas
- Shell executado no navegador; não é um sistema operacional instalado.
- Terminal permanece demonstrativo, sem kernel Linux conectado.
- Explorador ainda não implementa um sistema de arquivos virtual completo.


## 0.2.1 — correção de identidade visual e sessões independentes

- Debug da cascata CSS: removidas as revisões conflitantes acumuladas no desktop; uma folha de estilos única passa a controlar a interface.
- Sessão XP Luna: janelas azuis, barra azul, botão Iniciar verde e menu clássico.
- Sessão Windows 7 Aero: janelas e barra translúcidas, desfoque, reflexos e botão Iniciar circular.
- Sessão Windows 10 Tiles: barra escura, menu Iniciar escuro e grade de blocos coloridos.
- Seletor XP / 7 Aero / 10 Tiles no desktop e nas Configurações; preferência salva localmente no navegador.
- Mantidas as limitações funcionais já documentadas: terminal demonstrativo e explorador de arquivos de exemplo.


## 0.3.0 — experiência adaptável por dispositivo

- Layout específico para telefone: aplicativos ocupam a área útil como telas de trabalho, com barra inferior compacta, menu adaptado e controles maiores para toque.
- Layout para tablets: janelas com dimensões intermediárias, controles ampliados, ícones reorganizados e menu dimensionado para uso tátil.
- Layout desktop preservado: janelas livres, arraste com mouse, barra de tarefas e menu completo.
- Ajuste ao redimensionamento e à rotação da tela; janelas são reposicionadas para permanecer na área visível.
- Suporte a áreas seguras (notch e indicadores de gesto), altura dinâmica de viewport e preferência por movimento reduzido.
- As três sessões visuais (XP Luna, Windows 7 Aero e Windows 10 Tiles) permanecem disponíveis nos três formatos.
