# ONE PRODUCT — Laboratório de Vendas Comportamental

**Um produto. Uma marca. Uma experiência de compra mensurável.**

O ONE PRODUCT é um projeto independente dentro do repositório XCAPE. Sua implementação está isolada na pasta `/model-skinner` e não substitui nem altera os arquivos, a interface ou as funcionalidades da rádio XCAPE.

## Acesso

- Site: `/xcape/model-skinner/` quando publicado no GitHub Pages.
- Política de Privacidade: `/xcape/model-skinner/privacidade.html`.
- Página inicial: `index.html`.

## Objetivo

Construir uma operação de comércio digital focada em **um único produto**, com marca própria e uma landing page orientada à conversão. A referência estratégica são mecanismos de experiência comercial utilizados por grandes marketplaces — conveniência, clareza de oferta, confiança, incentivos reais e checkout simples — reinterpretados sem copiar identidade visual ou linguagem.

O produto ainda não foi escolhido. Esta primeira entrega é um protótipo institucional e comportamental: não anuncia mercadoria disponível, não inventa preço, estoque, avaliações ou condições de entrega e não recebe pagamentos.

## Fundamento comportamental

A jornada considera antecedentes, respostas e consequências, com referência à análise do comportamento de B. F. Skinner. O projeto testa hipóteses relacionadas a atenção, compreensão da oferta, confiança, fricção e progressão até a compra.

Persuasão será baseada em informação verdadeira. Não serão usados escassez artificial, depoimentos falsos, contadores enganosos, custos ocultos ou consentimento manipulado.

## Estrutura atual

- `index.html`: landing page responsiva.
- `styles.css`: identidade visual e layout.
- `app.js`: navegação móvel e interação de FAQ.
- `privacidade.html`: política inicial correspondente à versão sem coleta comercial ativa.

## Publicação

A aplicação foi criada como site estático independente, sem dependências do React, Supabase ou do AutoDJ da XCAPE.

O workflow do GitHub Pages deve copiar o diretório `model-skinner` para `dist/model-skinner` após o build principal da XCAPE. Isso permite servir o site em um subdiretório sem substituir o artefato principal.

Para testar localmente, basta abrir `index.html` em um navegador ou servir a pasta com qualquer servidor HTTP estático.

## Fases

1. Pesquisa de mercado e seleção de um único produto.
2. Validação de demanda, fornecedor, custo, margem, logística e riscos regulatórios.
3. Posicionamento, identidade e proposta de valor.
4. Conteúdo comercial, demonstração, prova e oferta.
5. Integração de pagamento, pedido, entrega e suporte.
6. Revisão de privacidade, LGPD, segurança e políticas comerciais.
7. Testes funcionais, publicação e instrumentação analítica.
8. Experimentos controlados e otimização contínua.

## Métricas futuras

CTR, visualizações do produto, início de checkout, compras concluídas, taxa de conversão, abandono, CAC, receita por visitante e margem de contribuição. Nenhuma métrica comportamental ou publicidade está ativa nesta versão.

## Privacidade e LGPD

A política atual informa as limitações da demonstração. Antes da operação comercial será necessário identificar o controlador e canal de contato, mapear dados e fornecedores, definir finalidades e bases legais, prazos de retenção, direitos dos titulares, cookies e medidas de segurança. A política deverá ser atualizada conforme a implementação real e revisada juridicamente.

## Princípios técnicos

- Isolamento de pasta e responsabilidades.
- Sem dependências compartilhadas com a rádio.
- Configuração separada de código.
- Simplicidade, acessibilidade e responsividade.
- Nenhum segredo ou credencial no frontend.
- Evolução rastreável por commits.

## Histórico

- **v0.1.0 — 2026-12-16:** criação do diretório independente, landing page conceitual, interações básicas, política de privacidade inicial e integração aditiva ao artefato do GitHub Pages.
- **Próxima versão:** pesquisa e seleção do produto; a oferta comercial permanece bloqueada até a validação.

## Limite de escopo

Não modificar arquivos, telas, rotas, banco de dados, configurações de áudio ou comportamento operacional da XCAPE para desenvolver este projeto. Mudanças no workflow de publicação devem ser exclusivamente aditivas e preservar o build existente da rádio.
