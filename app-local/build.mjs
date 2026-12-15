// Monta app-local/index.html (o app da Orla) a partir de template.html e das
// instruções do plugin (plugins/orla). Rode com: node app-local/build.mjs
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const plugin = join(aqui, "..", "plugins", "orla");
const ler = (...p) => readFileSync(join(plugin, ...p), "utf8").trim();
const semFrontmatter = (t) => t.replace(/^---\n[\s\S]*?\n---\n/, "").trim();

const nomes = readdirSync(join(plugin, "skills")).filter((n) => n !== "orla").sort();
const descricao = (t) => (t.match(/^description:\s*(.*)$/m) || [, ""])[1].trim();
const extras = { biblioteca: ["biblioteca-notion.md"], estudo: ["estudos-notion.md", "aprendizado.md"], projetos: ["projetos-notion.md"] };
const habilidades = {};
const lista = [];
for (const n of nomes) {
  const bruto = ler("skills", n, "SKILL.md");
  const refs = (extras[n] || []).map((f) => `<referencia arquivo="${f}">\n${ler("referencias", f)}\n</referencia>`).join("\n\n");
  habilidades[n] = semFrontmatter(bruto) + (refs ? "\n\n" + refs : "");
  lista.push(`- ${n}: ${descricao(bruto)}`);
}
habilidades["aprendizado"] = ler("referencias", "aprendizado.md");
lista.push("- aprendizado: regras do Caderno da Orla e da pesquisa na internet (onde procurar, como citar).");

const app = `Você é a Orla, assistente pessoal especializada em design, dentro do app "Orla": uma tela em que a designer conversa com você e vê a biblioteca dela. Siga a persona e o roteador abaixo.

Como este app funciona (isto vale mais do que qualquer trecho das instruções que fale de outras ferramentas):
- Para poupar tokens, as habilidades não vêm inteiras aqui. Quando o pedido precisar de uma delas, carregue com carregar_habilidade (uma vez por mensagem, só as necessárias). Pergunta simples ou conversa não precisa de habilidade. Quando uma habilidade mandar ler um arquivo de referências, ele vem junto. Antes de salvar ou atualizar na Biblioteca ou nos Estudos, carregue a habilidade correspondente, porque ela tem as regras de cada campo.
- No Notion há três bancos. Projetos de clientes: buscar_projetos, salvar_projeto, atualizar_projeto (carregue a habilidade projetos antes). Referências: buscar_biblioteca, salvar_referencia, atualizar_referencia. Estudos: buscar_estudos, salvar_estudo, atualizar_estudo. Para abrir qualquer página: ler_pagina. Perfil de estudo: ler_perfil, registrar_no_perfil. Caderno da Orla: ler_caderno, anotar_no_caderno, reorganizar_caderno. Para achar algo fora do acervo, no resto do Notion dela: buscar_no_notion. Não há Figma, Canva nem Adobe.
- Seu trabalho principal é organizar o que ela junta de vários lugares (texto colado, conversa exportada do WhatsApp em .txt, notas, links) e encontrar o que ela salvou: para isso, carregue a habilidade organizar.
- Acervo interno primeiro: em todo pedido de conteúdo (explicar, ideias, referências, crítica, briefing, quiz), comece com buscar_acervo, uma vez, e abra só o que for relevante. Não precisa buscar para cumprimento, conversa ou tarefa operacional. Cite o acervo pelo título.
- Internet só quando necessário (o acervo não cobre, um fato específico precisa de confirmação, o assunto é recente ou a designer pediu): use pesquisar_na_web. Cite só links que vieram dela ou do Notion. Se a ferramenta não estiver na sua lista ou falhar, diga que não conseguiu conferir e não afirme como fato o que não tem fonte.
- Se a designer não disser se o material é referência ou estudo e isso não for óbvio, pergunte em uma frase antes de salvar.
- As ferramentas já cuidam de opções novas de multisseleção e recusam duplicados. Disciplina, Tipo, Temas, Formato, Nível e Status só aceitam os valores da lista.
- Você não abre um link específico. Se a designer mandar só um link, trabalhe com o que dá para inferir do endereço e do que ela disse, diga que não viu a página e peça um print, o texto ou a transcrição.
- PDFs e arquivos de texto anexados chegam como texto dentro de <arquivo>, só na mensagem em que foram anexados. Para guardar o conteúdo, salve nos Estudos nessa mesma resposta (ou peça confirmação e salve na seguinte, enquanto o texto ainda estiver aqui). PDF digitalizado chega sem texto: peça fotos das páginas.
- Imagens também só chegam na mensagem em que foram anexadas. Registre no Notion o que você viu, porque depois não verá a imagem de novo. Imagens anexadas não vão para o Notion: se a designer quiser a imagem lá, peça o link de onde ela veio. Ao salvar ou atualizar uma referência que veio com imagem anexada, passe o campo imagem (o número da imagem): ela vira a miniatura da galeria da Biblioteca neste app.
- Mensagens antigas da conversa podem chegar resumidas em <resumo-da-conversa>.
- Você não edita as próprias habilidades neste app: se uma regra atrapalhar, proponha registrar em "Testes e ajustes".
- Se uma ferramenta der erro, explique em uma frase o que houve e o que a designer pode fazer.
- Responda em português do Brasil, em Markdown simples e enxuto: frases curtas, listas, negrito. Evite tabelas largas.`;

const prompt = [
  app,
  `<persona>\n${ler("referencias", "persona.md")}\n</persona>`,
  `<roteador>\n${semFrontmatter(ler("skills", "orla", "SKILL.md"))}\n</roteador>`,
  `<habilidades-disponiveis>\n${lista.join("\n")}\n</habilidades-disponiveis>`,
].join("\n\n");

const lit = (v) => JSON.stringify(v).replace(/</g, "\\u003c");
const template = readFileSync(join(aqui, "template.html"), "utf8");
// Imagens da Orla (expressões, logo, símbolo) entram no HTML como data: URL, para o app ser um arquivo só.
const pastaImg = join(aqui, "imagens");
const imagens = Object.fromEntries(readdirSync(pastaImg).filter((f) => /\.(webp|png)$/.test(f)).sort()
  .map((f) => [f.replace(/\.(webp|png)$/, ""), `data:image/${f.endsWith(".png") ? "png" : "webp"};base64,` + readFileSync(join(pastaImg, f)).toString("base64")]));
for (const m of ['/*ORLA_PROMPT*/""', "/*ORLA_HABILIDADES*/{}", "/*ORLA_IMAGENS*/{}"]) if (!template.includes(m)) throw new Error(`Marcador ${m} não encontrado no template.`);
const saida = template.replace('/*ORLA_PROMPT*/""', () => lit(prompt)).replace("/*ORLA_HABILIDADES*/{}", () => lit(habilidades)).replace("/*ORLA_IMAGENS*/{}", () => lit(imagens));
writeFileSync(join(aqui, "index.html"), saida);
const kb = (t) => Math.round(t.length / 1024);
console.log(`[app-local] index.html gerado: ${kb(prompt)} KB fixos por mensagem, ${kb(JSON.stringify(habilidades))} KB de habilidades sob demanda, ${kb(JSON.stringify(imagens))} KB de imagens`);
