/** Começos de conversa usados na página inicial (/chat?p=<chave>). */
export const ATALHOS = {
  briefing: {
    titulo: "Analisar um briefing",
    descricao: "Objetivos, lacunas e perguntas prontas para o cliente.",
    texto: "Quero analisar um briefing. Vou colar o texto (ou anexar o arquivo) aqui:\n\n",
  },
  ideias: {
    titulo: "Gerar ideias",
    descricao: "Brainstorm guiado até chegar a caminhos criativos.",
    texto: "Preciso de ideias para um projeto. O projeto é ",
  },
  critica: {
    titulo: "Revisar meu projeto",
    descricao: "Crítica honesta de conceito e execução.",
    texto: "Quero uma crítica do meu projeto. Vou anexar as imagens. O objetivo da peça é ",
  },
  usabilidade: {
    titulo: "Avaliar usabilidade",
    descricao: "Heurísticas, acessibilidade e prioridades.",
    texto: "Avalia a usabilidade desta tela (vou anexar). O usuário é ___ e a tarefa dele é ___.",
  },
  quiz: {
    titulo: "Fazer um quiz",
    descricao: "Perguntas uma a uma, com correção explicada.",
    texto: "Me faz um quiz de 5 perguntas sobre ",
  },
  estudar: {
    titulo: "Estudar um material",
    descricao: "Resumo de livro ou PDF com perguntas para fixar.",
    texto: "Quero estudar este material (vou anexar o PDF). Resume as ideias centrais e depois me faz perguntas.",
  },
} as const;

export type ChaveAtalho = keyof typeof ATALHOS;
