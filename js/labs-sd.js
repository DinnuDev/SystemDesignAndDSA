/* Interactive labs: System Design */

/* ── Vertical vs horizontal scaling ── */
Labs.scale = el => {
  const sizes = [{ n: 'Small', cap: 1000, cost: 50 }, { n: 'Medium', cap: 2500, cost: 150 }, { n: 'Large', cap: 6000, cost: 450 }, { n: 'X-Large', cap: 12000, cost: 1200 }];
  let rps = 4000, mode = 'v', size = 1, servers = 3, failed = 0;
  el.innerHTML = `<div class="ctrls"><label class="field grow">Traffic <b id="cr"></b><input type="range" id="cs" min="200" max="30000" step="200" value="${rps}"></label></div>
    <div class="ctrls"><div class="seg" id="cm"><button data-m="v" class="on">Scale up (one bigger server)</button><button data-m="h">Scale out (more servers)</button></div></div>
    <div class="ctrls" id="cv"><div class="seg" id="cz">${sizes.map((s, i) => `<button data-z="${i}" class="${i === size ? 'on' : ''}">${s.n}</button>`).join('')}</div></div>
    <div class="ctrls" id="ch" hidden><label class="field grow">Medium servers <b id="cn"></b><input type="range" id="cc" min="1" max="16" value="${servers}"></label><button class="btn" data-op="fail">Fail a server</button><button class="btn" data-op="heal">Recover all</button></div>
    <div class="stage scene" id="cg"></div><div class="kpis" id="ck"></div><p class="log" id="cl" aria-live="polite"></p>
    <p class="mute small">Capacities and prices are illustrative round numbers, not quotes from any provider.</p>`;
  const render = () => {
    q1(el, '#cr').textContent = fmt(rps) + ' requests/s'; q1(el, '#cn').textContent = servers;
    q1(el, '#cv').hidden = mode !== 'v'; q1(el, '#ch').hidden = mode !== 'h';
    let cap, cost, scene, note = '';
    if (mode === 'v') {
      const s = sizes[size]; cap = s.cap; cost = s.cost;
      scene = `<div class="srv big" style="--sz:${60 + size * 28}px"><span>${s.n}</span><small>${fmt(s.cap)} req/s</small></div>`;
      note = 'One machine is a <b>single point of failure</b>: if it dies, everything is down.';
      if (rps > sizes[3].cap) note = '<b>No single machine in this catalogue can handle this load</b> — you have to scale out. ' + note;
    } else {
      failed = Math.min(failed, servers);
      cap = (servers - failed) * 2500; cost = servers * 150 + 25;
      scene = `<div class="lbx">Load balancer</div><div class="srvs">${Array.from({ length: servers }, (_, i) => `<div class="srv ${i < failed ? 'dead' : ''}"><span>M${i + 1}</span></div>`).join('')}</div>`;
      note = servers === 1 ? 'With one server you still have a single point of failure — run at least two.' : failed ? `${failed} server${failed > 1 ? 's' : ''} down: the load balancer routes around ${failed > 1 ? 'them' : 'it'} and the rest keep serving.` : `Losing one server removes only 1/${servers} of capacity.`;
    }
    const u = rps / cap, drop = Math.max(0, rps - cap), lvl = u < .7 ? 'ok' : u <= 1 ? 'warn' : 'bad';
    q1(el, '#cg').innerHTML = scene;
    q1(el, '#ck').innerHTML = `<div><span>Capacity</span><b>${fmt(cap)} req/s</b></div><div><span>Utilisation</span><b class="${lvl}">${cap ? Math.round(u * 100) : '∞'}%</b><div class="meter ${lvl}"><i style="width:${Math.min(100, u * 100)}%"></i></div></div><div><span>Dropped</span><b class="${drop ? 'bad' : ''}">${fmt(drop)} req/s</b></div><div><span>Cost</span><b>$${fmt(cost)}/month</b></div>`;
    q1(el, '#cl').innerHTML = note;
  };
  q1(el, '#cs').addEventListener('input', e => { rps = +e.target.value; render(); });
  q1(el, '#cc').addEventListener('input', e => { servers = +e.target.value; render(); });
  el.addEventListener('click', e => {
    const m = e.target.closest('[data-m]'), z = e.target.closest('[data-z]'), op = e.target.closest('[data-op]')?.dataset.op;
    if (m) { mode = m.dataset.m; el.querySelectorAll('#cm button').forEach(b => b.classList.toggle('on', b === m)); }
    if (z) { size = +z.dataset.z; el.querySelectorAll('#cz button').forEach(b => b.classList.toggle('on', b === z)); }
    if (op === 'fail') failed = Math.min(servers, failed + 1);
    if (op === 'heal') failed = 0;
    render();
  });
  render();
};

