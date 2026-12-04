/* More system design labs + a reusable animated flow-diagram engine */

/* ── Flow engine: lesson.flow = { nodes: {id: [label, sub, x, y, kind]}, scenarios: [{ name, intro, steps: [[from, to, label, note]] }] } ── */
Labs.flow = (el, ctx, lesson) => {
  const F = lesson.flow; let si = 0, k = -1, playing = false;
  const sc = () => F.scenarios[si];
  el.innerHTML = `${F.scenarios.length > 1 ? `<div class="ctrls"><div class="seg" id="fsc">${F.scenarios.map((s, i) => `<button data-s="${i}" class="${i ? '' : 'on'}">${s.name}</button>`).join('')}</div></div>` : ''}
    <div class="fig flowfig"><svg role="img" aria-label="Animated request flow"></svg></div>
    <div class="ctrls flowc"><button class="btn" data-op="prev">Back</button><button class="btn pri" data-op="next">Next step</button><button class="btn" data-op="play">Play all</button><button class="btn ghost" data-op="reset">Reset</button><span class="mute small" id="fk"></span></div>
    <ol class="steps flow" id="fl"></ol>`;
  const fig = q1(el, '.fig'), svg = q1(el, 'svg');
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight; if (!W) return;
    const small = W < 560, bh = small ? 40 : 50, ids = Object.keys(F.nodes);
    let best = null;
    for (const sw of small ? [false, true] : [false]) {
      const bw0 = small ? Math.min(130, W * .32) : Math.max(76, Math.min(150, W * .18)), pos = {};
      ids.forEach(id => { let x = F.nodes[id][2], y = F.nodes[id][3]; if (sw) [x, y] = [y, x]; pos[id] = [10 + bw0 / 2 + x * (W - 20 - bw0), 10 + bh / 2 + y * (H - 20 - bh)]; });
      let w = bw0;
      ids.forEach((a, i) => ids.slice(i + 1).forEach(b => { if (Math.abs(pos[a][1] - pos[b][1]) < bh + 8) w = Math.min(w, Math.abs(pos[a][0] - pos[b][0]) - 8); }));
      if (!best || w > best.w) best = { pos, w };
    }
    const bw = Math.max(44, best.w), P = id => best.pos[id];
    const fit = (t, size) => t.length * size * .52 > bw - 8 ? ` textLength="${bw - 8}" lengthAdjust="spacingAndGlyphs"` : '';
    const steps = sc().steps, used = new Set(steps.flatMap(s => [s[0], s[1]])), cur = steps[k];
    const edge = (a, b) => { const [x1, y1] = P(a), [x2, y2] = P(b); let dx = x2 - x1, dy = y2 - y1; const L = Math.hypot(dx, dy) || 1, nx = -dy / L * 7 * (a < b ? 1 : -1), ny = dx / L * 7 * (a < b ? 1 : -1); const s1 = Math.min((bw / 2 + 3) / Math.abs(dx || 1e-9), (bh / 2 + 3) / Math.abs(dy || 1e-9)), s2 = Math.min((bw / 2 + 7) / Math.abs(dx || 1e-9), (bh / 2 + 7) / Math.abs(dy || 1e-9)); return [x1 + dx * s1 + nx, y1 + dy * s1 + ny, x2 - dx * s2 + nx, y2 - dy * s2 + ny]; };
    let o = `<defs><marker id="fa1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--mute)"/></marker><marker id="fa2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--blue)"/></marker></defs>`;
    const seen = new Set();
    steps.slice(0, Math.max(0, k)).forEach(s => { if (s[0] === s[1] || seen.has(s[0] + '>' + s[1])) return; seen.add(s[0] + '>' + s[1]); const [a, b, c, d] = edge(s[0], s[1]); o += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="fe" marker-end="url(#fa1)"/>`; });
    Object.entries(F.nodes).forEach(([id, n]) => {
      const [x, y] = P(id), on = cur && (cur[0] === id || cur[1] === id);
      o += `<g class="fn ${n[4] || ''} ${on ? 'on' : ''} ${used.has(id) ? '' : 'dim'}"><rect x="${x - bw / 2}" y="${y - bh / 2}" width="${bw}" height="${bh}" rx="10"/><text x="${x}" y="${y - (small || !n[1] ? 0 : 8)}"${fit(n[0], 13)}>${n[0]}</text>${small || !n[1] ? '' : `<text x="${x}" y="${y + 11}" class="sub">${n[1]}</text>`}</g>`;
    });
    if (cur) {
      let lx, ly;
      if (cur[0] === cur[1]) { const [x, y] = P(cur[0]); lx = x; ly = y - bh / 2 - 16; o += `<rect x="${x - bw / 2 - 5}" y="${y - bh / 2 - 5}" width="${bw + 10}" height="${bh + 10}" rx="14" class="fpulse"/>`; }
      else { const [a, b, c, d] = edge(cur[0], cur[1]); o += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="fe cur" marker-end="url(#fa2)"/><circle r="5" class="fdot"><animateMotion dur="1.1s" repeatCount="indefinite" path="M${a},${b} L${c},${d}"/></circle>`; lx = (a + c) / 2; ly = (b + d) / 2; }
      const txt = cur[2], tw = Math.min(W - 8, txt.length * 6.7 + 16); lx = Math.max(tw / 2 + 4, Math.min(W - tw / 2 - 4, lx)); ly = Math.max(14, Math.min(H - 14, ly));
      o += `<g class="flab"><rect x="${lx - tw / 2}" y="${ly - 12}" width="${tw}" height="24" rx="12"/><text x="${lx}" y="${ly}">${esc(txt)}</text></g>`;
    }
    svg.innerHTML = o;
  };
  const render = () => {
    const steps = sc().steps;
    q1(el, '#fk').textContent = k < 0 ? `${steps.length} steps` : `Step ${k + 1} of ${steps.length}`;
    q1(el, '#fl').innerHTML = (sc().intro ? `<li class="intro ${k < 0 ? 'on' : ''}">${sc().intro}</li>` : '') + steps.map((s, i) => `<li class="${i === k ? 'on' : i > k ? 'fut' : ''}"><b>${esc(s[2])}</b>${s[3] ? ' — ' + s[3] : ''}</li>`).join('');
    const on = q1(el, '#fl li.on'); if (on) { const box = q1(el, '#fl'); box.scrollTop = on.offsetTop - box.offsetTop - 40; }
    draw();
  };
  el.addEventListener('click', async e => {
    const s = e.target.closest('[data-s]'); if (s) { playing = false; si = +s.dataset.s; k = -1; el.querySelectorAll('#fsc button').forEach(b => b.classList.toggle('on', b === s)); return render(); }
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op) return;
    const n = sc().steps.length;
    if (op === 'next') { playing = false; k = Math.min(n - 1, k + 1); }
    if (op === 'prev') { playing = false; k = Math.max(-1, k - 1); }
    if (op === 'reset') { playing = false; k = -1; }
    if (op === 'play') { if (playing) return; playing = true; if (k >= n - 1) k = -1; while (playing && ctx.alive && k < n - 1) { k++; render(); await ctx.sleep(1700); } playing = false; return; }
    render();
  });
  ctx.observe(fig, draw); render();
};

