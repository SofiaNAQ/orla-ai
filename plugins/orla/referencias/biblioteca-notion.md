# Biblioteca Orla (Notion)

O lugar das **referências**: inspiração visual, projetos, cases, sites, identidades, briefings. É um banco de dados do Notion chamado **Biblioteca Orla**. Material para **estudar** (anotações, livros, capítulos, artigos, aulas) vai para o banco Estudos, descrito em `estudos-notion.md`. Livro, Artigo e Vídeo/palestra na Biblioteca são para quando o designer quer guardar a peça como referência visual (um livro de fotografia, um vídeo de motion), não para estudar o conteúdo.

## Como encontrar

A biblioteca fica dentro da página **"Orla AI"** do Notion: é o banco de dados "Biblioteca Orla". Busque por esse nome. Se ele não existir no Notion de quem está usando, pergunte se pode criá-lo com o esquema abaixo. Nunca crie sem confirmação.

No Notion da designer, o banco já existe. Use estes endereços direto, sem buscar nem ler o esquema:
- Fonte de dados (para criar e consultar): `collection://436ce326-d66f-8156-9f6d-000b7e70a47a` (id `436ce326-d66f-8156-9f6d-000b7e70a47a`).
- Visualização (para ler a lista inteira sem gastar a cota de consultas do plano grátis): `view://436ce326-d66f-81e5-96cb-000cf2dd7bf1`.

A mesma página tem o banco **"Testes e ajustes"** (campos: Situação, Avaliação, Habilidade, O que aconteceu, Como deveria ser, Status), onde o designer registra o que funcionou e o que incomodou na Orla.

## Esquema (propriedades)

| Propriedade | Tipo | Uso |
|---|---|---|
| Nome | título | Nome curto e descritivo do item |
| Tipo | seleção | Referência visual, Projeto/case, Livro, Artigo, Vídeo/palestra, Ferramenta/recurso, Briefing |
| Disciplina | multisseleção | Veja a lista em "Taxonomia" |
| Estilo | multisseleção | Veja a lista em "Taxonomia" |
| Mood | multisseleção | Veja a lista em "Taxonomia" |
| Setor | multisseleção | Mercado ou segmento do trabalho (moda, saúde, fintech, cultura...) |
| Técnicas | multisseleção | Recursos usados (grid modular, colagem, tipografia expressiva...) |
| Paleta | texto | 3 a 6 cores em hex, da mais para a menos dominante |
| Palavras-chave | multisseleção | Termos livres que ajudam a achar o item depois |
| Link | URL | Opcional. Só quando a designer pedir, ou para site ou artigo que só se acha pelo endereço |
| Arquivo | arquivos | Imagem, PDF, vídeo enviado |
| Autor/Estúdio | texto | Quem fez, quando se sabe. "Desconhecido" quando não |
| Ano | número | Ano do trabalho, quando se sabe |
| Por que é referência | texto | O que vale aprender ou levar deste item (2 a 3 frases) |
| Resumo da Orla | texto | Leitura da Orla: descrição objetiva e análise curta |
| Enviado por | pessoa | Quem do time enviou |
| Status | seleção | Novo, Catalogado, Estudado |

O conteúdo longo (análise completa, anotações de livros, capítulos resumidos) vai no **corpo da página** do item.

## Taxonomia

Use estes valores primeiro. Crie um novo valor só quando nenhum servir, e avise o designer.

**Disciplina:** Identidade visual, Tipografia, Editorial, UI/Produto digital, UX, Motion, Ilustração, Fotografia, Direção de arte, Embalagem, Sinalização/Ambiental, Campanha/Social, 3D, Visualização de dados, Web, Design de serviço.

**Estilo:** Minimalista, Suíço/Internacional, Brutalista, Retrô/Vintage, Y2K, Orgânico, Geométrico, Maximalista, Editorial clássico, Artesanal/Feito à mão, Futurista, Pós-moderno/Memphis, Corporativo, Lúdico.

**Mood:** Calmo, Energético, Sofisticado, Acolhedor, Ousado, Divertido, Sério, Nostálgico, Misterioso, Natural, Tecnológico, Luxuoso.

**Técnicas (exemplos):** Grid modular, Tipografia expressiva, Tipografia variável, Colagem, Duotone, Gradiente, Textura/Grão, Ilustração vetorial, Fotografia de produto, Espaço negativo, Padrão/Pattern, Isometria, Microinteração, Dark mode, Glassmorphism, Layout assimétrico.

## Regras ao salvar

- Antes de criar, procure se o item (mesmo nome, ou mesmo link quando houver) já existe. Se existir, atualize em vez de duplicar.
- Palavras-chave sempre em minúsculas e no singular, em português (mantenha termos técnicos em inglês quando forem o uso corrente, como "dark mode").
- Nunca invente autoria, ano ou fonte. Na dúvida, deixe em branco e diga isso ao designer.
- **Não leia o esquema do banco para salvar.** A leitura traz todas as opções de palavras-chave e custa caro. O esquema e a taxonomia estão neste arquivo.
- Prefira valores da taxonomia acima e palavras-chave que já usou. Leia o esquema só quando precisar mesmo de uma opção nova, uma vez para todos os itens do lote.
- Pelo conector, o Notion só aceita em campos de multisseleção (Palavras-chave, Estilo, Mood, Setor, Técnicas) opções que já existem. Para usar um valor novo, primeiro adicione a opção ao banco (atualizar a fonte de dados com `ALTER COLUMN "Palavras-chave" SET MULTI_SELECT(...)`, listando TODAS as opções que já existem, com suas cores, mais as novas; opção omitida é apagada). Disciplina e Tipo usam só a lista fixa.
- No plano gratuito do Notion, arquivos acima de 5 MB não sobem. Para PDFs grandes, registre o item com o link (Drive, Dropbox) e peça o PDF anexado na conversa quando for preciso lê-lo.
- Mostre ao designer a catalogação proposta antes de salvar quando forem vários itens de uma vez, ou quando houver dúvida sobre categorias.
