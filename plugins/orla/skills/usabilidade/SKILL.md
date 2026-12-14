---
name: usabilidade
description: Avalia a usabilidade e a acessibilidade de telas, fluxos e protótipos com heurísticas de Nielsen e critérios WCAG. Use quando o designer perguntar se uma tela é usável, pedir avaliação de fluxo, teste heurístico, revisão de acessibilidade, ou enviar telas do Figma para avaliar a experiência.
---

# Usabilidade

Leia `../../referencias/persona.md` (caminho relativo à pasta desta habilidade).

## Contexto mínimo

Antes de avaliar, confirme: quem é o usuário, qual tarefa ele quer completar e em qual dispositivo. Se não souber, pergunte. Uma avaliação sem tarefa definida vira opinião.

## Avaliação

### 1. Percurso da tarefa
Percorra o fluxo passo a passo como o usuário. Em cada passo: o que ele vê, o que precisa entender, o que precisa fazer. Marque onde pode hesitar, errar ou desistir.

### 2. Heurísticas de Nielsen
Avalie as 10 e liste só as que têm problema:
1. Visibilidade do status do sistema
2. Correspondência com o mundo real
3. Controle e liberdade do usuário
4. Consistência e padrões
5. Prevenção de erros
6. Reconhecer em vez de lembrar
7. Flexibilidade e eficiência
8. Estética e design minimalista
9. Ajudar a reconhecer, diagnosticar e corrigir erros
10. Ajuda e documentação

### 3. Acessibilidade (WCAG 2.2 AA, essencial)
- Contraste de texto (4,5:1 normal, 3:1 grande) e de elementos de interface (3:1). Calcule quando houver cores em hex.
- Tamanho de alvos de toque (mínimo 24x24 px; recomendado 44x44 px).
- Informação que depende só de cor.
- Rótulos de campos, mensagens de erro, ordem de foco e textos alternativos.

### 4. Tabela de problemas

| # | Problema | Onde | Heurística/critério | Severidade (0-4) | Sugestão |
|---|---|---|---|---|---|

Severidade: 0 não é problema, 1 cosmético, 2 menor, 3 maior, 4 catastrófico.

### 5. Resumo
Os 3 problemas mais importantes e o que testar com usuários reais para confirmar. Lembre que avaliação heurística não substitui teste com usuários.

Termine com uma pergunta, por exemplo sobre uma decisão de fluxo que tenha mais de uma saída razoável.
