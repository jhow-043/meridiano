---
title: "Legenda cartográfica"
tags:
  - "2027"
  - planejamento
---

[Atlas](index.md)

# Legenda cartográfica

## Convenções

| Conceito | Função |
|---|---|
| Atlas | Visão geral e ponto de partida |
| Coordenadas | Princípios, objetivos e prioridades |
| Territórios | Áreas da vida |
| Rotas | Planos e trajetórias de aprendizado |
| Marcos | Conquistas e acontecimentos significativos |
| Expedições | Projetos e experiências específicas |
| Diário de bordo | Registros mensais e reflexões |
| Carta de Progresso | Consolidação automática dos registros mensais públicos |
| Horizontes | Aspirações de longo prazo |

## Fonte dos registros

O mês em que a atividade é concluída é o mês em que ela será registrada. Os territórios definem objetivos e direcionamento; o diário de bordo registra execução e conclusões. Assim o mesmo fato não precisa ser mantido em dois lugares.

| Status | Significado |
|---|---|
| A definir | Ainda não escolhido |
| Planejado | Escolhido, mas não iniciado |
| Em andamento | Iniciado |
| Concluído | Finalizado |
| Pausado | Interrompido temporariamente |
| Abandonado | Não será continuado |

## Registro para a Carta de Progresso

A carta usa somente os 12 diários de bordo públicos. Não preencher seus números manualmente.

- Livro obrigatório: marcar a caixa de conclusão, preencher o título e a data real em `AAAA-MM-DD` ou `DD/MM/AAAA`.
- Obras extras: preencher tipo, título e data de conclusão na tabela do mês em que foram concluídas. Não repetir o livro obrigatório na tabela de extras.
- Um mês conta como cumprido se houver ao menos um livro concluído e registrado nele, obrigatório ou extra. Nenhum livro compensa outro mês.
- Datas inválidas ou fora do mês não entram na consolidação. Duplicatas exatas de tipo, título e data no mesmo mês são ignoradas.
- Estudos: preencher os totais numéricos de horas (por exemplo, `4,5` ou `4.5`), sem sufixos como "h"; manter uma linha por área.
- Treino: preencher o número inteiro de sessões realizadas, incluindo calistenia e mobilidade.
- Campos vazios permanecem sem registro. O script exibe avisos para entradas inválidas.
- Preservar os títulos das seções, nomes das áreas e tipos de obras usados nos diários.

O GitHub Actions recalcula a carta antes de publicar o Quartz. Para atualizar o painel no Obsidian, executar `node scripts/gerar-progresso.mjs` na raiz do repositório.

## Revisão

- Semanal: escolher próximos passos, reservar tempo e observar disponibilidade.
- Mensal: registrar livro, obras, estudos e aprendizados; verificar o compromisso mensal.
- Trimestral: ajustar objetivos propostos e prioridades.
- Anual: refletir sobre o que o ano representou, além dos números.

## Critérios culturais

- Livro: concluído integralmente dentro do mês contabilizado.
- Jogo: objetivo de conclusão definido por mim, sem exigir 100% das conquistas.
- Filme: assistido integralmente.
- Série/anime: temporada ou obra definida, identificada no registro.
- Mangá: volume, arco ou obra integral concluída, com identificação do recorte; não substitui o livro obrigatório do mês.
- Revisita: registrar a experiência sem tratá-la como primeiro contato.
- Álbum: audição integral; singles registrados à parte se houver interesse.

O acervo cultural e as análises definitivas podem seguir para o pour-soi. Este vault acompanha o processo e o ano.
