/* ממלכת השירותים – מדור ספורט
   נתונים: 365Scores בעברית. כדורסל ישראלי: sports.json מאתר איגוד הכדורסל, מתעדכן כל בוקר. */
(function () {
  const API = 'https://webws.365scores.com/web/';
  const Q = 'appTypeId=5&langId=2&timezoneName=Asia/Jerusalem&userCountryId=6';
  const VOMIT = ' \u{1F92E}';
  const nick = s => { s = String(s ?? ''); return /הפועל\s*(תל[\s-]*אביב|ת["״']א)/.test(s) ? s.replace(/הפועל\s*(תל[\s-]*אביב|ת["״']א)/, 'הגועל תל אביב') + (s.includes('\u{1F92E}') ? '' : VOMIT) : s; };
  const SEASON_START = '2026-07-01';

  /* id = 365scores competitor id; ibba = key in sports.json (Israeli basketball, from the IBBA site); nat = national team */
  const FOOT = [
    { k: 'mta', n: 'מכבי תל אביב', id: 566 },
    { k: 'beitar', n: 'בית"ר ירושלים', id: 559 },
    { k: 'hta', n: 'הגועל תל אביב' + VOMIT, id: 567 },
    { k: 'isr', n: 'נבחרת ישראל', id: 5034, nat: true },
    { k: 'uru', n: 'נבחרת אורוגוואי', id: 5073, nat: true },
    { k: 'barca', n: 'ברצלונה', id: 132 },
    { k: 'real', n: 'ריאל מדריד', id: 131 },
    { k: 'mancity', n: 'מנצ׳סטר סיטי', id: 110 },
    { k: 'liverpool', n: 'ליברפול', id: 108 },
    { k: 'arsenal', n: 'ארסנל', id: 104 },
    { k: 'manutd', n: 'מנצ׳סטר יונייטד', id: 105 },
    { k: 'bayern', n: 'באיירן מינכן', id: 331 },
    { k: 'psg', n: 'פריז סן ז׳רמן', id: 480 },
    { k: 'juve', n: 'יובנטוס', id: 226 },
    { k: 'inter', n: 'אינטר', id: 224 }
  ];
  const BASK = [
    { k: 'bmta', n: 'מכבי תל אביב', id: 631, ibba: 'mta_bb' },
    { k: 'elitzur', n: 'אליצור עירוני נתניה', id: 655, ibba: 'elitzur_bb' },
    { k: 'bhta', n: 'הגועל תל אביב' + VOMIT, id: 654, ibba: 'hta_bb' },
    { k: 'bisr', n: 'נבחרת ישראל', id: 1728, ibba: 'isr_bb', nat: true },
    { k: 'por', n: 'פורטלנד טרייל בלייזרס', q: 'פורטלנד טרייל בלייזרס' },
    { k: 'brm', n: 'ריאל מדריד', id: 204 },
    { k: 'bbar', n: 'ברצלונה', id: 206 },
    { k: 'oly', n: 'אולימפיאקוס', id: 1042 },
    { k: 'pao', n: 'פנאתינייקוס', id: 1041 },
    { k: 'fener', n: 'פנרבחצ׳ה', id: 970 },
    { k: 'efes', n: 'אנאדולו אפס', id: 966 },
    { k: 'zvezda', n: 'הכוכב האדום', id: 5528 },
    { k: 'partizan', n: 'פרטיזן', id: 5509 }
  ];
  const ALL = {}; FOOT.forEach(t => ALL[t.k] = Object.assign({ sport: 'football', sid: 1 }, t)); BASK.forEach(t => ALL[t.k] = Object.assign({ sport: 'basketball', sid: 2 }, t));

  /* ---------- helpers ---------- */
  const cache = {};
  const getJSON = (u) => cache[u] || (cache[u] = fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { delete cache[u]; throw e; }));
  const h = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const fmtDate = (d) => { const x = new Date(d); return isNaN(x) ? '' : x.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric', year: '2-digit' }); };
  const fmtTime = (d) => { const x = new Date(d); return isNaN(x) ? '' : x.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jerusalem' }); };
  const num = (v) => (v && typeof v === 'object') ? Number(v.value ?? v.displayValue) : (v === '' || v == null ? NaN : Number(v));
  let localData = null;
  const getLocal = () => localData ? Promise.resolve(localData) : fetch('sports.json?v=' + new Date().toISOString().slice(0, 10)).then(r => r.json()).then(d => (localData = d));

  /* game: {date (ISO or YYYY-MM-DD), home, away, hs, as, done, mine:'home'|'away', time, note} */
  function gamesList(games) {
    const wrap = h('div', 'gl');
    if (!games.length) { wrap.append(h('p', 'empty', 'אין משחקים להצגה כרגע.')); return wrap; }
    const sorted = games.slice().sort((a, b) => new Date(a.date) - new Date(b.date));
    sorted.forEach(g => {
      const row = h('div', 'gm');
      let res = '';
      if (g.done && !isNaN(g.hs) && !isNaN(g.as)) {
        const my = g.mine === 'home' ? g.hs : g.as, ot = g.mine === 'home' ? g.as : g.hs;
        res = my > ot ? 'w' : my < ot ? 'l' : 'd';
        if (g.winner === true) res = 'w'; else if (g.winner === false && my === ot) res = 'l';
      }
      if (res) row.classList.add(res);
      const d = h('span', 'gd', fmtDate(g.date) + (g.done ? '' : (g.time ? ' · ' + g.time : '')));
      const t = h('span', 'gt'); t.append(h('b', g.mine === 'home' ? 'me' : null, nick(g.home)), document.createTextNode(' – '), h('b', g.mine === 'away' ? 'me' : null, nick(g.away)));
      const s = h('span', 'gs', g.done ? (g.hs + ' : ' + g.as) : 'טרם שוחק');
      row.append(d, t, s);
      if (g.note) row.append(h('span', 'gn', g.note));
      wrap.append(row);
    });
    return wrap;
  }
  /* table rows: {pos, team, p, w, d?, l, gf?, ga?, pts?, mine} */
  function standings(rows, kind, note) {
    const box = h('div', 'tbx');
    if (!rows.length) { box.append(h('p', 'empty', 'הטבלה תתעדכן בקרוב.')); return box; }
    const t = h('table', 'st');
    const cols = kind === 'bb' ? ['#', 'קבוצה', 'מש׳', 'נצ׳', 'הפ׳', 'הפרש'] : ['#', 'קבוצה', 'מש׳', 'נצ׳', 'תיקו', 'הפ׳', 'שערים', 'נק׳'];
    const tr = h('tr'); cols.forEach(c => tr.append(h('th', null, c))); const th = h('thead'); th.append(tr); t.append(th);
    const tb = h('tbody');
    rows.forEach(r => {
      const x = h('tr', r.mine ? 'mine' : null);
      const cells = kind === 'bb'
        ? [r.pos, nick(r.team), r.p, r.w, r.l, r.diff == null ? '' : '\u200E' + (r.diff > 0 ? '+' : '') + r.diff]
        : [r.pos, nick(r.team), r.p, r.w, r.d, r.l, (r.gf ?? '') + ':' + (r.ga ?? ''), r.pts];
      cells.forEach((c, i) => x.append(h('td', i === 1 ? 'tm' : null, c == null ? '' : String(c))));
      tb.append(x);
    });
    t.append(tb);
    const sc = h('div', 'scroll'); sc.append(t); box.append(sc);
    if (note) box.append(h('p', 'tnote', note));
    setTimeout(() => { const m = box.querySelector('tr.mine'); if (m && sc.scrollHeight > sc.clientHeight) sc.scrollTop = m.offsetTop - 60; }, 50);
    return box;
  }
  function tabs(container, list) {
    /* list: [{label, build: () => Promise<Node>}] */
    container.innerHTML = '';
    if (!list.length) { container.append(h('p', 'empty', 'אין נתונים להצגה כרגע.')); return; }
    const bar = h('div', 'tabs'); bar.setAttribute('role', 'tablist');
    const pane = h('div', 'pane');
    const pick = (i) => {
      [...bar.children].forEach((b, j) => b.setAttribute('aria-selected', String(i === j)));
      pane.innerHTML = ''; pane.append(h('p', 'empty', 'טוען…'));
      Promise.resolve().then(list[i].build).then(n => { pane.innerHTML = ''; pane.append(n); })
        .catch(() => { pane.innerHTML = ''; pane.append(h('p', 'empty', 'לא הצלחנו לטעון את הנתונים. נסו לרענן בעוד רגע.')); });
    };
    list.forEach((it, i) => { const b = h('button', 'tab', it.label); b.type = 'button'; b.setAttribute('role', 'tab'); b.addEventListener('click', () => pick(i)); bar.append(b); });
    container.append(bar, pane); pick(0);
  }

  /* ---------- 365scores ---------- */
  const api = (path) => getJSON(API + path + (path.includes('?') ? '&' : '?') + Q);
  async function resolveId(t) {
    if (t.id) return t.id;
    const d = await api('search/?query=' + encodeURIComponent(t.q));
    const c = (d.competitors || []).find(x => x.sportId === t.sid && x.type === 1 && !/נשים|נוער|עד \d/.test(x.name));
    if (!c) throw new Error('not found'); t.id = c.id; return t.id;
  }
  async function teamGames(t) {
    const id = await resolveId(t);
    const [res, fix] = await Promise.all([api('games/results/?competitors=' + id), api('games/fixtures/?competitors=' + id).catch(() => ({ games: [] }))]);
    let games = [...(res.games || [])];
    const comps = {}; [res, fix].forEach(r => (r.competitions || []).forEach(c => comps[c.id] = c));
    const since = t.nat ? new Date(Date.now() - 1000 * 60 * 60 * 24 * 365) : new Date(SEASON_START);
    const oldest = games.reduce((m, g) => Math.min(m, new Date(g.startTime)), Infinity);
    if (res.paging && res.paging.previousPage && oldest > since) {
      try { const r2 = await getJSON('https://webws.365scores.com' + res.paging.previousPage); games = (r2.games || []).concat(games); (r2.competitions || []).forEach(c => comps[c.id] = c); } catch (e) {}
    }
    games = games.concat(fix.games || []);
    const seen = new Set();
    games = games.filter(g => !seen.has(g.id) && seen.add(g.id) && new Date(g.startTime) >= since);
    return { id, games, comps };
  }
  function g365(g, id) {
    const H = g.homeCompetitor || {}, A = g.awayCompetitor || {};
    const done = g.statusGroup === 4;
    const mine = H.id === id ? 'home' : 'away'; const me = mine === 'home' ? H : A, ot = mine === 'home' ? A : H;
    const note = [g.competitionDisplayName && g.competitionDisplayName.includes(' - ') ? g.competitionDisplayName.split(' - ').slice(1).join(' - ') : '', g.roundNum && g.roundName ? g.roundName + ' ' + g.roundNum : ''].filter(Boolean).join(' · ');
    return { date: g.startTime, home: H.name || '', away: A.name || '', hs: num(H.score), as: num(A.score), done, mine,
      time: done ? '' : fmtTime(g.startTime), winner: done ? (me.isWinner ? true : (ot.isWinner ? false : undefined)) : undefined, note };
  }
  async function table365(compId, id, kind) {
    const d = await api('standings/?competitions=' + compId);
    const st = (d.standings || []).filter(s => (s.rows || []).length);
    if (!st.length) return null;
    let rows = st[0].rows;
    if (st.length > 1) { const g = st.find(s => s.rows.some(r => r.competitor.id === id)); if (g) rows = g.rows; }
    const groups = {}; rows.forEach(r => { const k = r.groupNum || 0; (groups[k] = groups[k] || []).push(r); });
    if (Object.keys(groups).length > 1) { const k = Object.keys(groups).find(k => groups[k].some(r => r.competitor.id === id)); if (k) rows = groups[k]; }
    return rows.map(r => ({ pos: r.position, team: r.competitor.name, mine: r.competitor.id === id, p: r.gamePlayed, w: r.gamesWon, d: r.gamesEven, l: r.gamesLost,
      gf: r.for, ga: r.against, pts: r.points, diff: (r.for != null && r.against != null) ? r.for - r.against : null })).sort((a, b) => a.pos - b.pos);
  }
  async function tabs365(t, skipIsraeli) {
    const { id, games, comps } = await teamGames(t);
    const by = {};
    games.forEach(g => {
      const c = comps[g.competitionId] || {};
      if (skipIsraeli && c.countryId === 6) return;
      if (!t.nat && /ידידות/.test(c.name || g.competitionDisplayName || '')) return;
      (by[g.competitionId] = by[g.competitionId] || []).push(g);
    });
    const kind = t.sid === 2 ? 'bb' : 'fb';
    const order = Object.keys(by).sort((a, b) => by[b].length - by[a].length);
    return order.map(cid => ({ label: (comps[cid] && comps[cid].name) || (by[cid][0].competitionDisplayName || '').split(' - ')[0], build: async () => {
      const box = h('div');
      try { const rows = await table365(cid, id, kind); if (rows && rows.length > 2) box.append(h('h3', 'sub', 'טבלה'), standings(rows, kind)); } catch (e) {}
      box.append(h('h3', 'sub', 'משחקים'), gamesList(by[cid].map(g => g365(g, id))));
      return box;
    } }));
  }

  /* ---------- local (sports.json) ---------- */
  function localGames(list, match) {
    return (list || []).map(g => ({ date: g.date + (g.time ? 'T' + g.time + ':00' : 'T12:00:00'), home: g.home, away: g.away, hs: num(g.hs), as: num(g.as),
      done: g.hs != null && g.as != null, mine: g.home === match ? 'home' : 'away', time: g.time || '', note: g.note || '' }));
  }
  async function localTabs(t) {
    const d = await getLocal(); const team = (d.teams || {})[t.id]; if (!team) return [];
    return (team.comps || []).map(c => ({ label: c.label, build: async () => {
      const box = h('div'); const comp = (d.tables || {})[c.table];
      if (comp) box.append(h('h3', 'sub', 'טבלה'), standings((comp.rows || []).map(r => Object.assign({}, r, { mine: r.team === team.match })), comp.kind || 'fb', comp.note || ''));
      box.append(h('h3', 'sub', 'משחקים'), gamesList(localGames(c.games, team.match)));
      if (d.updated) box.append(h('p', 'tnote', 'עודכן: ' + d.updated));
      return box;
    } }));
  }

  /* ---------- screens ---------- */
  function teamTiles(list) {
    const nav = h('nav', 'tiles teams');
    list.forEach(t => { const a = h('a', 'tile tteam'); a.href = '#team-' + t.k; a.append(h('b', null, t.n)); nav.append(a); });
    return nav;
  }
  function sportHome(el) {
    el.innerHTML = '';
    const nav = h('nav', 'tiles');
    [['#sport-football', 'כדורגל', 'טבלאות, תוצאות ולוח משחקים'], ['#sport-basketball', 'כדורסל', 'טבלאות, תוצאות ולוח משחקים']].forEach(([href, b, s]) => { const a = h('a', 'tile'); a.href = href; a.append(h('b', null, b), h('small', null, s)); nav.append(a); });
    el.append(nav);
  }
  async function teamScreen(t, el) {
    el.innerHTML = ''; const holder = h('div'); el.append(holder.appendChild(h('p', 'empty', 'טוען…')) && holder);
    let list = [];
    try {
      let ibbaOk = false;
      if (t.ibba) {
        const d = await getLocal().catch(() => ({}));
        const tm = ((d.teams || {})[t.ibba]) || { comps: [] };
        ibbaOk = tm.comps.some(c => (c.games || []).length || (((d.tables || {})[c.table] || {}).rows || []).length);
        if (ibbaOk) list = list.concat(await localTabs({ id: t.ibba }).catch(() => []));
      }
      t.ibbaOk = ibbaOk;
      if (t.id || t.q) list = list.concat(await tabs365(t, ibbaOk));
    } catch (e) {}
    holder.innerHTML = '';
    if (!list.length) holder.append(h('p', 'empty', t.ibba && !t.id ? 'הנתונים מאתר איגוד הכדורסל יתעדכנו בעדכון הבוקר.' : 'לא הצלחנו לטעון את הנתונים כרגע. נסו לרענן בעוד רגע.'));
    else tabs(holder, list);
    const legend = h('p', 'legend'); legend.append(h('span', 'lw', 'ניצחון'), h('span', 'll', 'הפסד'), h('span', 'ld', 'תיקו'));
    el.append(legend, h('p', 'tnote', t.ibba && t.ibbaOk ? 'ליגות ישראליות: איגוד הכדורסל בישראל, מתעדכן כל בוקר. שאר המסגרות: 365Scores.' : 'נתונים: 365Scores.'));
  }

  window.sportRoute = function (hash) {
    if (hash === 'sport') return { title: 'ספורט', parent: '', render: sportHome };
    if (hash === 'sport-football') return { title: 'כדורגל', parent: 'sport', parentTitle: 'ספורט', render: el => { el.innerHTML = ''; el.append(teamTiles(FOOT)); } };
    if (hash === 'sport-basketball') return { title: 'כדורסל', parent: 'sport', parentTitle: 'ספורט', render: el => { el.innerHTML = ''; el.append(teamTiles(BASK)); } };
    if (hash.startsWith('team-')) {
      const t = ALL[hash.slice(5)]; if (!t) return null;
      const par = t.sport === 'football' ? 'sport-football' : 'sport-basketball';
      return { title: t.n, parent: par, parentTitle: t.sport === 'football' ? 'כדורגל' : 'כדורסל', render: el => teamScreen(t, el) };
    }
    return null;
  };
})();
