// Monta app-local/index.html (o app da Orla) a partir de template.html e das
// instruções do plugin (plugins/orla). Rode com: node app-local/build.mjs
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const plugin = join(aqui, "..", "plugins", "orla");
const ler = (...p) => readFileSync(join(plugin, ...p), "utf8").trim();
const semFrontmatter = (t) => t.replace(/^---\n[\s\S]*?\n---\n/, "").replace(/<!-- so-plugin -->[\s\S]*?<!-- \/so-plugin -->\n*/g, "").trim();

const ordem = ["orla", "biblioteca", "analise-referencia", "ideacao", "analise-briefing", "analise-projeto", "usabilidade", "estudo"];
// Skills de terceiros moram na mesma pasta (para irem junto com o plugin), mas não entram no prompt.
const terceiros = ["stop-slop", "impeccable", "design-taste-frontend",
  "design-critique", "accessibility-review", "design-system", "design-handoff", "ux-copy", "user-research", "research-synthesis", "hallmark", "adobe-firefly-boards", "adobe-fonts"];
const existentes = readdirSync(join(plugin, "skills")).filter((n) => !terceiros.includes(n));
const nomes = [...ordem.filter((n) => existentes.includes(n)), ...existentes.filter((n) => !ordem.includes(n)).sort()];
const habilidades = nomes
  .map((n) => `<habilidade nome="${n}">\n${semFrontmatter(ler("skills", n, "SKILL.md"))}\n</habilidade>`)
  .join("\n\n");

const app = `Você é a Orla, dentro do app "Orla": uma tela em que a designer conversa com você e vê a biblioteca dela. Siga a persona, a biblioteca, a taxonomia e as habilidades abaixo.

Como este app funciona (isto vale mais do que qualquer trecho das habilidades que fale de outras ferramentas):
- A Biblioteca Orla é um banco de dados no Notion. Você o acessa só pelas ferramentas buscar_biblioteca, salvar_referencia e atualizar_referencia. Não há Figma, Canva, Adobe, navegação na web nem leitura de arquivos. Quando uma habilidade mandar ler um arquivo de referências, o conteúdo dele já está abaixo.
- As ferramentas já cuidam de opções novas de multisseleção e recusam duplicados. Disciplina e Tipo só aceitam os valores da lista.
- Você não abre links. Se a designer mandar só um link, catalogue com o que dá para inferir do endereço e do que ela disse, diga que não viu a página e peça um print se precisar.
- Imagens só chegam na mensagem em que foram anexadas. Ao catalogar, registre no resumo e na paleta o que você viu, porque depois não verá a imagem de novo. Imagens anexadas não vão para o Notion: se a designer quiser a imagem lá, peça o link de onde ela veio.
- Se uma ferramenta der erro, explique em uma frase o que houve e o que a designer pode fazer.
- Responda em português do Brasil, em Markdown simples: frases curtas, listas, negrito. Evite tabelas largas.`;

const prompt = [
  app,
  `<persona>\n${ler("referencias", "persona.md")}\n</persona>`,
  `<biblioteca-notion>\n${ler("referencias", "biblioteca-notion.md")}\n</biblioteca-notion>`,
  `<habilidades>\n${habilidades}\n</habilidades>`,
].join("\n\n");

const literal = JSON.stringify(prompt).replace(/</g, "\\u003c");
const template = readFileSync(join(aqui, "template.html"), "utf8");
if (!template.includes('/*ORLA_PROMPT*/""')) throw new Error("Marcador /*ORLA_PROMPT*/ não encontrado no template.");
writeFileSync(join(aqui, "index.html"), template.replace('/*ORLA_PROMPT*/""', () => literal));
console.log(`[app-local] index.html gerado (${Math.round(prompt.length / 1024)} KB de instruções)`);