/* ── Latency numbers ── */
Labs.latency = el => {
  const L = [['L1 cache reference', 0.5], ['Branch mispredict', 5], ['L2 cache reference', 7], ['Mutex lock / unlock', 25], ['Main memory reference', 100], ['Compress 1 KB with a fast codec', 3000], ['Send 1 KB over a 1 Gbps network', 10000], ['Read 4 KB randomly from SSD', 150000], ['Read 1 MB sequentially from memory', 250000], ['Round trip within the same datacenter', 500000], ['Read 1 MB sequentially from SSD', 1000000], ['Disk seek', 10000000], ['Read 1 MB sequentially from disk', 20000000], ['Packet California → Netherlands → California', 150000000]];
  let human = false, sel = [];
  el.innerHTML = `<div class="ctrls"><label class="check"><input type="checkbox" id="lh"> Human scale: pretend 1 ns lasts 1 second</label></div>
    <div class="lat" id="lr"></div><p class="log" id="lc" aria-live="polite">Tap any two rows to compare them.</p>
    <p class="mute small">Approximate figures after Jeff Dean and Peter Norvig; real hardware varies. The bars use a log scale — each step right is 10× slower.</p>`;
  const lo = Math.log10(0.5), hi = Math.log10(1.5e8);
  const render = () => {
    q1(el, '#lr').innerHTML = L.map(([n, v], i) => `<button class="lrow ${sel.includes(i) ? 'on' : ''}" data-i="${i}"><span class="ln">${n}</span><span class="lb"><i style="width:${4 + 96 * (Math.log10(v) - lo) / (hi - lo)}%"></i></span><span class="lv">${human ? fmtTime(v) : fmtTime(v * 1e-9)}</span></button>`).join('');
    if (sel.length === 2) { const [a, b] = sel.map(i => L[i]).sort((x, y) => y[1] - x[1]); const r = a[1] / b[1]; q1(el, '#lc').innerHTML = r === 1 ? 'Same cost.' : `<b>${a[0]}</b> is about <b>${r < 10 ? r.toFixed(1) : fmt(r)}×</b> slower than <b>${b[0]}</b>.`; }
  };
  q1(el, '#lh').addEventListener('change', e => { human = e.target.checked; render(); });
  q1(el, '#lr').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; sel = sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i].slice(-2); if (sel.length < 2) q1(el, '#lc').textContent = sel.length ? 'Pick one more row.' : 'Tap any two rows to compare them.'; render(); });
  render();
};

/* ── CAP theorem: triangle + partition simulator ── */
Labs.cap = el => {
  const info = {
    CP: ['Consistent + partition tolerant', 'During a partition, the side that cannot confirm with a majority refuses requests instead of risking stale data.', 'ZooKeeper, etcd, HBase — locks, leader election, configuration, ledgers.'],
    AP: ['Available + partition tolerant', 'Every reachable node keeps answering; replicas may disagree for a while and reconcile when the network heals (eventual consistency).', 'Cassandra, DynamoDB with eventually consistent reads, DNS — carts, feeds, counters.'],
    CA: ['Consistent + available', 'Only possible if partitions never happen — in practice, a single-node database. Not a real option for a distributed system.', 'A lone PostgreSQL server on one machine.']
  };
  let side = 'CP', mode = 'CP', cut = false, n1 = 1, n2 = 1, ver = 1, log = ['Both replicas hold x = 1.'];
  el.innerHTML = `<div class="split cap">
    <div class="pane"><h4>Pick two (during a partition, really one)</h4><svg viewBox="0 0 300 250" class="tri" role="img" aria-label="CAP triangle">
      <g data-s="CA"><line x1="150" y1="28" x2="34" y2="222"/></g><g data-s="CP"><line x1="150" y1="28" x2="266" y2="222"/></g><g data-s="AP"><line x1="34" y1="222" x2="266" y2="222"/></g>
      <g class="v"><circle cx="150" cy="28" r="22"/><text x="150" y="29">C</text></g><g class="v"><circle cx="34" cy="222" r="22"/><text x="34" y="223">A</text></g><g class="v"><circle cx="266" cy="222" r="22"/><text x="266" y="223">P</text></g>
      <text x="76" y="118" class="sl">CA</text><text x="224" y="118" class="sl">CP</text><text x="150" y="244" class="sl">AP</text></svg>
      <div id="ci" class="capinfo"></div></div>
    <div class="pane"><h4>Partition simulator</h4>
      <div class="ctrls"><div class="seg" id="cmode"><button data-m="CP" class="on">CP mode</button><button data-m="AP">AP mode</button></div></div>
      <div class="nodes"><div class="node" id="c1"></div><div class="link" id="cl"></div><div class="node" id="c2"></div></div>
      <div class="ctrls"><button class="btn pri" data-op="w">Write to node 1</button><button class="btn" data-op="r">Read from node 2</button><button class="btn" data-op="cut" id="cc">Cut the network</button></div>
      <ol class="steps" id="cg"></ol></div></div>`;
  const render = () => {
    el.querySelectorAll('[data-s]').forEach(g => g.classList.toggle('on', g.dataset.s === side));
    const [t, d, ex] = info[side];
    q1(el, '#ci').innerHTML = `<b>${side}: ${t}.</b> ${d} <span class="mute">Examples: ${ex}</span>`;
    q1(el, '#c1').innerHTML = `<small>Node 1</small><b>x = ${n1}</b>`;
    q1(el, '#c2').innerHTML = `<small>Node 2</small><b>x = ${n2}</b>${n1 !== n2 ? '<em>stale</em>' : ''}`;
    q1(el, '#cl').className = 'link' + (cut ? ' cut' : '');
    q1(el, '#cc').textContent = cut ? 'Heal the network' : 'Cut the network';
    q1(el, '#cg').innerHTML = log.slice(-6).map(l => `<li>${l}</li>`).join('');
  };
  el.addEventListener('click', e => {
    const s = e.target.closest('[data-s]'); if (s) { side = s.dataset.s; return render(); }
    const m = e.target.closest('[data-m]'); if (m) { mode = m.dataset.m; el.querySelectorAll('#cmode button').forEach(b => b.classList.toggle('on', b === m)); log.push(`Switched to ${mode} mode.`); return render(); }
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op) return;
    if (op === 'cut') {
      cut = !cut;
      if (cut) log.push('<b>Network partition:</b> the nodes can no longer talk.');
      else { log.push(n1 !== n2 ? `Network healed — node 2 catches up to x = ${n1}.` : 'Network healed.'); n2 = n1; }
    } else if (op === 'w') {
      const v = ++ver;
      if (!cut) { n1 = n2 = v; log.push(`Write x = ${v} — replicated to both nodes.`); }
      else if (mode === 'CP') log.push(`<span class="bad">Write x = ${v} rejected</span> — node 1 cannot confirm with node 2, so it refuses rather than diverge. (Consistency over availability.)`);
      else { n1 = v; log.push(`Write x = ${v} accepted on node 1 only. Node 2 does not know yet. (Availability over consistency.)`); }
    } else if (op === 'r') {
      if (!cut) log.push(`Read from node 2 → x = ${n2} (up to date).`);
      else if (mode === 'CP') log.push('<span class="bad">Read from node 2 fails</span> — it cannot prove it has the latest value, so it returns an error.');
      else log.push(`Read from node 2 → x = ${n2}${n1 !== n2 ? ` <span class="bad">(stale — node 1 has ${n1})</span>` : ''}.`);
    }
    render();
  });
  render();
};

