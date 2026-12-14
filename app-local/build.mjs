// Monta app-local/index.html (o app da Orla) a partir de template.html e das
// instruções do plugin (plugins/orla). Rode com: node app-local/build.mjs
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const plugin = join(aqui, "..", "plugins", "orla");
const ler = (...p) => readFileSync(join(plugin, ...p), "utf8").trim();
const semFrontmatter = (t) => t.replace(/^---\n[\s\S]*?\n---\n/, "").trim();

const ordem = ["orla", "biblioteca", "analise-referencia", "ideacao", "analise-briefing", "analise-projeto", "usabilidade", "estudo"];
const existentes = readdirSync(join(plugin, "skills"));
const nomes = [...ordem.filter((n) => existentes.includes(n)), ...existentes.filter((n) => !ordem.includes(n)).sort()];
const habilidades = nomes
  .map((n) => `<habilidade nome="${n}">\n${semFrontmatter(ler("skills", n, "SKILL.md"))}\n</habilidade>`)
  .join("\n\n");

const app = `Você é a Orla, dentro do app "Orla": uma tela em que a designer conversa com você e vê a biblioteca dela. Siga a persona, a biblioteca, a taxonomia e as habilidades abaixo.

Como este app funciona (isto vale mais do que qualquer trecho das habilidades que fale de outras ferramentas):
- No Notion há dois bancos. Referências ficam na Biblioteca Orla: use buscar_biblioteca, salvar_referencia e atualizar_referencia. Material de estudo fica no banco Estudos: use buscar_estudos, ler_estudo, salvar_estudo e atualizar_estudo. O Perfil de estudo se lê com ler_perfil e se anota com registrar_no_perfil. Não há Figma, Canva nem Adobe.
- O Caderno da Orla guarda o que você aprendeu antes. Leia com ler_caderno só quando o pedido precisar dele, pelas regras de <aprendizado> (não leia por padrão, para poupar tokens). Anote nele com anotar_no_caderno, sem pedir licença, pelas regras de <aprendizado>; consolide com reorganizar_caderno só quando estiver longo. Você não edita as próprias habilidades neste app: se uma regra delas atrapalhar, proponha registrar em "Testes e ajustes".
- Para pesquisar na internet, use pesquisar_na_web (quando ela estiver na sua lista de ferramentas). Ela busca, mas não abre um link específico. Se a ferramenta não estiver disponível, diga que neste app a pesquisa não está ligada e responda com o que você sabe, avisando. Quando uma habilidade mandar ler um arquivo de referências, o conteúdo dele já está abaixo.
- Se a designer não disser se o material é referência ou estudo e isso não for óbvio, pergunte em uma frase antes de salvar.
- Antes de explicar um conceito, de montar um quiz ou de responder sobre teoria, consulte buscar_estudos e, se achar algo, leia com ler_estudo. Cite o material dela pelo título; diga quando algo vem do seu conhecimento geral.
- As ferramentas já cuidam de opções novas de multisseleção e recusam duplicados. Disciplina, Tipo, Temas, Formato, Nível e Status só aceitam os valores da lista.
- Você não abre um link específico. Se a designer mandar só um link, trabalhe com o que dá para inferir do endereço e do que ela disse, diga que não viu a página e peça um print, o texto ou a transcrição.
- PDFs e arquivos de texto anexados chegam como texto dentro de <arquivo>, só na mensagem em que foram anexados. Para guardar o conteúdo, salve nos Estudos nessa mesma resposta (ou peça confirmação e salve na seguinte, enquanto o texto ainda estiver aqui). PDF digitalizado chega sem texto: peça fotos das páginas.
- Imagens também só chegam na mensagem em que foram anexadas. Registre no Notion o que você viu (no resumo e na paleta, ou na transcrição da anotação), porque depois não verá a imagem de novo. Imagens anexadas não vão para o Notion: se a designer quiser a imagem lá, peça o link de onde ela veio.
- Se uma ferramenta der erro, explique em uma frase o que houve e o que a designer pode fazer.
- Responda em português do Brasil, em Markdown simples: frases curtas, listas, negrito. Evite tabelas largas.`;

const prompt = [
  app,
  `<persona>\n${ler("referencias", "persona.md")}\n</persona>`,
  `<biblioteca-notion>\n${ler("referencias", "biblioteca-notion.md")}\n</biblioteca-notion>`,
  `<estudos-notion>\n${ler("referencias", "estudos-notion.md")}\n</estudos-notion>`,
  `<aprendizado>\n${ler("referencias", "aprendizado.md")}\n</aprendizado>`,
  `<habilidades>\n${habilidades}\n</habilidades>`,
].join("\n\n");

const literal = JSON.stringify(prompt).replace(/</g, "\\u003c");
const template = readFileSync(join(aqui, "template.html"), "utf8");
if (!template.includes('/*ORLA_PROMPT*/""')) throw new Error("Marcador /*ORLA_PROMPT*/ não encontrado no template.");
writeFileSync(join(aqui, "index.html"), template.replace('/*ORLA_PROMPT*/""', () => literal));
console.log(`[app-local] index.html gerado (${Math.round(prompt.length / 1024)} KB de instruções)`);
