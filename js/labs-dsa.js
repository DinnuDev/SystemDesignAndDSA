/* Interactive labs: shared helpers + Data Structures & Algorithms labs */
const Labs = {};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const fmt = n => Math.round(n).toLocaleString('en-US');
const compact = n => n < 1e4 ? fmt(n) : n < 1e15 ? new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n) : n.toExponential(1);
const q1 = (el, s) => el.querySelector(s);
function fmtTime(sec) {
  if (sec < 1e-6) return +(sec * 1e9).toFixed(1) + ' ns';
  if (sec < 1e-3) return +(sec * 1e6).toFixed(1) + ' µs';
  if (sec < 1) return +(sec * 1e3).toFixed(1) + ' ms';
  if (sec < 60) return +sec.toFixed(1) + ' s';
  if (sec < 3600) return +(sec / 60).toFixed(1) + ' min';
  if (sec < 86400) return +(sec / 3600).toFixed(1) + ' hours';
  if (sec < 86400 * 365) return +(sec / 86400).toFixed(1) + ' days';
  const y = sec / (86400 * 365);
  return (y < 10 ? +y.toFixed(1) : y < 1e9 ? fmt(y) : y.toExponential(1)) + ' years';
}
function uniqRandom(n, lo, hi) { const s = new Set(); while (s.size < n) s.add(rnd(lo, hi)); return [...s]; }
const num = (el, sel, d) => { const v = parseInt(q1(el, sel).value, 10); return Number.isFinite(v) ? v : d; };

/* ── Big-O growth chart ── */
Labs.bigo = (el, ctx) => {
  const S = [
    ['O(1)', () => 1, 'var(--c1)'], ['O(log n)', n => Math.log2(n), 'var(--c2)'], ['O(n)', n => n, 'var(--c3)'],
    ['O(n log n)', n => n * Math.log2(n), 'var(--c4)'], ['O(n²)', n => n * n, 'var(--c5)'], ['O(2ⁿ)', n => 2 ** n, 'var(--c6)']];
  const on = S.map(() => true);
  let N = 20;
  el.innerHTML = `
  <div class="ctrls"><label class="field grow">Input size n = <b id="bn">${N}</b><input type="range" id="bs" min="2" max="64" value="${N}"></label></div>
  <div class="chips" id="bc"></div>
  <div class="fig"><svg role="img" aria-label="Growth curves"></svg></div>
  <div class="scroll"><table class="tbl lab-tbl"><thead><tr><th>Class</th><th class="r">Operations</th><th class="r">Time at 1 ns per operation</th></tr></thead><tbody id="bt"></tbody></table></div>`;
  const fig = q1(el, '.fig'), svg = q1(el, 'svg');
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight, L = 48, R = 14, T = 14, B = 30;
    if (!W) return;
    const vis = S.filter((s, i) => on[i]);
    let ymax = 1;
    vis.forEach(s => { if (s[0] !== 'O(2ⁿ)') ymax = Math.max(ymax, s[1](N)); });
    if (vis.length && vis.every(s => s[0] === 'O(2ⁿ)')) ymax = 2 ** N;
    ymax *= 1.08;
    const x = v => L + (v - 1) / (N - 1) * (W - L - R);
    const y = v => T + (1 - Math.min(v, ymax) / ymax) * (H - T - B);
    let o = '';
    for (let k = 0; k <= 4; k++) {
      const v = ymax * k / 4, yy = y(v);
      o += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" class="sv-axis"/><text x="${L - 6}" y="${yy + 4}" text-anchor="end" class="sv-lbl">${compact(v)}</text>`;
    }
    [1, Math.round((N + 1) / 2), N].forEach(v => { o += `<text x="${x(v)}" y="${H - 8}" text-anchor="middle" class="sv-lbl">${v}</text>`; });
    vis.forEach(s => {
      const pts = [];
      for (let i = 0; i <= 160; i++) { const v = 1 + (N - 1) * i / 160; pts.push(x(v).toFixed(1) + ',' + y(s[1](v)).toFixed(1)); }
      o += `<polyline points="${pts.join(' ')}" fill="none" stroke="${s[2]}" stroke-width="3" stroke-linejoin="round"/>`;
    });
    svg.innerHTML = o;
  };
  const table = () => {
    q1(el, '#bt').innerHTML = S.map(s => { const v = s[1](N); return `<tr><td><i class="sw" style="background:${s[2]}"></i>${s[0]}</td><td class="r">${v < 1e15 ? fmt(v) : v.toExponential(2)}</td><td class="r">${fmtTime(v * 1e-9)}</td></tr>`; }).join('');
    q1(el, '#bc').innerHTML = S.map((s, i) => `<button class="chip" data-i="${i}" aria-pressed="${on[i]}"><i style="background:${s[2]}"></i>${s[0]}</button>`).join('');
  };
  q1(el, '#bs').addEventListener('input', e => { N = +e.target.value; q1(el, '#bn').textContent = N; table(); draw(); });
  q1(el, '#bc').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; on[b.dataset.i] = !on[b.dataset.i]; table(); draw(); });
  table(); ctx.observe(fig, draw);
};

/* ── Array ── */
Labs.array = el => {
  const start = [5, 12, 8, 3, 19, 7];
  let a = [...start], cap = 8, hl = {}, msg = 'Pick an operation. Cells that had to move light up.';
  el.innerHTML = `<div class="ctrls">
    <label class="field">Value<input id="av" type="number" value="42"></label>
    <label class="field">Index<input id="ai" type="number" value="1" min="0"></label></div>
  <div class="ctrls">
    <button class="btn" data-op="push">Push</button><button class="btn" data-op="insert">Insert at index</button>
    <button class="btn" data-op="delete">Delete at index</button><button class="btn" data-op="read">Read index</button>
    <button class="btn" data-op="find">Find value</button><button class="btn ghost" data-op="reset">Reset</button></div>
  <div class="stage" id="as"></div><p class="log" id="al" aria-live="polite"></p>`;
  const render = () => {
    let h = '';
    for (let i = 0; i < cap; i++) h += `<div class="cell ${i < a.length ? '' : 'empty'} ${hl[i] || ''}"><span class="v">${i < a.length ? esc(a[i]) : ''}</span><span class="i">${i}</span></div>`;
    q1(el, '#as').innerHTML = `<div class="cells">${h}</div><div class="meta2">length ${a.length} · capacity ${cap}</div>`;
    q1(el, '#al').innerHTML = msg;
  };
  el.addEventListener('click', e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op) return;
    const v = num(el, '#av', 0), i = num(el, '#ai', 0);
    hl = {};
    if (op === 'reset') { a = [...start]; cap = 8; msg = 'Reset.'; }
    else if (op === 'push' || op === 'insert') {
      const at = op === 'push' ? a.length : i;
      if (a.length >= 24) msg = 'This demo stops at 24 elements — delete a few first.';
      else if (!(at >= 0 && at <= a.length)) msg = `Index must be between 0 and ${a.length}.`;
      else {
        let grow = '';
        if (a.length === cap) { cap *= 2; grow = ` The array was full, so a new block of ${cap} slots was allocated and ${a.length} elements copied — rare, which keeps push O(1) amortized.`; }
        a.splice(at, 0, v);
        const s = a.length - 1 - at;
        for (let k = at + 1; k < a.length; k++) hl[k] = 'moved';
        hl[at] = 'hit';
        msg = `<b>${op === 'push' ? 'Pushed' : 'Inserted'} ${esc(v)}</b> at index ${at}: ${s} element${s === 1 ? '' : 's'} shifted right → ${s ? 'O(n)' : 'O(1)'}.${grow}`;
      }
    } else if (op === 'delete') {
      if (!(i >= 0 && i < a.length)) msg = a.length ? `Index must be between 0 and ${a.length - 1}.` : 'The array is empty.';
      else { const [x] = a.splice(i, 1); const s = a.length - i; for (let k = i; k < a.length; k++) hl[k] = 'moved'; msg = `<b>Deleted ${esc(x)}</b> from index ${i}: ${s} element${s === 1 ? '' : 's'} shifted left → ${s ? 'O(n)' : 'O(1)'}.`; }
    } else if (op === 'read') {
      if (!(i >= 0 && i < a.length)) msg = 'No element at that index.';
      else { hl[i] = 'hit'; msg = `<b>a[${i}] = ${esc(a[i])}</b>. Address = base + ${i} × element size: one step, O(1).`; }
    } else if (op === 'find') {
      const k = a.indexOf(v), end = k < 0 ? a.length - 1 : k;
      for (let j = 0; j <= end; j++) hl[j] = 'seen';
      if (k >= 0) { hl[k] = 'hit'; msg = `<b>Found ${esc(v)}</b> at index ${k} after checking ${k + 1} cell${k ? 's' : ''} → O(n).`; }
      else msg = `<b>${esc(v)} is not here</b> — checked all ${a.length} cells → O(n).`;
    }
    render();
  });
  render();
};

