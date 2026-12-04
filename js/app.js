/* Algo Archive — app shell: routing, file tree, progress (localStorage), lessons, quiz, search */
{
  const A = window.ARCHIVE, KEY = 'algo-archive-progress-v1';
  const lessons = A.lessons, byId = Object.fromEntries(lessons.map(l => [l.id, l]));
  const folders = A.cabinets.flatMap(c => c.folders.map(f => ({ ...f, cab: c })));
  const fById = Object.fromEntries(folders.map(f => [f.id, f]));
  const cById = Object.fromEntries(A.cabinets.map(c => [c.id, c]));
  /* master checklist (third drawer) */
  const R = window.ROADMAP, rById = Object.fromEntries(R.parts.map(p => [p.id, p]));
  const linkFor = (text, n) => { for (const [re, id, only, not] of window.ROADMAP_LINKS || []) { if (only && !only.includes(n)) continue; if (not && not.includes(n)) continue; if (re.test(text) && byId[id]) return id; } return null; };
  R.parts.forEach(p => p.sections.forEach(s => { s.items = s.items.map(t => typeof t === 'string' ? { t, l: linkFor(t, p.n) } : t); }));
  const rItems = p => p.sections.flatMap(s => s.items);
  const rDone = p => rItems(p).filter(it => P.check[p.id]?.[it.t]).length;
  const rAllDone = () => R.parts.reduce((n, p) => n + rDone(p), 0);
  const rPct = () => Math.round(100 * rAllDone() / R.total);
  const order = folders.flatMap(f => lessons.map((l, i) => [l, l.ord ?? i]).filter(([l]) => l.folder === f.id).sort((a, b) => a[1] - b[1]).map(([l]) => l));
  const inFolder = id => order.filter(l => l.folder === id);
  const inCab = id => order.filter(l => fById[l.folder].cab.id === id);
  const $ = s => document.querySelector(s);
  const app = $('#app'), view = $('#view'), tree = $('#tree');

  /* ---------- progress storage ---------- */
  const blank = () => ({ done: {}, quiz: {}, notes: {}, open: {}, check: {}, last: null });
  const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && typeof s === 'object' ? Object.assign(blank(), s) : blank(); } catch (e) { return blank(); } };
  let P = load(), storageOk = true;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); storageOk = true; } catch (e) { storageOk = false; } };
  const doneCount = list => list.filter(l => P.done[l.id]).length;
  const pct = list => list.length ? Math.round(100 * doneCount(list) / list.length) : 0;

  /* ---------- icons ---------- */
  const I = {
    folder: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.6l2 2h8.4A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" fill="currentColor"/></svg>',
    file: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 3v4h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="currentColor"/><path d="m8 12.5 2.6 2.5L16 9.5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true" width="15" height="15"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    tick: '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------- tiny JS syntax highlighter ---------- */
  const hl = src => {
    const re = /(\/\/[^\n]*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|\b(const|let|var|function|return|if|else|for|while|of|in|new|class|constructor|this|null|true|false|break|continue)\b|\b(\d+(?:\.\d+)?)\b/g;
    let out = '', last = 0, m;
    while ((m = re.exec(src))) { out += esc(src.slice(last, m.index)); out += `<span class="${m[1] ? 'cm' : m[2] ? 'st' : m[3] ? 'kw' : 'nu'}">${esc(m[0])}</span>`; last = re.lastIndex; }
    return out + esc(src.slice(last));
  };

  /* ---------- sidebar tree + header ring ---------- */
  let treeT = 0;
  function renderTree(active) {
    treeT = performance.now();
    const af = byId[active]?.folder || (fById[active] ? active : null);
    tree.innerHTML = A.cabinets.map(c => `
      <div class="drawer"><a class="drawer-h ${active === c.id ? 'on' : ''}" href="#${c.id}" style="--tab:${c.color}"><span class="dot"></span><span>${c.name}</span><em>${pct(inCab(c.id))}%</em></a>
      ${c.folders.map(f => { const ls = inFolder(f.id), open = f.id === af || P.open[f.id] === true; return `
        <details data-f="${f.id}" ${open ? 'open' : ''}><summary><span class="chev">${I.chev}</span><span class="fi">${I.folder}</span><a href="#${f.id}" class="${active === f.id ? 'on' : ''}">${f.name}</a><small>${doneCount(ls)}/${ls.length}</small></summary>
        <ul>${ls.map(l => `<li><a href="#${l.id}" class="${l.id === active ? 'on' : ''} ${P.done[l.id] ? 'done' : ''}">${P.done[l.id] ? I.check : I.file}<span>${l.title}</span></a></li>`).join('')}</ul></details>`; }).join('')}</div>`).join('') + `
      <div class="drawer"><a class="drawer-h ${active === 'roadmap' ? 'on' : ''}" href="#roadmap" style="--tab:#52c98f"><span class="dot"></span><span>Master Checklist</span><em>${rPct()}%</em></a>
      ${R.bands.map(([band, ids], bi) => { const open = ids.includes(active) || P.open['rb' + bi] === true; return `<details data-f="rb${bi}" ${open ? 'open' : ''}><summary><span class="chev">${I.chev}</span><span class="fi">${I.folder}</span><a href="#roadmap">${band}</a><small>${ids.length}</small></summary>
        <ul>${ids.map(id => { const p = rById[id], n = rItems(p).length, d = rDone(p); return `<li><a href="#${id}" class="${id === active ? 'on' : ''} ${d === n ? 'done' : ''}">${d === n ? I.check : I.file}<span>${p.n}. ${p.title}</span><small class="cnt">${d}/${n}</small></a></li>`; }).join('')}</ul></details>`; }).join('')}</div>`;
    const d = doneCount(order), t = order.length, p = d / t, C = 2 * Math.PI * 16;
    $('#ring').innerHTML = `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="var(--line)" stroke-width="5"/><circle cx="20" cy="20" r="16" fill="none" stroke="var(--ok)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${C * p} ${C}" transform="rotate(-90 20 20)"/></svg><span><b>${d}</b> of ${t} files</span>`;
    $('#ring').setAttribute('aria-label', `${d} of ${t} files complete`);
    $('#sideProg').innerHTML = `${Math.round(p * 100)}% of the archive complete<div class="meter"><i style="width:${p * 100}%"></i></div>`;
  }
  tree.addEventListener('toggle', e => { if (performance.now() - treeT < 150) return; const d = e.target.closest('details'); if (d) { P.open[d.dataset.f] = d.open; save(); } }, true);

  /* ---------- shared fragments ---------- */
  const folderCard = f => {
    const ls = inFolder(f.id), d = doneCount(ls), p = pct(ls);
    return `<a class="folder ${p === 100 ? 'full' : ''}" href="#${f.id}" style="--tab:${f.cab.color}">
      <span class="f-back"><span class="f-tab"><i></i>${f.cab.short}</span></span><span class="f-paper p2"></span><span class="f-paper p1"><em>${ls.slice(0, 4).map(l => l.title).join('<br>')}</em></span>
      <span class="f-front"><b>${f.name}</b><small>${ls.length} files · ${d} done</small><span class="meter"><i style="width:${p}%"></i></span></span></a>`;
  };
  const crumbs = parts => `<nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Archive</a>${parts.map(([h, t]) => `<span aria-hidden="true">/</span>${h ? `<a href="#${h}">${t}</a>` : `<span>${t}</span>`}`).join('')}</nav>`;
  const nextUp = () => { const i = order.findIndex(l => l.id === P.last); return order.slice(i + 1).find(l => !P.done[l.id]) || order.find(l => !P.done[l.id]); };

  /* ---------- views ---------- */
  function home() {
    const nx = nextUp(), d = doneCount(order), started = d > 0 || P.last;
    view.innerHTML = `
    <section class="hero">
      <div class="hero-txt">
        <h1>Data structures, algorithms and system design, filed and ready to open.</h1>
        <p>${order.length} lessons in two drawers. Every file has a hands-on lab, a plain-language explanation, a complexity cheat sheet, code and a quick check. Your progress and notes stay in this browser.</p>
        <div class="hero-cta">${nx ? `<a class="btn pri" href="#${nx.id}">${started ? 'Continue' : 'Start'}: ${nx.title}</a>` : '<span class="btn doneb">Every file complete</span>'}<a class="btn" href="#sd">Jump to system design</a></div>
        <div class="stats"><div><b>${order.length}</b><span>interactive files</span></div><div><b>${folders.length}</b><span>folders</span></div><div><b>${d}</b><span>completed</span></div></div>
      </div>
      <div class="hero-pic" aria-label="Filing cabinet">
        <div class="cab">${A.cabinets.map(c => { const ls = inCab(c.id), p = pct(ls); return `<a class="dr" href="#${c.id}"><span class="tabs">${c.folders.map(() => '<i></i>').join('')}</span><span class="lbl">${c.name}<small>${doneCount(ls)} of ${ls.length} files · ${p}%</small><span class="meter"><i style="width:${p}%"></i></span></span><span class="handle"></span></a>`; }).join('')}<a class="dr" href="#roadmap"><span class="tabs">${'<i></i>'.repeat(7)}</span><span class="lbl">Master Checklist<small>${fmt(rAllDone())} of ${fmt(R.total)} topics · ${rPct()}%</small><span class="meter"><i style="width:${rPct()}%"></i></span></span><span class="handle"></span></a></div>
        <div class="cab-feet"><i></i><i></i></div>
      </div>
    </section>
    ${A.cabinets.map(c => { const ls = inCab(c.id); return `<section class="shelf" style="--tab:${c.color}"><div class="shelf-h"><h2><a href="#${c.id}">${c.name}</a></h2><span>${doneCount(ls)} of ${ls.length} files done</span><p>${c.blurb}</p></div><div class="folders">${c.folders.map(f => folderCard({ ...f, cab: c })).join('')}</div></section>`; }).join('')}
    <section class="shelf" style="--tab:var(--ok)"><div class="shelf-h"><h2><a href="#roadmap">Master Checklist</a></h2><span>${fmt(rAllDone())} of ${fmt(R.total)} topics checked</span><p>The complete roadmap — ${R.parts.length} parts from programming fundamentals to staff-level system design. Tick topics off; linked ones open the matching lesson.</p></div>${bandsHTML()}</section>`;
  }

  const rCard = p => {
    const n = rItems(p).length, d = rDone(p), pc = Math.round(100 * d / n);
    return `<a class="folder mini ${d === n ? 'full' : ''}" href="#${p.id}" style="--tab:var(--ok)">
      <span class="f-back"><span class="f-tab"><i></i>Part ${p.n}</span></span><span class="f-paper p2"></span><span class="f-paper p1"><em>${rItems(p).slice(0, 4).map(it => esc(it.t)).join('<br>')}</em></span>
      <span class="f-front"><b>${p.title}</b><small>${n} topics · ${d} done</small><span class="meter"><i style="width:${pc}%"></i></span></span></a>`;
  };
  const bandsHTML = () => R.bands.map(([band, ids]) => `<div class="band"><h3>${band}</h3><div class="folders minis">${ids.map(id => rCard(rById[id])).join('')}</div></div>`).join('');

  function roadmapView() {
    const d = rAllDone(), linked = R.parts.reduce((n, p) => n + rItems(p).filter(it => it.l).length, 0);
    view.innerHTML = crumbs([[null, 'Master Checklist']]) + `<header class="fh" style="--tab:var(--ok)"><h1>Master Checklist</h1><p>${fmt(R.total)} topics in ${R.parts.length} parts, from beginner to senior/staff engineer. Tick each topic as you master it — progress stays in this browser. ${fmt(linked)} topics link straight to an interactive lesson.</p><div class="meter big"><i style="width:${100 * d / R.total}%"></i></div><small>${fmt(d)} of ${fmt(R.total)} topics checked</small></header>
      <div class="sheets2"><article class="sheet"><h2>Recommended order</h2><ol>${R.order.map(o => `<li>${o}</li>`).join('')}</ol><p class="mute small">Prioritise core DSA, databases, LLD, HLD and distributed systems before niche advanced topics.</p></article>
      <article class="sheet"><h2>Mastery targets</h2><table class="tbl"><tbody>${R.targets.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table></article></div>
      ${bandsHTML()}`;
  }

  let rFilter = 'all';
  function partView(p) {
    const i = R.parts.indexOf(p), prev = R.parts[i - 1], next = R.parts[i + 1], band = R.bands.find(b => b[1].includes(p.id))[0];
    const head = () => { const n = rItems(p).length, d = rDone(p); return `<div class="meter big"><i style="width:${100 * d / n}%"></i></div><small>${d} of ${n} topics checked · ${rItems(p).filter(it => it.l).length} link to lessons</small>`; };
    view.innerHTML = crumbs([['roadmap', 'Master Checklist'], [null, `Part ${p.n}`]]) + `<header class="fh" style="--tab:var(--ok)"><h1>${p.title}</h1><p>${p.blurb}</p><div id="rhead">${head()}</div></header>
      <div class="ctrls"><div class="seg" id="rf">${[['all', 'All topics'], ['todo', 'To do'], ['done', 'Checked']].map(([k, v]) => `<button data-rf="${k}" class="${k === rFilter ? 'on' : ''}">${v}</button>`).join('')}</div><button class="btn" data-ra="all">Check all</button><button class="btn ghost" data-ra="none">Clear checks</button></div>
      <div class="openfolder" style="--tab:var(--ok)"><div class="of-back"><span class="of-tab"><i></i>Part ${p.n} · ${band}</span></div>
      <div class="cl-wrap f-${rFilter}">${p.sections.map(s => { const cnt = {}; s.items.forEach(it => { if (it.l) cnt[it.l] = (cnt[it.l] || 0) + 1; }); const main = Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x])[0]; const solo = main && cnt[main] >= 3 ? main : null; return `<article class="sheet checklist"><h2>${s.name || p.title}</h2>${Object.keys(cnt).length ? `<p class="covered">Lessons: ${Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x]).map(id => `<a class="lk2 ${P.done[id] ? 'ok' : ''}" href="#${id}">${byId[id].title}${P.done[id] ? ' ✓' : ''}</a>`).join(' ')}</p>` : ''}<ul>${s.items.map(it => { const on = !!P.check[p.id]?.[it.t]; return `<li class="${on ? 'is-done' : ''}"><label><input type="checkbox" data-t="${esc(it.t)}" ${on ? 'checked' : ''}><span>${esc(it.t)}</span></label>${it.l && it.l !== solo ? `<a class="lk2 ${P.done[it.l] ? 'ok' : ''}" href="#${it.l}" title="Open lesson">${byId[it.l].title}${P.done[it.l] ? ' ✓' : ''}</a>` : ''}</li>`; }).join('')}</ul></article>`; }).join('')}</div><div class="of-lip"></div></div>
      <div class="pn bottom">${prev ? `<a class="btn" href="#${prev.id}"><span class="mute">Previous part</span>${prev.n}. ${prev.title}</a>` : ''}${next ? `<a class="btn" href="#${next.id}"><span class="mute">Next part</span>${next.n}. ${next.title}</a>` : ''}</div>`;
    const refresh = () => { $('#rhead').innerHTML = head(); renderTree(p.id); };
    view.querySelector('.cl-wrap').addEventListener('change', e => {
      const t = e.target.dataset.t; if (t === undefined) return;
      P.check[p.id] = P.check[p.id] || {};
      if (e.target.checked) P.check[p.id][t] = 1; else delete P.check[p.id][t];
      e.target.closest('li').classList.toggle('is-done', e.target.checked); save(); refresh();
    });
    let armed = false;
    view.querySelector('.ctrls').addEventListener('click', e => {
      const f = e.target.closest('[data-rf]');
      if (f) { rFilter = f.dataset.rf; view.querySelectorAll('#rf button').forEach(b => b.classList.toggle('on', b === f)); view.querySelector('.cl-wrap').className = 'cl-wrap f-' + rFilter; return; }
      const a = e.target.closest('[data-ra]'); if (!a) return;
      if (a.dataset.ra === 'none' && !armed) { armed = true; a.textContent = 'Click again to clear'; setTimeout(() => { armed = false; a.textContent = 'Clear checks'; }, 3000); return; }
      P.check[p.id] = {}; if (a.dataset.ra === 'all') rItems(p).forEach(it => P.check[p.id][it.t] = 1);
      save(); partView(p); renderTree(p.id);
    });
  }

  function cabinet(c) {
    const ls = inCab(c.id);
    view.innerHTML = crumbs([[null, c.name]]) + `<header class="fh" style="--tab:${c.color}"><h1>${c.name}</h1><p>${c.blurb}</p><div class="meter big"><i style="width:${pct(ls)}%"></i></div><small>${doneCount(ls)} of ${ls.length} files complete</small></header>
      <div class="folders">${c.folders.map(f => folderCard({ ...f, cab: c })).join('')}</div>`;
  }

  function folderView(f) {
    const ls = inFolder(f.id);
    view.innerHTML = crumbs([[f.cab.id, f.cab.short], [null, f.name]]) + `<header class="fh" style="--tab:${f.cab.color}"><h1>${f.name}</h1><p>${f.desc}</p><div class="meter big"><i style="width:${pct(ls)}%"></i></div><small>${doneCount(ls)} of ${ls.length} files complete</small></header>
      <div class="openfolder" style="--tab:${f.cab.color}"><div class="of-back"><span class="of-tab"><i></i>${f.name}</span></div><div class="files">${ls.map((l, i) => `<a class="file ${P.done[l.id] ? 'is-done' : ''}" style="--i:${i}" href="#${l.id}"><h3>${l.title}</h3><p>${l.summary}</p><span class="fm"><span>${I.clock} ${l.mins} min</span><span>${l.level}</span></span>${P.done[l.id] ? '<span class="stamp">Completed</span>' : ''}</a>`).join('')}</div><div class="of-lip"></div></div>
      <div class="pn bottom">${(() => { const fi = folders.indexOf(f), nf = folders[fi + 1]; return nf ? `<a class="btn" href="#${nf.id}">Next folder: ${nf.name}</a>` : ''; })()}</div>`;
  }

  let ctx = null;
  const makeCtx = () => {
    const c = { alive: true, fns: [] };
    c.sleep = ms => new Promise(r => setTimeout(r, ms));
    c.on = fn => c.fns.push(fn);
    c.every = (fn, ms) => { const t = setInterval(fn, ms); c.fns.push(() => clearInterval(t)); };
    c.observe = (el, fn) => { const ro = new ResizeObserver(() => fn()); ro.observe(el); c.fns.push(() => ro.disconnect()); };
    c.stop = () => { c.alive = false; c.fns.forEach(f => { try { f(); } catch (e) { } }); c.fns = []; };
    return c;
  };

  function lessonView(l) {
    const f = fById[l.folder], c = f.cab, i = order.indexOf(l), prev = order[i - 1], next = order[i + 1];
    P.last = l.id; save();
    view.innerHTML = crumbs([[c.id, c.short], [f.id, f.name], [null, l.title]]) + `
    <div class="openfolder" style="--tab:${c.color}"><div class="of-back"><span class="of-tab"><i></i>${c.short} / ${f.name}</span></div>
    <article class="doc">
      <header class="doc-h"><h1>${l.title}</h1><p class="lede">${l.summary}</p>
        <div class="meta"><span>${I.clock} ${l.mins} min</span><span>${l.level}</span><span id="st" class="${P.done[l.id] ? 'ok' : ''}">${P.done[l.id] ? 'Completed' : 'Not completed yet'}</span></div></header>
      <section class="lab" aria-label="Interactive lab"><div class="lab-h"><h2>Lab</h2><p>${l.hint}</p></div><div class="lab-body" id="lab"></div></section>
      <section class="prose">${l.body}</section>
      ${l.cx ? `<section><h2>Cheat sheet</h2><div class="scroll"><table class="tbl"><thead><tr>${l.cx[0].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${l.cx.slice(1).map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>` : ''}
      ${l.code ? `<section><div class="code-h"><h2>Code</h2><button class="btn sm" id="copy">Copy</button></div><pre><code>${hl(l.code)}</code></pre></section>` : ''}
      <section class="keys"><h2>Key takeaways</h2><ul>${l.keys.map(k => `<li>${I.tick}<span>${k}</span></li>`).join('')}</ul></section>
      <section class="quiz" id="quiz"></section>
      <section class="notes"><h2><label for="notes">Your notes</label></h2><textarea id="notes" placeholder="What clicked? What do you want to revisit?">${esc(P.notes[l.id] || '')}</textarea><p class="saved" id="saved" aria-live="polite"></p></section>
      <footer class="doc-f"><button class="btn ${P.done[l.id] ? 'doneb' : 'pri'}" id="done" aria-pressed="${!!P.done[l.id]}">${P.done[l.id] ? I.tick + ' Completed' : 'Mark as complete'}</button>
        <nav class="pn">${prev ? `<a class="btn" href="#${prev.id}"><span class="mute">Previous</span>${prev.title}</a>` : ''}${next ? `<a class="btn" href="#${next.id}"><span class="mute">Next</span>${next.title}</a>` : ''}</nav></footer>
    </article></div>`;
    renderQuiz(l);
    ctx = makeCtx();
    try { Labs[l.lab](q1(view, '#lab'), ctx, l); } catch (e) { q1(view, '#lab').innerHTML = '<p class="log bad">This lab could not start in your browser.</p>'; console.error(e); }
    const copy = $('#copy');
    if (copy) copy.onclick = async () => { try { await navigator.clipboard.writeText(l.code); copy.textContent = 'Copied'; } catch (e) { copy.textContent = 'Select and copy'; } setTimeout(() => copy.textContent = 'Copy', 1600); };
    let t; $('#notes').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { const v = e.target.value; if (v.trim()) P.notes[l.id] = v; else delete P.notes[l.id]; save(); $('#saved').textContent = storageOk ? 'Saved in this browser' : 'Could not save — browser storage is unavailable'; }, 400); });
    $('#done').onclick = () => {
      if (P.done[l.id]) delete P.done[l.id]; else P.done[l.id] = Date.now();
      save(); const d = !!P.done[l.id], b = $('#done');
      b.className = 'btn ' + (d ? 'doneb' : 'pri'); b.innerHTML = d ? I.tick + ' Completed' : 'Mark as complete'; b.setAttribute('aria-pressed', d);
      $('#st').className = d ? 'ok' : ''; $('#st').textContent = d ? 'Completed' : 'Not completed yet';
      renderTree(l.id);
    };
  }

  function renderQuiz(l) {
    const box = $('#quiz'), ans = P.quiz[l.id] || {}, right = l.quiz.filter((q, i) => ans[i] === q.a).length;
    box.innerHTML = `<div class="quiz-h"><h2>Quick check</h2><span class="mute">${right} of ${l.quiz.length} correct</span></div>` + l.quiz.map((q, i) => {
      const pick = ans[i], done = pick !== undefined, ok = pick === q.a;
      return `<div class="qq"><p class="qtext">${q.q}</p><div class="opts">${q.o.map((o, j) => `<button class="opt ${done && j === q.a ? 'right' : ''} ${done && j === pick && !ok ? 'wrong' : ''}" data-q="${i}" data-o="${j}" ${done ? 'disabled' : ''}>${o}</button>`).join('')}</div>
      ${done ? `<p class="why ${ok ? 'ok' : 'no'}"><b>${ok ? 'Correct.' : 'Not quite.'}</b> ${q.why} ${ok ? '' : `<button class="link" data-retry="${i}">Try again</button>`}</p>` : ''}</div>`;
    }).join('') + (right === l.quiz.length && !P.done[l.id] ? '<p class="nudge">All correct — ready to mark this file complete?</p>' : '');
  }
  view.addEventListener('click', e => {
    const o = e.target.closest('.opt[data-q]'), r = e.target.closest('[data-retry]'), id = location.hash.slice(1);
    if (!byId[id] || !(o || r)) return;
    P.quiz[id] = P.quiz[id] || {};
    if (o) P.quiz[id][o.dataset.q] = +o.dataset.o; else delete P.quiz[id][r.dataset.retry];
    save(); renderQuiz(byId[id]);
  });

  function notFound() { view.innerHTML = `<div class="empty"><h1>That file isn’t in the cabinet.</h1><p>It may have been renamed. <a href="#home">Back to the archive</a></p></div>`; }

  /* ---------- router ---------- */
  function route() {
    if (ctx) { ctx.stop(); ctx = null; }
    const h = decodeURIComponent(location.hash.slice(1)) || 'home';
    if (h === 'home') home(); else if (h === 'roadmap') roadmapView(); else if (rById[h]) partView(rById[h]); else if (cById[h]) cabinet(cById[h]); else if (fById[h]) folderView(fById[h]); else if (byId[h]) lessonView(byId[h]); else notFound();
    const title = h === 'home' ? '' : h === 'roadmap' ? 'Master Checklist' : (byId[h]?.title || fById[h]?.name || cById[h]?.name || (rById[h] ? `Part ${rById[h].n}: ${rById[h].title}` : ''));
    document.title = title ? `${title} · Algo Archive` : 'Algo Archive';
    renderTree(h); closeMenu(); window.scrollTo(0, 0); view.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', route);

  /* ---------- mobile drawer ---------- */
  const closeMenu = () => { app.classList.remove('open'); $('#btnMenu').setAttribute('aria-expanded', 'false'); };
  $('#btnMenu').onclick = () => { const o = app.classList.toggle('open'); $('#btnMenu').setAttribute('aria-expanded', o); };
  $('#scrim').onclick = closeMenu;

  /* ---------- search ---------- */
  const qi = $('#q'), res = $('#results');
  const search = () => {
    const t = qi.value.trim().toLowerCase();
    if (!t) { res.hidden = true; return; }
    const hits = order.filter(l => (l.title + ' ' + l.summary + ' ' + (l.tags || '') + ' ' + fById[l.folder].name).toLowerCase().includes(t)).slice(0, 8);
    const rh = []; R.parts.forEach(p => { if (p.title.toLowerCase().includes(t)) rh.push([p, null]); rItems(p).forEach(it => { if (it.t.toLowerCase().includes(t)) rh.push([p, it]); }); });
    const rhtml = rh.slice(0, 8).map(([p, it]) => `<a href="#${p.id}">${I.folder}<span><b>${esc(it ? it.t : p.title)}</b><small>Checklist · Part ${p.n}: ${p.title}${it && P.check[p.id]?.[it.t] ? ' · checked' : ''}</small></span></a>`).join('');
    res.innerHTML = hits.length || rh.length ? hits.map(l => `<a href="#${l.id}">${P.done[l.id] ? I.check : I.file}<span><b>${l.title}</b><small>${fById[l.folder].cab.short} / ${fById[l.folder].name}</small></span></a>`).join('') + rhtml : `<p>No files match “${esc(qi.value.trim())}”.</p>`;
    res.hidden = false;
  };
  qi.addEventListener('input', search);
  qi.addEventListener('focus', search);
  qi.addEventListener('keydown', e => {
    if (e.key === 'Enter') { const a = res.querySelector('a'); if (a) { location.hash = a.getAttribute('href'); qi.value = ''; res.hidden = true; qi.blur(); } }
    if (e.key === 'Escape') { qi.value = ''; res.hidden = true; qi.blur(); }
    if (e.key === 'ArrowDown') { const a = res.querySelector('a'); if (a) { e.preventDefault(); a.focus(); } }
  });
  res.addEventListener('keydown', e => { const a = document.activeElement; if (e.key === 'ArrowDown' && a.nextElementSibling) { e.preventDefault(); a.nextElementSibling.focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); (a.previousElementSibling || qi).focus(); } });
  res.addEventListener('click', () => { qi.value = ''; res.hidden = true; });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) res.hidden = true; });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); qi.focus(); }
    if (e.key === 'Escape') closeMenu();
  });

  /* ---------- backup / reset dialog ---------- */
  const dlg = $('#dlg'), dlgBody = $('#dlgBody');
  const openDlg = html => { dlgBody.innerHTML = html; try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); } };
  const closeDlg = () => { try { dlg.close(); } catch (e) { dlg.removeAttribute('open'); } };
  $('#btnData').onclick = () => openDlg(`<h2>Back up or restore progress</h2><p>Progress lives only in this browser. Copy this text to keep a backup or move it to another device, then paste it back here to restore.</p>
    <textarea id="bk" rows="7" spellcheck="false">${esc(JSON.stringify(P))}</textarea><p class="mute small" id="bkm"></p>
    <div class="dlg-a"><button class="btn" id="bkc">Copy</button><button class="btn pri" id="bkr">Restore from text</button><button class="btn ghost" id="bkx">Close</button></div>`);
  $('#btnReset').onclick = () => openDlg(`<h2>Reset all progress?</h2><p>This clears completed files, quiz answers and notes in this browser. It cannot be undone — back up first if you might want them.</p>
    <div class="dlg-a"><button class="btn danger" id="rsy">Reset everything</button><button class="btn ghost" id="bkx">Cancel</button></div>`);
  dlg.addEventListener('click', async e => {
    const id = e.target.id;
    if (e.target === dlg || id === 'bkx') closeDlg();
    if (id === 'bkc') { try { await navigator.clipboard.writeText($('#bk').value); $('#bkm').textContent = 'Copied.'; } catch (err) { $('#bk').select(); $('#bkm').textContent = 'Text selected — press Ctrl+C or ⌘C to copy.'; } }
    if (id === 'bkr') { try { const s = JSON.parse($('#bk').value); if (!s || typeof s !== 'object' || typeof s.done !== 'object') throw 0; P = Object.assign(blank(), s); save(); closeDlg(); route(); } catch (err) { $('#bkm').textContent = 'That text is not a valid backup.'; } }
    if (id === 'rsy') { P = blank(); save(); closeDlg(); route(); }
  });

  route();
}
