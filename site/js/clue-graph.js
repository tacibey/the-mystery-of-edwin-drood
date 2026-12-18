// The clue ledger as a graph: every object, person, document and place that is
// planted and paid, with the chapter where each changes hands. D3, no build.
// The colours come from CSS variables (see the page's style), so the graph
// follows the paper and the dark theme without being redrawn.

(async () => {
  const host = document.getElementById('clue-graph');
  if (!host || !window.d3) return;

  let data;
  try {
    data = await (await fetch('/data/clue-graph.json')).json();
  } catch (e) {
    host.textContent = 'The graph could not be loaded; the table below carries the same entries.';
    return;
  }

  const panel = document.getElementById('clue-panel');
  const nodes = data.nodes.map((n) => ({ ...n }));
  const edges = data.edges.map((e) => ({ ...e }));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  for (const e of edges) {
    const a = byId.get(e.from), b = byId.get(e.to);
    if (a && b) { (a.out ||= []).push({ ...e, other: b }); (b.in ||= []).push({ ...e, other: a }); }
  }
  const degree = (n) => (n.in?.length || 0) + (n.out?.length || 0);

  const W = 900, H = 620;
  const zoomLayer = d3.select(host).append('svg')
    .attr('viewBox', `0 0 ${W} ${H}`)
    .attr('preserveAspectRatio', 'xMidYMid meet')
    .attr('role', 'img')
    .attr('aria-label', 'The clue ledger of The Mystery of Edwin Drood as a graph');
  const root = zoomLayer.append('g');

  zoomLayer.call(d3.zoom().scaleExtent([0.4, 4]).on('zoom', (ev) => root.attr('transform', ev.transform)));

  const defs = zoomLayer.append('defs');
  defs.append('marker')
    .attr('id', 'arrow').attr('viewBox', '0 -4 8 8').attr('refX', 12).attr('refY', 0)
    .attr('markerWidth', 5).attr('markerHeight', 5).attr('orient', 'auto')
    .append('path').attr('d', 'M0,-4L8,0L0,4').attr('class', 'arrowhead');

  const link = root.append('g').selectAll('line').data(edges).join('line')
    .attr('class', (d) => `gedge gedge--${d.kind}`)
    .attr('marker-end', 'url(#arrow)');

  const node = root.append('g').selectAll('g').data(nodes).join('g')
    .attr('class', (d) => `gnode gnode--${d.kind}`)
    .attr('data-status', (d) => d.status)
    .attr('tabindex', 0)
    .attr('role', 'button')
    .attr('aria-label', (d) => `${d.label}: planted ${d.planted}, paid ${d.paid}, ${d.status}`)
    .call(d3.drag()
      .on('start', (ev, d) => { if (!ev.active) sim.alphaTarget(0.25).restart(); d.fx = d.x; d.fy = d.y; })
      .on('drag', (ev, d) => { d.fx = ev.x; d.fy = ev.y; })
      .on('end', (ev, d) => { if (!ev.active) sim.alphaTarget(0); d.fx = null; d.fy = null; }));

  node.append('circle').attr('r', (d) => 6 + Math.sqrt(degree(d)) * 2.1);
  node.append('text')
    .attr('class', 'glabel')
    .attr('x', (d) => 8 + Math.sqrt(degree(d)) * 2.1)
    .attr('y', 3)
    .text((d) => (d.label.length > 26 ? d.label.slice(0, 25) + '…' : d.label));

  const showPanel = (d) => {
    if (!panel) return;
    const list = [...(d.out || []).map((e) => ({ ...e, dir: '→' })), ...(d.in || []).map((e) => ({ ...e, dir: '←' }))];
    panel.innerHTML = '';
    const h = document.createElement('h4');
    h.textContent = d.label;
    const meta = document.createElement('p');
    meta.className = 'clue-meta';
    meta.textContent = `${d.kind} · planted ${d.planted || '—'} · paid ${d.paid || '—'} · ${d.status.replaceAll('-', ' ')}`;
    const ul = document.createElement('ul');
    for (const e of list) {
      const li = document.createElement('li');
      li.innerHTML = `<span class="clue-ch">${e.chapter}</span> ${e.dir} ${e.other.label} <em>(${e.kind})</em> ${e.note ? '— ' + e.note : ''}`;
      ul.append(li);
    }
    panel.append(h, meta, ul);
  };

  const focusOn = (d) => {
    const near = new Set([d.id]);
    (d.out || []).forEach((e) => near.add(e.other.id));
    (d.in || []).forEach((e) => near.add(e.other.id));
    node.classed('dim', (n) => !near.has(n.id)).classed('hot', (n) => n.id === d.id);
    link.classed('dim', (e) => e.from !== d.id && e.to !== d.id)
      .classed('hot', (e) => e.from === d.id || e.to === d.id);
    showPanel(d);
  };
  const clearFocus = () => {
    node.classed('dim', false).classed('hot', false);
    link.classed('dim', false).classed('hot', false);
  };

  node.on('click', (ev, d) => { ev.stopPropagation(); focusOn(d); });
  node.on('keydown', (ev, d) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); focusOn(d); } });
  node.on('mouseenter', (ev, d) => focusOn(d));
  node.on('mouseleave', () => {});
  zoomLayer.on('click', () => { clearFocus(); if (panel) panel.innerHTML = '<p class="clue-meta">Pick a node: the chapter that plants it, the chapter that pays it, and every change of hand.</p>'; });

  const sim = d3.forceSimulation(nodes)
    .force('link', d3.forceLink(edges).id((d) => d.id).distance(60).strength(0.35))
    .force('charge', d3.forceManyBody().strength(-220))
    .force('center', d3.forceCenter(W / 2, H / 2))
    .force('collide', d3.forceCollide().radius((d) => 18 + Math.sqrt(degree(d)) * 2.1))
    .on('tick', () => {
      link.attr('x1', (d) => d.source.x).attr('y1', (d) => d.source.y)
        .attr('x2', (d) => d.target.x).attr('y2', (d) => d.target.y);
      node.attr('transform', (d) => `translate(${d.x},${d.y})`);
    });
})();