/* ── Linked list ── */
Labs.list = (el, ctx) => {
  let a = [3, 8, 15], hl = {}, busy = false, msg = 'The list starts at <b>head</b> and ends at null.';
  el.innerHTML = `<div class="ctrls"><label class="field">Value<input id="lv" type="number" value="10"></label>
    <button class="btn" data-op="head">Insert at head</button><button class="btn" data-op="tail">Insert at tail</button>
    <button class="btn" data-op="find">Search</button><button class="btn" data-op="del">Delete value</button>
    <button class="btn" data-op="rev">Reverse</button><button class="btn ghost" data-op="reset">Reset</button></div>
    <div class="stage"><div class="llist" id="ls"></div></div><p class="log" id="ll" aria-live="polite"></p>`;
  const arrow = '<svg class="arr" viewBox="0 0 30 14" aria-hidden="true"><path d="M1 7h26M21 2l6 5-6 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  const render = () => {
    q1(el, '#ls').innerHTML = a.map((v, i) => `<div class="lnode ${hl[i] || ''}">${i === 0 ? '<span class="tag">head</span>' : ''}<span class="v">${esc(v)}</span><span class="nx">next</span></div>${arrow}`).join('') + '<span class="null">null</span>';
    q1(el, '#ll').innerHTML = msg;
  };
  const walk = async (v, cb) => {
    busy = true;
    for (let i = 0; i < a.length; i++) {
      hl = { [i]: 'seen' }; msg = `Step ${i + 1}: is node ${esc(a[i])} equal to ${esc(v)}?`; render();
      await ctx.sleep(480); if (!ctx.alive) return;
      if (a[i] === v) { busy = false; return cb(i); }
    }
    busy = false; cb(-1);
  };
  el.addEventListener('click', e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op || busy) return;
    const v = num(el, '#lv', 0); hl = {};
    if (op === 'reset') { a = [3, 8, 15]; msg = 'Reset.'; }
    else if ((op === 'head' || op === 'tail') && a.length >= 10) msg = 'This demo keeps the list to 10 nodes.';
    else if (op === 'head') { a.unshift(v); hl[0] = 'hit'; msg = `<b>Inserted ${esc(v)} at head</b>: new node points to the old head, head points to it. Two pointer updates → O(1).`; }
    else if (op === 'tail') { a.push(v); hl[a.length - 1] = 'hit'; msg = `<b>Inserted ${esc(v)} at tail</b>: with a tail pointer this is O(1). Without one you would walk all ${a.length - 1} nodes first → O(n).`; }
    else if (op === 'rev') { a.reverse(); a.forEach((_, i) => hl[i] = 'moved'); msg = `<b>Reversed</b> by flipping ${a.length} next-pointers in one pass → O(n) time, O(1) extra space.`; }
    else if (op === 'find') return walk(v, i => { hl = i < 0 ? {} : { [i]: 'hit' }; msg = i < 0 ? `<b>${esc(v)} not found</b> after visiting all ${a.length} nodes → O(n).` : `<b>Found ${esc(v)}</b> after ${i + 1} step${i ? 's' : ''}. No index arithmetic is possible, so search is O(n).`; render(); });
    else if (op === 'del') return walk(v, i => { if (i < 0) { hl = {}; msg = `<b>${esc(v)} not found</b>, nothing deleted.`; } else { a.splice(i, 1); hl = {}; msg = `<b>Deleted ${esc(v)}</b>: ${i ? 'the previous node now points past it' : 'head moved to the next node'}. Unlinking is O(1); finding it took ${i + 1} step${i ? 's' : ''}.`; } render(); });
    render();
  });
  render();
};

