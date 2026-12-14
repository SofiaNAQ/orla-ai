// Gera lib/orla/prompt.generated.ts a partir do plugin (plugins/orla).
// Assim a Orla do app e a Orla do plugin usam as mesmas instruções.
// Rode com: npm run prompt
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const plugin = join(aqui, "..", "..", "plugins", "orla");
const destino = join(aqui, "..", "lib", "orla", "prompt.generated.ts");

if (!existsSync(plugin)) {
  console.warn(`[gerar-prompt] ${plugin} não encontrado; mantendo o prompt já gerado.`);
  process.exit(0);
}

const semFrontmatter = (texto) => texto.replace(/^---\n[\s\S]*?\n---\n/, "").replace(/<!-- so-plugin -->[\s\S]*?<!-- \/so-plugin -->\n*/g, "").trim();

const persona = readFileSync(join(plugin, "referencias", "persona.md"), "utf8").trim();
const bibliotecaDoc = readFileSync(join(plugin, "referencias", "biblioteca-notion.md"), "utf8");
const taxonomia = bibliotecaDoc.slice(bibliotecaDoc.indexOf("## Taxonomia"), bibliotecaDoc.indexOf("## Regras ao salvar")).trim();

// "orla" é a porta de entrada; as demais viram seções do prompt.
const ordem = ["orla", "biblioteca", "analise-referencia", "ideacao", "analise-briefing", "analise-projeto", "usabilidade", "estudo"];
// Skills de terceiros moram na mesma pasta (para irem junto com o plugin), mas não entram no prompt.
const terceiros = ["stop-slop", "impeccable", "design-taste-frontend",
  "design-critique", "accessibility-review", "design-system", "design-handoff", "ux-copy", "user-research", "research-synthesis", "hallmark", "adobe-firefly-boards", "adobe-fonts"];
const existentes = readdirSync(join(plugin, "skills")).filter((n) => !terceiros.includes(n));
const nomes = [...ordem.filter((n) => existentes.includes(n)), ...existentes.filter((n) => !ordem.includes(n)).sort()];

const habilidades = nomes
  .map((nome) => {
    const corpo = semFrontmatter(readFileSync(join(plugin, "skills", nome, "SKILL.md"), "utf8"));
    return `<habilidade nome="${nome}">\n${corpo}\n</habilidade>`;
  })
  .join("\n\n");

const conteudo = `// ARQUIVO GERADO por scripts/gerar-prompt.mjs a partir de plugins/orla. Não edite à mão.
export const PERSONA = ${JSON.stringify(persona)};
export const TAXONOMIA = ${JSON.stringify(taxonomia)};
export const HABILIDADES = ${JSON.stringify(habilidades)};
`;

writeFileSync(destino, conteudo);
console.log(`[gerar-prompt] ${nomes.length} habilidades -> ${destino}`);
