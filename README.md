# Orla

Parceira criativa para designers. A Orla organiza referências, analisa briefings, projetos e usabilidade, ajuda a gerar ideias e ensina com perguntas e quizzes. Ela **auxilia, não substitui** o designer.

## Usar no Claude Code na web (mais simples)

Abra uma conversa nova em claude.ai/code com o repositório `sofianaq/orla-ai`. A Orla já começa ativa: as habilidades carregam pela pasta `.claude/skills/` e o `CLAUDE.md` deixa a Orla como persona da conversa. Basta ter o conector do Notion ligado na sua conta.

## O que ela faz

| Skill | Para quê | Exemplo de pedido |
|---|---|---|
| `orla` | Porta de entrada: apresenta a Orla e encaminha o pedido | "Orla, por onde começo neste projeto?" |
| `biblioteca` | Cataloga e busca referências na Biblioteca Orla (Notion) | "Salva essas 5 imagens", "tem algo de embalagem minimalista em verde?" |
| `analise-referencia` | Desmonta uma referência e explica por que funciona | "Por que esse cartaz funciona?" |
| `ideacao` | Brainstorm guiado e caminhos criativos | "Preciso de conceitos para uma marca de café" |
| `analise-briefing` | Extrai objetivos, lacunas e perguntas para o cliente | "Me ajuda com esse briefing" |
| `analise-projeto` | Crítica construtiva do seu trabalho | "Revisa essa identidade" + link do Figma |
| `usabilidade` | Heurísticas de Nielsen e acessibilidade (WCAG) | "Esse fluxo de checkout está bom?" |
| `estudo` | Explicações, resumos de livros, quizzes, flashcards, trilhas | "Me faz um quiz de tipografia" |

No Claude Code, cada skill também vira um comando: `/orla:biblioteca`, `/orla:estudo` etc.

## Biblioteca Orla: o lugar único do material

Todo material do time (referências, projetos, livros em PDF, artigos, briefings) vai para um banco de dados no Notion chamado **Biblioteca Orla**. O esquema e a taxonomia estão em [`plugins/orla/referencias/biblioteca-notion.md`](plugins/orla/referencias/biblioteca-notion.md).

Para enviar material, é só mandar para a Orla na conversa (anexo ou link) e pedir para salvar. Ela olha, classifica e guarda.

## Instalação

### Claude Code

```bash
claude plugin marketplace add sofianaq/orla-ai
```

```bash
claude plugin install orla@orla-ai
```

O repositório é privado: cada designer precisa ter acesso a ele no GitHub.

### Conectores

A Orla usa os conectores do Notion, Figma e Canva (já declarados em `plugins/orla/.mcp.json`) e o do Adobe quando estiver ativo. Na primeira vez, cada pessoa faz login no conector com a própria conta.

## Estrutura

```
.claude-plugin/marketplace.json      catálogo para instalar o plugin
plugins/orla/
  .claude-plugin/plugin.json         manifesto do plugin
  .mcp.json                          conectores (Notion, Figma, Canva)
  referencias/persona.md             personalidade e princípios da Orla
  referencias/biblioteca-notion.md   esquema e taxonomia da biblioteca
  skills/<nome>/SKILL.md             uma pasta por habilidade
```

## Roteiro

1. **Agora:** plugin com as skills e a Biblioteca Orla no Notion. Testar com o time.
2. **Depois:** ajustar persona e taxonomia com o uso real, adicionar testes automáticos das skills (evals).
3. **Futuro:** app web próprio da Orla (para designers sem conta do Claude), reaproveitando estas skills.

## App da Orla (tela)

A pasta `app-local/` tem a tela da Orla, publicada como app no Claude (artifact "Orla"): início com a Orla, conversa e a Biblioteca em galeria de imagens, tudo ligado ao Notion e ao plano do Claude de quem usa (sem API paga). O visual fica em `app-local/template.html`, que é a base do app publicado.

A tela tem três partes: **Início** (a Orla grande ao lado dos botões Conversar, Adicionar referências, Adicionar estudo e Estudar com quizzes), **Conversar** (a Orla muda de expressão: neutra em repouso, pensativa enquanto trabalha, aliviada quando termina, e pisca de vez em quando) e **Biblioteca**. As imagens ficam em `app-local/imagens/` (WebP) e o `build.mjs` embute tudo no `index.html`. Os quadros `*-piscando.webp` são as expressões neutra e pensativa de olhos fechados, usados no piscar.

- Depois de mudar habilidades ou o visual, rode `node app-local/build.mjs` e publique `app-local/index.html` de novo. Antes, confira se a versão publicada não tem mudanças mais novas que o repositório: o app também é editado direto no Claude.
- As imagens da galeria das referências do Pinterest ficam em `app-local/mini/` (uma miniatura por página do Notion, listadas em `mini/lista.json`). O app não carrega imagens de outros sites, por isso elas são arquivos do próprio app. Para buscar as de pins novos, acrescente `<id da página> <número do pin>` em `mini/pins.txt`, rode `python3 -I app-local/miniaturas.py` e publique `mini/lista.json` e os `.webp` novos.
- Imagens mandadas na conversa do app viram miniatura sozinhas (ficam guardadas no app, com prioridade sobre as de `mini/`).