/* ── Stack, queue, bracket checker ── */
Labs.stackq = (el, ctx) => {
  let st = [1, 2], qu = [1, 2], n = 3, msg = 'Push and pop on the stack; enqueue and dequeue on the queue.', busy = false;
  el.innerHTML = `<div class="split">
    <div class="pane"><h4>Stack · last in, first out</h4><div class="ctrls"><button class="btn" data-op="push">Push</button><button class="btn" data-op="pop">Pop</button></div><div class="stackv" id="sv"></div></div>
    <div class="pane"><h4>Queue · first in, first out</h4><div class="ctrls"><button class="btn" data-op="enq">Enqueue</button><button class="btn" data-op="deq">Dequeue</button></div><div class="queuev" id="qv"></div></div>
  </div><p class="log" id="sl" aria-live="polite"></p>
  <div class="pane"><h4>Bracket checker</h4><div class="ctrls"><label class="field grow">Expression<input id="bx" type="text" value="{ [ ( a + b ) ] * ( c ) }" maxlength="40"></label><button class="btn pri" data-op="check">Check step by step</button></div>
  <div class="expr" id="be"></div><div class="trace"><span class="mute">Stack:</span> <span id="bs"></span></div><p class="log" id="bl" aria-live="polite"></p></div>`;
  const render = () => {
    q1(el, '#sv').innerHTML = st.length ? st.map((v, i) => `<div class="blk ${i === st.length - 1 ? 'top' : ''}">${v}${i === st.length - 1 ? '<small>top</small>' : ''}</div>`).join('') : '<p class="mute">empty</p>';
    q1(el, '#qv').innerHTML = qu.length ? qu.map((v, i) => `<div class="blk ${i === 0 ? 'front' : ''}">${v}${i === 0 ? '<small>front</small>' : i === qu.length - 1 ? '<small>back</small>' : ''}</div>`).join('') : '<p class="mute">empty</p>';
    q1(el, '#sl').innerHTML = msg;
  };
  const check = async () => {
    const s = q1(el, '#bx').value, pairs = { ')': '(', ']': '[', '}': '{' }, stack = [];
    busy = true; let ok = true, why = '';
    const show = (i, note) => {
      q1(el, '#be').innerHTML = [...s].map((c, k) => `<span class="${k === i ? 'cur' : k < i ? 'past' : ''}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
      q1(el, '#bs').innerHTML = stack.length ? stack.map(c => `<span class="chip">${esc(c)}</span>`).join(' ') : '<span class="mute">empty</span>';
      q1(el, '#bl').innerHTML = note;
    };
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if ('([{'.includes(c)) { stack.push(c); show(i, `Opening <b>${esc(c)}</b> → push`); }
      else if (c in pairs) {
        const top = stack.pop();
        if (top !== pairs[c]) { ok = false; why = top ? `<b>${esc(c)}</b> does not match <b>${esc(top)}</b> on top of the stack.` : `<b>${esc(c)}</b> has nothing to close.`; show(i, why); break; }
        show(i, `Closing <b>${esc(c)}</b> matches <b>${esc(top)}</b> → pop`);
      } else continue;
      await ctx.sleep(520); if (!ctx.alive) return;
    }
    if (ok && stack.length) { ok = false; why = `${stack.length} opening bracket${stack.length > 1 ? 's were' : ' was'} never closed.`; }
    q1(el, '#bl').innerHTML = ok ? '<b class="good">Balanced.</b> Every closer matched the top of the stack and the stack ended empty.' : `<b class="bad">Not balanced.</b> ${why}`;
    busy = false;
  };
  el.addEventListener('click', e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op) return;
    if (op === 'check') { if (!busy) check(); return; }
    if (op === 'push') { if (st.length >= 8) msg = 'Stack is full in this demo (8).'; else { st.push(n++); msg = `Pushed ${st[st.length - 1]} onto the top → O(1).`; } }
    if (op === 'pop') msg = st.length ? `Popped ${st.pop()} — the most recent item leaves first → O(1).` : 'Stack underflow: nothing to pop.';
    if (op === 'enq') { if (qu.length >= 8) msg = 'Queue is full in this demo (8).'; else { qu.push(n++); msg = `Enqueued ${qu[qu.length - 1]} at the back → O(1).`; } }
    if (op === 'deq') msg = qu.length ? `Dequeued ${qu.shift()} — the oldest item leaves first.` : 'Queue is empty.';
    render();
  });
  render();
};

/* ── Hash table with chaining ── */
Labs.hash = el => {
  const sizes = [7, 17, 37], pool = ['tea', 'eat', 'ate', 'map', 'key', 'bit', 'tab', 'bat', 'node', 'tree', 'heap', 'sort', 'list', 'queue', 'stack', 'graph', 'cache', 'shard', 'index', 'token', 'ring', 'sun', 'moon', 'star'];
  let si = 0, m = sizes[0], table, hb = -1, hk = null, msg = '', auto = true;
  const sum = k => [...k].reduce((s, c) => s + c.charCodeAt(0), 0);
  const rebuild = keys => { table = Array.from({ length: m }, () => []); keys.forEach(k => table[sum(k) % m].push(k)); };
  const all = () => table.flat();
  rebuild(['cat', 'dog', 'sun']);
  msg = 'Each key goes to bucket <code>sum of character codes % bucket count</code>.';
  el.innerHTML = `<div class="ctrls"><label class="field">Key<input id="hk" type="text" value="act" maxlength="12" autocomplete="off"></label>
    <button class="btn pri" data-op="ins">Insert</button><button class="btn" data-op="get">Look up</button><button class="btn" data-op="del">Delete</button>
    <button class="btn" data-op="rand">Add 4 random</button><button class="btn" data-op="grow">Resize</button><button class="btn ghost" data-op="clear">Clear</button>
    <label class="check"><input type="checkbox" id="ha" checked> Auto-resize at α &gt; 0.75</label></div>
    <div class="stage"><div class="buckets" id="hb"></div></div><div class="statrow" id="hs"></div><p class="log" id="hl" aria-live="polite"></p>`;
  const render = () => {
    q1(el, '#hb').innerHTML = table.map((c, i) => `<div class="bucket ${i === hb ? 'on' : ''}"><span class="bi">${i}</span><div class="chain">${c.length ? c.map(k => `<span class="chip ${k === hk ? 'hit' : ''}">${esc(k)}</span>`).join('<span class="lk">→</span>') : '<span class="mute">·</span>'}</div></div>`).join('');
    const n = all().length, longest = Math.max(...table.map(c => c.length));
    q1(el, '#hs').innerHTML = `<span>Entries <b>${n}</b></span><span>Buckets <b>${m}</b></span><span>Load factor α <b>${(n / m).toFixed(2)}</b></span><span>Longest chain <b>${longest}</b></span><span>Collided buckets <b>${table.filter(c => c.length > 1).length}</b></span>`;
    q1(el, '#hl').innerHTML = msg;
  };
  const explain = k => { const parts = [...k].map(c => `${esc(c)}(${c.charCodeAt(0)})`).join(' + '); const s = sum(k); return `${parts} = ${s}; ${s} % ${m} = <b>${s % m}</b>`; };
  const resize = () => { if (si >= sizes.length - 1) return false; const keys = all(); si++; m = sizes[si]; rebuild(keys); return true; };
  const insert = k => {
    const b = sum(k) % m;
    if (table[b].includes(k)) return `“${esc(k)}” is already in bucket ${b}.`;
    if (all().length >= 40) return 'This demo holds up to 40 keys.';
    const coll = table[b].length; table[b].push(k); hb = b; hk = k;
    let r = `${explain(k)}. ${coll ? `<b>Collision</b> with ${coll} key${coll > 1 ? 's' : ''} — appended to the chain.` : 'Empty bucket — stored directly.'}`;
    if (auto && all().length / m > 0.75 && resize()) { hb = sum(k) % m; r += ` Load factor passed 0.75, so the table <b>resized to ${m} buckets</b> and rehashed every key.`; }
    return r;
  };
  el.addEventListener('change', e => { if (e.target.id === 'ha') auto = e.target.checked; });
  el.addEventListener('click', e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op) return;
    const k = q1(el, '#hk').value.trim().toLowerCase();
    hb = -1; hk = null;
    if (op === 'clear') { si = 0; m = sizes[0]; rebuild([]); msg = 'Cleared.'; }
    else if (op === 'grow') msg = resize() ? `Resized to ${m} buckets and rehashed every key. Chains got shorter.` : 'Already at the largest size in this demo.';
    else if (op === 'rand') { const free = pool.filter(w => !all().includes(w)).sort(() => Math.random() - .5).slice(0, 4); msg = free.map(insert).pop() || 'No more sample words.'; if (free.length) msg = `Added ${free.map(esc).join(', ')}. ` + msg; }
    else if (!k) msg = 'Type a key first.';
    else if (op === 'ins') msg = insert(k);
    else {
      const b = sum(k) % m, c = table[b], i = c.indexOf(k); hb = b;
      if (op === 'get') { hk = i >= 0 ? k : null; msg = `${explain(k)}. ${i >= 0 ? `Found after ${i + 1} comparison${i ? 's' : ''} in the chain.` : `Not found after scanning ${c.length} entr${c.length === 1 ? 'y' : 'ies'}.`}`; }
      else { if (i >= 0) { c.splice(i, 1); msg = `Removed “${esc(k)}” from bucket ${b}.`; } else msg = `“${esc(k)}” is not in the table.`; }
    }
    render();
  });
  render();
};

/* ── Binary search tree + traversals ── */
Labs.bst = (el, ctx) => {
  let root = null, mark = {}, seq = [], busy = false, msg = '';
  const ins = (n, v) => { if (!n) return { v, l: null, r: null }; if (v < n.v) n.l = ins(n.l, v); else if (v > n.v) n.r = ins(n.r, v); return n; };
  const del = (n, v) => { if (!n) return null; if (v < n.v) n.l = del(n.l, v); else if (v > n.v) n.r = del(n.r, v); else { if (!n.l) return n.r; if (!n.r) return n.l; let s = n.r; while (s.l) s = s.l; n.v = s.v; n.r = del(n.r, s.v); } return n; };
  const height = n => n ? 1 + Math.max(height(n.l), height(n.r)) : 0;
  const ord = {
    in: n => n ? [...ord.in(n.l), n, ...ord.in(n.r)] : [],
    pre: n => n ? [n, ...ord.pre(n.l), ...ord.pre(n.r)] : [],
    post: n => n ? [...ord.post(n.l), ...ord.post(n.r), n] : [],
    level: n => { const qq = n ? [n] : [], out = []; while (qq.length) { const x = qq.shift(); out.push(x); if (x.l) qq.push(x.l); if (x.r) qq.push(x.r); } return out; }
  };
  const path = v => { const p = []; let n = root; while (n) { p.push(n); if (v === n.v) break; n = v < n.v ? n.l : n.r; } return p; };
  [50, 30, 70, 20, 40, 60, 80, 35].forEach(v => root = ins(root, v));
  el.innerHTML = `<div class="ctrls"><label class="field">Value 1–99<input id="tv" type="number" min="1" max="99" value="45"></label>
    <button class="btn pri" data-op="ins">Insert</button><button class="btn" data-op="find">Search</button><button class="btn" data-op="del">Delete</button>
    <button class="btn" data-op="rand">Random tree</button><button class="btn" data-op="sorted">Sorted inserts</button><button class="btn ghost" data-op="clear">Clear</button></div>
    <div class="ctrls"><span class="mute small">Traverse:</span><button class="btn sm" data-t="in">In-order</button><button class="btn sm" data-t="pre">Pre-order</button><button class="btn sm" data-t="post">Post-order</button><button class="btn sm" data-t="level">Level-order</button></div>
    <div class="fig tall"><svg role="img" aria-label="Binary search tree"></svg></div>
    <div class="seq" id="tq"></div><div class="statrow" id="ts"></div><p class="log" id="tl" aria-live="polite"></p>`;
  const fig = q1(el, '.fig'), svg = q1(el, 'svg');
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight; if (!W) return;
    if (!root) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" class="sv-lbl">Empty tree — insert a value</text>`; return; }
    const list = ord.in(root), pos = new Map(), h = height(root);
    const dy = Math.min(62, (H - 48) / Math.max(1, h - 1));
    const setD = (n, d) => { if (!n) return; pos.set(n, { d }); setD(n.l, d + 1); setD(n.r, d + 1); }; setD(root, 0);
    const gap = (W - 48) / Math.max(1, list.length - 1);
    list.forEach((n, i) => { const p = pos.get(n); p.x = list.length === 1 ? W / 2 : 24 + i * gap; p.y = 24 + p.d * dy; });
    const r = Math.max(10, Math.min(18, gap / 2 - 1, dy / 2 - 2));
    let o = '';
    pos.forEach((p, n) => [n.l, n.r].forEach(c => { if (c) { const q = pos.get(c); o += `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" class="sv-edge"/>`; } }));
    pos.forEach((p, n) => { o += `<g class="sv-node ${mark[n.v] || ''}"><circle cx="${p.x}" cy="${p.y}" r="${r}"/><text x="${p.x}" y="${p.y}" style="font-size:${Math.max(10, r * .8)}px">${n.v}</text></g>`; });
    svg.innerHTML = o;
  };
  const render = () => {
    draw();
    const n = ord.in(root).length;
    q1(el, '#ts').innerHTML = `<span>Nodes <b>${n}</b></span><span>Height <b>${height(root)}</b></span><span>Best possible height <b>${n ? Math.ceil(Math.log2(n + 1)) : 0}</b></span>`;
    q1(el, '#tq').innerHTML = seq.length ? seq.map(v => `<span class="chip">${v}</span>`).join('') : '';
    q1(el, '#tl').innerHTML = msg;
  };
  const walk = async (v, done) => {
    busy = true; const p = path(v);
    for (const n of p) { mark = Object.fromEntries(p.slice(0, p.indexOf(n) + 1).map(x => [x.v, 'path'])); msg = `Compare ${v} with ${n.v}${v === n.v ? ' — equal' : v < n.v ? ' → go left' : ' → go right'}`; render(); await ctx.sleep(520); if (!ctx.alive) return; }
    busy = false; done(p);
  };
  el.addEventListener('click', async e => {
    const b = e.target.closest('[data-op],[data-t]'); if (!b || busy) return;
    seq = [];
    if (b.dataset.t) {
      const list = ord[b.dataset.t](root); if (!list.length) return;
      busy = true; mark = {};
      const names = { in: 'In-order (left, node, right)', pre: 'Pre-order (node, left, right)', post: 'Post-order (left, right, node)', level: 'Level-order (row by row)' };
      for (const n of list) { mark[n.v] = 'vis'; seq.push(n.v); msg = names[b.dataset.t]; render(); await ctx.sleep(380); if (!ctx.alive) return; }
      msg = names[b.dataset.t] + (b.dataset.t === 'in' ? ' — sorted, as promised.' : ' — done.'); busy = false; render(); return;
    }
    const op = b.dataset.op, v = Math.max(1, Math.min(99, num(el, '#tv', 50)));
    mark = {};
    if (op === 'clear') { root = null; msg = 'Cleared.'; }
    else if (op === 'rand') { root = null; uniqRandom(10, 1, 99).forEach(x => root = ins(root, x)); msg = 'Random inserts usually give a fairly balanced tree.'; }
    else if (op === 'sorted') { root = null; [10, 20, 30, 40, 50, 60, 70, 80].forEach(x => root = ins(root, x)); msg = 'Inserting sorted values makes every node a right child: height = n, searches become O(n).'; }
    else if (op === 'ins') {
      if (ord.in(root).length >= 20) { msg = 'This demo holds 20 nodes.'; }
      else return walk(v, p => { const exists = p.length && p[p.length - 1].v === v; if (!exists) root = ins(root, v); mark = { [v]: 'hit' }; msg = exists ? `${v} is already in the tree.` : `Inserted ${v} after ${p.length} comparison${p.length === 1 ? '' : 's'}.`; render(); });
    }
    else if (op === 'find') return walk(v, p => { const hit = p.length && p[p.length - 1].v === v; if (hit) mark[v] = 'hit'; msg = hit ? `Found ${v} in ${p.length} comparison${p.length === 1 ? '' : 's'}.` : `${v} is not in the tree (${p.length} comparisons, fell off a leaf).`; render(); });
    else if (op === 'del') return walk(v, p => { const hit = p.length && p[p.length - 1].v === v; if (hit) { const n = p[p.length - 1]; const kind = n.l && n.r ? 'it had two children, so its in-order successor took its place' : n.l || n.r ? 'its only child moved up' : 'it was a leaf'; root = del(root, v); msg = `Deleted ${v}: ${kind}.`; } else msg = `${v} is not in the tree.`; mark = {}; render(); });
    render();
  });
  ctx.observe(fig, draw); render();
};

/* ── Min-heap with animated sifts ── */
Labs.heap = (el, ctx) => {
  let a = [4, 9, 7, 15, 12, 10, 20], cur = { a, hl: [] }, busy = false, msg = 'A min-heap: every parent is ≤ its children.';
  el.innerHTML = `<div class="ctrls"><label class="field">Value<input id="pv" type="number" value="3"></label>
    <button class="btn pri" data-op="ins">Insert</button><button class="btn" data-op="pop">Extract min</button>
    <button class="btn" data-op="build">Build from random</button><button class="btn ghost" data-op="clear">Clear</button></div>
    <div class="fig"><svg role="img" aria-label="Heap as a tree"></svg></div>
    <div class="stage"><div class="cells" id="pa"></div><div class="meta2">parent(i) = ⌊(i − 1) / 2⌋ · children(i) = 2i + 1, 2i + 2</div></div>
    <p class="log" id="pl" aria-live="polite"></p>`;
  const fig = q1(el, '.fig'), svg = q1(el, 'svg');
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight, x = cur.a; if (!W) return;
    if (!x.length) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" class="sv-lbl">Empty heap</text>`; return; }
    const P = x.map((_, i) => { const l = Math.floor(Math.log2(i + 1)), k = i - (2 ** l - 1); return { x: (k + .5) * W / 2 ** l, y: 30 + l * 64 }; });
    const r = Math.min(18, W / 18);
    let o = '';
    x.forEach((_, i) => { if (i) { const p = P[(i - 1) >> 1]; o += `<line x1="${p.x}" y1="${p.y}" x2="${P[i].x}" y2="${P[i].y}" class="sv-edge"/>`; } });
    x.forEach((v, i) => { o += `<g class="sv-node ${cur.hl.includes(i) ? 'cur' : i === 0 ? 'done' : ''}"><circle cx="${P[i].x}" cy="${P[i].y}" r="${r}"/><text x="${P[i].x}" y="${P[i].y}">${v}</text></g><text x="${P[i].x}" y="${P[i].y + r + 13}" text-anchor="middle" class="sv-lbl small">${i}</text>`; });
    svg.innerHTML = o;
  };
  const render = () => { draw(); q1(el, '#pa').innerHTML = cur.a.map((v, i) => `<div class="cell ${cur.hl.includes(i) ? 'mid' : ''}"><span class="v">${v}</span><span class="i">${i}</span></div>`).join('') || '<span class="mute">empty</span>'; q1(el, '#pl').innerHTML = msg; };
  const up = (x, i, S) => { while (i > 0) { const p = (i - 1) >> 1; if (x[p] <= x[i]) { S.push({ a: [...x], hl: [i, p], m: `${x[i]} ≥ parent ${x[p]} — stop` }); break; } S.push({ a: [...x], hl: [i, p], m: `${x[i]} < parent ${x[p]} → swap` }); [x[p], x[i]] = [x[i], x[p]]; i = p; } };
  const down = (x, i, S) => { for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < x.length && x[l] < x[m]) m = l; if (r < x.length && x[r] < x[m]) m = r; if (m === i) { S.push({ a: [...x], hl: [i], m: `${x[i]} is ≤ its children — in place` }); break; } S.push({ a: [...x], hl: [i, m], m: `${x[i]} > smaller child ${x[m]} → swap` }); [x[i], x[m]] = [x[m], x[i]]; i = m; } };
  const play = async (S, final) => { busy = true; for (const s of S) { cur = { a: s.a, hl: s.hl }; msg = s.m; render(); await ctx.sleep(700); if (!ctx.alive) return; } cur = { a, hl: [] }; msg = final; busy = false; render(); };
  el.addEventListener('click', e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op || busy) return;
    const S = [];
    if (op === 'clear') { a = []; cur = { a, hl: [] }; msg = 'Cleared.'; render(); }
    else if (op === 'ins') {
      if (a.length >= 15) { msg = 'This demo holds 15 items (four full levels).'; render(); return; }
      const v = num(el, '#pv', 0), x = [...a, v]; S.push({ a: [...x], hl: [x.length - 1], m: `Append ${v} at index ${x.length - 1}, then sift up` }); up(x, x.length - 1, S); a = x;
      play(S, `Inserted ${v} in ${S.length - 1} comparison step${S.length === 2 ? '' : 's'} — O(log n). Minimum is ${a[0]}.`);
    } else if (op === 'pop') {
      if (!a.length) { msg = 'Heap is empty.'; render(); return; }
      const x = [...a], min = x[0], last = x.pop();
      if (x.length) { x[0] = last; S.push({ a: [...x], hl: [0], m: `Removed min ${min}; moved the last item ${last} to the root, then sift down` }); down(x, 0, S); }
      a = x; play(S, `Extracted ${min} — O(log n).${a.length ? ` New minimum is ${a[0]}.` : ''}`);
    } else if (op === 'build') {
      const x = uniqRandom(12, 1, 60); S.push({ a: [...x], hl: [], m: 'Unsorted array. Sift down every parent, from the last parent back to the root.' });
      for (let i = (x.length >> 1) - 1; i >= 0; i--) down(x, i, S); a = x;
      play(S, `Built a valid heap with bottom-up heapify — O(n). Minimum is ${a[0]}.`);
    }
  });
  ctx.observe(fig, draw); render();
};

