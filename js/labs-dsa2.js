/* More DSA labs */

/* draw a binary tree (nodes {v,l,r}) laid out in-order; cls(n) → class, tag(n) → small label */
function drawBin(svg, W, H, root, cls = () => '', tag = null) {
  if (!root) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" class="sv-lbl">Empty tree</text>`; return; }
  const list = [], pos = new Map();
  const walk = (n, d) => { if (!n) return; walk(n.l, d + 1); pos.set(n, { d, i: list.length }); list.push(n); walk(n.r, d + 1); };
  walk(root, 0);
  const depth = Math.max(...[...pos.values()].map(p => p.d)) + 1, dy = Math.min(62, (H - 56) / Math.max(1, depth - 1));
  const gap = (W - 48) / Math.max(1, list.length - 1), r = Math.max(10, Math.min(18, gap / 2 - 1, dy / 2 - 2));
  pos.forEach(p => { p.x = list.length === 1 ? W / 2 : 24 + p.i * gap; p.y = 30 + p.d * dy; });
  let o = '';
  pos.forEach((p, n) => [n.l, n.r].forEach(c => { if (c) { const q = pos.get(c); o += `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" class="sv-edge"/>`; } }));
  pos.forEach((p, n) => { o += `<g class="sv-node ${cls(n)}"><circle cx="${p.x}" cy="${p.y}" r="${r}"/><text x="${p.x}" y="${p.y}" style="font-size:${Math.max(10, r * .8)}px">${n.v}</text></g>`; if (tag) o += `<text x="${p.x}" y="${p.y - r - 5}" text-anchor="middle" class="sv-lbl small">${tag(n)}</text>`; });
  svg.innerHTML = o;
}

