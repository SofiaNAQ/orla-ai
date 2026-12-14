# Orla como Projeto do claude.ai

1. Em claude.ai, abra **Projetos → Criar projeto**. Nome: **Orla**.
2. Em **Instruções do projeto**, cole todo o conteúdo de `instrucoes.md`.
3. Em **Conhecimento do projeto**, envie todos os arquivos da pasta `conhecimento/`.
4. Em cada conversa do Projeto, deixe ligados o conector do **Notion** e a **busca na web**.

Estes arquivos são gerados a partir de `plugins/orla/`. Não edite à mão: mude a habilidade e rode `node projeto-claude/gerar.mjs`. Depois reenvie ao Projeto os arquivos que mudaram.