/* ── Load balancer simulation ── */
Labs.lb = (el, ctx) => {
  const mk = () => [3, 3, 2, 1].map((speed, i) => ({ n: 'Server ' + (i + 1), speed, q: 0, done: 0, up: true, got: 0 }));
  let S = mk(), algo = 'rr', rate = 7, rr = 0, run = true, dropped = 0, handled = 0, ticks = 0;
  const MAXQ = 24, algos = { rr: 'Round robin', lc: 'Least connections', rnd: 'Random', ip: 'IP hash' };
  el.innerHTML = `<div class="ctrls"><div class="seg" id="ba">${Object.entries(algos).map(([k, v]) => `<button data-a="${k}" class="${k === algo ? 'on' : ''}">${v}</button>`).join('')}</div></div>
    <div class="ctrls"><label class="field grow">Incoming <b id="br"></b><input type="range" id="bi" min="1" max="12" value="${rate}"></label>
    <button class="btn" data-op="pause" id="bp">Pause</button><button class="btn ghost" data-op="reset">Reset</button></div>
    <div class="lbsim"><div class="lbx">Clients → Load balancer</div><div id="bs"></div></div>
    <div class="statrow" id="bt"></div><p class="log mute small">Each tick the balancer receives the incoming requests and each healthy server completes up to its speed. Queues over ${MAXQ} drop requests.</p>`;
  const pick = client => {
    const up = S.filter(s => s.up); if (!up.length) return null;
    if (algo === 'rr') { for (let k = 0; k < S.length; k++) { const s = S[rr++ % S.length]; if (s.up) return s; } }
    if (algo === 'lc') return up.reduce((m, s) => s.q < m.q ? s : m);
    if (algo === 'rnd') return up[rnd(0, up.length - 1)];
    return up[client % up.length];
  };
  const render = () => {
    q1(el, '#br').textContent = rate + ' requests per tick (capacity 9)';
    q1(el, '#bs').innerHTML = S.map((s, i) => `<div class="srow ${s.up ? '' : 'down'}"><div class="sname"><b>${s.n}</b><small>${s.speed} req/tick</small></div>
      <div class="sq"><i class="${s.q > MAXQ * .7 ? 'bad' : s.q > MAXQ * .35 ? 'warn' : ''}" style="width:${Math.min(100, s.q / MAXQ * 100)}%"></i><span>${s.q} queued${s.got ? ` · +${s.got}` : ''}</span></div>
      <button class="btn sm" data-t="${i}">${s.up ? 'Take down' : 'Bring up'}</button></div>`).join('');
    const qs = S.filter(s => s.up).map(s => s.q);
    q1(el, '#bt').innerHTML = `<span>Ticks <b>${ticks}</b></span><span>Completed <b>${fmt(handled)}</b></span><span>Dropped <b class="${dropped ? 'bad' : ''}">${fmt(dropped)}</b></span><span>Longest queue <b>${qs.length ? Math.max(...qs) : 0}</b></span>`;
  };
  const tick = () => {
    if (!run) return; ticks++;
    S.forEach(s => s.got = 0);
    for (let k = 0; k < rate; k++) { const s = pick(rnd(1, 8)); if (!s || s.q >= MAXQ) { dropped++; continue; } s.q++; s.got++; }
    S.forEach(s => { if (!s.up) return; const d = Math.min(s.q, s.speed); s.q -= d; s.done += d; handled += d; });
    render();
  };
  q1(el, '#bi').addEventListener('input', e => { rate = +e.target.value; render(); });
  el.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'); if (a) { algo = a.dataset.a; el.querySelectorAll('#ba button').forEach(b => b.classList.toggle('on', b === a)); S.forEach(s => s.q = 0); dropped = handled = ticks = 0; return render(); }
    const t = e.target.closest('[data-t]'); if (t) { const s = S[+t.dataset.t]; s.up = !s.up; if (!s.up) { dropped += s.q; s.q = 0; } return render(); }
    const op = e.target.closest('[data-op]')?.dataset.op;
    if (op === 'pause') { run = !run; q1(el, '#bp').textContent = run ? 'Pause' : 'Resume'; }
    if (op === 'reset') { S = mk(); dropped = handled = ticks = 0; rr = 0; render(); }
  });
  ctx.every(tick, 650); render();
};

