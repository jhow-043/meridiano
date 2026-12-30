import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm, realpath } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MONTHS, parseMonth, render, generate } from './gerar-progresso.mjs';

function fixture({checked = false, title = 'Livro planejado', date = '—',
  culture = '| Livro extra | — | — | — |',
  technology = '—', philosophy = '—', english = '—', vestibular = '—', sessions = '—'} = {}) {
  return [
    '## Planejamento', '| Tecnologia | Arquitetura de computadores |',
    '## Livro obrigatório', '- [' + (checked ? 'x' : ' ') + '] Concluir pelo menos um livro neste mês',
    '- Título: ' + title, '- Data de conclusão: ' + date,
    '## Cultura — obras concluídas', '| Tipo | Obra | Conclusão | Análise opcional |', '|---|---|---|---|', culture,
    '## Estudos e projetos', '| Área | Tempo total (h) | Resultado ou reflexão |', '|---|---|---|',
    '| Tecnologia | ' + technology + ' | — |', '| Filosofia | ' + philosophy + ' | — |',
    '| Inglês | ' + english + ' | — |', '| Vestibular | ' + vestibular + ' | — |',
    '## Treino', 'Sessões realizadas: ' + sessions, '## Fechamento', '- Estado do mês: A iniciar',
  ].join('\n');
}

test('campos vazios e obras planejadas não contam', () => {
  const m = parseMonth(fixture(), 1);
  assert.equal(m.counts.Livro, 0);
  assert.equal(m.hours.Tecnologia, 0);
  assert.equal(m.sessions, 0);
  assert.deepEqual(m.warnings, []);
});

test('registra livro marcado, obras extras, horas decimais e sessões; aceita CRLF', () => {
  const m = parseMonth(fixture({
    checked: true, date: '15/01/2027',
    culture: '| Livro extra | Outro livro | 2027-01-19 | — |\n| Filme | Cinema \\| Paradiso | 2027-01-20 | — |\n| Álbum | Álbum | 21/01/2027 | — |',
    technology: '4,5', philosophy: '2.25', english: '2', vestibular: '3', sessions: '10',
  }).replace(/\n/g, '\r\n'), 1);
  assert.equal(m.counts.Livro, 2);
  assert.equal(m.counts.Filme, 1);
  assert.equal(m.counts.Álbum, 1);
  assert.deepEqual(m.hours, { Tecnologia: 4.5, Filosofia: 2.25, 'Inglês': 2, Vestibular: 3 });
  assert.equal(m.sessions, 10);
  assert.deepEqual(m.warnings, []);
});

test('ignora data de outro mês, data impossível, campo inválido e duplicata', () => {
  const m = parseMonth(fixture({
    checked: true, date: '2027-02-01',
    culture: '| Filme | A | 2027-01-32 | — |\n| Filme | B | 2027-01-20 | — |\n| Filme | B | 20/01/2027 | — |',
    technology: '-2', english: '2h', sessions: '1,5',
  }), 1);
  assert.equal(m.counts.Livro, 0);
  assert.equal(m.counts.Filme, 1);
  assert.equal(m.hours.Tecnologia, 0);
  assert.equal(m.hours.Inglês, 0);
  assert.equal(m.sessions, 0);
  assert.equal(m.warnings.length, 6);
});

test('livro extra concluído cumpre o mês, sem compensar mês seguinte', () => {
  const months = MONTHS.map((_, i) => parseMonth(fixture(i === 0 ? {
    culture: '| Livro extra | Primeiro | 2027-01-10 | — |\n| Livro extra | Segundo | 2027-01-20 | — |',
  } : {}), i + 1));
  const output = render(months);
  assert.match(output, /\*\*1 de 12 meses com leitura concluída\*\*/);
  assert.match(output, /Janeiro.*\*\*2 livros\*\* \*✓ Concluído\*/);
  assert.match(output, /Fevereiro.*\*\*0 livros\*\* \*○ Sem registro\*/);
  assert.match(output, /- Livros \*\*2\*\*/);
  assert.match(output, /- Calistenia e mobilidade \*\*0 sessões\*\*/);
});

test('gera arquivo determinístico usando apenas os diários públicos', async () => {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'meridiano-test-')));
  try {
    const diary = join(root, 'publico', 'diario-de-bordo');
    await mkdir(diary, { recursive: true });
    await mkdir(join(root, 'privado'));
    await writeFile(join(root, 'privado', '01-janeiro.md'), 'NÃO PUBLICAR');
    for (const [i, [, slug]] of MONTHS.entries()) {
      const path = join(diary, String(i + 1).padStart(2, '0') + '-' + slug + '.md');
      await writeFile(path, fixture(i === 0 ? {checked: true, date:'2027-01-10'} : {}));
    }
    await generate(root);
    const path = join(root, 'publico', 'carta-de-progresso.md');
    const a = await readFile(path, 'utf8');
    assert.match(a, /1 de 12 meses/);
    assert.doesNotMatch(a, /NÃO PUBLICAR/);
    await generate(root);
    assert.equal(await readFile(path, 'utf8'), a);
  } finally { await rm(root, { recursive: true, force: true }); }
});