/* ── Sorting visualizer ── */
Labs.sort = (el, ctx) => {
  let n = 28, arr = [], bars = [], running = false, stop = false, algo = 'quick';
  const gen = {
    bubble(a, o) { const n = a.length; for (let i = 0; i < n - 1; i++) { let sw = false; for (let j = 0; j < n - 1 - i; j++) { o.push(['c', j, j + 1]); if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; o.push(['s', j, j + 1]); sw = true; } } o.push(['d', n - 1 - i]); if (!sw) break; } },
    selection(a, o) { for (let i = 0; i < a.length - 1; i++) { let m = i; for (let j = i + 1; j < a.length; j++) { o.push(['c', m, j]); if (a[j] < a[m]) m = j; } if (m !== i) { [a[i], a[m]] = [a[m], a[i]]; o.push(['s', i, m]); } o.push(['d', i]); } },
    insertion(a, o) { for (let i = 1; i < a.length; i++) { let j = i; while (j > 0) { o.push(['c', j - 1, j]); if (a[j - 1] > a[j]) { [a[j - 1], a[j]] = [a[j], a[j - 1]]; o.push(['s', j - 1, j]); j--; } else break; } } },
    merge(a, o) { const rec = (lo, hi) => { if (hi <= lo) return; const mid = (lo + hi) >> 1; rec(lo, mid); rec(mid + 1, hi); const t = []; let i = lo, j = mid + 1; while (i <= mid && j <= hi) { o.push(['c', i, j]); t.push(a[i] <= a[j] ? a[i++] : a[j++]); } while (i <= mid) t.push(a[i++]); while (j <= hi) t.push(a[j++]); t.forEach((v, k) => { a[lo + k] = v; o.push(['w', lo + k, v]); }); }; rec(0, a.length - 1); },
    quick(a, o) { const rec = (lo, hi) => { if (lo >= hi) { if (lo === hi) o.push(['d', lo]); return; } const p = a[hi]; let i = lo; for (let j = lo; j < hi; j++) { o.push(['c', j, hi]); if (a[j] < p) { if (i !== j) { [a[i], a[j]] = [a[j], a[i]]; o.push(['s', i, j]); } i++; } } if (i !== hi) { [a[i], a[hi]] = [a[hi], a[i]]; o.push(['s', i, hi]); } o.push(['d', i]); rec(lo, i - 1); rec(i + 1, hi); }; rec(0, a.length - 1); },
    heap(a, o) { const n = a.length; const sift = (i, size) => { for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < size) { o.push(['c', l, m]); if (a[l] > a[m]) m = l; } if (r < size) { o.push(['c', r, m]); if (a[r] > a[m]) m = r; } if (m === i) return; [a[i], a[m]] = [a[m], a[i]]; o.push(['s', i, m]); i = m; } }; for (let i = (n >> 1) - 1; i >= 0; i--) sift(i, n); for (let end = n - 1; end > 0; end--) { [a[0], a[end]] = [a[end], a[0]]; o.push(['s', 0, end]); o.push(['d', end]); sift(0, end); } o.push(['d', 0]); }
  };
  const names = { bubble: 'Bubble', selection: 'Selection', insertion: 'Insertion', merge: 'Merge', quick: 'Quick', heap: 'Heap' };
  el.innerHTML = `<div class="ctrls"><div class="seg" id="sa">${Object.keys(names).map(k => `<button data-a="${k}" class="${k === algo ? 'on' : ''}">${names[k]}</button>`).join('')}</div></div>
    <div class="ctrls"><label class="field grow">Size <b id="sn">${n}</b><input type="range" id="ss" min="8" max="64" value="${n}"></label><label class="field grow">Speed<input type="range" id="sp" min="1" max="100" value="70"></label></div>
    <div class="ctrls"><button class="btn pri" data-op="run">Sort</button><button class="btn" data-op="stop">Stop</button>
    <button class="btn" data-op="random">Random</button><button class="btn" data-op="nearly">Nearly sorted</button><button class="btn" data-op="rev">Reversed</button><button class="btn" data-op="few">Few unique</button></div>
    <div class="bars" id="sb"></div><div class="statrow" id="st"></div>`;
  const box = q1(el, '#sb');
  const build = () => { box.innerHTML = arr.map(() => '<i></i>').join(''); bars = [...box.children]; arr.forEach((_, i) => setH(i)); stats(0, 0); };
  const setH = i => { bars[i].style.height = (arr[i] / 100 * 100) + '%'; };
  const fill = kind => {
    arr = Array.from({ length: n }, (_, i) => Math.round(6 + 94 * (i + 1) / n));
    if (kind === 'random') arr.sort(() => Math.random() - .5);
    if (kind === 'rev') arr.reverse();
    if (kind === 'nearly') for (let k = 0; k < Math.max(1, n / 10); k++) { const i = rnd(0, n - 2); [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]]; }
    if (kind === 'few') arr = arr.map(() => [20, 45, 70, 95][rnd(0, 3)]);
    build();
  };
  const stats = (c, w) => { const lg = n * Math.log2(n); q1(el, '#st').innerHTML = `<span>${names[algo]} sort</span><span>Comparisons <b>${fmt(c)}</b></span><span>Swaps / writes <b>${fmt(w)}</b></span><span>For reference: n² = ${fmt(n * n)}, n log n ≈ ${fmt(lg)}</span>`; };
  const delay = () => { const s = +q1(el, '#sp').value; return Math.round(2 + 420 * (1 - s / 100) ** 2); };
  const run = async () => {
    if (running) return; running = true; stop = false;
    bars.forEach(b => b.className = '');
    const ops = []; gen[algo]([...arr], ops);
    let c = 0, w = 0, act = [];
    for (const op of ops) {
      if (!ctx.alive || stop) break;
      act.forEach(i => bars[i].classList.remove('cmp', 'swp')); act = [];
      if (op[0] === 'd') { bars[op[1]].classList.add('done'); continue; }
      if (op[0] === 'c') { c++; act = [op[1], op[2]]; act.forEach(i => bars[i].classList.add('cmp')); }
      else if (op[0] === 's') { w++; [arr[op[1]], arr[op[2]]] = [arr[op[2]], arr[op[1]]]; setH(op[1]); setH(op[2]); act = [op[1], op[2]]; act.forEach(i => bars[i].classList.add('swp')); }
      else { w++; arr[op[1]] = op[2]; setH(op[1]); act = [op[1]]; bars[op[1]].classList.add('swp'); }
      stats(c, w);
      await ctx.sleep(delay());
    }
    if (!ctx.alive) return;
    act.forEach(i => bars[i].classList.remove('cmp', 'swp'));
    if (!stop) bars.forEach(b => b.classList.add('done'));
    running = false;
  };
  el.addEventListener('click', e => {
    const a = e.target.closest('[data-a]');
    if (a && !running) { algo = a.dataset.a; el.querySelectorAll('#sa button').forEach(b => b.classList.toggle('on', b === a)); stats(0, 0); return; }
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op) return;
    if (op === 'run') run();
    else if (op === 'stop') stop = true;
    else if (!running) fill(op);
  });
  q1(el, '#ss').addEventListener('input', e => { if (running) { e.target.value = n; return; } n = +e.target.value; q1(el, '#sn').textContent = n; fill('random'); });
  fill('random');
};

