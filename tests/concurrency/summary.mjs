import { latencyChart } from './chart.mjs';
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { limits } from './cases.mjs';
export function summarize(dir, run, revision, plan, preview) {
  const prefix = dir + '/' + run;
  const columns = [
    '사례',
    '동시/순차 요청 수',
    '회차',
    '200',
    '마감',
    '변경 거부',
    'DB 확정',
    'p95(ms)',
    '확정 응답(ms)',
    '최대(ms)',
    '복구',
    '판정',
  ];
  const rows = [];
  const graph = [];
  for (const [code, size, count] of plan)
    for (let i = 1; i <= count; i++) {
      const path = prefix + '-' + code + '-' + size + '-' + i + '.json';
      const r = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
      const s = r?.stats;
      rows.push(
        [
          code,
          size,
          i,
          s?.confirmed.length,
          s?.soldOut,
          s?.changed,
          r?.db?.rows.length,
          s?.p95,
          s?.confirmed.join(', '),
          s?.max,
          r?.restored ? '완료' : '-',
          !r ? '미실행' : r.restored && r.passed ? 'PASS' : 'FAIL',
        ].map((x) => x ?? '-'),
      );
      if (preview && s?.p95) graph.push({ size, index: i, p95: s.p95, limit: limits[size] });
    }
  if (graph.length) writeFileSync(prefix + '.svg', latencyChart(graph));
  const title =
    'SOL MARE · ' +
    (preview ? 'Preview' : 'Local') +
    ' · ' +
    rows.filter((r) => r.at(-1) === 'PASS').length +
    '/' +
    rows.length +
    ' 통과';
  const info = new Date().toISOString() + ' · ' + revision;
  const md = [columns, columns.map(() => '---'), ...rows].map(
    (row) => '| ' + row.join(' | ') + ' |',
  );
  writeFileSync(prefix + '.md', ['# ' + title, '', info, '', ...md, ''].join('\n'));
  const table = [columns, ...rows]
    .map((row, i) => {
      const cell = i ? 'td' : 'th';
      return '<tr>' + row.map((v) => '<' + cell + '>' + v + '</' + cell + '>').join('') + '</tr>';
    })
    .join('\n');
  writeFileSync(
    prefix + '.html',
    `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>body{font:15px system-ui;color:#143e40;max-width:1150px;margin:4% auto;padding:1rem}table{width:100%;border-collapse:collapse}div{overflow:auto}th,td{padding:.55rem;text-align:right;border-bottom:1px solid #cadbd6;white-space:nowrap}th{background:#edf5f3}svg{width:100%;max-width:840px}</style>
<h1>${title}</h1><p>${info}</p>${graph.length ? latencyChart(graph) : ''}<div><table>${table}</table></div></html>`,
  );
  console.log(title, prefix + '.html');
}