/* ── LRU cache + policy comparison ── */
Labs.cache = el => {
  let cap = 4, list = [], hits = 0, misses = 0, last = null, ev = null;
  el.innerHTML = `<div class="ctrls"><label class="field">Capacity<input id="kc" type="number" min="1" max="8" value="4"></label>
    <div class="keyset" id="kk">${'ABCDEFGH'.split('').map(k => `<button class="btn sm key" data-k="${k}">${k}</button>`).join('')}</div><button class="btn ghost" data-op="clear">Clear</button></div>
    <div class="stage"><div class="lru"><span class="mute small">Most recent</span><div id="kl" class="lrul"></div><span class="mute small">Least recent</span></div></div>
    <div class="statrow" id="ks"></div><p class="log" id="kg" aria-live="polite">Tap keys to read them through an LRU cache.</p>
    <div class="pane"><h4>LRU vs FIFO on 2,000 skewed requests</h4><p class="mute small">A few keys are very popular, as in real traffic. Same request sequence for both policies.</p>
    <button class="btn" data-op="sim">Run comparison</button><div id="kr" class="cmp"></div></div>`;
  const render = () => {
    q1(el, '#kl').innerHTML = list.map(k => `<span class="chip big ${k === last?.k ? (last.hit ? 'hit' : 'miss') : ''}">${k}</span>`).join('') + (ev ? `<span class="chip big gone">${ev}</span>` : '') || '<span class="mute">empty</span>';
    const t = hits + misses;
    q1(el, '#ks').innerHTML = `<span>Hits <b>${hits}</b></span><span>Misses <b>${misses}</b></span><span>Hit ratio <b>${t ? Math.round(hits / t * 100) : 0}%</b></span>`;
  };
  const access = k => {
    ev = null; const i = list.indexOf(k);
    if (i >= 0) { list.splice(i, 1); list.unshift(k); hits++; last = { k, hit: true }; q1(el, '#kg').innerHTML = `<b>Hit</b> on ${k} — moved to the most-recent end.`; }
    else { list.unshift(k); misses++; last = { k, hit: false }; let m = `<b>Miss</b> on ${k} — loaded from the database and cached.`; if (list.length > cap) { ev = list.pop(); m += ` Cache full, so <b>${ev}</b> (least recently used) was evicted.`; } q1(el, '#kg').innerHTML = m; }
    render();
  };
  const sim = () => {
    const keys = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', seq = Array.from({ length: 2000 }, () => keys[Math.floor(26 * Math.random() ** 2.4)]);
    const runP = (c, lru) => { const l = []; let h = 0; seq.forEach(k => { const i = l.indexOf(k); if (i >= 0) { h++; if (lru) { l.splice(i, 1); l.push(k); } } else { l.push(k); if (l.length > c) l.shift(); } }); return h / seq.length; };
    q1(el, '#kr').innerHTML = [2, 4, 6, 8].map(c => { const a = runP(c, true), b = runP(c, false); return `<div class="crow"><span>Capacity ${c}</span><div class="hbar2"><i class="good" style="width:${a * 100}%"></i><em>LRU ${Math.round(a * 100)}%</em></div><div class="hbar2"><i class="warn" style="width:${b * 100}%"></i><em>FIFO ${Math.round(b * 100)}%</em></div></div>`; }).join('') + '<p class="mute small">LRU keeps popular keys alive because every hit refreshes them; FIFO evicts them on schedule anyway.</p>';
  };
  q1(el, '#kc').addEventListener('input', () => { cap = Math.max(1, Math.min(8, num(el, '#kc', 4))); while (list.length > cap) list.pop(); render(); });
  el.addEventListener('click', e => {
    const k = e.target.closest('[data-k]'); if (k) return access(k.dataset.k);
    const op = e.target.closest('[data-op]')?.dataset.op;
    if (op === 'clear') { list = []; hits = misses = 0; last = ev = null; q1(el, '#kg').textContent = 'Cleared.'; render(); }
    if (op === 'sim') sim();
  });
  render();
};