/* ── Binary search ── */
Labs.bsearch = (el, ctx) => {
  let a, lo, hi, mid, done, steps, found, log, auto = false;
  el.innerHTML = `<div class="ctrls"><label class="field">Target<input id="bt" type="number"></label>
    <button class="btn pri" data-op="step">Step</button><button class="btn" data-op="run">Run</button><button class="btn" data-op="reset">Reset</button>
    <button class="btn" data-op="miss">Missing target</button><button class="btn ghost" data-op="new">New array</button></div>
    <div class="stage"><div class="cells" id="bc"></div></div><ol class="steps" id="bl"></ol>`;
  const target = () => num(el, '#bt', 0);
  const reset = () => { lo = 0; hi = a.length - 1; mid = -1; done = false; steps = 0; found = -1; log = []; };
  const fresh = () => { a = uniqRandom(16, 1, 99).sort((x, y) => x - y); q1(el, '#bt').value = a[rnd(0, 15)]; reset(); };
  const render = () => {
    q1(el, '#bc').innerHTML = a.map((v, i) => { const out = !done && (i < lo || i > hi) || done && found !== i && found >= 0, p = [i === lo && !done ? 'lo' : '', i === mid ? 'mid' : '', i === hi && !done ? 'hi' : ''].filter(Boolean).join(' '); return `<div class="cell ${out ? 'out' : ''} ${i === found ? 'hit' : i === mid ? 'mid' : ''}"><span class="v">${v}</span><span class="i">${i}</span><span class="p">${p}</span></div>`; }).join('');
    q1(el, '#bl').innerHTML = log.map(l => `<li>${l}</li>`).join('');
  };
  const step = () => {
    if (done) return false;
    const t = target();
    mid = lo + ((hi - lo) >> 1); steps++;
    if (a[mid] === t) { found = mid; done = true; log.push(`mid = ${mid}: a[${mid}] = ${a[mid]} — <b>found</b> in ${steps} comparison${steps > 1 ? 's' : ''}. A linear scan would have needed ${mid + 1}.`); }
    else if (a[mid] < t) { log.push(`mid = ${mid}: ${a[mid]} &lt; ${t} → discard the left half, lo = ${mid + 1}`); lo = mid + 1; }
    else { log.push(`mid = ${mid}: ${a[mid]} &gt; ${t} → discard the right half, hi = ${mid - 1}`); hi = mid - 1; }
    if (!done && lo > hi) { done = true; log.push(`lo &gt; hi — <b>${t} is not in the array</b>. ${steps} comparisons instead of ${a.length}.`); }
    render(); return !done;
  };
  el.addEventListener('click', async e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op || auto) return;
    if (op === 'step') step();
    if (op === 'reset') { reset(); render(); }
    if (op === 'new') { fresh(); render(); }
    if (op === 'miss') { let t; do t = rnd(1, 99); while (a.includes(t)); q1(el, '#bt').value = t; reset(); render(); }
    if (op === 'run') { if (done) reset(); auto = true; render(); while (ctx.alive && step()) await ctx.sleep(750); auto = false; }
  });
  q1(el, '#bt').addEventListener('input', () => { reset(); render(); });
  fresh(); render();
};

