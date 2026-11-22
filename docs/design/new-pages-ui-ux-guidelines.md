# Diretrizes de UI/UX para novas páginas do SPC

> Escopo: este documento deve orientar **somente a criação de novas páginas**. Ele não autoriza alterações automáticas ou retroativas nas telas existentes.

Pesquisa consolidada em 21 de novembro de 2026.

## Objetivo

Criar interfaces profissionais, previsíveis e acolhedoras, com leitura simples e operação segura para adultos e idosos. Cada página deve deixar claro:

1. onde o usuário está;
2. o que precisa fazer;
3. qual é a ação principal;
4. o que aconteceu depois da ação.

## Evidências consideradas

### Complexidade visual e primeira impressão

O estudo de Tuch et al. avaliou 119 páginas em exposições de 50, 500 e 1.000 ms. Baixa complexidade visual e estruturas reconhecíveis favorecem uma primeira impressão positiva e reduzem o esforço inicial de interpretação.

Aplicação no SPC:

- uma mensagem principal por tela;
- poucos blocos visuais, com agrupamento evidente;
- padrões familiares para formulários, botões e navegação;
- decoração apenas quando reforçar hierarquia ou identidade.

Fonte: [The role of visual complexity and prototypicality regarding first impression of websites](https://research.google/pubs/the-role-of-visual-complexity-and-prototypicality-regarding-first-impression-of-websites-working-towards-understanding-aesthetic-judgments/).

### Rótulos e instruções

A WCAG 2.2 recomenda rótulos e instruções persistentes para evitar erros, especialmente para pessoas com limitações cognitivas, linguísticas ou de memória. O GOV.UK Design System reforça que placeholders não substituem rótulos visíveis.

Aplicação no SPC:

- todo campo possui um rótulo visível acima do controle;
- textos de ajuda aparecem somente quando acrescentam informação necessária;
- placeholder nunca é a única explicação do campo;
- nomes de campos e botões devem usar linguagem direta e conhecida pelo usuário.

Fontes: [WCAG 2.2 — Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions) e [GOV.UK — Text input](https://design-system.service.gov.uk/components/text-input/).

### Alvos, foco e contraste

A WCAG 2.2 define 24×24 px como tamanho mínimo de alvo no nível AA e 44×44 px como referência aprimorada. Para o público do SPC, o padrão interno será mais confortável que o mínimo.

Padrão do SPC:

- botões, selects e campos com altura preferencial de 48 a 56 px;
- foco visível com anel de pelo menos 2 px e contraste evidente;
- texto comum com contraste mínimo de 4,5:1;
- nunca comunicar estado somente por cor;
- texto principal com pelo menos 16 px; rótulos recorrentes com pelo menos 14 px.

Fontes: [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html) e [Contrast Minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

### Erros e recuperação

Mensagens genéricas aumentam o esforço para descobrir o problema. O GOV.UK recomenda mensagens específicas, consistentes e escritas como instruções claras.

Padrão do SPC:

- explicar o que ocorreu e como corrigir;
- posicionar a mensagem próxima ao contexto do erro;
- usar `role="alert"` para falhas que surgem após uma ação;
- separar visualmente a mensagem do botão de tentar novamente;
- preservar os dados já preenchidos sempre que possível.

Fonte: [GOV.UK — Error message](https://design-system.service.gov.uk/components/error-message/).

## Sistema visual para novas páginas

### Cores

| Finalidade | Cor sugerida | Uso |
| --- | --- | --- |
| Base clara | Slate 50 com âmbar suave | Fundo de página e áreas institucionais |
| Texto principal | Slate 900 `#0f172a` | Títulos e conteúdo principal |
| Texto secundário | Slate 600 `#475569` | Descrições e metadados |
| Destaque | Amber 400–500 com texto Slate 950 | Ações primárias e identidade |
| Foco | Amber 800 | Contorno visível em superfícies claras |
| Superfície | Branco `#ffffff` | Formulários e cartões funcionais |
| Erro | Red 50/700/900 | Fundo, texto e título de erro |
| Sucesso | Emerald 50/700 | Confirmação e estado concluído |

Regras:

- limitar cada página a uma cor de destaque dominante;
- usar neutros para estrutura e âmbar para orientar a atenção;
- evitar gradientes em controles essenciais;
- validar contraste antes da entrega.

### Tipografia e hierarquia

- um `h1` por página;
- título curto, concreto e orientado à tarefa;
- parágrafos com largura máxima aproximada de 65 caracteres;
- entrelinha de 1,5 a 1,7 para textos explicativos;
- pesos fortes reservados para títulos, rótulos e ações importantes;
- evitar caixa alta em frases longas.

### Estrutura e densidade

- apresentar primeiro a tarefa principal;
- revelar detalhes apenas quando forem necessários;
- agrupar itens relacionados por proximidade e superfície;
- usar espaçamento para separar responsabilidades, não apenas para decorar;
- remover textos que repetem o título, o rótulo ou a ação do botão;
- não criar controles sem comportamento real.

### Formulários

- uma coluna por padrão;
- rótulos acima dos campos;
- ordem de tabulação igual à ordem visual;
- atributos `autocomplete` quando aplicáveis;
- botão primário evidente e com verbo específico;
- ações secundárias com menor peso visual;
- mostrar/ocultar senha com nome acessível e estado anunciado;
- estados de carregamento devem manter o tamanho do controle.

### Seleção entre opções

- mostrar todas as opções quando houver poucas escolhas claras;
- ordenar pela frequência ou fluxo natural de uso;
- usar título curto e uma linha de consequência prática;
- tornar toda a área do item clicável;
- não usar numeração decorativa, setas ou ícones sem função.

## Checklist para novas páginas

- [ ] A finalidade da página é compreendida em poucos segundos.
- [ ] Existe somente uma ação primária por contexto.
- [ ] Não há informação repetida ou controle sem comportamento.
- [ ] Rótulos permanecem visíveis durante o preenchimento.
- [ ] Texto comum tem 16 px e controles essenciais têm ao menos 48 px de altura.
- [ ] Foco de teclado está visível e a ordem de navegação é coerente.
- [ ] Cores possuem contraste adequado e não são o único indicador de estado.
- [ ] Erros explicam o problema e a próxima ação.
- [ ] Layout funciona em 320 px, tablet e desktop.
- [ ] Animações respeitam `prefers-reduced-motion`.
- [ ] A página foi validada com lint, build e navegação por teclado.

## Decisões aplicadas à landing e ao login

- o cabeçalho identifica o SPC e os perfis aparecem em uma lista vertical de acesso;
- telas maiores exibem uma fotografia ilustrativa de uma capela fictícia ao lado da área de acesso;
- ao selecionar ou trocar de perfil, o foco acompanha o título da etapa;
- formulários usam rótulos persistentes, campos de 56 px e ação principal em âmbar;
- o controle de exibição da senha usa texto visível junto ao campo;
- os avisos aparecem no próprio formulário, separados da ação de recuperação.

### Fotografia da entrada

A fotografia foi gerada com o ImageGen integrado, salva em `src/assets/acesso-spc-capela.jpg` e aparece a partir do breakpoint `lg`. O conteúdo e os formulários ficam em uma superfície branca independente da imagem.

> Use case: photorealistic-natural. Asset type: portrait editorial photograph for the right-side panel of a Brazilian catechesis portal. Interior of a modest fictional Brazilian Catholic chapel viewed from a rear side aisle, with simple cream plaster arches, a quiet wooden cross near the altar, a few warm wood pews, and an understated tall amber stained-glass window. Soft morning daylight falling onto walls, natural material grain, ivory and muted honey palette, eye-level architectural photography, beautifully composed and softly lit. Vertical 4:5 composition with the arches and cross centered for cropping. Photographic realism, clear but restrained. No people, text, logos, watermark or resemblance to a specific identifiable parish.