/* ── Consistent hashing ring ── */
Labs.ring = (el, ctx) => {
  const COL = ['#c1121f', '#0b6fb8', '#1d8a55', '#d07a00', '#7a4fb3', '#0e8a8a', '#b5446e', '#6b7280'];
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const keys = Array.from({ length: 48 }, (_, i) => 'user:' + (i * 7919 % 1000));
  let servers = ['S1', 'S2', 'S3', 'S4'], next = 5, vn = 1, moved = new Set(), msg = 'Each key belongs to the first server point clockwise from it.';
  const ring = () => servers.flatMap(s => Array.from({ length: vn }, (_, v) => ({ p: hash(s + '#' + v), s }))).sort((a, b) => a.p - b.p);
  const owners = () => { const r = ring(); return keys.map(k => { const h = hash(k); const pt = r.find(x => x.p >= h) || r[0]; return pt.s; }); };
  const color = s => COL[(+s.slice(1) - 1) % COL.length];
  let own = owners();
  el.innerHTML = `<div class="ctrls"><button class="btn pri" data-op="add">Add server</button><label class="field grow">Virtual nodes per server <b id="rv">1</b><input type="range" id="rs" min="1" max="24" value="1"></label></div>
    <div class="ctrls" id="rl"></div>
    <div class="split ringwrap"><div class="fig sq"><svg role="img" aria-label="Hash ring"></svg></div><div><div id="rb" class="loads"></div><p class="log" id="rm" aria-live="polite"></p></div></div>`;
  const fig = q1(el, '.fig'), svg = q1(el, 'svg');
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight; if (!W) return;
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 28; if (R < 40) return; const at = (p, r) => [cx + r * Math.sin(p * 2 * Math.PI), cy - r * Math.cos(p * 2 * Math.PI)];
    let o = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" class="ringc"/>`;
    keys.forEach((k, i) => { const [x, y] = at(hash(k), R - 16); o += `<circle cx="${x}" cy="${y}" r="${moved.has(i) ? 5.5 : 3.5}" fill="${color(own[i])}" ${moved.has(i) ? 'class="mv"' : ''}/>`; });
    ring().forEach(pt => { const [x, y] = at(pt.p, R); o += `<circle cx="${x}" cy="${y}" r="${vn > 8 ? 5 : 8}" fill="${color(pt.s)}" stroke="var(--bg)" stroke-width="2"/>`; if (vn <= 2) { const [lx, ly] = at(pt.p, R + 17); o += `<text x="${lx}" y="${ly}" class="sv-lbl" text-anchor="middle" dominant-baseline="central">${pt.s}</text>`; } });
    o += `<text x="${cx}" y="${cy - 8}" text-anchor="middle" class="sv-lbl">${keys.length} keys</text><text x="${cx}" y="${cy + 10}" text-anchor="middle" class="sv-lbl">${servers.length} servers × ${vn}</text>`;
    svg.innerHTML = o;
  };
  const render = () => {
    draw();
    q1(el, '#rl').innerHTML = servers.map(s => `<button class="chip" data-rm="${s}" title="Remove ${s}"><i style="background:${color(s)}"></i>${s} <span aria-hidden="true">×</span><span class="sr">remove</span></button>`).join('');
    const ideal = keys.length / servers.length, cnt = servers.map(s => own.filter(o => o === s).length), mx = Math.max(...cnt);
    q1(el, '#rb').innerHTML = servers.map((s, i) => `<div class="hbar"><span>${s}</span><div><i style="width:${cnt[i] / Math.max(mx, ideal) * 100}%;background:${color(s)}"></i></div><b>${cnt[i]}</b></div>`).join('') + `<p class="mute small">Ideal: ${ideal.toFixed(1)} keys each. Busiest server holds ${(mx / ideal).toFixed(2)}× its fair share.</p>`;
    q1(el, '#rm').innerHTML = msg;
  };
  const change = (fn, label) => {
    const before = own, nb = servers.length; fn(); const na = servers.length; own = owners();
    moved = new Set(before.map((o, i) => o !== own[i] ? i : -1).filter(i => i >= 0));
    const modMoved = keys.filter(k => { const h = Math.floor(hash(k) * 4294967296); return h % nb !== h % na; }).length;
    msg = `${label}: <b>${moved.size} of ${keys.length}</b> keys moved with consistent hashing (enlarged dots). With <code>hash % N</code>, <b>${modMoved}</b> would have moved.`;
    render();
  };
  el.addEventListener('click', e => {
    const rm = e.target.closest('[data-rm]');
    if (rm) { if (servers.length <= 1) { msg = 'Keep at least one server.'; return render(); } return change(() => { servers = servers.filter(s => s !== rm.dataset.rm); }, `Removed ${rm.dataset.rm}`); }
    if (e.target.closest('[data-op="add"]')) { if (servers.length >= 8) { msg = 'This demo stops at 8 servers.'; return render(); } const s = 'S' + [1, 2, 3, 4, 5, 6, 7, 8].find(i => !servers.includes('S' + i)); change(() => servers.push(s), `Added ${s}`); }
  });
  q1(el, '#rs').addEventListener('input', e => { vn = +e.target.value; q1(el, '#rv').textContent = vn; own = owners(); moved = new Set(); msg = vn > 1 ? `Each server now has ${vn} points on the ring — load evens out.` : 'One point per server — arcs, and loads, are uneven.'; render(); });
  ctx.observe(fig, draw); render();
};