/* ── N-Queens backtracking ── */
Labs.queens = (el, ctx) => {
  let N = 6, it, cur, cols, placed, backs, sols, running = false;
  function* solve(n) {
    const c = [];
    function* place(r) {
      if (r === n) { yield { t: 'sol', cols: [...c] }; return; }
      for (let col = 0; col < n; col++) {
        const bad = c.findIndex((cc, rr) => cc === col || Math.abs(cc - col) === r - rr);
        yield { t: 'try', r, c: col, bad, cols: [...c] };
        if (bad < 0) { c[r] = col; yield { t: 'place', r, c: col, cols: [...c] }; yield* place(r + 1); c.length = r; yield { t: 'back', r, c: col, cols: [...c] }; }
      }
    }
    yield* place(0); yield { t: 'end', cols: [...c] };
  }
  el.innerHTML = `<div class="ctrls"><label class="field">Board size<select id="qn">${[4, 5, 6, 7, 8].map(n => `<option ${n === N ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <button class="btn" data-op="step">Step</button><button class="btn pri" data-op="sol">Find next solution</button><button class="btn" data-op="pause">Pause</button><button class="btn ghost" data-op="reset">Reset</button>
    <label class="field grow">Speed<input type="range" id="qs" min="1" max="100" value="60"></label></div>
    <div class="split"><div class="qboard" id="qb"></div><div><div class="statrow" id="qt"></div><p class="log" id="ql" aria-live="polite"></p><p class="mute small">Row r is recursion depth r. A red square shows which queen attacks the square being tried.</p></div></div>`;
  const reset = () => { N = +q1(el, '#qn').value; it = solve(N); cur = { t: 'start', cols: [] }; placed = backs = sols = 0; running = false; render('Press Step or Find next solution.'); };
  const render = msg => {
    const b = q1(el, '#qb'); b.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
    let h = '';
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      let k = (r + c) % 2 ? 'dk' : '';
      if (cur.cols[r] === c) k += cur.t === 'sol' ? ' qq win' : ' qq';
      if ((cur.t === 'try' || cur.t === 'back') && cur.r === r && cur.c === c) k += cur.t === 'try' && cur.bad >= 0 ? ' bad' : cur.t === 'back' ? ' back' : ' ok';
      if (cur.t === 'try' && cur.bad >= 0 && cur.bad === r && cur.cols[r] === c) k += ' atk';
      h += `<div class="${k}">${cur.cols[r] === c || (cur.t === 'back' && cur.r === r && cur.c === c) ? '♛' : ''}</div>`;
    }
    b.innerHTML = h;
    q1(el, '#qt').innerHTML = `<span>Placements <b>${placed}</b></span><span>Backtracks <b>${backs}</b></span><span>Solutions found <b>${sols}</b></span>`;
    if (msg) q1(el, '#ql').innerHTML = msg;
  };
  const step = () => {
    const nx = it.next(); if (nx.done) return false; cur = nx.value;
    let m = '';
    if (cur.t === 'try') m = cur.bad >= 0 ? `Row ${cur.r}, column ${cur.c}: attacked by the queen in row ${cur.bad} — skip.` : `Row ${cur.r}, column ${cur.c}: safe.`;
    if (cur.t === 'place') { placed++; m = `Place a queen at row ${cur.r}, column ${cur.c}, then recurse into row ${cur.r + 1}.`; }
    if (cur.t === 'back') { backs++; m = `Backtrack: remove the queen from row ${cur.r}, column ${cur.c} and try the next column.`; }
    if (cur.t === 'sol') { sols++; m = `<b class="good">Solution ${sols}!</b> All ${N} queens are safe.`; }
    if (cur.t === 'end') m = `<b>Search complete:</b> ${sols} solution${sols === 1 ? '' : 's'} for ${N}×${N}.`;
    render(m); return cur.t !== 'end';
  };
  const delay = () => { const s = +q1(el, '#qs').value; return Math.round(4 + 500 * (1 - s / 100) ** 2); };
  el.addEventListener('click', async e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op) return;
    if (op === 'pause') { running = false; return; }
    if (running) return;
    if (op === 'reset') return reset();
    if (op === 'step') return void step();
    running = true;
    while (running && ctx.alive && step()) { if (cur.t === 'sol') break; await ctx.sleep(delay()); }
    running = false;
  });
  q1(el, '#qn').addEventListener('change', reset);
  reset();
};

/* ── Greedy interval scheduling ── */
Labs.greedy = (el, ctx) => {
  const base = [['A', 0, 10], ['B', 1, 4], ['C', 4, 7], ['D', 7, 10], ['E', 10, 13], ['F', 3, 5], ['G', 11, 12], ['H', 12, 15], ['I', 13, 16]];
  let iv = base.map(x => [...x]), rule = 'end', state = {}, busy = false, res = {};
  const rules = { start: ['Earliest start', (a, b) => a[1] - b[1]], short: ['Shortest first', (a, b) => (a[2] - a[1]) - (b[2] - b[1]) || a[2] - b[2]], end: ['Earliest finish', (a, b) => a[2] - b[2]] };
  const T = () => Math.max(...iv.map(x => x[2]));
  const pick = r => { const s = [...iv].sort(rules[r][1]), keep = []; for (const x of s) if (keep.every(k => x[2] <= k[1] || x[1] >= k[2])) keep.push(x); return { order: s, keep }; };
  el.innerHTML = `<div class="ctrls"><div class="seg" id="gr">${Object.entries(rules).map(([k, v]) => `<button data-r="${k}" class="${k === rule ? 'on' : ''}">${v[0]}</button>`).join('')}</div>
    <button class="btn pri" data-op="run">Run</button><button class="btn" data-op="rand">Random meetings</button><button class="btn ghost" data-op="base">Classic example</button></div>
    <div class="tl" id="gt"></div><div class="statrow" id="gs"></div><p class="log" id="gl" aria-live="polite">Pick a rule and press Run. Bars are meetings in one room; chosen ones turn green.</p>`;
  const render = () => {
    const t = T();
    q1(el, '#gt').innerHTML = iv.map(x => `<div class="tlr"><span>${x[0]}</span><div><i class="${state[x[0]] || ''}" style="left:${x[1] / t * 100}%;width:${(x[2] - x[1]) / t * 100}%">${x[1]}–${x[2]}</i></div></div>`).join('') + `<div class="tlr axis"><span></span><div>${Array.from({ length: t + 1 }, (_, k) => k % 2 ? '' : `<b style="left:${k / t * 100}%">${k}</b>`).join('')}</div></div>`;
    q1(el, '#gs').innerHTML = Object.entries(rules).map(([k, v]) => `<span>${v[0]} <b>${res[k] ?? '–'}</b></span>`).join('');
  };
  const compute = () => { Object.keys(rules).forEach(k => res[k] = pick(k).keep.length); };
  el.addEventListener('click', async e => {
    const r = e.target.closest('[data-r]');
    if (r && !busy) { rule = r.dataset.r; el.querySelectorAll('#gr button').forEach(b => b.classList.toggle('on', b === r)); state = {}; return render(); }
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op || busy) return;
    if (op === 'rand') { iv = 'ABCDEFGHI'.split('').map(n => { const s = rnd(0, 13), d = rnd(1, 6); return [n, s, Math.min(16, s + d)]; }); state = {}; compute(); return render(); }
    if (op === 'base') { iv = base.map(x => [...x]); state = {}; compute(); return render(); }
    busy = true; state = {}; const { order } = pick(rule), keep = [];
    for (const x of order) {
      state[x[0]] = 'cur'; render(); await ctx.sleep(450); if (!ctx.alive) return;
      const ok = keep.every(k => x[2] <= k[1] || x[1] >= k[2]);
      if (ok) keep.push(x); state[x[0]] = ok ? 'pick' : 'skip';
      q1(el, '#gl').innerHTML = `${rules[rule][0]}: meeting ${x[0]} (${x[1]}–${x[2]}) ${ok ? 'fits — take it.' : 'overlaps a chosen meeting — skip.'}`;
      render();
    }
    const best = Math.max(...Object.values(res));
    q1(el, '#gl').innerHTML = `<b>${rules[rule][0]}</b> scheduled <b>${keep.length}</b> meetings. ${keep.length === best ? 'That is the maximum for this set.' : `The optimum is ${best} — this greedy rule is not always right.`}`;
    busy = false;
  });
  compute(); render();
};

/* ── Monotonic stack: next greater element ── */
Labs.mono = (el, ctx) => {
  let a, i, st, res, log, auto = false;
  const fresh = () => { a = Array.from({ length: 10 }, () => rnd(1, 20)); i = 0; st = []; res = Array(10).fill(null); log = []; };
  el.innerHTML = `<div class="ctrls"><button class="btn pri" data-op="step">Step</button><button class="btn" data-op="run">Run</button><button class="btn ghost" data-op="new">New array</button></div>
    <div class="stage"><div class="cells" id="ma"></div><p class="mute small" style="margin:10px 0 4px">Next greater element</p><div class="cells" id="mr"></div></div>
    <div class="trace"><span class="mute">Stack (bottom → top):</span> <span id="ms"></span></div><ol class="steps" id="ml"></ol>`;
  const render = () => {
    q1(el, '#ma').innerHTML = a.map((v, k) => `<div class="cell ${k === i - 1 ? 'mid' : st.includes(k) ? 'win' : k < i ? 'out' : ''}"><span class="v">${v}</span><span class="i">${k}</span></div>`).join('');
    q1(el, '#mr').innerHTML = res.map((v, k) => `<div class="cell ${v !== null && v >= 0 ? 'hit' : ''}"><span class="v">${v === null ? '?' : v < 0 ? '−1' : v}</span><span class="i">${k}</span></div>`).join('');
    q1(el, '#ms').innerHTML = st.length ? st.map(k => `<span class="chip">${a[k]}<small class="mute">@${k}</small></span>`).join(' ') : '<span class="mute">empty</span>';
    q1(el, '#ml').innerHTML = log.map(l => `<li>${l}</li>`).join('');
    const b = q1(el, '#ml'); b.scrollTop = b.scrollHeight;
  };
  const step = () => {
    if (i > a.length) return false;
    if (i === a.length) { st.forEach(k => res[k] = -1); log.push(`End: ${st.length} value${st.length === 1 ? '' : 's'} left on the stack have no greater element → −1.`); st = []; i++; render(); return false; }
    const popped = [];
    while (st.length && a[st[st.length - 1]] < a[i]) { const k = st.pop(); res[k] = a[i]; popped.push(a[k]); }
    st.push(i);
    log.push(`Read ${a[i]}: ${popped.length ? `it is the next greater for ${popped.join(', ')} → pop` : 'nothing smaller on top'}; push ${a[i]}.`);
    i++; render(); return true;
  };
  el.addEventListener('click', async e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op || auto) return;
    if (op === 'new') { fresh(); render(); }
    if (op === 'step') step();
    if (op === 'run') { auto = true; while (ctx.alive && step()) await ctx.sleep(600); auto = false; }
  });
  fresh(); render();
};

/* ── Bit manipulation ── */
Labs.bits = el => {
  let A = 44, B = 13, op = 'and';
  const ops = { and: ['A & B', (a, b) => a & b], or: ['A | B', (a, b) => a | b], xor: ['A ^ B', (a, b) => a ^ b], not: ['~A', a => ~a & 255], shl: ['A << 1', a => (a << 1) & 255], shr: ['A >> 1', a => a >> 1], low: ['A & (A − 1)', a => a & (a - 1)], iso: ['A & −A', a => a & ((256 - a) & 255)] };
  el.innerHTML = `<div class="ctrls"><div class="seg" id="bo">${Object.entries(ops).map(([k, v]) => `<button data-o="${k}" class="${k === op ? 'on' : ''}">${v[0]}</button>`).join('')}</div></div>
    <div class="stage bitbox" id="bb"></div><div class="statrow" id="bs"></div><p class="log" id="bl"></p><p class="mute small">8-bit unsigned values. Click any bit of A or B to flip it, or type a number.</p>`;
  const row = (name, v, edit, cls = '') => `<div class="brow ${cls}"><span class="bn">${name}</span><div class="bcells">${Array.from({ length: 8 }, (_, k) => { const bit = 7 - k, on = (v >> bit) & 1; return edit ? `<button class="bit ${on ? 'on' : ''}" data-v="${name}" data-b="${bit}" aria-label="${name} bit ${bit}">${on}</button>` : `<span class="bit ${on ? 'on' : ''}">${on}</span>`; }).join('')}</div>${edit ? `<input type="number" min="0" max="255" value="${v}" data-n="${name}" aria-label="${name} as a number">` : `<b>${v}</b>`}<span class="mute small">0x${v.toString(16).padStart(2, '0').toUpperCase()}</span></div>`;
  const notes = { and: 'AND keeps a 1 only where both have a 1 — use it with a mask to test or clear bits.', or: 'OR sets a bit wherever either has a 1 — use it to turn flags on.', xor: 'XOR is 1 where the bits differ. A ^ B ^ B gives back A.', not: 'NOT flips every bit (kept to 8 bits here).', shl: 'Shift left by 1 doubles the value (bits pushed past bit 7 fall off).', shr: 'Shift right by 1 halves the value, rounding down.', low: 'Clears the lowest set bit. Repeat until 0 to count set bits; result 0 means A was a power of two.', iso: 'Keeps only the lowest set bit — the step size used by Fenwick trees.' };
  const render = () => {
    const f = ops[op][1], r = f(A, B), uses = !['not', 'shl', 'shr', 'low', 'iso'].includes(op);
    q1(el, '#bb').innerHTML = `<div class="brow head"><span class="bn"></span><div class="bcells">${[128, 64, 32, 16, 8, 4, 2, 1].map(x => `<span>${x}</span>`).join('')}</div></div>` + row('A', A, true) + (uses ? row('B', B, true) : '') + row(ops[op][0], r, false, 'res');
    const pc = x => x.toString(2).split('1').length - 1;
    q1(el, '#bs').innerHTML = `<span>Set bits in A <b>${pc(A)}</b></span><span>A is a power of two <b>${A > 0 && !(A & (A - 1)) ? 'yes' : 'no'}</b></span><span>A is ${A % 2 ? 'odd' : 'even'} (bit 0 = ${A & 1})</span>`;
    q1(el, '#bl').textContent = notes[op];
  };
  el.addEventListener('click', e => {
    const o = e.target.closest('[data-o]'); if (o) { op = o.dataset.o; el.querySelectorAll('#bo button').forEach(b => b.classList.toggle('on', b === o)); return render(); }
    const b = e.target.closest('[data-b]'); if (b) { const m = 1 << +b.dataset.b; if (b.dataset.v === 'A') A ^= m; else B ^= m; render(); }
  });
  el.addEventListener('change', e => { const n = e.target.dataset?.n; if (!n) return; const v = Math.max(0, Math.min(255, parseInt(e.target.value, 10) || 0)); if (n === 'A') A = v; else B = v; render(); });
  render();
};

/* ── KMP string matching ── */
Labs.kmp = (el, ctx) => {
  let frames = [], f = -1, T, P, lps, hits, naive, busy = false;
  el.innerHTML = `<div class="ctrls"><label class="field grow">Text<input id="kt" type="text" maxlength="40" value="abababcabababcababab"></label><label class="field">Pattern<input id="kp" type="text" maxlength="10" value="ababc"></label></div>
    <div class="ctrls"><button class="btn" data-op="step">Step</button><button class="btn pri" data-op="run">Run KMP</button><button class="btn ghost" data-op="reset">Reset</button></div>
    <div class="scroll"><div class="kgrid" id="kg"></div></div><div class="scroll"><table class="tbl lab-tbl lps" id="kl"></table></div><div class="statrow" id="ks"></div><p class="log" id="km" aria-live="polite"></p>`;
  const prep = () => {
    T = q1(el, '#kt').value.slice(0, 40) || 'a'; P = q1(el, '#kp').value.slice(0, 10) || 'a';
    lps = Array(P.length).fill(0);
    for (let i = 1, len = 0; i < P.length;) { if (P[i] === P[len]) lps[i++] = ++len; else if (len) len = lps[len - 1]; else lps[i++] = 0; }
    frames = []; hits = [];
    for (let i = 0, j = 0; i < T.length;) {
      const eq = T[i] === P[j]; frames.push({ i, j, eq });
      if (eq) { i++; j++; if (j === P.length) { hits.push(i - j); frames.push({ i: i - 1, j: j - 1, hit: i - j }); j = lps[j - 1]; } }
      else if (j) j = lps[j - 1]; else i++;
    }
    naive = 0; for (let s = 0; s + P.length <= T.length; s++) for (let k = 0; k < P.length; k++) { naive++; if (T[s + k] !== P[k]) break; }
    f = -1; render();
  };
  const render = () => {
    const fr = frames[f], cmp = frames.slice(0, f + 1).filter(x => !('hit' in x)).length, found = new Set(frames.slice(0, f + 1).filter(x => 'hit' in x).flatMap(x => [...P].map((_, k) => x.hit + k)));
    const n = T.length, shift = fr ? fr.i - fr.j : 0;
    q1(el, '#kg').style.gridTemplateColumns = `repeat(${n}, 28px)`;
    q1(el, '#kg').innerHTML = [...T].map((c, k) => `<span class="kc ${found.has(k) ? 'found' : ''} ${fr && k === fr.i ? (fr.eq === false ? 'no' : 'yes') : ''}" style="grid-row:1;grid-column:${k + 1}">${esc(c)}</span>`).join('') +
      (fr ? [...P].map((c, k) => `<span class="kc pat ${k === fr.j ? (fr.eq === false ? 'no' : 'yes') : k < fr.j ? 'yes2' : ''}" style="grid-row:2;grid-column:${shift + k + 1}">${esc(c)}</span>`).join('') : '');
    q1(el, '#kl').innerHTML = `<tr><th>Pattern</th>${[...P].map(c => `<td>${esc(c)}</td>`).join('')}</tr><tr><th>LPS</th>${lps.map(v => `<td>${v}</td>`).join('')}</tr>`;
    q1(el, '#ks').innerHTML = `<span>KMP comparisons <b>${cmp}</b> of ${frames.filter(x => !('hit' in x)).length}</span><span>Naive comparisons <b>${naive}</b></span><span>Matches at <b>${hits.length ? hits.join(', ') : 'none'}</b></span>`;
    q1(el, '#km').innerHTML = !fr ? 'The LPS table is computed first, from the pattern alone.' : 'hit' in fr ? `<b class="good">Match at index ${fr.hit}.</b> Continue from LPS[${P.length - 1}] = ${lps[P.length - 1]} instead of starting over.` : fr.eq ? `text[${fr.i}] = pattern[${fr.j}] = “${esc(P[fr.j])}” → advance both.` : fr.j ? `Mismatch at pattern[${fr.j}]: shift the pattern so it resumes at LPS[${fr.j - 1}] = ${lps[fr.j - 1]}. The text pointer stays put.` : 'Mismatch at pattern[0]: move to the next text character.';
  };
  el.addEventListener('click', async e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op || busy) return;
    if (op === 'reset') return prep();
    if (op === 'step') { if (f < frames.length - 1) { f++; render(); } return; }
    busy = true; if (f >= frames.length - 1) f = -1;
    while (ctx.alive && f < frames.length - 1) { f++; render(); await ctx.sleep(380); }
    busy = false;
  });
  ['#kt', '#kp'].forEach(s => q1(el, s).addEventListener('input', () => { if (!busy) prep(); }));
  prep();
};

/* ── Trie ── */
Labs.trie = (el, ctx) => {
  const mk = () => ({ kids: {}, end: false });
  let root = mk(), path = new Set(), msg = '';
  const add = w => { let n = root; for (const c of w) n = n.kids[c] ??= mk(); const was = n.end; n.end = true; return !was; };
  const words = (n, pre, out) => { if (n.end) out.push(pre); Object.keys(n.kids).sort().forEach(c => words(n.kids[c], pre + c, out)); return out; };
  ['car', 'cart', 'care', 'cat', 'dog', 'dot', 'do'].forEach(add);
  el.innerHTML = `<div class="ctrls"><label class="field">Word<input id="tw" type="text" maxlength="10" value="cast" autocomplete="off"></label><button class="btn pri" data-op="add">Insert</button><button class="btn ghost" data-op="clear">Clear</button>
    <label class="field grow">Type a prefix to search<input id="tp" type="text" maxlength="10" value="ca" autocomplete="off"></label></div>
    <div class="fig"><svg role="img" aria-label="Trie"></svg></div><div class="statrow" id="ts"></div><p class="log" id="tl" aria-live="polite"></p>`;
  const fig = q1(el, '.fig'), svg = q1(el, 'svg');
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight; if (!W) return;
    const nodes = []; let leaf = 0;
    const lay = (n, d, ch, key) => { const kids = Object.keys(n.kids).sort(); const me = { n, d, ch, key, kids: [] }; nodes.push(me); if (!kids.length) me.x = leaf++; else { kids.forEach(c => me.kids.push(lay(n.kids[c], d + 1, c, key + c))); me.x = (me.kids[0].x + me.kids[me.kids.length - 1].x) / 2; } return me; };
    lay(root, 0, '', '');
    const depth = Math.max(...nodes.map(z => z.d)), dx = (W - 40) / Math.max(1, leaf - 1), dy = Math.min(56, (H - 44) / Math.max(1, depth)), r = Math.max(9, Math.min(15, dx / 2 - 2, dy / 2 - 3));
    const X = z => leaf === 1 ? W / 2 : 20 + z.x * dx, Y = z => 22 + z.d * dy;
    let o = '';
    nodes.forEach(z => z.kids.forEach(k => { o += `<line x1="${X(z)}" y1="${Y(z)}" x2="${X(k)}" y2="${Y(k)}" class="sv-edge ${path.has(k.key) ? 're' : ''}"/>`; }));
    nodes.forEach(z => { o += `<g class="sv-node ${path.has(z.key) ? 'path' : ''} ${z.n.end ? 'endw' : ''}"><circle cx="${X(z)}" cy="${Y(z)}" r="${r}"/>${z.n.end ? `<circle cx="${X(z)}" cy="${Y(z)}" r="${r - 3.5}" class="inner"/>` : ''}<text x="${X(z)}" y="${Y(z)}" style="font-size:${Math.max(10, r * .9)}px">${z.d ? esc(z.ch) : '•'}</text></g>`; });
    svg.innerHTML = o;
  };
  const search = () => {
    const p = q1(el, '#tp').value.toLowerCase().replace(/[^a-z]/g, ''); path = new Set(['']);
    let n = root, k = '';
    for (const c of p) { n = n.kids[c]; if (!n) break; k += c; path.add(k); }
    if (!p) msg = `${words(root, '', []).length} words stored. Type a prefix to search.`;
    else if (!n) msg = `No stored word starts with “${esc(p)}” — the walk stopped after “${esc(k) || '(root)'}”.`;
    else { const s = words(n, p, []); msg = `Walked ${p.length} node${p.length > 1 ? 's' : ''}. ${n.end ? `“${esc(p)}” is a word. ` : ''}Suggestions: ${s.length ? s.map(w => `<span class="chip">${esc(w)}</span>`).join(' ') : 'none'}`; }
    render();
  };
  const render = () => {
    let count = 0; const cnt = n => { count++; Object.values(n.kids).forEach(cnt); }; cnt(root);
    const ws = words(root, '', []);
    q1(el, '#ts').innerHTML = `<span>Words <b>${ws.length}</b></span><span>Nodes <b>${count}</b></span><span>Letters if stored separately <b>${ws.join('').length}</b></span>`;
    q1(el, '#tl').innerHTML = msg; draw();
  };
  el.addEventListener('click', e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op) return;
    if (op === 'clear') { root = mk(); return search(); }
    const w = q1(el, '#tw').value.toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return;
    let nodes = 0; const cnt = n => { nodes++; Object.values(n.kids).forEach(cnt); }; cnt(root);
    if (nodes > 45) { msg = 'This demo keeps the trie to about 45 nodes — clear it to add more.'; return render(); }
    const isNew = add(w); q1(el, '#tp').value = w; search();
    q1(el, '#tl').innerHTML = (isNew ? `Inserted “${esc(w)}”, reusing every existing node on its path. ` : `“${esc(w)}” was already stored. `) + q1(el, '#tl').innerHTML;
  });
  q1(el, '#tp').addEventListener('input', search);
  ctx.observe(fig, draw); search();
};

/* ── AVL tree with rotations ── */
Labs.avl = (el, ctx) => {
  const h = n => n ? n.h : 0, fix = n => (n.h = 1 + Math.max(h(n.l), h(n.r)), n);
  const rotR = y => { const x = y.l; y.l = x.r; x.r = fix(y); return fix(x); }, rotL = x => { const y = x.r; x.r = y.l; y.l = fix(x); return fix(y); };
  const clone = n => n && { v: n.v, h: n.h, l: clone(n.l), r: clone(n.r) };
  let root = null, seq = [], view = null, hot = null, busy = false, log = [];
  const insert = (n, v, rot) => {
    if (!n) return { v, l: null, r: null, h: 1 };
    if (v < n.v) n.l = insert(n.l, v, rot); else if (v > n.v) n.r = insert(n.r, v, rot); else return n;
    fix(n); const bf = h(n.l) - h(n.r);
    if (bf > 1) { if (v > n.l.v) { rot.push(`Left-Right at ${n.v}: rotate ${n.l.v} left, then ${n.v} right`); n.l = rotL(n.l); } else rot.push(`Left-Left at ${n.v}: rotate right`); return rotR(n); }
    if (bf < -1) { if (v < n.r.v) { rot.push(`Right-Left at ${n.v}: rotate ${n.r.v} right, then ${n.v} left`); n.r = rotR(n.r); } else rot.push(`Right-Right at ${n.v}: rotate left`); return rotL(n); }
    return n;
  };
  const plain = (n, v) => { if (!n) return { v, l: null, r: null, h: 1 }; if (v < n.v) n.l = plain(n.l, v); else if (v > n.v) n.r = plain(n.r, v); return fix(n); };
  const bstH = () => { let r = null; seq.forEach(v => r = plain(r, v)); return h(r); };
  el.innerHTML = `<div class="ctrls"><label class="field">Value 1–99<input id="av2" type="number" min="1" max="99" value="25"></label><button class="btn pri" data-op="ins">Insert</button>
    <button class="btn" data-op="sorted">Insert 10…70 in order</button><button class="btn" data-op="rand">Random 10</button><button class="btn ghost" data-op="clear">Clear</button></div>
    <div class="fig"><svg role="img" aria-label="AVL tree"></svg></div><div class="statrow" id="as2"></div><ol class="steps" id="al2"></ol>
    <p class="mute small">Small numbers above nodes are balance factors (left height − right height). Amber marks the node that went out of balance.</p>`;
  const fig = q1(el, '.fig'), svg = q1(el, 'svg');
  const bf = n => h(n.l) - h(n.r);
  const draw = () => { const W = fig.clientWidth, H = fig.clientHeight; if (W) drawBin(svg, W, H, view, n => n.v === hot ? 'cur' : '', n => { const b = bf(n); return b > 0 ? '+' + b : b; }); };
  const render = () => { draw(); q1(el, '#as2').innerHTML = `<span>Nodes <b>${seq.length}</b></span><span>AVL height <b>${h(root)}</b></span><span>Plain BST height for the same inserts <b>${bstH()}</b></span>`; q1(el, '#al2').innerHTML = log.slice(-8).map(l => `<li>${l}</li>`).join(''); };
  const ins = async v => {
    if (seq.includes(v)) { log.push(`${v} is already in the tree.`); return render(); }
    if (seq.length >= 20) { log.push('This demo holds 20 values.'); return render(); }
    const before = plain(clone(root), v), rot = [];
    root = insert(root, v, rot); seq.push(v);
    if (rot.length) {
      const path = []; let n = before; while (n) { path.push(n); n = v < n.v ? n.l : v > n.v ? n.r : null; }
      hot = path.reverse().find(x => Math.abs(bf(x)) > 1)?.v; view = before;
      log.push(`Insert ${v}: node ${hot} now has balance ${bf(path.find(x => x.v === hot)) > 0 ? '+' : ''}${bf(path.find(x => x.v === hot))}.`); render();
      await ctx.sleep(1100); if (!ctx.alive) return;
      log.push(`<b>${rot[0]}</b> — height back to ${h(root)}.`);
    } else log.push(`Insert ${v}: every balance factor is still −1, 0 or +1.`);
    hot = null; view = root; render();
  };
  el.addEventListener('click', async e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op || busy) return;
    busy = true;
    if (op === 'clear') { root = view = null; seq = []; log = ['Cleared.']; render(); }
    if (op === 'ins') await ins(Math.max(1, Math.min(99, num(el, '#av2', 25))));
    if (op === 'sorted') { root = view = null; seq = []; log = []; for (const v of [10, 20, 30, 40, 50, 60, 70]) { await ins(v); if (!ctx.alive) return; await ctx.sleep(500); } }
    if (op === 'rand') { root = view = null; seq = []; log = []; for (const v of uniqRandom(10, 1, 99)) { await ins(v); if (!ctx.alive) return; await ctx.sleep(250); } }
    busy = false;
  });
  ctx.observe(fig, draw); render();
};

/* ── Union-Find ── */
Labs.uf = (el, ctx) => {
  const N = 10; let p, rank, hl = new Set(), busy = false, comp = true, byRank = true, msg = 'Every element starts in its own set.';
  const reset = () => { p = [...Array(N).keys()]; rank = Array(N).fill(0); hl = new Set(); };
  el.innerHTML = `<div class="ctrls"><label class="field">a<select id="ua">${[...Array(N).keys()].map(i => `<option>${i}</option>`).join('')}</select></label><label class="field">b<select id="ub">${[...Array(N).keys()].map(i => `<option ${i === 1 ? 'selected' : ''}>${i}</option>`).join('')}</select></label>
    <button class="btn pri" data-op="union">union(a, b)</button><button class="btn" data-op="find">find(a)</button><button class="btn" data-op="chain">Build a long chain</button><button class="btn ghost" data-op="reset">Reset</button></div>
    <div class="ctrls"><label class="check"><input type="checkbox" id="uc" checked> Path compression</label><label class="check"><input type="checkbox" id="ur" checked> Union by rank</label></div>
    <div class="fig"><svg role="img" aria-label="Disjoint-set forest"></svg></div>
    <div class="stage"><div class="cells" id="up"></div><div class="meta2">parent[i] — a root points to itself</div></div><div class="statrow" id="us"></div><p class="log" id="ul" aria-live="polite"></p>`;
  const fig = q1(el, '.fig'), svg = q1(el, 'svg');
  const depth = i => { let d = 0; while (p[i] !== i) { i = p[i]; d++; } return d; };
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight; if (!W) return;
    const kids = Array.from({ length: N }, () => []); p.forEach((q, i) => { if (q !== i) kids[q].push(i); });
    const pos = []; let x = 0;
    const lay = (i, d) => { if (!kids[i].length) { pos[i] = { x: x++, d }; return; } kids[i].forEach(c => lay(c, d + 1)); pos[i] = { x: (pos[kids[i][0]].x + pos[kids[i][kids[i].length - 1]].x) / 2, d }; };
    p.forEach((q, i) => { if (q === i) { lay(i, 0); x += .6; } });
    const maxD = Math.max(...pos.map(z => z.d)), dx = (W - 40) / Math.max(1, x - 1.6), dy = Math.min(60, (H - 50) / Math.max(1, maxD));
    const X = i => 20 + pos[i].x * dx, Y = i => 26 + pos[i].d * dy, r = Math.min(16, dx / 2 - 1);
    let o = '';
    p.forEach((q, i) => { if (q !== i) o += `<line x1="${X(i)}" y1="${Y(i)}" x2="${X(q)}" y2="${Y(q)}" class="sv-edge"/>`; });
    p.forEach((q, i) => { o += `<g class="sv-node ${hl.has(i) ? 'cur' : q === i ? 'done' : ''}"><circle cx="${X(i)}" cy="${Y(i)}" r="${r}"/><text x="${X(i)}" y="${Y(i)}">${i}</text></g>`; });
    svg.innerHTML = o;
  };
  const render = () => {
    draw();
    q1(el, '#up').innerHTML = p.map((q, i) => `<div class="cell ${hl.has(i) ? 'mid' : q === i ? 'win' : ''}"><span class="v">${q}</span><span class="i">${i}</span></div>`).join('');
    q1(el, '#us').innerHTML = `<span>Sets <b>${p.filter((q, i) => q === i).length}</b></span><span>Deepest node <b>${Math.max(...p.map((_, i) => depth(i)))}</b> hops from its root</span>`;
    q1(el, '#ul').innerHTML = msg;
  };
  const find = async (x, animate) => {
    const path = [x]; while (p[path[path.length - 1]] !== path[path.length - 1]) path.push(p[path[path.length - 1]]);
    const r = path[path.length - 1];
    if (animate) for (let k = 0; k < path.length; k++) { hl = new Set(path.slice(0, k + 1)); render(); await ctx.sleep(380); if (!ctx.alive) return r; }
    if (comp) path.forEach(i => p[i] = r);
    return { r, hops: path.length - 1 };
  };
  el.addEventListener('change', e => { if (e.target.id === 'uc') comp = e.target.checked; if (e.target.id === 'ur') byRank = e.target.checked; });
  el.addEventListener('click', async e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op || busy) return;
    busy = true; const a = +q1(el, '#ua').value, b = +q1(el, '#ub').value;
    if (op === 'reset') { reset(); msg = 'Every element starts in its own set.'; }
    if (op === 'find') { const { r, hops } = await find(a, true); msg = `find(${a}) = ${r} after ${hops} hop${hops === 1 ? '' : 's'}.${comp && hops > 1 ? ' Path compression pointed every visited node straight at the root.' : ''}`; }
    if (op === 'union') {
      let ra = (await find(a, true)).r, rb = (await find(b, false)).r;
      if (ra === rb) msg = `${a} and ${b} are already in the same set (root ${ra}) — this edge would make a cycle.`;
      else { if (byRank && rank[ra] < rank[rb]) [ra, rb] = [rb, ra]; p[rb] = ra; if (rank[ra] === rank[rb]) rank[ra]++; msg = `Merged: root ${rb} now points to root ${ra}${byRank ? ' (the shorter tree goes under the taller one)' : ''}.`; }
    }
    if (op === 'chain') { reset(); for (let i = 1; i < N; i++) p[i - 1] = i; msg = 'A worst-case chain built without union by rank: find(0) walks 9 hops. Run find(0) with path compression on, then again.'; q1(el, '#ua').value = 0; }
    hl = new Set(); busy = false; render();
  });
  reset(); ctx.observe(fig, draw); render();
};

/* ── Segment tree ── */
Labs.seg = (el, ctx) => {
  let a = [5, 3, 7, 9, 6, 4, 1, 2], t = [], mark = {}, msg = '';
  const build = (i, l, r) => { if (l === r) return t[i] = a[l]; const m = (l + r) >> 1; return t[i] = build(2 * i, l, m) + build(2 * i + 1, m + 1, r); };
  const range = i => { let l = 0, r = 7, k = 1; const bits = Math.floor(Math.log2(i)); for (let d = bits - 1; d >= 0; d--) { const m = (l + r) >> 1; if ((i >> d) & 1) l = m + 1; else r = m; } return [l, r]; };
  el.innerHTML = `<div class="ctrls"><label class="field">From<input id="sl" type="number" min="0" max="7" value="2"></label><label class="field">To<input id="sr" type="number" min="0" max="7" value="6"></label><button class="btn pri" data-op="q">Range sum</button>
    <label class="field">Index<input id="si" type="number" min="0" max="7" value="3"></label><label class="field">New value<input id="sv" type="number" value="1"></label><button class="btn" data-op="u">Update</button><button class="btn ghost" data-op="r">Random values</button></div>
    <div class="fig"><svg role="img" aria-label="Segment tree"></svg></div>
    <div class="stage"><div class="cells" id="sa"></div><p class="mute small" style="margin:10px 0 4px">Prefix sums pre[i] = a[0] + … + a[i−1]</p><div class="cells" id="sp"></div></div><p class="log" id="sm" aria-live="polite"></p>`;
  const fig = q1(el, '.fig'), svg = q1(el, 'svg');
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight; if (!W) return;
    let o = ''; const P = i => { const l = Math.floor(Math.log2(i)), k = i - 2 ** l; return [(k + .5) * W / 2 ** l, 26 + l * ((H - 52) / 3)]; };
    for (let i = 2; i < 16; i++) { const [x, y] = P(i), [px, py] = P(i >> 1); o += `<line x1="${px}" y1="${py}" x2="${x}" y2="${y}" class="sv-edge"/>`; }
    const bw = Math.min(54, W / 8 - 6), small = W < 560;
    for (let i = 1; i < 16; i++) { const [x, y] = P(i), [l, r] = range(i); o += `<g class="snode ${mark[i] || ''}"><rect x="${x - bw / 2}" y="${y - 15}" width="${bw}" height="30" rx="7"/><text x="${x}" y="${y}">${t[i]}</text></g>${small && i > 3 ? '' : `<text x="${x}" y="${y + 26}" text-anchor="middle" class="sv-lbl small">[${l}..${r}]</text>`}`; }
    svg.innerHTML = o;
  };
  const render = () => {
    draw();
    const lo = num(el, '#sl', 0), hi = num(el, '#sr', 7);
    q1(el, '#sa').innerHTML = a.map((v, i) => `<div class="cell ${mark.leaf === i ? 'mid' : i >= lo && i <= hi && mark.q ? 'win' : ''}"><span class="v">${v}</span><span class="i">${i}</span></div>`).join('');
    const pre = [0]; a.forEach(v => pre.push(pre[pre.length - 1] + v));
    q1(el, '#sp').innerHTML = pre.map((v, i) => `<div class="cell"><span class="v">${v}</span><span class="i">${i}</span></div>`).join('');
    q1(el, '#sm').innerHTML = msg;
  };
  el.addEventListener('click', e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op) return; mark = {};
    if (op === 'r') { a = a.map(() => rnd(0, 9)); build(1, 0, 7); msg = 'New values; every node recomputed.'; }
    if (op === 'q') {
      let l = Math.max(0, Math.min(7, num(el, '#sl', 0))), r = Math.max(0, Math.min(7, num(el, '#sr', 7))); if (l > r) [l, r] = [r, l];
      let visited = 0; const used = [];
      const qy = (i, nl, nr) => { visited++; if (r < nl || nr < l) return 0; if (l <= nl && nr <= r) { mark[i] = 'use'; used.push(t[i]); return t[i]; } mark[i] = 'pass'; const m = (nl + nr) >> 1; return qy(2 * i, nl, m) + qy(2 * i + 1, m + 1, nr); };
      const s = qy(1, 0, 7); mark.q = 1;
      const pre = [0]; a.forEach(v => pre.push(pre[pre.length - 1] + v));
      msg = `Sum of a[${l}..${r}] = <b>${used.join(' + ')} = ${s}</b>, combining ${used.length} green node${used.length > 1 ? 's' : ''} (${visited} visited). With prefix sums: pre[${r + 1}] − pre[${l}] = ${pre[r + 1]} − ${pre[l]} = ${s}.`;
    }
    if (op === 'u') {
      const i = Math.max(0, Math.min(7, num(el, '#si', 0))), v = num(el, '#sv', 0); a[i] = v;
      let k = 1, l = 0, r = 7; while (l < r) { mark[k] = 'pass'; const m = (l + r) >> 1; if (i <= m) { k = 2 * k; r = m; } else { k = 2 * k + 1; l = m + 1; } } mark[k] = 'use'; mark.leaf = i;
      build(1, 0, 7);
      msg = `a[${i}] = ${v}: recomputed only the 4 nodes on the path to the root (O(log n)). Prefix sums would rewrite every entry after index ${i}.`;
    }
    render();
  });
  build(1, 0, 7); msg = 'Each box stores the sum of the range under it.'; ctx.observe(fig, draw); render();
};

/* ── Topological sort (Kahn) ── */
Labs.topo = (el, ctx) => {
  const V = { I: ['Intro', .03, .5], M: ['Discrete', .03, .05], D: ['Data Str.', .35, .5], O: ['OS', .35, .95], A: ['Algorithms', .65, .2], B: ['Databases', .65, .72], X: ['Distributed', .97, .5] };
  const E0 = [['I', 'D'], ['I', 'O'], ['M', 'A'], ['D', 'A'], ['D', 'B'], ['O', 'X'], ['A', 'X'], ['B', 'X']];
  let cyc = false, E, indeg, queue, order, done, cur, log, finished;
  el.innerHTML = `<div class="ctrls"><button class="btn pri" data-op="step">Step</button><button class="btn" data-op="run">Run</button><button class="btn ghost" data-op="reset">Reset</button><label class="check"><input type="checkbox" id="tc"> Add a cycle: Distributed → Data Str.</label></div>
    <div class="fig"><svg role="img" aria-label="Course prerequisite graph"></svg></div>
    <div class="trace"><span class="mute">Queue (in-degree 0):</span> <span id="tq2"></span></div><div class="trace"><span class="mute">Order:</span> <span id="to"></span></div><ol class="steps" id="tl2"></ol>`;
  const fig = q1(el, '.fig'), svg = q1(el, 'svg');
  const init = () => { E = cyc ? [...E0, ['X', 'D']] : E0; indeg = {}; Object.keys(V).forEach(k => indeg[k] = 0); E.forEach(([, b]) => indeg[b]++); queue = Object.keys(V).filter(k => !indeg[k]); order = []; done = new Set(); cur = null; finished = false; log = [`In-degrees counted. Start with no prerequisites: ${queue.map(k => V[k][0]).join(', ')}.`]; };
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight; if (!W) return;
    const bw = Math.max(70, Math.min(116, W * .15)), P = k => [bw / 2 + 8 + V[k][1] * (W - bw - 16), 22 + V[k][2] * (H - 44)];
    let o = '<defs><marker id="tah" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--mute)"/></marker></defs>';
    E.forEach(([a, b]) => { const [x1, y1] = P(a), [x2, y2] = P(b); const dx = x2 - x1, dy = y2 - y1, s1 = Math.min((bw / 2 + 2) / Math.abs(dx || 1e-9), 20 / Math.abs(dy || 1e-9)), s2 = Math.min((bw / 2 + 4) / Math.abs(dx || 1e-9), 22 / Math.abs(dy || 1e-9)); o += `<line x1="${x1 + dx * s1}" y1="${y1 + dy * s1}" x2="${x2 - dx * s2}" y2="${y2 - dy * s2}" class="sv-edge ${done.has(a) ? 'faded' : ''} ${a === 'X' && b === 'D' ? 'cyc' : ''}" marker-end="url(#tah)"/>`; });
    Object.entries(V).forEach(([k, [name]]) => { const [x, y] = P(k), st = done.has(k) ? 'done' : k === cur ? 'cur' : queue.includes(k) ? 'q' : finished ? 'stuck' : ''; o += `<g class="tnode ${st}"><rect x="${x - bw / 2}" y="${y - 18}" width="${bw}" height="36" rx="9"/><text x="${x}" y="${y - 3}">${name}</text><text x="${x}" y="${y + 11}" class="sub">in-degree ${indeg[k]}</text></g>`; });
    svg.innerHTML = o;
  };
  const render = () => { draw(); q1(el, '#tq2').innerHTML = queue.length ? queue.map(k => `<span class="chip">${V[k][0]}</span>`).join(' ') : '<span class="mute">empty</span>'; q1(el, '#to').innerHTML = order.map((k, i) => `<span class="chip hit">${i + 1}. ${V[k][0]}</span>`).join(' ') || '<span class="mute">—</span>'; q1(el, '#tl2').innerHTML = log.map(l => `<li>${l}</li>`).join(''); const b = q1(el, '#tl2'); b.scrollTop = b.scrollHeight; };
  const step = () => {
    if (finished) return false;
    if (!queue.length) { finished = true; cur = null; const left = Object.keys(V).filter(k => !done.has(k)); log.push(left.length ? `<b class="bad">Queue empty with ${left.length} courses left</b> (${left.map(k => V[k][0]).join(', ')}): they wait on each other — a cycle, so no valid order exists.` : '<b class="good">Done:</b> every course appears after all its prerequisites.'); render(); return false; }
    const k = queue.shift(); cur = k; order.push(k); done.add(k); const freed = [];
    E.filter(([a]) => a === k).forEach(([, b]) => { if (--indeg[b] === 0 && !done.has(b)) { queue.push(b); freed.push(V[b][0]); } });
    log.push(`Take <b>${V[k][0]}</b>. Decrement its dependents${freed.length ? `; ${freed.join(', ')} now ha${freed.length > 1 ? 've' : 's'} no unmet prerequisites` : ''}.`);
    render(); return true;
  };
  let auto = false;
  el.addEventListener('click', async e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op || auto) return;
    if (op === 'reset') { init(); render(); }
    if (op === 'step') step();
    if (op === 'run') { auto = true; while (ctx.alive && step()) await ctx.sleep(650); auto = false; }
  });
  q1(el, '#tc').addEventListener('change', e => { if (auto) return; cyc = e.target.checked; init(); render(); });
  init(); ctx.observe(fig, draw); render();
};

/* ── Kruskal MST ── */
Labs.mst = (el, ctx) => {
  const V = { A: [.05, .05], B: [.45, 0], C: [.95, .08], D: [.12, .52], E: [.6, .5], F: [.3, .97], G: [.88, .97] };
  const E = [['A', 'B', 7], ['A', 'D', 5], ['B', 'C', 8], ['B', 'D', 9], ['B', 'E', 7], ['C', 'E', 5], ['D', 'E', 15], ['D', 'F', 6], ['E', 'F', 8], ['E', 'G', 9], ['F', 'G', 11]];
  const COL = ['#c1121f', '#0b6fb8', '#1d8a55', '#d07a00', '#7a4fb3', '#0e8a8a', '#b5446e'];
  let sorted, k, st, p, total, log;
  const find = x => p[x] === x ? x : (p[x] = find(p[x]));
  const init = () => { sorted = [...E].sort((a, b) => a[2] - b[2] || (a[0] + a[1]).localeCompare(b[0] + b[1])); k = 0; st = {}; p = {}; Object.keys(V).forEach(v => p[v] = v); total = 0; log = ['Edges sorted by weight. Each vertex starts as its own component (colour).']; };
  el.innerHTML = `<div class="ctrls"><button class="btn pri" data-op="step">Step</button><button class="btn" data-op="run">Run</button><button class="btn ghost" data-op="reset">Reset</button></div>
    <div class="split mstw"><div class="fig"><svg role="img" aria-label="Weighted graph"></svg></div><div><div class="scroll"><table class="tbl lab-tbl"><thead><tr><th>Edge</th><th class="r">Weight</th><th>Decision</th></tr></thead><tbody id="mt2"></tbody></table></div></div></div>
    <div class="statrow" id="ms2"></div><p class="log" id="ml2" aria-live="polite"></p>`;
  const fig = q1(el, '.fig'), svg = q1(el, 'svg');
  const key = e => e[0] + e[1];
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight; if (!W) return;
    const P = v => [22 + V[v][0] * (W - 44), 22 + V[v][1] * (H - 44)], roots = [...new Set(Object.keys(V).map(find))].sort();
    let o = '';
    E.forEach(e => { const [x1, y1] = P(e[0]), [x2, y2] = P(e[1]), s = st[key(e)]; o += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="sv-edge ${s === 'ok' ? 'pe' : s === 'skip' ? 'skip' : s === 'cur' ? 're' : ''}"/>`; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; o += `<circle cx="${mx}" cy="${my}" r="11" class="wbg"/><text x="${mx}" y="${my}" class="wt">${e[2]}</text>`; });
    Object.keys(V).forEach(v => { const [x, y] = P(v); o += `<g class="sv-node"><circle cx="${x}" cy="${y}" r="17" style="fill:${COL[roots.indexOf(find(v)) % 7]};stroke:var(--ink)"/><text x="${x}" y="${y}" style="fill:#fff">${v}</text></g>`; });
    svg.innerHTML = o;
  };
  const render = () => {
    draw();
    q1(el, '#mt2').innerHTML = sorted.map((e, i) => `<tr class="${i === k - 1 ? 'curr' : ''}"><td>${e[0]}–${e[1]}</td><td class="r">${e[2]}</td><td>${st[key(e)] === 'ok' ? '<b class="good">Added</b>' : st[key(e)] === 'skip' ? '<span class="bad">Skipped — cycle</span>' : i >= k ? '<span class="mute">waiting</span>' : ''}</td></tr>`).join('');
    const n = Object.values(st).filter(s => s === 'ok').length;
    q1(el, '#ms2').innerHTML = `<span>Tree edges <b>${n}</b> of ${Object.keys(V).length - 1}</span><span>Total weight <b>${total}</b></span>`;
    q1(el, '#ml2').innerHTML = log[log.length - 1];
  };
  const step = () => {
    const n = Object.values(st).filter(s => s === 'ok').length;
    if (n === Object.keys(V).length - 1 || k >= sorted.length) { log.push(`<b class="good">Minimum spanning tree complete:</b> ${n} edges, total weight ${total}. Remaining edges are never needed.`); render(); return false; }
    const e = sorted[k++], ra = find(e[0]), rb = find(e[1]);
    if (ra === rb) { st[key(e)] = 'skip'; log.push(`${e[0]}–${e[1]} (${e[2]}): both ends already in one component — adding it would close a cycle. Skip.`); }
    else { p[ra] = rb; st[key(e)] = 'ok'; total += e[2]; log.push(`${e[0]}–${e[1]} (${e[2]}): joins two components. Add it; their colours merge.`); }
    render(); return true;
  };
  let auto = false;
  el.addEventListener('click', async e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op || auto) return;
    if (op === 'reset') { init(); render(); }
    if (op === 'step') step();
    if (op === 'run') { auto = true; while (ctx.alive && step()) await ctx.sleep(700); auto = false; }
  });
  init(); ctx.observe(fig, draw); render();
};
