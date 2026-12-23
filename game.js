/* show any error on the page itself, so it can be reported */
addEventListener('error', (e) => {
  const m = document.getElementById('msg');
  if (m && e.message) {
    m.hidden = false;
    m.textContent = 'The game hit an error: ' + e.message + ' (line ' + e.lineno + ')';
  }
});
{
  const $ = (i) => document.getElementById(i),
    B = $('b'),
    R = ['A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K'],
    N = [
      'ace',
      'two',
      'three',
      'four',
      'five',
      'six',
      'seven',
      'eight',
      'nine',
      'ten',
      'jack',
      'queen',
      'king',
    ],
    SU = ['spades', 'hearts', 'clubs', 'diamonds'];
  const su = (c) => (c / 13) | 0,
    rk = (c) => c % 13,
    red = (c) => su(c) & 1,
    top = (a) => a[a.length - 1],
    copy = (o) => JSON.parse(JSON.stringify(o));
  const KEY = 'demon-solitaire-v1';
  let S,
    H = [],
    T = { ids: [], won: [], played: 0, wins: 0, best: 0, streak: 0, long: 0 },
    draw = 3,
    W = 60,
    G = 8,
    P = {},
    drag = null,
    mt,
    won = false;

  /* rules */
  const shuffle = () => {
    const a = [...Array(52).keys()];
    for (let i = 51; i; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const deal = (o, id) => {
    const a = [...o],
      r = a.splice(0, 13),
      f = [[a.shift()], [], [], []],
      t = a.splice(0, 4).map((c) => [c]);
    return { id, o, r, f, t, s: a, w: [], m: 0, base: rk(f[0][0]) };
  };
  const home = () => S.f.reduce((n, f) => n + f.length, 0);
  const find = (c) => {
    for (const p of ['r', 's', 'w']) {
      const k = S[p].indexOf(c);
      if (k >= 0) return { p, k, a: S[p] };
    }
    for (const p of ['f', 't'])
      for (let i = 0; i < 4; i++) {
        const k = S[p][i].indexOf(c);
        if (k >= 0) return { p, i, k, a: S[p][i] };
      }
  };
  const can = (c, n, from, p, i) => {
    const a = S[p][i];
    if (p === 'f')
      return (
        n === 1 &&
        (a.length
          ? a.length < 13 && su(top(a)) === su(c) && rk(c) === (rk(top(a)) + 1) % 13
          : rk(c) === S.base)
      );
    if (!a.length) return from.p === 'w';
    return (
      !(from.p === 't' && from.i === i) &&
      red(top(a)) !== red(c) &&
      rk(c) === (rk(top(a)) + 12) % 13
    );
  };
  const grab = (c) => {
    const l = find(c);
    if (l.p === 't') return l;
    return (l.p === 'r' || l.p === 'w') && l.k === l.a.length - 1 ? l : null;
  };
  const push = () => {
    H.push(copy(S));
    if (H.length > 400) H.shift();
  };
  const began = () => {
    if (!T.ids.includes(S.id)) {
      const p = top(T.ids);
      if (p && !T.won.includes(p)) T.streak = 0;
      T.ids.push(S.id);
      T.ids = T.ids.slice(-60);
      T.played++;
    }
  };
  function move(l, p, i) {
    began();
    push();
    const run = l.a.splice(l.k);
    S[p][i].push(...run);
    for (const t of S.t) if (!t.length && S.r.length) t.push(S.r.pop());
    S.m++;
    after();
  }
  function dealStock() {
    if (!S.s.length && !S.w.length) return;
    began();
    push();
    if (S.s.length) for (let n = draw; n-- && S.s.length; ) S.w.push(S.s.pop());
    else S.s = S.w.splice(0).reverse();
    S.m++;
    after();
  }
  function targets(l) {
    const c = l.a[l.k],
      n = l.a.length - l.k,
      o = [];
    for (const p of ['f', 't'])
      for (let i = 0; i < 4; i++) if (can(c, n, l, p, i)) o.push({ p, i });
    return o.sort(
      (a, b) =>
        (a.p === 'f' ? 0 : S.t[a.i].length ? 1 : 2) - (b.p === 'f' ? 0 : S.t[b.i].length ? 1 : 2),
    );
  }
  /* first useful move, 'deal' if one is waiting in the stock, or null when stuck */
  function useful() {
    const g = (l, p) => targets(l).find((x) => !p || x.p === p),
      L = (p, a, k, i) => ({ p, a, k, i }),
      tops = [];
    if (S.r.length) tops.push(L('r', S.r, S.r.length - 1));
    S.t.forEach((a, i) => a.length && tops.push(L('t', a, a.length - 1, i)));
    if (S.w.length) tops.push(L('w', S.w, S.w.length - 1));
    let x;
    for (const l of tops) if ((x = g(l, 'f'))) return { l, x };
    if (S.r.length || S.s.length || S.w.length)
      for (let i = 0; i < 4; i++) {
        const l = L('t', S.t[i], 0, i);
        if (S.t[i].length && (x = g(l, 't'))) return { l, x };
      }
    for (const l of tops) if (l.p !== 't' && (x = g(l, 't'))) return { l, x };
    for (let i = 0; i < 4; i++)
      for (let k = 1; k < S.t[i].length; k++) {
        const l = L('t', S.t[i], k, i),
          u = S.t[i][k - 1];
        if ([0, 1, 2, 3].some((j) => can(u, 1, l, 'f', j)) && (x = g(l, 't'))) return { l, x };
      }
    let s = [...S.s],
      w = [...S.w];
    for (let q = 0; q < 2; q++) {
      while (s.length) {
        for (let n = draw; n-- && s.length; ) w.push(s.pop());
        const l = L('w', w, w.length - 1);
        if (targets(l).length) return 'deal';
      }
      s = w.reverse();
      w = [];
    }
    return null;
  }

  /* drawing */
  const E = [...Array(52).keys()].map((c) => {
    const e = document.createElement('div'),
      r = rk(c),
      s = su(c);
    e.className = 'c' + (red(c) ? ' red' : '');
    e.dataset.c = c;
    e.innerHTML = `<b>${R[r]}</b><svg class="m"><use href="#s${s}"/></svg><svg class="g"><use href="#s${s}"/></svg><div class="k"></div>`;
    B.append(e);
    return e;
  });
  const slot = (n, l) => {
    const e = document.createElement(n === 's' ? 'button' : 'div');
    e.className = 'sl';
    e.dataset.s = n;
    if (l) e.setAttribute('aria-label', l);
    B.insertBefore(e, E[0]);
    return e;
  };
  const Z = { s: slot('s', 'Deal from the stock'), w: slot('w') };
  for (let i = 0; i < 4; i++) {
    Z['f' + i] = slot('f' + i);
    Z['t' + i] = slot('t' + i);
  }
  Z.s.innerHTML =
    '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M27 16a11 11 0 1 1-4-8.500"/><path d="M24 1v8h-8"/></svg>';
  const at = (e, x, y) => {
    e.style.transform = `translate(${x}px,${y}px)`;
  };
  function layout() {
    const w = B.clientWidth,
      h = B.clientHeight;
    W = Math.max(38, Math.min((w - 24) / 5.75, (h - 52) / 5.4, 132));
    G = W * 0.13;
    B.style.setProperty('--w', W + 'px');
    const x0 = (w - W * 5 - G * 5.5) / 2,
      y0 = 44,
      X = (i) => x0 + W + G * 2.2 + i * (W + G * 1.1),
      C = W * 1.4;
    P = { x0, y0, X, C, ty: y0 + C + G * 1.4, sy: y0 + C + G * 1.7, h };
    P.wy = P.sy + C + G;
    at(Z.s, x0, P.sy);
    at(Z.w, x0, P.wy);
    for (let i = 0; i < 4; i++) {
      at(Z['f' + i], X(i), y0);
      at(Z['t' + i], X(i), P.ty);
    }
    $('dn').style.transform = `translate(${x0}px,8px)`;
    Object.assign($('hd').style, { left: X(0) + 'px', top: '8px', width: W * 4 + G * 3.3 + 'px' });
  }
  let pos = [];
  function put(c, x, y, z, dn, lbl) {
    const e = E[c],
      k = x.toFixed(1) + ',' + y.toFixed(1);
    e.classList.toggle('dn', !!dn);
    if (lbl) {
      e.tabIndex = 0;
      e.setAttribute('role', 'button');
      e.setAttribute('aria-label', N[rk(c)] + ' of ' + SU[su(c)] + ', ' + lbl);
    } else {
      e.removeAttribute('tabindex');
      e.removeAttribute('role');
      e.removeAttribute('aria-label');
    }
    e.classList.remove('st');
    clearTimeout(e.t);
    if (pos[c] !== k) {
      e.style.zIndex = 1000 + z;
      e.t = setTimeout(() => (e.style.zIndex = z), 230);
    } else e.style.zIndex = z;
    pos[c] = k;
    at(e, x, y);
  }
  function render() {
    const { x0, y0, X, C } = P;
    S.r.forEach((c, k) => {
      const n = S.r.length - 1 - k;
      put(c, x0, y0 + Math.min(n, 4) * W * 0.022, 20 + k, n, n ? '' : 'reserve');
    });
    S.s.forEach((c, k) => {
      put(c, x0, P.sy - Math.min(k, 6) * 0.6, 20 + k, 1);
      E[c].classList.add('st');
    });
    const n = S.w.length,
      v = Math.min(3, n);
    S.w.forEach((c, k) =>
      put(c, x0, P.wy + Math.max(0, k - (n - v)) * W * 0.4, 20 + k, 0, k === n - 1 ? 'waste' : ''),
    );
    S.f.forEach((a, i) => {
      a.forEach((c, k) => put(c, X(i), y0, 20 + k));
      Z['f' + i].textContent = R[S.base];
    });
    S.t.forEach((a, i) => {
      const d = Math.min(W * 0.42, (P.h - P.ty - C - 6) / Math.max(1, a.length - 1));
      a.forEach((c, k) => put(c, X(i), P.ty + k * d, 20 + k, 0, 'column ' + (i + 1)));
    });
    const q = S.r.length;
    $('dn').textContent = q || '';
    $('st').innerHTML = `${home()} of 52`;
    $('un').disabled = !H.length;
    Z.s.style.visibility = S.s.length || S.w.length ? '' : 'hidden';
  }
  function say(t, ms) {
    clearTimeout(mt);
    $('msg').textContent = t;
    $('msg').hidden = !t;
    if (ms) mt = setTimeout(() => ($('msg').hidden = true), ms);
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ S, H: H.slice(-120), T, draw }));
    } catch (e) {}
  }
  function after() {
    document.querySelectorAll('.hi').forEach((e) => e.classList.remove('hi'));
    const h = home();
    T.best = Math.max(T.best, h);
    render();
    say('');
    won = h === 52;
    $('win').hidden = true;
    if (won) {
      if (!T.won.includes(S.id)) {
        T.won.push(S.id);
        T.won = T.won.slice(-60);
        T.wins++;
        T.streak++;
        T.long = Math.max(T.long, T.streak);
      }
      setTimeout(party, 350);
    } else if (!useful()) say('No useful moves left. Undo a few, or try a new deal.');
    save();
  }
  function party() {
    if (!won) return;
    const w = B.clientWidth,
      h = B.clientHeight;
    S.f.flat().forEach((c, i) => {
      const a = (i / 52) * Math.PI * 2 - Math.PI / 2,
        e = E[c];
      clearTimeout(e.t);
      e.style.transition = 'transform .9s cubic-bezier(.2,.8,.3,1) ' + i * 14 + 'ms';
      e.style.zIndex = 20 + i;
      pos[c] = '';
      e.style.transform = `translate(${w / 2 - W / 2 + Math.cos(a) * (w / 2 - W * 0.55)}px,${h / 2 - W * 0.7 + Math.sin(a) * (h / 2 - W * 0.8)}px) rotate(${a + Math.PI / 2}rad)`;
    });
    $('wt').textContent = `All 52 cards home in ${S.m} moves.`;
    $('win').hidden = false;
    $('again').focus({ preventScroll: true });
  }
  function calm() {
    E.forEach((e) => (e.style.transition = ''));
  }
  function newDeal() {
    calm();
    if (S && S.m && !won) push();
    else H = [];
    S = deal(shuffle(), Date.now());
    after();
    if (H.length && $('msg').hidden) say('New deal. Undo takes you back to the last one.', 3500);
  }
  function undo() {
    if (!H.length) return;
    calm();
    S = H.pop();
    after();
  }
  function hint() {
    const u = useful();
    if (!u) return say('No useful moves left. Undo a few, or try a new deal.');
    if (won) return;
    const top_ = (p, i) => (S[p][i].length ? E[top(S[p][i])] : Z[p + i]),
      els = u === 'deal' ? [S.s.length ? E[top(S.s)] : Z.s] : [E[u.l.a[u.l.k]], top_(u.x.p, u.x.i)];
    els.forEach((e) => {
      e.classList.add('hi');
      setTimeout(() => e.classList.remove('hi'), 2100);
    });
  }
  function tap(c) {
    const l0 = find(c);
    if (l0.p === 's') return dealStock();
    const l = grab(c),
      x = l && targets(l)[0];
    if (x) return move(l, x.p, x.i);
    if (l0.p === 'f') return;
    const e = E[c];
    e.classList.remove('no');
    e.offsetWidth;
    e.classList.add('no');
  }

  /* touch and mouse */
  const loose = () => {
    if (!drag) return;
    drag.els.forEach((e) => e.classList.remove('dg'));
    drag = null;
  };
  B.addEventListener('pointerdown', (e) => {
    if (drag || e.button || won) return;
    const el = e.target.closest('.c');
    if (!el) return;
    const c = +el.dataset.c,
      l = grab(c);
    drag = { c, l, id: e.pointerId, x: e.clientX, y: e.clientY, on: false, els: [] };
    try {
      B.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  B.addEventListener('pointermove', (e) => {
    const d = drag;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (!d.on) {
      if (!d.l || Math.hypot(dx, dy) < 7) return;
      d.on = true;
      d.els = d.l.a.slice(d.l.k).map((c) => E[c]);
      d.p = d.l.a.slice(d.l.k).map((c) => pos[c].split(',').map(Number));
      d.els.forEach((x, i) => {
        clearTimeout(x.t);
        x.classList.add('dg');
        x.style.zIndex = 2000 + i;
      });
    }
    d.dx = dx;
    d.dy = dy;
    d.els.forEach((x, i) => at(x, d.p[i][0] + dx, d.p[i][1] + dy));
  });
  B.addEventListener('pointerup', (e) => {
    const d = drag;
    if (!d || e.pointerId !== d.id) return;
    loose();
    if (!d.on) return tap(d.c);
    const x = d.p[0][0] + d.dx,
      y = d.p[0][1] + d.dy;
    let best = null,
      bo = W * 0.25;
    for (const t of targets(d.l)) {
      const tx = P.X(t.i),
        ox = W - Math.abs(x - tx);
      let a = 0;
      if (t.p === 'f') a = y < P.y0 + P.C * 0.75 ? ox : 0;
      else a = y > P.y0 + P.C * 0.5 ? ox : 0;
      if (a > bo) {
        bo = a;
        best = t;
      }
    }
    pos[d.c] = '';
    d.l.a.slice(d.l.k).forEach((c) => (pos[c] = ''));
    best ? move(d.l, best.p, best.i) : render();
  });
  B.addEventListener('pointercancel', () => {
    if (drag) {
      drag.on && drag.l.a.slice(drag.l.k).forEach((c) => (pos[c] = ''));
      loose();
      render();
    }
  });
  Z.s.onclick = dealStock;
  $('un').onclick = undo;
  $('hn').onclick = hint;
  $('nw').onclick = newDeal;
  $('again').onclick = newDeal;
  $('rs').onclick = () => {
    $('dg').close();
    calm();
    push();
    S = deal(S.o, S.id);
    after();
  };
  $('cl').onclick = () => $('dg').close();
  $('ru').onclick = () => {
    $('d' + draw).checked = true;
    $('sc').innerHTML = [
      ['Played', T.played],
      ['Won', T.wins],
      ['Win rate', (T.played ? Math.round((T.wins / T.played) * 100) : 0) + '%'],
      ['Current streak', T.streak],
      ['Longest streak', T.long],
      ['Most cards home', T.best],
    ]
      .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`)
      .join('');
    $('dg').showModal();
  };
  $('dg').onchange = (e) => {
    draw = +e.target.value;
    after();
  };
  $('dg').onclick = (e) => {
    if (e.target === $('dg')) $('dg').close();
  };
  addEventListener('keydown', (e) => {
    if ($('dg').open || (e.ctrlKey && e.key !== 'z') || e.altKey) return;
    const c = document.activeElement?.dataset?.c,
      k = e.key.toLowerCase();
    if ((k === 'enter' || k === ' ') && c != null) {
      e.preventDefault();
      tap(+c);
    } else if (e.metaKey && k !== 'z') return;
    else if (k === 'u' || k === 'z') undo();
    else if (won) return;
    else if (k === 'd') dealStock();
    else if (k === 'h') hint();
    else if (k === 'n') newDeal();
  });

  const load = (v) => {
    S = v.S;
    H = v.H || [];
    T = Object.assign(T, v.T);
    draw = v.draw === 1 ? 1 : 3;
  };
  /* resume the saved game, or deal a new one */
  let v = null;
  try {
    v = JSON.parse(localStorage.getItem(KEY));
  } catch (e) {}
  if (v && v.S) load(v);
  else S = deal(shuffle(), Date.now());
  layout();
  after();
  const ro = new ResizeObserver(() => {
    if (drag) return;
    layout();
    pos = [];
    won ? party() : render();
  });
  ro.observe(B);
}