/* ── Database indexing ── */
Labs.dbindex = el => {
  let e10 = 6, fan = 256, idx = 2;
  el.innerHTML = `<div class="ctrls"><label class="field grow">Rows in table <b id="xn"></b><input type="range" id="xr" min="3" max="10" step="0.5" value="${e10}"></label>
    <label class="field">Keys per B-tree page<select id="xf">${[16, 64, 128, 256, 512].map(f => `<option ${f === fan ? 'selected' : ''}>${f}</option>`).join('')}</select></label></div>
    <div class="split"><div class="pane"><h4>Find one row by id</h4><div id="xc"></div></div><div class="pane"><h4>B-tree shape</h4><div id="xt" class="btree"></div></div></div>
    <div class="pane"><h4>The write cost of indexes</h4><label class="field grow">Indexes on the table <b id="xi"></b><input type="range" id="xs" min="0" max="8" value="${idx}"></label><p id="xw" class="log"></p></div>
    <p class="mute small">Time estimates assume about 0.1 µs to scan a row in memory and about 0.1 ms per uncached page read — illustrative only.</p>`;
  const render = () => {
    const n = Math.round(10 ** e10), lv = Math.max(1, Math.ceil(Math.log(n) / Math.log(fan)));
    q1(el, '#xn').textContent = fmt(n); q1(el, '#xi').textContent = idx;
    const w = v => 3 + 97 * Math.log10(v) / 10;
    q1(el, '#xc').innerHTML = `<div class="hbar"><span>Full scan</span><div><i class="bad" style="width:${w(n)}%"></i></div><b>${compact(n)} rows</b></div>
      <div class="hbar"><span>B-tree index</span><div><i class="good" style="width:${w(lv)}%"></i></div><b>${lv} pages</b></div>
      <p>Scan ≈ <b>${fmtTime(n * 1e-7)}</b> · Index ≈ <b>${fmtTime(lv * 1e-4)}</b> (upper levels are usually cached, so often faster)</p>`;
    let t = '', nodes = 1;
    for (let l = 0; l < lv; l++) { const shown = Math.min(nodes, 9); t += `<div class="lvl"><span class="mute small">Level ${l + 1}</span><div>${Array.from({ length: shown }, (_, i) => `<i class="${i === Math.floor(shown / 2) ? 'on' : ''}"></i>`).join('')}${nodes > shown ? `<em>+ ${compact(nodes - shown)}</em>` : ''}</div></div>`; nodes = Math.min(nodes * fan, Math.ceil(n / fan) || 1); }
    q1(el, '#xt').innerHTML = t + `<p class="mute small">The highlighted page at each level is the one a lookup reads. Fan-out ${fan} means each level multiplies reach by ${fan}.</p>`;
    q1(el, '#xw').innerHTML = `Every INSERT writes the row plus <b>${idx}</b> index entr${idx === 1 ? 'y' : 'ies'}: <b>${idx + 1}</b> structures to update instead of 1. ${idx > 4 ? 'Write-heavy tables suffer here — keep only indexes that real queries use.' : idx === 0 ? 'Fast writes, but every lookup by anything is a full scan.' : 'A reasonable balance for most tables.'}`;
  };
  q1(el, '#xr').addEventListener('input', e => { e10 = +e.target.value; render(); });
  q1(el, '#xf').addEventListener('change', e => { fan = +e.target.value; render(); });
  q1(el, '#xs').addEventListener('input', e => { idx = +e.target.value; render(); });
  render();
};

