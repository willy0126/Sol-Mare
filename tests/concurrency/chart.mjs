// Common scale for every round. A missing measurement is never plotted as zero.
export function latencyChart(samples) {
  const max = Math.max(5000, ...samples.map((s) => s.p95));
  const width = (n) => Math.round((n * 500) / max);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 ${126 + samples.length * 40}" role="img">
<title>Preview · C02 회차별 p95와 단계별 목표 (ms)</title>
<rect width="100%" height="100%" fill="#f7f7f1" rx="12"/>
<g font-family="system-ui,sans-serif" fill="#163f40">
<text x="28" y="38" font-size="22" font-weight="600">SOL MARE   /   Preview C02</text>
<text x="28" y="70" font-size="15">동시 요청 · 회차</text>
<text x="180" y="70" font-size="15">p95 (ms)</text>
<text x="810" y="70" text-anchor="end" font-size="15">목표 (ms)</text>
${samples
  .map(
    ({ size, index, p95, limit }, i) => `<g transform="translate(0 ${98 + 40 * i})" font-size="16">
<text x="28" y="6">${size}명 · ${index}회</text>
<rect x="180" y="-7" height="14" width="${width(limit)}" rx="3" fill="#dde7e2"/>
<rect x="180" y="-7" height="14" width="${width(p95)}" rx="3" fill="${p95 <= limit ? '#16695e' : '#b2482d'}"/>
<text x="${190 + width(p95)}" y="6" font-weight="600">${p95}</text>
<path d="M${180 + width(limit)} -11v22" stroke="#ad702f" stroke-width="2"/>
<text x="810" y="6" text-anchor="end">${limit}</text></g>`,
  )
  .join('\n')}
</g></svg>`;
}