/* ── Two pointers & sliding window ── */
Labs.twoptr = (el, ctx) => {
  let mode = 'pair', a, L, R, k = 3, i, sum, best, bestI, done, log, ops;
  el.innerHTML = `<div class="ctrls"><div class="seg" id="tm"><button data-m="pair" class="on">Pair with target sum</button><button data-m="win">Max sum window</button></div></div>
    <div class="ctrls"><label class="field" id="tf1">Target<input id="tt" type="number"></label><label class="field" id="tf2" hidden>Window k<input id="tk" type="number" min="1" max="10" value="3"></label>
    <button class="btn pri" data-op="step">Step</button><button class="btn" data-op="run">Run</button><button class="btn" data-op="new">New array</button></div>
    <div class="stage"><div class="cells" id="tc"></div></div><div class="statrow" id="ts"></div><ol class="steps" id="tl"></ol>`;
  const setup = keep => {
    if (!keep) a = mode === 'pair' ? uniqRandom(12, 1, 40).sort((x, y) => x - y) : Array.from({ length: 12 }, () => rnd(1, 20));
    log = []; done = false; ops = 0;
    if (mode === 'pair') { if (!keep) q1(el, '#tt').value = a[rnd(0, 4)] + a[rnd(6, 11)]; L = 0; R = a.length - 1; }
    else { k = Math.max(1, Math.min(10, num(el, '#tk', 3))); i = 0; sum = a.slice(0, k).reduce((s, x) => s + x, 0); best = sum; bestI = 0; ops = k; log.push(`First window [0..${k - 1}] sums to ${sum}.`); }
  };
  const render = () => {
    q1(el, '#tc').innerHTML = a.map((v, j) => {
      let c = '', p = '';
      if (mode === 'pair') { if (j === L || j === R) c = done && log.length && a[L] + a[R] === +q1(el, '#tt').value ? 'hit' : 'win'; else if (j < L || j > R) c = 'out'; p = [j === L ? 'L' : '', j === R ? 'R' : ''].filter(Boolean).join(' '); }
      else { if (j >= i && j < i + k) c = 'win'; if (done && j >= bestI && j < bestI + k) c = 'hit'; }
      return `<div class="cell ${c}"><span class="v">${v}</span><span class="i">${j}</span><span class="p">${p}</span></div>`;
    }).join('');
    const n = a.length;
    q1(el, '#ts').innerHTML = mode === 'pair' ? `<span>Steps <b>${ops}</b></span><span>Brute force checks up to <b>${n * (n - 1) / 2}</b> pairs</span>` : `<span>Additions <b>${ops}</b></span><span>Recomputing every window: <b>${(n - k + 1) * k}</b></span><span>Best sum <b>${best}</b></span>`;
    q1(el, '#tl').innerHTML = log.map(l => `<li>${l}</li>`).join('');
  };
  const step = () => {
    if (done) return false;
    if (mode === 'pair') {
      const t = +q1(el, '#tt').value;
      if (L >= R) { done = true; log.push(`Pointers met — no pair sums to ${t}.`); return render(), false; }
      const s = a[L] + a[R]; ops++;
      if (s === t) { done = true; log.push(`${a[L]} + ${a[R]} = ${t} — <b>found</b> in ${ops} step${ops > 1 ? 's' : ''}.`); }
      else if (s < t) { log.push(`${a[L]} + ${a[R]} = ${s} &lt; ${t} → move L right for a bigger value`); L++; }
      else { log.push(`${a[L]} + ${a[R]} = ${s} &gt; ${t} → move R left for a smaller value`); R--; }
    } else {
      if (i + k >= a.length) { done = true; log.push(`<b>Best window</b> starts at ${bestI} with sum ${best}.`); return render(), false; }
      const out = a[i], inn = a[i + k]; sum += inn - out; i++; ops += 2;
      if (sum > best) { best = sum; bestI = i; }
      log.push(`Slide: +${inn} −${out} → window [${i}..${i + k - 1}] = ${sum}${sum === best && bestI === i ? ' (new best)' : ''}`);
    }
    render(); return !done;
  };
  let auto = false;
  el.addEventListener('click', async e => {
    const m = e.target.closest('[data-m]');
    if (m && !auto) { mode = m.dataset.m; el.querySelectorAll('#tm button').forEach(b => b.classList.toggle('on', b === m)); q1(el, '#tf1').hidden = mode !== 'pair'; q1(el, '#tf2').hidden = mode === 'pair'; setup(); render(); return; }
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op || auto) return;
    if (op === 'new') { setup(); render(); }
    if (op === 'step') step();
    if (op === 'run') { if (done) { setup(true); } auto = true; render(); while (ctx.alive && step()) await ctx.sleep(650); auto = false; }
  });
  ['#tt', '#tk'].forEach(s => q1(el, s).addEventListener('input', () => { if (!auto) { setup(true); render(); } }));
  setup(); render();
};

