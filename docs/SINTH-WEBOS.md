# Sinth WebOS

**Versão:** 0.1.0 — preview inicial  
**Data:** 17/12/2026

## Objetivo
Desktop web funcional, simples e sofisticado, com janelas independentes, barra de tarefas, menu de aplicativos e ferramentas integradas.

## Arquitetura em camadas
1. **Sinth Shell:** HTML/CSS/JavaScript hospedável como site estático no GitHub Pages.
2. **Aplicativos web:** Arquivos (workspace demonstrativo), Notas (localStorage), Terminal demonstrativo, Calculadora, Configurações e Sobre.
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
- [x] Configurações de aparência.
- [ ] Kernel Linux real inicializando no navegador.
- [ ] Terminal conectado ao shell Linux convidado.
- [ ] Sistema de arquivos virtual Linux persistente.
- [ ] Rede da VM e testes de desempenho.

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

### 17/12/2026 — revisão visual desktop clássico
- Substituída a estética translúcida/arredondada por uma linguagem desktop clássica inspirada no Windows 10.
- Barra de tarefas escura e reta, botão Iniciar quadrado, menu alinhado ao canto inferior esquerdo e janelas retangulares com barra de título clara.
- Ícones de desktop reorganizados em coluna no desktop; layout responsivo mantido para telas pequenas.
- Aplicativos e interações existentes preservados.

### Diretriz de identidade visual aberta
- A interface pode utilizar convenções comuns de sistemas desktop: janelas, painéis, barras de tarefas, menus de aplicativos, cantos arredondados, transparências, ícones funcionais e diferentes paletas.
- Referências de usabilidade podem incluir ambientes Linux como Zorin OS e Linux Mint, sem exclusividade de estilo ou restrição artificial a cores e formas genéricas.
- A identidade própria do Sinth está na composição, marca, nomenclatura, experiência e componentes desenvolvidos para o projeto.
- Evitar copiar logotipos, ilustrações, fontes licenciadas, wallpapers ou outros ativos específicos de terceiros; isso não impede o uso de padrões visuais comuns de interface.

### Página de entrada e avaliação — 0.1
- `sinth-webos/index.html` é a página pública de apresentação, avaliação e acesso à versão.
- `sinth-webos/desktop.html` contém o ambiente desktop executável.
- A página inicial descreve recursos disponíveis, itens demonstrativos, limitações e próximos passos.
