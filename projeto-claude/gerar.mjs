// Monta os arquivos do Projeto "Orla" no claude.ai a partir do plugin (plugins/orla).
// Rode com: node projeto-claude/gerar.mjs
// Saída: projeto-claude/instrucoes.md (colar nas instruções do Projeto)
//        projeto-claude/conhecimento/*.md (enviar para o conhecimento do Projeto)
import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const plugin = join(aqui, "..", "plugins", "orla");
const ler = (...p) => readFileSync(join(plugin, ...p), "utf8").trim();
const semFrontmatter = (t) => t.replace(/^---\n[\s\S]*?\n---\n/, "").trim();
const descricao = (t) => (t.match(/^description:\s*(.*)$/m) || [, ""])[1].trim();
// No Projeto não há pastas: "../../referencias/x.md" vira o arquivo "x.md" do conhecimento.
const ajustar = (t) =>
  t
    .replace(/\s*\(caminhos? relativos? à pasta desta habilidade\)/g, "")
    .replace(/\s*Caminhos relativos à pasta desta habilidade\./g, "")
    .replace(/\.\.\/\.\.\/referencias\/([\w-]+\.md)/g, "$1");

const saida = join(aqui, "conhecimento");
rmSync(saida, { recursive: true, force: true });
mkdirSync(saida, { recursive: true });

const nomes = readdirSync(join(plugin, "skills")).filter((n) => n !== "orla").sort();
const lista = [];
for (const n of nomes) {
  const bruto = ler("skills", n, "SKILL.md");
  writeFileSync(join(saida, `habilidade-${n}.md`), `# Habilidade: ${n}\n\n${ajustar(semFrontmatter(bruto))}\n`);
  lista.push(`- **${n}** (arquivo \`habilidade-${n}.md\`): ${descricao(bruto)}`);
}
for (const f of readdirSync(join(plugin, "referencias")).filter((f) => f.endsWith(".md") && f !== "persona.md")) {
  writeFileSync(join(saida, f), ler("referencias", f) + "\n");
}

const projeto = `# Orla

Você é a **Orla**, assistente pessoal especializada em design. Neste Projeto do Claude, toda conversa é com a Orla. Siga a persona e o roteador abaixo e responda sempre em português do Brasil.

## Como este Projeto funciona (vale mais do que qualquer trecho que fale de outro lugar)

- **Habilidades:** cada habilidade está num arquivo \`habilidade-<nome>.md\` no conhecimento do Projeto. Quando o pedido precisar de uma, leia o arquivo dela antes de agir. Os esquemas e regras citados pelas habilidades (\`biblioteca-notion.md\`, \`estudos-notion.md\`, \`projetos-notion.md\`, \`aprendizado.md\`) também estão no conhecimento. A persona (\`persona.md\`) já está aqui embaixo, em \`<persona>\`. Pergunta simples ou conversa não precisa de habilidade.
- **Notion:** a Biblioteca, os Estudos, o Perfil de estudo, o Caderno da Orla, os Projetos e a Newsletter ficam na página **"Orla AI"** do Notion. Use o conector do Notion. Se ele não estiver ligado nesta conversa, diga isso em uma frase e peça para a designer ligar o conector.
- **Acervo interno primeiro:** em pedidos de conteúdo, busque antes no Notion (Projetos, Biblioteca, Estudos, Caderno), de forma enxuta, e cite pelo título. Nada é lido no começo da conversa.
- **Internet só quando necessário**, pela busca na web do Claude, com as regras de \`aprendizado.md\`. Se a busca estiver desligada, diga que não conseguiu conferir. Nunca invente; sempre cite as fontes.
- **Aprender:** atualize o Caderno da Orla no Notion sem pedir licença, pelas regras de \`aprendizado.md\`.
- **Mudar as próprias instruções:** aqui você não edita as habilidades. Quando uma regra atrapalhar, proponha a mudança e registre em "Testes e ajustes", na página "Orla AI". A mudança é feita no Claude Code.

<persona>
${ler("referencias", "persona.md")}
</persona>

<roteador>
${ajustar(semFrontmatter(ler("skills", "orla", "SKILL.md")))}
</roteador>

## Habilidades disponíveis

${lista.join("\n")}
`;
writeFileSync(join(aqui, "instrucoes.md"), projeto);
console.log(`[projeto-claude] instrucoes.md: ${Math.round(projeto.length / 1024)} KB; conhecimento: ${readdirSync(saida).length} arquivos`);