/* ── Availability & SLAs ── */
Labs.avail = el => {
  let rows = [['Load balancer', 99.99, 2], ['App servers', 99.9, 3], ['Database', 99.95, 1]];
  const down = a => { const y = (1 - a) * 365 * 24 * 3600; return { y: fmtTime(y), m: fmtTime(y / 12), w: fmtTime(y / 52) }; };
  el.innerHTML = `<div class="pane"><h4>Downtime allowed by an SLA</h4><div class="scroll"><table class="tbl lab-tbl"><thead><tr><th>Availability</th><th class="r">Per year</th><th class="r">Per month</th><th class="r">Per week</th></tr></thead><tbody>${[99, 99.9, 99.95, 99.99, 99.999].map(a => { const d = down(a / 100); return `<tr><td>${a}%</td><td class="r">${d.y}</td><td class="r">${d.m}</td><td class="r">${d.w}</td></tr>`; }).join('')}</tbody></table></div></div>
    <div class="pane"><h4>Build a request path</h4><p class="mute small">Components in a chain multiply (series). Replicas of one component fail only if all fail (parallel): 1 − (1 − a)ⁿ. Assumes independent failures.</p><div id="ar"></div>
    <div class="ctrls"><button class="btn sm" data-op="add">Add component</button></div><div class="kpis" id="ak"></div></div>`;
  const render = () => {
    q1(el, '#ar').innerHTML = rows.map((r, i) => `<div class="arow"><input type="text" value="${esc(r[0])}" data-i="${i}" data-f="0" aria-label="Component name"><label>each <input type="number" step="0.01" min="90" max="99.999" value="${r[1]}" data-i="${i}" data-f="1">%</label><label>× <input type="number" min="1" max="9" value="${r[2]}" data-i="${i}" data-f="2"> replicas</label><span>= <b>${(100 * (1 - (1 - r[1] / 100) ** r[2])).toFixed(5).replace(/0+$/, '')}%</b></span><button class="btn sm ghost" data-del="${i}" aria-label="Remove">Remove</button></div>`).join('');
    const tot = rows.reduce((p, r) => p * (1 - (1 - r[1] / 100) ** r[2]), 1), noRep = rows.reduce((p, r) => p * r[1] / 100, 1);
    q1(el, '#ak').innerHTML = `<div><span>Whole path</span><b>${(tot * 100).toFixed(4)}%</b><small>${down(tot).y} down per year</small></div><div><span>Same path, no replicas</span><b class="bad">${(noRep * 100).toFixed(4)}%</b><small>${down(noRep).y} down per year</small></div>`;
  };
  el.addEventListener('change', e => { const i = e.target.dataset.i; if (i === undefined) return; const f = +e.target.dataset.f; rows[i][f] = f ? Math.max(f === 1 ? 50 : 1, Math.min(f === 1 ? 99.9999 : 9, parseFloat(e.target.value) || 1)) : e.target.value.slice(0, 24); render(); });
  el.addEventListener('click', e => { const d = e.target.closest('[data-del]'); if (d && rows.length > 1) { rows.splice(+d.dataset.del, 1); render(); } if (e.target.closest('[data-op=add]') && rows.length < 6) { rows.push(['Cache', 99.9, 2]); render(); } });
  render();
};