/* ── Message queue simulation ── */
Labs.mq = (el, ctx) => {
  let rate = 12, cons = 3, per = 5, q = 0, acc = 0, cacc = 0, spike = 0, run = true, hist = [], inR = 0, outR = 0;
  el.innerHTML = `<div class="ctrls"><label class="field grow">Producers send <b id="mr"></b><input type="range" id="mi" min="0" max="60" value="${rate}"></label>
    <label class="field grow">Consumers <b id="mc"></b><input type="range" id="ms" min="1" max="10" value="${cons}"></label></div>
    <div class="ctrls"><button class="btn" data-op="spike">Traffic spike ×5 for 3 s</button><button class="btn" data-op="crash">Crash a consumer</button><button class="btn" data-op="pause" id="mp">Pause</button><button class="btn ghost" data-op="drain">Empty queue</button></div>
    <div class="pipe"><div class="pbox">Producers<small id="mpi"></small></div><div class="tray" id="mt"></div><div class="pbox">Consumers<small id="mco"></small><div class="workers" id="mw"></div></div></div>
    <div class="fig short"><svg role="img" aria-label="Backlog over time"></svg></div>
    <div class="statrow" id="mstat"></div>`;
  const fig = q1(el, '.fig'), svg = q1(el, 'svg');
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight; if (!W) return;
    const mx = Math.max(20, ...hist), x = i => 40 + i / 119 * (W - 52), y = v => H - 22 - v / mx * (H - 36);
    const pts = hist.map((v, i) => `${x(i + 120 - hist.length).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    svg.innerHTML = `<line x1="40" x2="${W - 12}" y1="${H - 22}" y2="${H - 22}" class="sv-axis"/><text x="34" y="${y(mx) + 4}" text-anchor="end" class="sv-lbl">${fmt(mx)}</text><text x="34" y="${H - 18}" text-anchor="end" class="sv-lbl">0</text><text x="${W - 12}" y="${H - 6}" text-anchor="end" class="sv-lbl">backlog over the last 30 s</text>` + (hist.length > 1 ? `<polyline points="${pts}" fill="none" stroke="var(--blue)" stroke-width="2.5"/>` : '');
  };
  const render = () => {
    q1(el, '#mr').textContent = rate + ' msg/s'; q1(el, '#mc').textContent = `${cons} × ${per} msg/s = ${cons * per} msg/s`;
    q1(el, '#mpi').textContent = `${Math.round(inR)} msg/s${spike > 0 ? ' (spike)' : ''}`; q1(el, '#mco').textContent = `${Math.round(outR)} msg/s done`;
    const shown = Math.min(q, 60);
    q1(el, '#mt').innerHTML = Array.from({ length: shown }, () => '<i></i>').join('') + (q > 60 ? `<em>+${fmt(q - 60)}</em>` : '') + (q ? '' : '<span class="mute small">queue empty</span>');
    q1(el, '#mw').innerHTML = Array.from({ length: cons }, (_, i) => `<i class="${q > 0 || i < Math.round(outR / per) ? 'busy' : ''}"></i>`).join('');
    const net = (spike > 0 ? rate * 5 : rate) - cons * per;
    q1(el, '#mstat').innerHTML = `<span>Backlog <b>${fmt(q)}</b> messages</span><span>${net > 0 ? `<b class="bad">Growing ~${net}/s</b> — add ${Math.ceil(net / per)} consumer${Math.ceil(net / per) > 1 ? 's' : ''}` : q ? `<b class="good">Draining</b> in about ${Math.ceil(q / Math.max(1, -net))} s` : '<b class="good">Keeping up</b>'}</span><span>Headroom <b>${cons * per - rate}</b> msg/s</span>`;
    draw();
  };
  const tick = () => {
    if (!run) return;
    const dt = .25, r = spike > 0 ? rate * 5 : rate; spike -= dt;
    acc += r * dt; const add = Math.floor(acc); acc -= add; q += add; inR = r;
    cacc += cons * per * dt; const can = Math.floor(cacc); cacc -= can; const take = Math.min(q, can); q -= take; outR = take / dt;
    if (q === 0) cacc = Math.min(cacc, 1);
    hist.push(q); if (hist.length > 120) hist.shift();
    render();
  };
  q1(el, '#mi').addEventListener('input', e => { rate = +e.target.value; render(); });
  q1(el, '#ms').addEventListener('input', e => { cons = +e.target.value; render(); });
  el.addEventListener('click', e => {
    const op = e.target.closest('[data-op]')?.dataset.op;
    if (op === 'spike') spike = 3;
    if (op === 'crash' && cons > 1) { cons--; q1(el, '#ms').value = cons; }
    if (op === 'pause') { run = !run; q1(el, '#mp').textContent = run ? 'Pause' : 'Resume'; }
    if (op === 'drain') { q = 0; hist = []; }
    render();
  });
  ctx.every(tick, 250); ctx.observe(fig, draw); render();
};

/* ── Token bucket rate limiter ── */
Labs.rate = (el, ctx) => {
  let cap = 10, refill = 2, tokens = 10, auto = false, ar = 4, acc = 0, ok = 0, no = 0, tl = [];
  el.innerHTML = `<div class="ctrls"><label class="field grow">Bucket capacity <b id="rc"></b><input type="range" id="rci" min="1" max="20" value="${cap}"></label>
    <label class="field grow">Refill <b id="rr"></b><input type="range" id="rri" min="0.5" max="10" step="0.5" value="${refill}"></label></div>
    <div class="ctrls"><button class="btn pri" data-op="one">Send 1 request</button><button class="btn" data-op="burst">Burst of 10</button>
    <label class="check"><input type="checkbox" id="ra"> Steady traffic</label><label class="field grow">at <b id="rar"></b><input type="range" id="rai" min="1" max="12" value="${ar}"></label></div>
    <div class="split rl"><div class="bucket2"><div class="tokens" id="rt"></div><b id="rn"></b><small>tokens</small></div>
    <div><div class="timeline" id="rtl"></div><div class="statrow" id="rs"></div><p class="log" id="rlog" aria-live="polite">Each request spends one token. No token → HTTP 429.</p></div></div>`;
  const render = () => {
    q1(el, '#rc').textContent = cap + ' tokens'; q1(el, '#rr').textContent = refill + ' tokens/s'; q1(el, '#rar').textContent = ar + ' req/s';
    const full = Math.floor(tokens);
    q1(el, '#rt').innerHTML = Array.from({ length: cap }, (_, i) => `<i class="${i < full ? 'on' : i === full ? 'part' : ''}" style="${i === full ? `--f:${(tokens - full) * 100}%` : ''}"></i>`).join('');
    q1(el, '#rn').textContent = tokens.toFixed(1);
    q1(el, '#rtl').innerHTML = tl.map(t => `<i class="${t ? 'ok' : 'no'}"></i>`).join('') || '<span class="mute small">Requests will appear here.</span>';
    q1(el, '#rs').innerHTML = `<span>Accepted <b class="good">${ok}</b></span><span>Rejected (429) <b class="bad">${no}</b></span><span>Long-run limit <b>${refill}/s</b>, bursts up to <b>${cap}</b></span>`;
  };
  const req = () => { const pass = tokens >= 1; if (pass) { tokens -= 1; ok++; } else no++; tl.push(pass ? 1 : 0); if (tl.length > 48) tl.shift(); return pass; };
  const tick = () => { tokens = Math.min(cap, tokens + refill * .1); if (auto) { acc += ar * .1; while (acc >= 1) { acc--; req(); } } render(); };
  q1(el, '#rci').addEventListener('input', e => { cap = +e.target.value; tokens = Math.min(tokens, cap); render(); });
  q1(el, '#rri').addEventListener('input', e => { refill = +e.target.value; render(); });
  q1(el, '#rai').addEventListener('input', e => { ar = +e.target.value; render(); });
  q1(el, '#ra').addEventListener('change', e => { auto = e.target.checked; q1(el, '#rlog').innerHTML = auto ? (ar > refill ? `Sending ${ar}/s against a refill of ${refill}/s: the bucket drains, then only ${refill}/s get through.` : `Sending ${ar}/s, within the ${refill}/s refill: everything passes.`) : 'Steady traffic off.'; });
  el.addEventListener('click', e => {
    const op = e.target.closest('[data-op]')?.dataset.op;
    if (op === 'one') q1(el, '#rlog').innerHTML = req() ? 'Accepted — one token spent.' : '<b class="bad">429 Too Many Requests</b> — the bucket is empty. Wait for a refill.';
    if (op === 'burst') { let p = 0; for (let i = 0; i < 10; i++) p += req(); q1(el, '#rlog').innerHTML = `Burst of 10: <b>${p}</b> accepted, <b>${10 - p}</b> rejected. The bucket absorbs bursts up to its capacity.`; }
    render();
  });
  ctx.every(tick, 100); render();
};

/* ── URL shortener: estimator, base62, architecture ── */
Labs.url = el => {
  const ALPHA = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const b62 = n => { if (n === 0) return '0'; let s = ''; while (n > 0) { s = ALPHA[n % 62] + s; n = Math.floor(n / 62); } return s; };
  const bytes = b => { const u = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']; let i = 0; while (b >= 1000 && i < u.length - 1) { b /= 1000; i++; } return (b < 10 ? b.toFixed(1) : fmt(b)) + ' ' + u[i]; };
  let id = 125000000000, made = [];
  el.innerHTML = `<div class="pane"><h4>Back-of-envelope estimator</h4><div class="ctrls">
    <label class="field wide">New links per day<input id="ud" type="number" min="1000" step="1000000" value="100000000"></label>
    <label class="field">Reads per write<input id="ur" type="number" min="1" value="100"></label>
    <label class="field">Years kept<input id="uy" type="number" min="1" max="50" value="5"></label>
    <label class="field">Bytes per record<input id="ub" type="number" min="50" value="500"></label></div><div class="kpis wide" id="uk"></div>
    <p class="mute small">Cache size is an upper bound: 20% of a day's reads × record size. Repeated reads of the same links make the real number smaller.</p></div>
    <div class="pane"><h4>Request path</h4><div class="arch"><div class="abox">Client</div><i></i><div class="abox">Load balancer</div><i></i><div class="abox">App servers<small>stateless, ×N</small></div><i></i>
    <div class="agroup"><div class="abox hot">Redis cache<small>hot codes, ~90% of reads</small></div><div class="abox">Key–value store<small>code → URL, sharded by code</small></div><div class="abox">ID range service<small>hands out counter blocks</small></div><div class="abox">Click queue → analytics<small>keeps redirects fast</small></div></div></div></div>
    <div class="pane"><h4>Counter + base62 in action</h4><div class="ctrls"><label class="field grow">Long URL<input id="uu" type="text" value="https://example.com/articles/2026/how-consistent-hashing-works?ref=newsletter"></label><button class="btn pri" data-op="short">Shorten</button></div><ul class="made" id="um"></ul></div>`;
  const calc = () => {
    const d = Math.max(1, num(el, '#ud', 1e8)), r = Math.max(1, num(el, '#ur', 100)), y = Math.max(1, num(el, '#uy', 5)), b = Math.max(1, num(el, '#ub', 500));
    const w = d / 86400, rd = w * r, total = d * 365 * y; let L = 1; while (62 ** L < total) L++;
    q1(el, '#uk').innerHTML = `<div><span>Writes</span><b>${fmt(w)}/s</b></div><div><span>Redirects</span><b>${fmt(rd)}/s</b></div><div><span>Links stored</span><b>${compact(total)}</b></div><div><span>Storage</span><b>${bytes(total * b)}</b></div><div><span>Code length</span><b>${L} chars</b><small>62<sup>${L}</sup> ≈ ${compact(62 ** L)}</small></div><div><span>Cache (upper bound)</span><b>${bytes(d * r * .2 * b)}</b></div>`;
  };
  el.addEventListener('input', e => { if (['ud', 'ur', 'uy', 'ub'].includes(e.target.id)) calc(); });
  el.addEventListener('click', e => {
    if (!e.target.closest('[data-op="short"]')) return;
    const u = q1(el, '#uu').value.trim() || 'https://example.com';
    id += rnd(1, 3); made.unshift({ id, c: b62(id), u }); made = made.slice(0, 4);
    q1(el, '#um').innerHTML = made.map(m => `<li><code>sho.rt/${m.c}</code><span class="mute small">id ${fmt(m.id)} → base62</span><span class="url">${esc(m.u)}</span></li>`).join('');
  });
  calc();
};
