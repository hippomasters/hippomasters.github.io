/* Shared sample data for the three design directions. Figures are the measured results; the transcript is a sample meeting. */
window.D = {
  AQ: {
    DUR: 1450,
    SP: ['Speaker A', 'Speaker B', 'Speaker C'],
    T: [
      [0, 95, 0, 'Let us start with the status of the new export feature.'],
      [96, 240, 1, 'Export is done on my side. Two edge cases are still open.'],
      [241, 380, 2, 'Budget review sits with me. I will send numbers on Thursday.'],
      [381, 520, 0, 'Good. Who is covering the test environment this sprint?'],
      [521, 700, 1, 'I can take the test environment until the release.'],
      [701, 900, 2, 'Support asked about the migration guide. It needs a rewrite.'],
      [901, 1040, 0, 'Then the release goes to the Monday after QA signs off.'],
      [1041, 1200, 1, 'QA needs two days with the final build.'],
      [1201, 1340, 2, 'I will review the guide before the release.'],
      [1341, 1450, 0, 'That covers everything. Thanks all.']
    ],
    Q: [
      { q: 'Who owns the budget review?', hits: [2, 5, 8, 0, 3], cite: 2, a: 'Speaker C owns the budget review and will send the numbers on Thursday.' },
      { q: 'When does the release go out?', hits: [6, 7, 4, 8, 3], cite: 6, a: 'The release goes out the Monday after QA signs off.' },
      { q: 'What price did the vendor quote?', hits: [2, 5, 7, 3, 1], cite: -1, a: 'The recording does not say.' }
    ]
  },
  PD: {
    M: [
      { bits: 16, name: 'BF16', gb: 1.92, overall: 96.38, sub: [96.83, 94.84, 97.45, 87.29], sec: 6.39, ph: 563, delta: '' },
      { bits: 8, name: 'W8A16', gb: 1.53, overall: 96.34, sub: [96.75, 94.86, 97.42, 87.23], sec: 5.58, ph: 645, delta: '−20%' },
      { bits: 4, name: 'W4A16', gb: 1.33, overall: 93.74, sub: [96.03, 91.54, 93.65, 86.97], sec: 5.34, ph: 674, delta: '−31%' }
    ],
    SUBN: ['Text', 'Tables', 'Formulas', 'Reading order'],
    R: [
      { id: 'title', x: 16, y: 16, w: 150, h: 26, type: 'Title', md: '# Document title', lines: [[24, 24, 130, 10]] },
      { id: 'p1', x: 16, y: 54, w: 268, h: 76, type: 'Text', md: 'Paragraph text, read line by line.', lines: [[24, 64, 252], [24, 80, 244], [24, 96, 252], [24, 112, 160]] },
      { id: 'tab', x: 16, y: 142, w: 268, h: 92, type: 'Table', md: '| Item | Quantity |\n|------|----------|\n| Row 1 |          |\n| Row 2 |          |', table: true },
      { id: 'p2', x: 16, y: 246, w: 268, h: 52, type: 'Text', md: 'More paragraph text.', lines: [[24, 256, 252], [24, 272, 230], [24, 288, 120]] },
      { id: 'eq', x: 78, y: 312, w: 144, h: 44, type: 'Formula', md: '$$ E = mc^2 $$', lines: [[96, 328, 108]] }
    ]
  },
  fmt: function (s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); },
  reduced: function () { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; },
  rnd: function (i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); },
  tween: function (el, to, dec) {
    var from = parseFloat(el.textContent) || to, st = performance.now(), tok = (el._t = (el._t || 0) + 1);
    if (D.reduced() || from === to) { el.textContent = to.toFixed(dec); return; }
    (function s() { if (el._t !== tok) return; var p = Math.max(0, Math.min(1, (performance.now() - st) / 600)), e = 1 - Math.pow(1 - p, 3); el.textContent = (from + (to - from) * e).toFixed(dec); if (p < 1) requestAnimationFrame(s); })();
    setTimeout(function () { if (el._t === tok) el.textContent = to.toFixed(dec); }, 700);
  }
};
