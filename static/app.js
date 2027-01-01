{
const $ = id => document.getElementById(id);

// A search that needs two rounds. [stage, title, text, log entry, loops back]
const steps = [
  ['plan', 'Round 1: plan', 'The query is analyzed first. It can be split into sub-questions, phrased in several ways, or rewritten. The result is a query plan: what to search for.', 'Query plan 1: the queries to run'],
  ['retrieve', 'Round 1: retrieve', 'One tool searches the keyword index and the vector database, then fuses both lists into a single candidate set.', 'Candidate set 1: both ranked lists, scores and the fused list'],
  ['evaluate', 'Round 1: evaluate', 'The candidates are judged on similarity, variety and how generic they are. Only the similarity score is an objective number; the LLM assesses the rest. Here the verdict is: not sufficient.', 'Evaluation report 1: not sufficient, and why', 1],
  ['plan', 'Round 2: plan again', 'The report says what was missing, so the queries are rewritten to close that gap.', 'Query plan 2: rewritten queries'],
  ['retrieve', 'Round 2: retrieve', 'The new queries run against both indexes, with the same caps on how many results may come back.', 'Candidate set 2: both ranked lists, scores and the fused list'],
  ['evaluate', 'Round 2: evaluate', 'This time the candidates are sufficient, so the loop ends. It would also end if the budget ran out, with the best candidates so far.', 'Evaluation report 2: sufficient, and why'],
  ['rerank', 'Finish: rerank', 'The top candidates are compared with each other as a list, and the final ranking goes to the user.', 'Final ranking']
];
const agents = { plan: 'The Planner agent does this and hands over a query plan.', retrieve: 'The Retriever agent does this. It also decides how many results to fetch and how to weight each search.', evaluate: 'The Evaluator agent does this and hands over an evaluation report.', rerank: 'The Reranking agent does this.' };
let at = 0, four = false;
const show = () => {
  const [s, t, d, , back] = steps[at];
  document.querySelectorAll('.st').forEach(e => e.classList.toggle('on', e.dataset.s === s));
  $('back').classList.toggle('on', !!back);
  $('flow').classList.toggle('four', four);
  $('who').textContent = four ? 'Four agents, one per step' : 'One agent does every step';
  $('t').textContent = t;
  $('d').textContent = d + (four ? ' ' + agents[s] : '');
  $('log').innerHTML = steps.slice(0, at + 1).map(x => `<li>${x[3]}</li>`).join('');
  $('next').disabled = at === steps.length - 1;
  $('m-one').setAttribute('aria-pressed', !four);
  $('m-four').setAttribute('aria-pressed', four);
};
$('next').onclick = () => { if (at < steps.length - 1) at++; show(); };
$('again').onclick = () => { at = 0; show(); };
$('m-one').onclick = () => { four = false; show(); };
$('m-four').onclick = () => { four = true; show(); };
show();

// Reciprocal rank fusion on made-up ranks: [name, BM25 rank, dense rank]
const docs = [['A', 1, 6], ['B', 4, 1], ['C', 2, 3], ['D', 3, 5], ['E', 6, 2], ['F', 5, 4]];
const fuse = () => {
  const w = $('w').value / 100, k = +$('k').value;
  $('wo').textContent = Math.round(w * 100) + '%';
  $('ko').textContent = k;
  $('rrf').tBodies[0].innerHTML = docs.map(([n, b, d]) => [n, b, d, w / (k + b) + (1 - w) / (k + d)]).sort((x, y) => y[3] - x[3])
    .map(([n, b, d, s], i) => `<tr><td>${i + 1}</td><td>Dataset ${n}</td><td>${b}</td><td>${d}</td><td>${s.toFixed(4)}</td></tr>`).join('');
};
$('w').oninput = $('k').oninput = fuse;
fuse();

// Table I
const names = { L: 'Low', M: 'Moderate', H: 'High' }, n = { L: 1, M: 2, H: 3 };
const lv = v => `<td class="${v}">${[1, 2, 3].map(i => `<i${i <= n[v] ? ' class="f"' : ''}></i>`).join('')}<span>${names[v]}</span></td>`;
$('lv').innerHTML = [['Easy to modify and test', 'M', 'H'], ['Governance and observability', 'M', 'H'], ['Performance for the cost', 'H', 'M'], ['Failure isolation', 'L', 'H'], ['Operational complexity (lower is better)', 'L', 'H']].map(r => `<tr><th>${r[0]}</th>${lv(r[1])}${lv(r[2])}</tr>`).join('');

// Table II
$('vs').innerHTML = [[1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [1, 1, 1, 0, 0], [1, 1, 1, 'One', 0], [1, 1, 1, 'One', 1], [1, 1, 1, 'Four', 0], [1, 1, 1, 'Four', 1]].map((r, i) => `<tr><th>V${i + 1}</th>${r.map(c => `<td>${c ? `<b>${c === 1 ? 'Yes' : c}</b>` : 'No'}</td>`).join('')}</tr>`).join('');

$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('bib').textContent); $('copy').textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('bib')); $('copy').textContent = 'Selected, press Ctrl+C'; }
  setTimeout(() => { $('copy').textContent = 'Copy BibTeX'; }, 2000);
};
}