/* ── Back-of-envelope estimation ── */
Labs.estimate = el => {
  const F = [['DAU', 'Daily active users', 50000000], ['wr', 'Writes per user per day', 2], ['rd', 'Reads per user per day', 40], ['kb', 'Average write size (KB)', 2], ['rkb', 'Average read response (KB)', 20], ['peak', 'Peak-to-average factor', 3], ['yrs', 'Years of storage', 5], ['rep', 'Replication factor', 3]];
  const bytes = b => { const u = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB']; let i = 0; while (b >= 1000 && i < u.length - 1) { b /= 1000; i++; } return (b < 10 ? b.toFixed(1) : fmt(b)) + ' ' + u[i]; };
  el.innerHTML = `<div class="ctrls">${F.map(f => `<label class="field wide">${f[1]}<input type="number" id="e-${f[0]}" min="0" value="${f[2]}"></label>`).join('')}</div><div class="kpis wide" id="ek"></div>
    <div class="pane"><h4>Handy numbers</h4><div class="scroll"><table class="tbl lab-tbl"><tbody><tr><td>Seconds in a day</td><td class="r">86,400 ≈ 10⁵</td></tr><tr><td>1 million requests per day</td><td class="r">≈ 12 per second</td></tr><tr><td>2¹⁰ / 2²⁰ / 2³⁰ / 2⁴⁰</td><td class="r">≈ thousand / million / billion / trillion</td></tr><tr><td>1 KB × 1 billion</td><td class="r">1 TB</td></tr></tbody></table></div></div>`;
  const calc = () => {
    const v = {}; F.forEach(f => v[f[0]] = Math.max(0, parseFloat(q1(el, '#e-' + f[0]).value) || 0));
    const wq = v.DAU * v.wr / 86400, rq = v.DAU * v.rd / 86400, day = v.DAU * v.wr * v.kb * 1000;
    q1(el, '#ek').innerHTML = `<div><span>Write QPS (avg / peak)</span><b>${fmt(wq)} / ${fmt(wq * v.peak)}</b></div><div><span>Read QPS (avg / peak)</span><b>${fmt(rq)} / ${fmt(rq * v.peak)}</b></div><div><span>New data per day</span><b>${bytes(day)}</b></div><div><span>Storage over ${v.yrs} years × ${v.rep} copies</span><b>${bytes(day * 365 * v.yrs * v.rep)}</b></div><div><span>Peak egress bandwidth</span><b>${bytes(rq * v.peak * v.rkb * 1000 * 8).replace('B', 'b')}/s</b></div><div><span>Servers at 1,000 req/s each (peak)</span><b>${fmt(Math.ceil((wq + rq) * v.peak / 1000))}</b></div>`;
  };
  el.addEventListener('input', calc); calc();
};

/* ── Bloom filter ── */
Labs.bloom = el => {
  const M = 32; let k = 3, bits = Array(M).fill(0), added = [], hl = [], msg = 'Add a few words, then check words you never added.';
  const hashes = w => { const out = []; let h1 = 2166136261, h2 = 5381; for (const c of w) { h1 = Math.imul(h1 ^ c.charCodeAt(0), 16777619); h2 = (h2 * 33 + c.charCodeAt(0)) | 0; } for (let i = 0; i < k; i++) out.push(((h1 >>> 0) + i * (h2 >>> 0) + i * i) % M); return out; };
  el.innerHTML = `<div class="ctrls"><label class="field">Word<input id="bw" type="text" maxlength="14" value="apple" autocomplete="off"></label><button class="btn pri" data-op="add">Add</button><button class="btn" data-op="check">Check</button>
    <button class="btn" data-op="fill">Add 8 fruits</button><button class="btn" data-op="test">Test 200 unseen words</button><button class="btn ghost" data-op="clear">Clear</button>
    <label class="field">Hash functions k<select id="bk">${[1, 2, 3, 4, 5].map(x => `<option ${x === k ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
    <div class="stage"><div class="bloomb" id="bb2"></div></div><div class="statrow" id="bs2"></div><p class="log" id="bl2" aria-live="polite"></p>`;
  const render = () => {
    q1(el, '#bb2').innerHTML = bits.map((b, i) => `<span class="${b ? 'on' : ''} ${hl.includes(i) ? 'hl' : ''}">${b}<small>${i}</small></span>`).join('');
    const n = added.length, fp = (1 - Math.exp(-k * n / M)) ** k;
    q1(el, '#bs2').innerHTML = `<span>Bits <b>${M}</b></span><span>Words added <b>${n}</b></span><span>Bits set <b>${bits.filter(Boolean).length}</b></span><span>Predicted false-positive rate <b>${(fp * 100).toFixed(1)}%</b></span>`;
    q1(el, '#bl2').innerHTML = msg;
  };
  const add = w => { const h = hashes(w); h.forEach(i => bits[i] = 1); if (!added.includes(w)) added.push(w); return h; };
  el.addEventListener('click', e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op) return;
    const w = q1(el, '#bw').value.trim().toLowerCase();
    if (op === 'clear') { bits.fill(0); added = []; hl = []; msg = 'Cleared.'; }
    if (op === 'fill') { ['apple', 'banana', 'cherry', 'grape', 'lemon', 'mango', 'peach', 'plum'].forEach(add); hl = []; msg = 'Added 8 fruits. Notice how many bits are already set.'; }
    if (op === 'add' && w) { hl = add(w); msg = `“${esc(w)}” → positions ${hl.join(', ')}: all set to 1.`; }
    if (op === 'check' && w) {
      hl = hashes(w); const all = hl.every(i => bits[i]);
      msg = !all ? `“${esc(w)}” → ${hl.join(', ')}. At least one bit is 0, so it is <b class="good">definitely not</b> in the set.` : added.includes(w) ? `“${esc(w)}” → ${hl.join(', ')}: all 1. <b>Probably present</b> — and it really was added.` : `“${esc(w)}” → ${hl.join(', ')}: all 1, yet it was never added — a <b class="bad">false positive</b>. Other words set those bits.`;
    }
    if (op === 'test') { let fp = 0; for (let i = 0; i < 200; i++) { if (hashes('zz' + i + 'q').every(j => bits[j])) fp++; } hl = []; msg = `${fp} of 200 never-added words passed the check: ${(fp / 2).toFixed(1)}% false positives. False negatives are impossible.`; }
    render();
  });
  q1(el, '#bk').addEventListener('change', e => { k = +e.target.value; bits.fill(0); const w = added; added = []; w.forEach(add); hl = []; msg = `Rebuilt with k = ${k}. More hash functions set more bits per word.`; render(); });
  render();
};

/* ── Snowflake IDs ── */
Labs.snowflake = el => {
  const EPOCH = 1288834974657n; let seq = 0n, lastMs = 0n, ids = [];
  el.innerHTML = `<div class="ctrls"><label class="field">Machine ID (0–1023)<input id="sm2" type="number" min="0" max="1023" value="37"></label><button class="btn pri" data-op="one">Generate ID</button><button class="btn" data-op="burst">Generate 5 in the same millisecond</button><button class="btn ghost" data-op="clear">Clear</button></div>
    <div class="sflay"><span class="s0">1 sign</span><span class="s1">41 bits · timestamp (ms since epoch)</span><span class="s2">10 bits · machine</span><span class="s3">12 bits · sequence</span></div>
    <div class="scroll"><table class="tbl lab-tbl"><thead><tr><th>ID</th><th>Timestamp</th><th class="r">Machine</th><th class="r">Seq</th></tr></thead><tbody id="sid"></tbody></table></div>
    <p class="log" id="sl3" aria-live="polite">IDs sort by time because the timestamp sits in the highest bits. Twitter’s epoch (Nov 2010) is used here.</p>`;
  const make = ms => { const m = BigInt(Math.max(0, Math.min(1023, num(el, '#sm2', 1)))); if (ms === lastMs) seq = (seq + 1n) & 4095n; else seq = 0n; lastMs = ms; return ((ms - EPOCH) << 22n) | (m << 12n) | seq; };
  const render = () => { q1(el, '#sid').innerHTML = ids.map(id => { const ts = (id >> 22n) + EPOCH, m = (id >> 12n) & 1023n, s = id & 4095n; return `<tr><td><code>${id}</code></td><td>${new Date(Number(ts)).toISOString().replace('T', ' ').slice(0, 23)}</td><td class="r">${m}</td><td class="r">${s}</td></tr>`; }).join(''); };
  el.addEventListener('click', e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op) return;
    if (op === 'clear') ids = [];
    if (op === 'one') ids.unshift(make(BigInt(Date.now())));
    if (op === 'burst') { const ms = BigInt(Date.now()); for (let i = 0; i < 5; i++) ids.unshift(make(ms)); q1(el, '#sl3').innerHTML = 'Same millisecond, same machine: only the 12-bit sequence changes — up to 4,096 IDs per millisecond per machine, no coordination needed.'; }
    ids = ids.slice(0, 10); render();
  });
  render();
};

/* ── Real-time delivery: polling vs long polling vs SSE/WebSocket ── */
Labs.realtime = el => {
  let poll = 5, rate = 6, events = [];
  const D = 60;
  const gen = () => { events = []; let t = 0; while (true) { t += -Math.log(1 - Math.random()) * (60 / rate); if (t >= D) break; events.push(t); } };
  el.innerHTML = `<div class="ctrls"><label class="field grow">Poll every <b id="rp"></b><input type="range" id="rpi" min="1" max="20" value="${poll}"></label><label class="field grow">Events per minute <b id="re"></b><input type="range" id="rei" min="1" max="30" value="${rate}"></label><button class="btn" data-op="new">New events</button></div>
    <div class="rtl" id="rt"></div><div class="scroll"><table class="tbl lab-tbl"><thead><tr><th>Technique</th><th class="r">HTTP requests / min</th><th class="r">Avg delay to client</th><th>Notes</th></tr></thead><tbody id="rtab"></tbody></table></div>
    <p class="mute small">One minute of a single client. Dark ticks are server events; coloured ticks are requests or deliveries. Long-poll timeout 30 s.</p>`;
  const render = () => {
    q1(el, '#rp').textContent = poll + ' s'; q1(el, '#re').textContent = rate;
    const polls = Array.from({ length: Math.floor(D / poll) }, (_, i) => (i + 1) * poll);
    const pd = events.map(t => Math.ceil(t / poll) * poll - t), avgP = pd.length ? pd.reduce((a, b) => a + b, 0) / pd.length : 0;
    const lp = []; let open = 0; events.forEach(t => { while (open + 30 < t) { open += 30; lp.push(open); } lp.push(t); open = t + .05; }); while (open + 30 < D) { open += 30; lp.push(open); }
    const lane = (name, ticks, cls) => `<div class="lane"><span>${name}</span><div>${events.map(t => `<i class="ev" style="left:${t / D * 100}%"></i>`).join('')}${ticks.map(t => `<i class="${cls}" style="left:${t / D * 100}%"></i>`).join('')}</div></div>`;
    q1(el, '#rt').innerHTML = lane('Short polling', polls, 'rq') + lane('Long polling', lp, 'lp') + lane('SSE / WebSocket', events, 'ws') + `<div class="lane axis"><span></span><div>${[0, 15, 30, 45, 60].map(s => `<b style="left:${s / D * 100}%">${s}s</b>`).join('')}</div></div>`;
    q1(el, '#rtab').innerHTML = `<tr><td>Short polling</td><td class="r">${polls.length}</td><td class="r">${avgP.toFixed(1)} s</td><td>Simple; most requests return nothing</td></tr><tr><td>Long polling</td><td class="r">${lp.length}</td><td class="r">≈ 0 s</td><td>Server holds each request until an event or timeout</td></tr><tr><td>Server-Sent Events</td><td class="r">1 connection</td><td class="r">≈ 0 s</td><td>Server → client only, plain HTTP, auto-reconnect</td></tr><tr><td>WebSocket</td><td class="r">1 connection</td><td class="r">≈ 0 s</td><td>Full duplex; chat, games, collaboration</td></tr>`;
  };
  q1(el, '#rpi').addEventListener('input', e => { poll = +e.target.value; render(); });
  q1(el, '#rei').addEventListener('input', e => { rate = +e.target.value; gen(); render(); });
  el.addEventListener('click', e => { if (e.target.closest('[data-op=new]')) { gen(); render(); } });
  gen(); render();
};

/* ── Inverted index search ── */
Labs.search = el => {
  let docs = ['Caching cuts database reads for hot keys', 'Consistent hashing spreads keys across cache servers', 'Load balancers spread requests across servers', 'Database indexes speed up reads but slow down writes', 'Queues absorb spikes between services'];
  const stop = new Set(['the', 'a', 'an', 'for', 'but', 'up', 'down', 'and', 'of', 'to', 'in', 'between', 'across']);
  const toks = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w && !stop.has(w)).map(w => w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
  el.innerHTML = `<div class="ctrls"><label class="field grow">Search<input id="sq" type="text" value="cache servers" autocomplete="off"></label><div class="seg" id="smd"><button data-m="and" class="on">All words (AND)</button><button data-m="or">Any word (OR)</button></div></div>
    <div class="split"><div class="pane"><h4>Documents</h4><ol class="docs" id="sd2"></ol></div><div class="pane"><h4>Inverted index (term → document ids)</h4><div class="index" id="si2"></div></div></div><p class="log" id="sm3" aria-live="polite"></p>`;
  let mode = 'and';
  const render = () => {
    const idx = {}; docs.forEach((d, i) => toks(d).forEach(t => { (idx[t] ??= new Set()).add(i + 1); }));
    const qt = [...new Set(toks(q1(el, '#sq').value))];
    let hits = null;
    qt.forEach(t => { const s = idx[t] || new Set(); hits = hits === null ? new Set(s) : mode === 'and' ? new Set([...hits].filter(x => s.has(x))) : new Set([...hits, ...s]); });
    hits = hits || new Set();
    const score = i => qt.filter(t => idx[t]?.has(i)).length;
    q1(el, '#sd2').innerHTML = docs.map((d, i) => `<li class="${hits.has(i + 1) ? 'hit' : ''}">${esc(d).replace(new RegExp(`\\b(${qt.map(t => t.replace(/[^a-z0-9]/g, '')).filter(Boolean).join('|') || '#'})\\w*`, 'gi'), '<mark>$&</mark>')}</li>`).join('');
    q1(el, '#si2').innerHTML = Object.keys(idx).sort().map(t => `<div class="${qt.includes(t) ? 'on' : ''}"><b>${esc(t)}</b> → ${[...idx[t]].join(', ')}</div>`).join('');
    q1(el, '#sm3').innerHTML = qt.length ? `Query terms after lowercasing, stop-word removal and crude stemming: ${qt.map(t => `<span class="chip">${esc(t)}</span>`).join(' ')}. ${mode === 'and' ? 'Intersect' : 'Union'} their posting lists → documents <b>${[...hits].sort((a, b) => score(b) - score(a) || a - b).join(', ') || 'none'}</b>. No document was scanned.` : 'Type a query.';
  };
  q1(el, '#sq').addEventListener('input', render);
  el.addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (m) { mode = m.dataset.m; el.querySelectorAll('#smd button').forEach(b => b.classList.toggle('on', b === m)); render(); } });
  render();
};

/* ── Retries, backoff and jitter ── */
Labs.retries = (el, ctx) => {
  let strat = 'jitter';
  const S = { now: 'Immediate retry', fixed: 'Fixed 1 s delay', exp: 'Exponential backoff', jitter: 'Exponential + full jitter' };
  el.innerHTML = `<div class="ctrls"><div class="seg" id="rs3">${Object.entries(S).map(([k, v]) => `<button data-s="${k}" class="${k === strat ? 'on' : ''}">${v}</button>`).join('')}</div></div>
    <div class="fig short tallish"><svg role="img" aria-label="Retry traffic over time"></svg></div><div class="statrow" id="rst"></div>
    <p class="log" id="rl3"></p><p class="mute small">1,000 clients fail at time 0 when a dependency blips; it recovers at 2 s but can only serve 150 requests per 250 ms. Each client retries up to 6 times. Bars show requests hitting the dependency per 250 ms.</p>`;
  const fig = q1(el, '.fig'), svg = q1(el, 'svg');
  let buckets = [], ok = 0, failed = 0;
  const sim = () => {
    const N = 1000, CAP = 150, B = 0.25, T = 16; buckets = Array(Math.ceil(T / B)).fill(0);
    const next = (attempt) => strat === 'now' ? 0.02 : strat === 'fixed' ? 1 : strat === 'exp' ? 0.1 * 2 ** attempt : Math.random() * 0.1 * 2 ** attempt;
    let pend = Array.from({ length: N }, () => ({ t: 0, a: 0 })); ok = 0; failed = 0;
    for (let b = 0; b < buckets.length; b++) {
      const lo = b * B, hi = lo + B, now = pend.filter(c => c.t >= lo && c.t < hi), later = pend.filter(c => c.t >= hi);
      buckets[b] = now.length;
      const served = lo >= 2 ? Math.min(CAP, now.length) : 0;
      now.sort(() => Math.random() - .5).forEach((c, i) => { if (i < served) ok++; else if (c.a >= 5) failed++; else later.push({ t: Math.max(hi, c.t + next(c.a) + 0.05), a: c.a + 1 }); });
      pend = later;
    }
    failed += pend.length;
  };
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight; if (!W || !buckets.length) return;
    const mx = Math.max(150, ...buckets), bw = (W - 50) / buckets.length;
    let o = `<line x1="40" x2="${W - 8}" y1="${H - 20 - 150 / mx * (H - 34)}" y2="${H - 20 - 150 / mx * (H - 34)}" class="cap"/><text x="${W - 10}" y="${H - 24 - 150 / mx * (H - 34)}" text-anchor="end" class="sv-lbl">capacity</text>`;
    buckets.forEach((v, i) => { const h = v / mx * (H - 34); o += `<rect x="${40 + i * bw}" y="${H - 20 - h}" width="${Math.max(1, bw - 1)}" height="${h}" class="${v > 150 ? 'over' : 'ok'}"/>`; });
    o += `<text x="34" y="18" text-anchor="end" class="sv-lbl">${fmt(mx)}</text><text x="40" y="${H - 5}" class="sv-lbl">0 s</text><text x="${W - 8}" y="${H - 5}" text-anchor="end" class="sv-lbl">16 s</text>`;
    svg.innerHTML = o;
  };
  const render = () => {
    sim(); draw();
    q1(el, '#rst').innerHTML = `<span>Succeeded <b class="good">${ok}</b></span><span>Gave up <b class="bad">${failed}</b></span><span>Peak burst <b>${fmt(Math.max(...buckets))}</b> requests / 250 ms</span>`;
    q1(el, '#rl3').innerHTML = { now: 'Every client hammers the dependency in lockstep — a <b>retry storm</b> that keeps it overloaded.', fixed: 'Clients still retry in synchronised waves, one big spike per second.', exp: 'Waits grow (0.1, 0.2, 0.4 s…) but clients stay synchronised: spikes get rarer, not smaller.', jitter: 'Random waits spread retries out, so load stays near capacity and almost everyone succeeds.' }[strat];
  };
  el.addEventListener('click', e => { const s = e.target.closest('[data-s]'); if (s) { strat = s.dataset.s; el.querySelectorAll('#rs3 button').forEach(b => b.classList.toggle('on', b === s)); render(); } });
  ctx.observe(fig, draw); render();
};

/* ── News feed fan-out ── */
Labs.feed = el => {
  const F = [['users', 'Daily active users', 200000000], ['posts', 'Posts per user per day', 0.5], ['fol', 'Average followers', 200], ['reads', 'Feed loads per user per day', 10], ['celeb', 'Followers of a celebrity', 50000000], ['follows', 'Accounts each user follows', 200]];
  el.innerHTML = `<div class="ctrls">${F.map(f => `<label class="field wide">${f[1]}<input type="number" id="nf-${f[0]}" min="0" value="${f[2]}"></label>`).join('')}</div>
    <div class="split"><div class="pane"><h4>Fan-out on write (push)</h4><div class="kpis" id="fw"></div></div><div class="pane"><h4>Fan-out on read (pull)</h4><div class="kpis" id="fr"></div></div></div><p class="log" id="fv"></p>`;
  const calc = () => {
    const v = {}; F.forEach(f => v[f[0]] = Math.max(0, parseFloat(q1(el, '#nf-' + f[0]).value) || 0));
    const postsS = v.users * v.posts / 86400, readsS = v.users * v.reads / 86400;
    q1(el, '#fw').innerHTML = `<div><span>Timeline inserts / s</span><b>${compact(postsS * v.fol)}</b></div><div><span>Work per feed load</span><b>1 read</b><small>timeline is precomputed</small></div><div><span>One celebrity post</span><b class="bad">${compact(v.celeb)} writes</b></div>`;
    q1(el, '#fr').innerHTML = `<div><span>Post writes / s</span><b>${compact(postsS)}</b></div><div><span>Work per feed load</span><b>${fmt(v.follows)} lookups</b><small>merge recent posts of everyone followed</small></div><div><span>Lookups / s</span><b class="bad">${compact(readsS * v.follows)}</b></div>`;
    q1(el, '#fv').innerHTML = `Reads outnumber posts ${fmt(v.reads / Math.max(v.posts, .001))}:1, so most systems push to followers’ timelines (cheap reads), but <b>switch to pull for celebrities</b> whose posts are merged in at read time — the hybrid used by large social networks.`;
  };
  el.addEventListener('input', calc); calc();
};

/* ── Geohash-style grid search for ride sharing ── */
Labs.geo = el => {
  let bits = 3, rider = null, drivers = Array.from({ length: 60 }, () => [Math.random(), Math.random()]);
  el.innerHTML = `<div class="ctrls"><label class="field grow">Cell precision <b id="gp"></b><input type="range" id="gpi" min="1" max="5" value="${bits}"></label><button class="btn" data-op="move">Move drivers</button></div>
    <div class="split geo"><div class="geomap" id="gm" role="img" aria-label="Map grid"></div><div><div class="statrow" id="gs2"></div><p class="log" id="gl3" aria-live="polite">Click the map to place a rider.</p></div></div>`;
  const code = (x, y) => { let s = ''; const n = 2 ** bits, cx = Math.min(n - 1, Math.floor(x * n)), cy = Math.min(n - 1, Math.floor(y * n)); for (let b = bits - 1; b >= 0; b--) s += ((cx >> b) & 1) + '' + ((cy >> b) & 1); return { s, cx, cy }; };
  const render = () => {
    const n = 2 ** bits; q1(el, '#gp').textContent = `${n}×${n} cells, ${bits * 2}-bit codes`;
    let near = [], rc = null;
    if (rider) { rc = code(...rider); near = drivers.filter(d => { const c = code(...d); return Math.abs(c.cx - rc.cx) <= 1 && Math.abs(c.cy - rc.cy) <= 1; }); }
    const m = q1(el, '#gm');
    m.style.setProperty('--n', n);
    m.innerHTML = `<div class="gcells">${Array.from({ length: n * n }, (_, i) => { const cx = i % n, cy = Math.floor(i / n), on = rc && Math.abs(cx - rc.cx) <= 1 && Math.abs(cy - rc.cy) <= 1; return `<i class="${on ? (cx === rc.cx && cy === rc.cy ? 'me' : 'nb') : ''}"></i>`; }).join('')}</div>` +
      drivers.map(d => `<b class="drv ${near.includes(d) ? 'near' : ''}" style="left:${d[0] * 100}%;top:${d[1] * 100}%"></b>`).join('') + (rider ? `<b class="rider" style="left:${rider[0] * 100}%;top:${rider[1] * 100}%"></b>` : '');
    q1(el, '#gs2').innerHTML = rider ? `<span>Rider cell <code>${rc.s}</code></span><span>Drivers checked <b>${near.length}</b> of ${drivers.length}</span>` : '';
    if (rider) q1(el, '#gl3').innerHTML = `Look up the rider’s cell and its 8 neighbours (a cell boundary can sit right next to the rider), then rank those ${near.length} drivers by real distance. Nearby cells share code prefixes, so a key–value store or index can fetch them directly. ${near.length > 15 ? 'Many drivers here — a finer precision would shrink the candidate set.' : near.length < 2 ? 'Few candidates — widen to a coarser precision or a second ring.' : ''}`;
  };
  q1(el, '#gm').addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(); rider = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; render(); });
  q1(el, '#gpi').addEventListener('input', e => { bits = +e.target.value; render(); });
  el.addEventListener('click', e => { if (e.target.closest('[data-op=move]')) { drivers = drivers.map(d => [Math.min(.999, Math.max(0, d[0] + (Math.random() - .5) * .12)), Math.min(.999, Math.max(0, d[1] + (Math.random() - .5) * .12))]); render(); } });
  rider = [.52, .46]; render();
};