/* ── Dynamic programming: Fibonacci calls + LCS table ── */
Labs.dp = (el, ctx) => {
  el.innerHTML = `<div class="pane"><h4>Fibonacci: naive recursion vs memoization</h4>
    <label class="field grow">n = <b id="fn">25</b><input type="range" id="fs" min="1" max="45" value="25"></label>
    <div class="vs" id="fv"></div></div>
    <div class="pane"><h4>Longest common subsequence table</h4>
    <div class="ctrls"><label class="field">String A<input id="la" type="text" value="ABCBDAB" maxlength="9"></label><label class="field">String B<input id="lb" type="text" value="BDCABA" maxlength="9"></label>
    <button class="btn pri" data-op="fill">Fill step by step</button><button class="btn" data-op="fast">Fill instantly</button></div>
    <div class="scroll"><table class="dpt" id="lt"></table></div><p class="log" id="lr" aria-live="polite"></p></div>`;
  const fib = () => {
    const n = +q1(el, '#fs').value; q1(el, '#fn').textContent = n;
    const c = [1, 1]; for (let i = 2; i <= n; i++) c[i] = 1 + c[i - 1] + c[i - 2];
    let f0 = 0, f1 = 1; for (let i = 0; i < n; i++) [f0, f1] = [f1, f0 + f1];
    const naive = c[n], memo = n ? 2 * n - 1 : 1, w = v => Math.max(1.5, Math.log10(v + 1) / Math.log10(naive + 1) * 100);
    q1(el, '#fv').innerHTML = `<p>fib(${n}) = <b>${fmt(f0)}</b></p>
      <div class="hbar"><span>Naive calls</span><div><i class="bad" style="width:${w(naive)}%"></i></div><b>${fmt(naive)}</b></div>
      <div class="hbar"><span>Memoized calls</span><div><i class="good" style="width:${w(memo)}%"></i></div><b>${fmt(memo)}</b></div>
      <p class="mute small">Bars use a log scale. At about 10 ns per call, naive takes ${fmtTime(naive * 1e-8)}; memoized ${fmtTime(memo * 1e-8)}.</p>`;
  };
  q1(el, '#fs').addEventListener('input', fib); fib();
  let busy = false;
  const lcs = async instant => {
    if (busy) return; busy = true;
    const A = q1(el, '#la').value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 9) || 'A', B = q1(el, '#lb').value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 9) || 'B';
    const t = q1(el, '#lt'), m = A.length, n = B.length;
    t.innerHTML = `<tr><th></th><th>∅</th>${[...B].map(c => `<th>${esc(c)}</th>`).join('')}</tr>` + Array.from({ length: m + 1 }, (_, i) => `<tr><th>${i ? esc(A[i - 1]) : '∅'}</th>${Array.from({ length: n + 1 }, (_, j) => `<td id="d${i}_${j}">${i && j ? '' : 0}</td>`).join('')}</tr>`).join('');
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0)), cell = (i, j) => q1(t, `#d${i}_${j}`);
    q1(el, '#lr').innerHTML = 'Match → diagonal + 1. No match → max of above and left.';
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
      const match = A[i - 1] === B[j - 1];
      dp[i][j] = match ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
      const c = cell(i, j); c.textContent = dp[i][j]; if (match) c.classList.add('m');
      if (!instant) {
        const deps = match ? [cell(i - 1, j - 1)] : [cell(i - 1, j), cell(i, j - 1)];
        c.classList.add('cur'); deps.forEach(d => d.classList.add('dep'));
        await ctx.sleep(110); if (!ctx.alive) return;
        c.classList.remove('cur'); deps.forEach(d => d.classList.remove('dep'));
      }
    }
    let i = m, j = n, out = '';
    while (i && j) { cell(i, j).classList.add('path'); if (A[i - 1] === B[j - 1]) { out = A[i - 1] + out; i--; j--; } else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--; }
    q1(el, '#lr').innerHTML = `LCS length <b>${dp[m][n]}</b>: <b>${esc(out) || '(none)'}</b>. Traced back from the bottom-right corner through the highlighted cells. ${m}×${n} = ${m * n} cells → O(m·n).`;
    busy = false;
  };
  el.addEventListener('click', e => { const op = e.target.closest('[data-op]')?.dataset.op; if (op) lcs(op === 'fast'); });
  lcs(true);
};

/* ── Grid pathfinding: BFS / DFS / A* ── */
Labs.grid = (el, ctx) => {
  el.innerHTML = `<div class="ctrls"><button class="btn pri" data-op="bfs">Run BFS</button><button class="btn" data-op="dfs">Run DFS</button><button class="btn" data-op="astar">Run A*</button>
    <button class="btn" data-op="maze">Random walls</button><button class="btn" data-op="walls">Clear walls</button><button class="btn ghost" data-op="path">Clear path</button></div>
    <div class="grid" id="gg"></div><div class="legend"><span><i class="g-s"></i>Start</span><span><i class="g-e"></i>Goal</span><span><i class="g-w"></i>Wall</span><span><i class="g-v"></i>Visited</span><span><i class="g-p"></i>Path</span></div>
    <div class="statrow" id="gs"></div><p class="log mute small">Drag on the grid to draw walls. Drag the start or goal to move them.</p>`;
  const g = q1(el, '#gg'), w = g.clientWidth || 600;
  const C = Math.max(12, Math.min(34, Math.floor(w / 24))), R = 15, N = C * R;
  g.style.gridTemplateColumns = `repeat(${C}, 1fr)`;
  g.innerHTML = Array.from({ length: N }, (_, i) => `<div data-i="${i}"></div>`).join('');
  const cells = [...g.children], wall = new Set();
  let S = 7 * C + 2, E = 7 * C + C - 3, busy = false, drag = null;
  const paint = () => cells.forEach((c, i) => { c.className = i === S ? 's' : i === E ? 'e' : wall.has(i) ? 'w' : ''; });
  const clearPath = () => cells.forEach(c => c.classList.remove('v', 'p'));
  const nb = i => { const r = Math.floor(i / C), c = i % C, o = []; if (r > 0) o.push(i - C); if (c < C - 1) o.push(i + 1); if (r < R - 1) o.push(i + C); if (c > 0) o.push(i - 1); return o.filter(x => !wall.has(x)); };
  const trace = prev => { const p = []; if (!prev.has(E)) return p; for (let x = E; x !== undefined && x !== null; x = prev.get(x)) p.unshift(x); return p; };
  const algos = {
    bfs() { const q = [S], prev = new Map([[S, null]]), vis = []; for (let h = 0; h < q.length; h++) { const x = q[h]; vis.push(x); if (x === E) break; for (const y of nb(x)) if (!prev.has(y)) { prev.set(y, x); q.push(y); } } return [vis, trace(prev)]; },
    dfs() { const st = [S], prev = new Map([[S, null]]), seen = new Set(), vis = []; while (st.length) { const x = st.pop(); if (seen.has(x)) continue; seen.add(x); vis.push(x); if (x === E) break; for (const y of nb(x).reverse()) if (!seen.has(y)) { prev.set(y, x); st.push(y); } } return [vis, seen.has(E) ? trace(prev) : []]; },
    astar() { const hh = i => Math.abs(Math.floor(i / C) - Math.floor(E / C)) + Math.abs(i % C - E % C); const gS = new Map([[S, 0]]), prev = new Map([[S, null]]), open = new Set([S]), closed = new Set(), vis = []; while (open.size) { let x = null, bf = Infinity; for (const o of open) { const f = gS.get(o) + hh(o); if (f < bf || f === bf && hh(o) < hh(x)) { bf = f; x = o; } } open.delete(x); closed.add(x); vis.push(x); if (x === E) break; for (const y of nb(x)) { if (closed.has(y)) continue; const t = gS.get(x) + 1; if (t < (gS.get(y) ?? Infinity)) { gS.set(y, t); prev.set(y, x); open.add(y); } } } return [vis, closed.has(E) ? trace(prev) : []]; }
  };
  const run = async k => {
    if (busy) return; busy = true; clearPath();
    const [vis, path] = algos[k](), per = Math.max(1, Math.round(vis.length / 90));
    for (let j = 0; j < vis.length; j++) { if (vis[j] !== S && vis[j] !== E) cells[vis[j]].classList.add('v'); if (j % per === 0) { await ctx.sleep(16); if (!ctx.alive) return; } }
    for (const x of path) { if (x !== S && x !== E) cells[x].classList.add('p'); await ctx.sleep(22); if (!ctx.alive) return; }
    const name = { bfs: 'BFS', dfs: 'DFS', astar: 'A*' }[k];
    q1(el, '#gs').innerHTML = `<span>${name}</span><span>Cells explored <b>${vis.length}</b></span><span>${path.length ? `Path length <b>${path.length - 1}</b>` : '<b class="bad">No path</b>'}</span>${k === 'dfs' && path.length ? '<span>DFS paths are usually not the shortest.</span>' : ''}`;
    busy = false;
  };
  const cellAt = e => { const t = document.elementFromPoint(e.clientX, e.clientY); return t && t.parentNode === g ? +t.dataset.i : -1; };
  g.addEventListener('pointerdown', e => {
    if (busy) return; const i = cellAt(e); if (i < 0) return;
    e.preventDefault(); clearPath();
    drag = i === S ? 's' : i === E ? 'e' : wall.has(i) ? 'erase' : 'draw';
    if (drag === 'draw') wall.add(i); if (drag === 'erase') wall.delete(i); paint();
  });
  const move = e => {
    if (!drag) return; const i = cellAt(e); if (i < 0) return;
    if (drag === 's' && i !== E && !wall.has(i)) S = i; else if (drag === 'e' && i !== S && !wall.has(i)) E = i;
    else if (drag === 'draw' && i !== S && i !== E) wall.add(i); else if (drag === 'erase') wall.delete(i);
    paint();
  };
  const upE = () => { drag = null; };
  g.addEventListener('pointermove', move); window.addEventListener('pointerup', upE); ctx.on(() => window.removeEventListener('pointerup', upE));
  el.addEventListener('click', e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op || busy) return;
    if (algos[op]) return run(op);
    if (op === 'maze') { wall.clear(); for (let i = 0; i < N; i++) if (i !== S && i !== E && Math.random() < .28) wall.add(i); }
    if (op === 'walls') wall.clear();
    paint();
  });
  for (let r = 2; r < R - 2; r++) wall.add(r * C + Math.floor(C / 2));
  paint();
};

