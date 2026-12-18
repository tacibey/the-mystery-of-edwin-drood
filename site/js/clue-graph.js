// The clue ledger, drawn as a ledger: one row per entry, the chapter that plants
// it on the left of the row, the chapter that pays it on the right, and the line
// between them. No force layout, nothing to overlap: a chart you can read at a
// glance and check against the tables below it.
//
// Colours come from CSS variables (see the page's style), so the chart follows
// the paper and the dark theme without being redrawn.

(async () => {
  const host = document.getElementById('clue-graph');
  if (!host || !window.d3) return;

  let data;
  try {
    data = await (await fetch('/data/clue-graph.json')).json();
  } catch (e) {
    host.textContent = 'The chart could not be loaded; the tables below carry the same entries.';
    return;
  }

  const panel = document.getElementById('clue-panel');
  const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100 };
  const toInt = (s) => {
    const m = String(s || '').toUpperCase().match(/[IVXLC]+/);
    if (!m) return null;
    let total = 0, prev = 0;
    for (const ch of [...m[0]].reverse()) {
      const v = ROMAN[ch] || 0;
      total += v < prev ? -v : v;
      prev = Math.max(prev, v);
    }
    return total;
  };

  const rows = data.nodes.map((n) => ({
    ...n, a: toInt(n.planted), b: toInt(n.paid),
    chapters: data.edges.filter((e) => e.from === n.id || e.to === n.id),
  }));
  const MAXCH = Math.max(57, ...rows.map((r) => Math.max(r.a || 0, r.b || 0)));
  rows.sort((x, y) => (x.a || 99) - (y.a || 99) || (x.b || 99) - (y.b || 99));

  const labelW = 190, pad = 18, rowH = 17, top = 46;
  const W = 760, H = top + rows.length * rowH + 26;
  const x = d3.scaleLinear().domain([1, MAXCH]).range([labelW + pad, W - pad]);

  const svg = d3.select(host).append('svg')
    .attr('viewBox', `0 0 ${W} ${H}`)
    .attr('role', 'img')
    .attr('aria-label', 'Each clue of The Mystery of Edwin Drood: the chapter that plants it, the chapter that pays it');

  // the chapter axis, and the line where Dickens stops
  const axis = svg.append('g').attr('class', 'gaxis');
  for (let c = 5; c <= MAXCH; c += 5) {
    axis.append('line').attr('x1', x(c)).attr('x2', x(c))
      .attr('y1', top - 12).attr('y2', H - 18);
    axis.append('text').attr('x', x(c)).attr('y', top - 18).attr('text-anchor', 'middle').text(c);
  }
  axis.append('line').attr('class', 'gcut')
    .attr('x1', x(23.5)).attr('x2', x(23.5)).attr('y1', top - 26).attr('y2', H - 14);
  axis.append('text').attr('class', 'gcutlabel').attr('x', x(23.5) - 6).attr('y', top - 30)
    .attr('text-anchor', 'end').text('Dickens stops here');
  axis.append('text').attr('class', 'gcutlabel').attr('x', x(23.5) + 6).attr('y', top - 30)
    .text('the completion');

  const row = svg.append('g').selectAll('g').data(rows).join('g')
    .attr('class', (d) => `grow grow--${d.status}`)
    .attr('transform', (d, i) => `translate(0,${top + i * rowH})`)
    .attr('tabindex', 0)
    .attr('role', 'button')
    .attr('aria-label', (d) => `${d.label}: planted ${d.planted || '-'}, paid ${d.paid || '-'}`);

  row.append('text').attr('class', 'growlabel').attr('x', labelW).attr('y', 4)
    .attr('text-anchor', 'end')
    .text((d) => (d.label.length > 30 ? d.label.slice(0, 29) + '\u2026' : d.label));

  row.append('line').attr('class', 'growline')
    .attr('x1', (d) => (d.a ? x(d.a) : labelW + pad))
    .attr('x2', (d) => (d.b ? x(d.b) : W - pad))
    .attr('y1', 0).attr('y2', 0);

  row.append('circle').attr('class', 'gdot gdot--a')
    .attr('cx', (d) => (d.a ? x(d.a) : labelW + pad)).attr('cy', 0).attr('r', 2.6);
  row.append('circle').attr('class', 'gdot gdot--b')
    .attr('cx', (d) => (d.b ? x(d.b) : W - pad)).attr('cy', 0).attr('r', 2.6);

  const show = (d) => {
    if (!panel) return;
    panel.innerHTML = '';
    const h = document.createElement('h4');
    h.textContent = d.label;
    const meta = document.createElement('p');
    meta.className = 'clue-meta';
    meta.textContent = `${d.kind} · planted ${d.planted || '-'} · paid ${d.paid || '-'} · ${d.status.replaceAll('-', ' ')}`;
    const ul = document.createElement('ul');
    for (const e of d.chapters) {
      const li = document.createElement('li');
      li.innerHTML = `<span class="clue-ch">${e.chapter}</span> ${e.from === d.id ? '→' : '←'} ${e.from === d.id ? e.to : e.from} <em>(${e.kind})</em>${e.note ? ' — ' + e.note : ''}`;
      ul.append(li);
    }
    panel.append(h, meta, ul);
  };
  const focus = (d) => {
    row.classed('dim', (r) => r !== d).classed('hot', (r) => r === d);
    show(d);
  };
  row.on('mouseenter', (ev, d) => focus(d));
  row.on('focus', (ev, d) => focus(d));
  row.on('click', (ev, d) => { ev.stopPropagation(); focus(d); });
  row.on('keydown', (ev, d) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); focus(d); } });
  svg.on('click', () => row.classed('dim', false).classed('hot', false));
})();
