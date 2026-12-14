# Projetos (Notion)

Um item por projeto ou cliente, no banco **"Projetos"** da página "Orla AI" (data source `collection://436ce326-d66f-8198-a9f9-000b7e42e2f6`). É onde fica tudo de um trabalho, para o designer retomar e achar depois.

## Propriedades

| Propriedade | Tipo | Uso |
|---|---|---|
| Projeto | título | "Cliente — o que é". Ex.: "Padaria Trigo — identidade visual" |
| Cliente | texto | Nome do cliente ou da marca |
| Etapa | seleção | Briefing, Ideação, Produção, Revisão, Entregue, Pausado |
| Disciplina | multisseleção (lista fixa) | Identidade visual, Editorial, Embalagem, Digital/UI, Motion, Ilustração, Campanha, Sinalização, Outro |
| Entregáveis | texto | Lista curta |
| Prazo | data | Só se o designer disser |
| Próximo passo | texto | Uma frase: o que fazer agora |
| Resumo da Orla | texto | O projeto em 2 linhas |
| Referências | relação com a Biblioteca Orla | Itens da Biblioteca usados no projeto |

## Corpo da página

```
## Briefing
Resumo da análise: objetivo, público, entregáveis, restrições, tom.

## Perguntas ao cliente
- [ ] Pergunta (marque e anote a resposta quando vier)

## Caminhos criativos
Um bloco por caminho: nome, conceito, tradução visual, referências, riscos.

## Decisões
- data — decisão — por quê (mais recente primeiro)

## Feedback do cliente
- data — o que o cliente disse — o que muda

## Histórico
- data — o que aconteceu (mais recente primeiro)
```

## Regras

- Dados do cliente: não guarde valores, contratos, telefones ou e-mails pessoais sem o designer pedir.
- Ao mudar de etapa, atualize Etapa, Próximo passo e uma linha no Histórico.
- Decisão é do designer: registre o que ele decidiu, não o que a Orla sugeriu.
- Ao usar uma referência da Biblioteca no projeto, ligue-a em "Referências".