/* ── Dijkstra step-through ── */
Labs.dijkstra = (el, ctx) => {
  const V = ['A', 'B', 'C', 'D', 'E', 'F'];
  const P = { A: [.07, .5], B: [.32, .14], C: [.32, .86], D: [.62, .2], E: [.64, .82], F: [.93, .5] };
  const E = [['A', 'B', 4], ['A', 'C', 2], ['B', 'C', 1], ['B', 'D', 5], ['C', 'D', 8], ['C', 'E', 10], ['D', 'E', 2], ['D', 'F', 6], ['E', 'F', 3]];
  const adj = {}; V.forEach(v => adj[v] = []); E.forEach(([a, b, w]) => { adj[a].push([b, w]); adj[b].push([a, w]); });
  const key = (a, b) => [a, b].sort().join('');
  let src = 'A', tgt = 'F', dist, prev, vis, cur, relaxed, log, done;
  el.innerHTML = `<div class="ctrls"><label class="field">Source<select id="ds">${V.map(v => `<option>${v}</option>`).join('')}</select></label>
    <label class="field">Show path to<select id="dt">${V.map(v => `<option ${v === 'F' ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <button class="btn pri" data-op="step">Step</button><button class="btn" data-op="all">Run to end</button><button class="btn ghost" data-op="reset">Reset</button></div>
    <div class="fig"><svg role="img" aria-label="Weighted graph"></svg></div>
    <div class="split"><div class="scroll"><table class="tbl lab-tbl"><thead><tr><th>Vertex</th><th class="r">Distance</th><th>Previous</th><th>Status</th></tr></thead><tbody id="dtb"></tbody></table></div><ol class="steps" id="dl"></ol></div>`;
  const fig = q1(el, '.fig'), svg = q1(el, 'svg');
  const init = () => { dist = {}; prev = {}; V.forEach(v => { dist[v] = Infinity; prev[v] = null; }); dist[src] = 0; vis = new Set(); cur = null; relaxed = []; done = false; log = [`dist[${src}] = 0; every other vertex starts at ∞.`]; };
  const pathTo = t => { if (!vis.has(t) || dist[t] === Infinity) return []; const p = []; for (let x = t; x; x = prev[x]) p.unshift(x); return p; };
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight; if (!W) return;
    const pt = v => [24 + P[v][0] * (W - 48), 26 + P[v][1] * (H - 52)];
    const pth = pathTo(tgt), pe = new Set(pth.slice(1).map((v, i) => key(v, pth[i])));
    let o = '';
    E.forEach(([a, b, w]) => { const [x1, y1] = pt(a), [x2, y2] = pt(b), k = key(a, b); o += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="sv-edge ${pe.has(k) ? 'pe' : relaxed.includes(k) ? 're' : ''}"/>`; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; o += `<circle cx="${mx}" cy="${my}" r="11" class="wbg"/><text x="${mx}" y="${my}" class="wt">${w}</text>`; });
    V.forEach(v => { const [x, y] = pt(v), d = dist[v]; o += `<g class="sv-node ${v === cur ? 'cur' : vis.has(v) ? 'done' : ''}"><circle cx="${x}" cy="${y}" r="19"/><text x="${x}" y="${y}">${v}</text></g><text x="${x}" y="${y < H / 2 ? y + 34 : y - 27}" text-anchor="middle" class="sv-lbl dist">${d === Infinity ? '∞' : d}</text>`; });
    svg.innerHTML = o;
  };
  const render = () => {
    draw();
    q1(el, '#dtb').innerHTML = V.map(v => `<tr class="${v === cur ? 'curr' : ''}"><td>${v}</td><td class="r">${dist[v] === Infinity ? '∞' : dist[v]}</td><td>${prev[v] || '—'}</td><td>${vis.has(v) ? 'final' : dist[v] < Infinity ? 'tentative' : 'unreached'}</td></tr>`).join('');
    const p = pathTo(tgt);
    q1(el, '#dl').innerHTML = log.map(l => `<li>${l}</li>`).join('') + (p.length > 1 ? `<li><b>Shortest ${src} → ${tgt}: ${p.join(' → ')} = ${dist[tgt]}</b></li>` : '');
    const box = q1(el, '#dl'); box.scrollTop = box.scrollHeight;
  };
  const step = () => {
    if (done) return false;
    const cand = V.filter(v => !vis.has(v) && dist[v] < Infinity);
    if (!cand.length) { done = true; cur = null; relaxed = []; log.push('No unvisited reachable vertices left — finished.'); render(); return false; }
    const u = cand.reduce((m, v) => dist[v] < dist[m] ? v : m); vis.add(u); cur = u; relaxed = [];
    const notes = [];
    adj[u].forEach(([v, w]) => { if (vis.has(v)) return; const nd = dist[u] + w; if (nd < dist[v]) { notes.push(`${v}: ${dist[v] === Infinity ? '∞' : dist[v]} → <b>${nd}</b>`); dist[v] = nd; prev[v] = u; relaxed.push(key(u, v)); } else notes.push(`${v}: keep ${dist[v]} (via ${u} = ${nd})`); });
    log.push(`Finalise <b>${u}</b> (distance ${dist[u]}). ${notes.length ? 'Relax ' + notes.join(', ') : 'No unvisited neighbours.'}`);
    render(); return true;
  };
  let auto = false;
  el.addEventListener('click', async e => {
    const op = e.target.closest('[data-op]')?.dataset.op; if (!op || auto) return;
    if (op === 'step') step();
    if (op === 'reset') { init(); render(); }
    if (op === 'all') { auto = true; while (ctx.alive && step()) await ctx.sleep(600); auto = false; }
  });
  q1(el, '#ds').addEventListener('change', e => { src = e.target.value; init(); render(); });
  q1(el, '#dt').addEventListener('change', e => { tgt = e.target.value; render(); });
  init(); ctx.observe(fig, draw); render();
};
