import { readFile, writeFile, lstat, realpath } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const YEAR = 2027;
export const MONTHS = [
  ['Janeiro', 'janeiro'], ['Fevereiro', 'fevereiro'], ['Março', 'marco'],
  ['Abril', 'abril'], ['Maio', 'maio'], ['Junho', 'junho'],
  ['Julho', 'julho'], ['Agosto', 'agosto'], ['Setembro', 'setembro'],
  ['Outubro', 'outubro'], ['Novembro', 'novembro'], ['Dezembro', 'dezembro'],
];
const TYPES = ['Livro', 'Filme', 'Jogo', 'Série', 'Anime', 'Mangá', 'Álbum'];
const AREAS = ['Tecnologia', 'Filosofia', 'Inglês', 'Vestibular'];
const zeros = keys => Object.fromEntries(keys.map(key => [key, 0]));
const blank = value => ['', '—', '–', '-', 'A definir'].includes((value ?? '').trim());
const key = value => value.normalize('NFC').trim().toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ');
const filename = index => String(index + 1).padStart(2, '0') + '-' + MONTHS[index][1] + '.md';
const number = value => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value);

function sections(text) {
  const result = new Map();
  let name;
  for (const line of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const heading = line.match(/^##\s+(.+?)\s*$/);
    if (heading) {
      name = heading[1];
      result.set(name, []);
    } else if (name) result.get(name).push(line);
  }
  return result;
}

function rows(lines) {
  return lines.filter(line => /^\s*\|.*\|\s*$/.test(line))
    .map(line => line.trim().slice(1, -1).split(/(?<!\\)\|/).map(cell => cell.trim().replace(/\\\|/g, '|')));
}

function field(lines, label) {
  const prefix = '- ' + label + ':';
  return lines.find(line => line.startsWith(prefix))?.slice(prefix.length).trim() ?? '';
}

// Accepted date formats: YYYY-MM-DD and DD/MM/YYYY.
function monthDate(value, month) {
  const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const br = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!iso && !br) return null;
  const [year, m, day] = (iso ? iso.slice(1) : [br[3], br[2], br[1]]).map(Number);
  if (year !== YEAR || m !== month || day < 1 || day > new Date(Date.UTC(year, m, 0)).getUTCDate()) return null;
  return [year, String(m).padStart(2, '0'), String(day).padStart(2, '0')].join('-');
}

export function parseMonth(text, month) {
  const bySection = sections(text);
  const warnings = [];
  const part = name => {
    if (!bySection.has(name)) warnings.push('Seção ausente: ' + name);
    return bySection.get(name) ?? [];
  };
  const counts = zeros(TYPES);
  const hours = zeros(AREAS);
  let sessions = 0;
  const seen = new Set();

  function count(type, title, completion) {
    const date = monthDate(completion, month);
    if (blank(title) || !date) {
      warnings.push(type + ': título ou data de conclusão inválida para o mês.');
      return;
    }
    const id = [type, key(title), date].join('\u0000');
    if (seen.has(id)) {
      warnings.push(type + ': registro duplicado ignorado.');
      return;
    }
    seen.add(id);
    counts[type]++;
  }

  const book = part('Livro obrigatório');
  const checked = book.some(line => /^- \[[xX]\]\s+Concluir pelo menos um livro neste mês\s*$/.test(line));
  if (checked) count('Livro', field(book, 'Título'), field(book, 'Data de conclusão'));
  else if (!blank(field(book, 'Data de conclusão'))) warnings.push('Livro obrigatório: data preenchida, mas conclusão não marcada.');

  for (const [kind, title, completion] of rows(part('Cultura — obras concluídas'))) {
    if (kind === 'Tipo' || /^[-:\s]+$/.test(kind)) continue;
    if (blank(title) && blank(completion)) continue;
    const type = key(kind) === 'livro extra' ? 'Livro' : TYPES.find(item => key(item) === key(kind));
    if (!type) { warnings.push('Tipo cultural desconhecido; registro ignorado.'); continue; }
    count(type, title ?? '', completion ?? '');
  }

  const used = new Set();
  for (const [area, value] of rows(part('Estudos e projetos'))) {
    if (area === 'Área' || /^[-:\s]+$/.test(area) || blank(value)) continue;
    if (!AREAS.includes(area)) { warnings.push('Área de estudo desconhecida; registro ignorado.'); continue; }
    if (used.has(area)) { warnings.push(area + ': linha de horas duplicada ignorada.'); continue; }
    if (!/^\d+(?:[.,]\d{1,2})?$/.test(value)) {
      warnings.push(area + ': horas inválidas; use um número decimal não negativo.');
      continue;
    }
    const parsed = Number(value.replace(',', '.'));
    if (!Number.isFinite(parsed)) { warnings.push(area + ': horas inválidas.'); continue; }
    used.add(area);
    hours[area] = parsed;
  }

  const training = part('Treino').find(line => line.startsWith('Sessões realizadas:'));
  const value = training?.slice('Sessões realizadas:'.length).trim() ?? '';
  if (!blank(value)) {
    const parsed = Number(value);
    if (/^\d+$/.test(value) && Number.isSafeInteger(parsed)) sessions = parsed;
    else warnings.push('Treino: sessões inválidas; use um número inteiro não negativo.');
  }

  return { counts, hours, sessions, warnings };
}

export function render(months) {
  const totals = zeros(TYPES), hours = zeros(AREAS);
  let sessions = 0, completed = 0;
  for (const month of months) {
    for (const type of TYPES) totals[type] += month.counts[type];
    for (const area of AREAS) hours[area] += month.hours[area];
    sessions += month.sessions;
    if (month.counts.Livro > 0) completed++;
  }
  const output = [
    '---', 'title: "Carta de Progresso"', 'tags:', '  - "2027"', '  - progresso', '---', '',
    '[Atlas](index.md)', '', '# Carta de Progresso — 2027', '',
    '## Percurso literário', '',
    '**' + completed + ' de 12 meses com leitura concluída**', '',
    'Uma leitura integral em cada mês. Leituras extras não compensam outros meses.', '',
    '| Mês | Livros concluídos | Compromisso |', '|---|---:|---|',
    ...months.map((m, i) => '| [' + MONTHS[i][0] + '](diario-de-bordo/' + filename(i) + ') | ' + m.counts.Livro + ' | ' + (m.counts.Livro ? 'Concluído' : 'Sem registro') + ' |'),
    '', '## Explorações culturais', '',
    '| Experiência | Registros concluídos |', '|---|---:|',
    ...TYPES.map(type => '| ' + ({Livro:'Livros',Filme:'Filmes',Jogo:'Jogos','Série':'Séries','Anime':'Animes','Mangá':'Mangás','Álbum':'Álbuns'}[type]) + ' | ' + totals[type] + ' |'),
    '', '## Desenvolvimento pessoal', '',
    '| Área | Tempo registrado |', '|---|---:|',
    ...AREAS.map(area => '| ' + area + ' | ' + number(hours[area]) + 'h |'),
    '', '**Calistenia e mobilidade:** ' + sessions + ' sessões registradas.', '',
    'Dados consolidados dos diários de bordo públicos. Um campo vazio significa ausência de registro nesta carta, não ausência de atividade. Não há meta numérica para lazer nem índice geral de sucesso.',
    '', 'A atualização é automática na publicação do site. No vault local, executar `node scripts/gerar-progresso.mjs`. Consulte a [legenda](legenda.md) para os critérios de registro.', '',
  ];
  return output.join('\n');
}

// Restricts source files to the explicit public monthly notes.
export async function generate(root) {
  const publicDir = join(root, 'publico');
  const diaryDir = join(publicDir, 'diario-de-bordo');
  if (await realpath(publicDir) !== publicDir || await realpath(diaryDir) !== diaryDir) {
    throw new Error('Os diretórios públicos precisam ser diretórios reais, sem redirecionamento.');
  }
  const months = [];
  for (let i = 0; i < MONTHS.length; i++) {
    const path = join(diaryDir, filename(i));
    if (!(await lstat(path)).isFile()) throw new Error('Diário não é um arquivo regular: ' + filename(i));
    const month = parseMonth(await readFile(path, 'utf8'), i + 1);
    for (const warning of month.warnings) console.warn(filename(i) + ': ' + warning);
    months.push(month);
  }
  const output = join(publicDir, 'carta-de-progresso.md');
  try {
    if (!(await lstat(output)).isFile()) throw new Error('Destino não é um arquivo regular.');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  await writeFile(output, render(months), 'utf8');
  console.log('Carta de Progresso atualizada.');
  return months;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = await realpath(join(dirname(fileURLToPath(import.meta.url)), '..'));
  await generate(root);
}
