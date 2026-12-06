/* ממלכת השירותים – מדור ספורט
   נתונים חיים: ESPN (כדורגל אירופי, NBA), EuroLeague (יורוליג).
   נתונים ישראליים (ליגת העל, ליגת העל בכדורסל, נבחרות): sports.json, מתעדכן כל בוקר. */
(function () {
  const ESPN = 'https://site.api.espn.com/apis/';
  const EL = 'https://api-live.euroleague.net/v2/competitions/E/seasons/E2026/';
  const VOMIT = ' \u{1F92E}';

  const FOOT = [
    { k: 'mta', n: 'מכבי תל אביב', src: 'local', id: 'mta_fb' },
    { k: 'beitar', n: 'בית"ר ירושלים', src: 'local', id: 'beitar_fb' },
    { k: 'hta', n: 'הפועל תל אביב' + VOMIT, src: 'local', id: 'hta_fb' },
    { k: 'isr', n: 'נבחרת ישראל', src: 'local', id: 'isr_fb' },
    { k: 'uru', n: 'נבחרת אורוגוואי', src: 'local', id: 'uru_fb' },
    { k: 'barca', n: 'ברצלונה', src: 'espn', id: 83 },
    { k: 'real', n: 'ריאל מדריד', src: 'espn', id: 86 },
    { k: 'mancity', n: 'מנצ׳סטר סיטי', src: 'espn', id: 382 },
    { k: 'liverpool', n: 'ליברפול', src: 'espn', id: 364 },
    { k: 'arsenal', n: 'ארסנל', src: 'espn', id: 359 },
    { k: 'manutd', n: 'מנצ׳סטר יונייטד', src: 'espn', id: 360 },
    { k: 'bayern', n: 'באיירן מינכן', src: 'espn', id: 132 },
    { k: 'psg', n: 'פריז סן ז׳רמן', src: 'espn', id: 160 },
    { k: 'juve', n: 'יובנטוס', src: 'espn', id: 111 },
    { k: 'inter', n: 'אינטר', src: 'espn', id: 110 }
  ];
  const BASK = [
    { k: 'bmta', n: 'מכבי תל אביב', src: 'mix', id: 'mta_bb', el: 'TEL' },
    { k: 'elitzur', n: 'אליצור עירוני נתניה', src: 'local', id: 'elitzur_bb' },
    { k: 'bhta', n: 'הפועל תל אביב' + VOMIT, src: 'mix', id: 'hta_bb', el: 'HTA' },
    { k: 'bisr', n: 'נבחרת ישראל', src: 'local', id: 'isr_bb' },
    { k: 'por', n: 'פורטלנד טרייל בלייזרס', src: 'nba', id: 22 },
    { k: 'brm', n: 'ריאל מדריד', src: 'el', el: 'MAD' },
    { k: 'bbar', n: 'ברצלונה', src: 'el', el: 'BAR' },
    { k: 'oly', n: 'אולימפיאקוס', src: 'el', el: 'OLY' },
    { k: 'pao', n: 'פנאתינייקוס', src: 'el', el: 'PAN' },
    { k: 'fener', n: 'פנרבחצ׳ה', src: 'el', el: 'ULK' },
    { k: 'efes', n: 'אנאדולו אפס', src: 'el', el: 'IST' },
    { k: 'zvezda', n: 'הכוכב האדום', src: 'el', el: 'RED' },
    { k: 'partizan', n: 'פרטיזן', src: 'el', el: 'PAR' }
  ];
  const ALL = {}; FOOT.forEach(t => ALL[t.k] = Object.assign({ sport: 'football' }, t)); BASK.forEach(t => ALL[t.k] = Object.assign({ sport: 'basketball' }, t));

  const COMP_HE = {
    'esp.1': 'לה ליגה', 'eng.1': 'פרמייר ליג', 'ger.1': 'בונדסליגה', 'ita.1': 'סרייה A', 'fra.1': 'ליג 1',
    'uefa.champions': 'ליגת האלופות', 'uefa.europa': 'הליגה האירופית', 'uefa.europa.conf': 'הקונפרנס ליג',
    'esp.copa_del_rey': 'גביע המלך', 'esp.super_cup': 'סופר קאפ ספרדי', 'eng.fa': 'הגביע האנגלי', 'eng.league_cup': 'גביע הליגה האנגלי',
    'ger.dfb_pokal': 'גביע גרמניה', 'ita.coppa_italia': 'גביע איטליה', 'fra.coupe_de_france': 'גביע צרפת',
    'uefa.super_cup': 'סופר קאפ אירופי', 'fifa.cwc': 'מונדיאל הקבוצות', 'ita.super_cup': 'סופר קאפ איטלקי', 'eng.charity': 'מגן הקהילה', 'ger.super_cup': 'סופר קאפ גרמני', 'fra.super_cup': 'אלופת האלופות הצרפתית'
  };
  const TABLE_SLUGS = ['esp.1', 'eng.1', 'ger.1', 'ita.1', 'fra.1', 'uefa.champions', 'uefa.europa', 'uefa.europa.conf'];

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
      const t = h('span', 'gt'); t.append(h('b', g.mine === 'home' ? 'me' : null, g.home), document.createTextNode(' – '), h('b', g.mine === 'away' ? 'me' : null, g.away));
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
        ? [r.pos, r.team, r.p, r.w, r.l, r.diff == null ? '' : '\u200E' + (r.diff > 0 ? '+' : '') + r.diff]
        : [r.pos, r.team, r.p, r.w, r.d, r.l, (r.gf ?? '') + ':' + (r.ga ?? ''), r.pts];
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

  /* ---------- ESPN football ---------- */
  function espnGame(ev, teamId) {
    const c = (ev.competitions || [])[0] || {}; const cs = c.competitors || [];
    const H = cs.find(x => x.homeAway === 'home') || cs[0] || {}, A = cs.find(x => x.homeAway === 'away') || cs[1] || {};
    const st = (c.status || ev.status || {}).type || {};
    const mine = String(H.id || (H.team || {}).id) === String(teamId) ? 'home' : 'away';
    const me = mine === 'home' ? H : A;
    return { date: ev.date, home: (H.team || {}).displayName || '', away: (A.team || {}).displayName || '', hs: num(H.score), as: num(A.score),
      done: !!st.completed, mine, time: st.completed ? '' : fmtTime(ev.date), winner: st.completed ? (me.winner === true ? true : (me.winner === false && (H.winner || A.winner) ? false : undefined)) : undefined,
      note: st.completed && /PEN/.test(st.name || '') ? 'הוכרע בפנדלים' : '' };
  }
  async function espnTeam(t, el) {
    const base = ESPN + 'site/v2/sports/soccer/all/teams/' + t.id + '/schedule';
    const [past, fut] = await Promise.all([getJSON(base).catch(() => ({ events: [] })), getJSON(base + '?fixture=true').catch(() => ({ events: [] }))]);
    const since = Date.now() - 1000 * 60 * 60 * 24 * 200;
    const evs = [...(past.events || []), ...(fut.events || [])].filter(e => new Date(e.date) > since);
    const by = {}; const seen = new Set();
    evs.forEach(e => { const s = (e.league || {}).slug || ''; if (!COMP_HE[s] || seen.has(e.id)) return; seen.add(e.id); (by[s] = by[s] || []).push(e); });
    const order = Object.keys(by).sort((a, b) => (TABLE_SLUGS.indexOf(a) < 0 ? 99 : TABLE_SLUGS.indexOf(a)) - (TABLE_SLUGS.indexOf(b) < 0 ? 99 : TABLE_SLUGS.indexOf(b)));
    tabs(el, order.map(slug => ({ label: COMP_HE[slug], build: async () => {
      const box = h('div');
      if (TABLE_SLUGS.includes(slug)) {
        try {
          const s = await getJSON(ESPN + 'v2/sports/soccer/' + slug + '/standings');
          const groups = (s.children || []).filter(g => g.standings);
          const g = groups.find(x => (x.standings.entries || []).some(e => String(e.team.id) === String(t.id))) || groups[0];
          if (g) {
            const stat = (e, n) => { const x = (e.stats || []).find(z => z.name === n || z.type === n.toLowerCase()); return x ? x.value : ''; };
            const rows = (g.standings.entries || []).map(e => ({ team: e.team.displayName, mine: String(e.team.id) === String(t.id), p: stat(e, 'gamesPlayed'), w: stat(e, 'wins'), d: stat(e, 'ties'), l: stat(e, 'losses'), gf: stat(e, 'pointsFor'), ga: stat(e, 'pointsAgainst'), pts: stat(e, 'points'), rk: stat(e, 'rank') }))
              .sort((a, b) => (a.rk || 99) - (b.rk || 99) || b.pts - a.pts);
            rows.forEach((r, i) => r.pos = r.rk || i + 1);
            box.append(h('h3', 'sub', 'טבלה' + (groups.length > 1 ? ' – ' + g.name : '')), standings(rows, 'fb'));
          }
        } catch (e) { box.append(h('p', 'empty', 'הטבלה לא זמינה כרגע.')); }
      }
      box.append(h('h3', 'sub', 'משחקים'), gamesList(by[slug].map(e => espnGame(e, t.id))));
      return box;
    } })));
  }

  /* ---------- NBA ---------- */
  async function nbaTeam(t, el) {
    tabs(el, [{ label: 'NBA', build: async () => {
      const box = h('div');
      const s = await getJSON(ESPN + 'v2/sports/basketball/nba/standings');
      const conf = (s.children || []).find(c => (c.standings.entries || []).some(e => String(e.team.id) === String(t.id))) || (s.children || [])[0];
      const stat = (e, n) => { const x = (e.stats || []).find(z => z.name === n); return x ? x.value : ''; };
      const rows = (conf.standings.entries || []).map(e => ({ team: e.team.displayName, mine: String(e.team.id) === String(t.id), w: stat(e, 'wins'), l: stat(e, 'losses'), diff: Math.round(stat(e, 'differential') * (stat(e, 'wins') + stat(e, 'losses')) || 0), pct: stat(e, 'winPercent'), seed: stat(e, 'playoffSeed') }))
        .sort((a, b) => (a.seed || 99) - (b.seed || 99) || b.pct - a.pct);
      rows.forEach((r, i) => { r.pos = i + 1; r.p = r.w + r.l; });
      box.append(h('h3', 'sub', 'טבלה – ' + (conf.name === 'Western Conference' ? 'המערב' : conf.name === 'Eastern Conference' ? 'המזרח' : conf.name)), standings(rows, 'bb'));
      const sc = await getJSON(ESPN + 'site/v2/sports/basketball/nba/teams/' + t.id + '/schedule');
      const since = Date.now() - 1000 * 60 * 60 * 24 * 45, until = Date.now() + 1000 * 60 * 60 * 24 * 21;
      const games = (sc.events || []).filter(e => { const d = new Date(e.date); return d > since && d < until; }).map(e => espnGame(e, t.id));
      box.append(h('h3', 'sub', 'משחקים אחרונים וקרובים'), gamesList(games));
      return box;
    } }]);
  }

  /* ---------- EuroLeague ---------- */
  const elAll = () => getJSON(EL + 'games');
  async function elStandings(code) {
    const d = await elAll(); const tab = {};
    (d.data || []).filter(g => g.played && g.phaseType && g.phaseType.code === 'RS').forEach(g => {
      [[g.local, g.road], [g.road, g.local]].forEach(([a, b]) => {
        const k = a.club.code; const r = tab[k] = tab[k] || { team: a.club.name, code: k, w: 0, l: 0, diff: 0 };
        const sa = num(a.score), sb = num(b.score); r.diff += sa - sb; if (sa > sb) r.w++; else r.l++;
      });
    });
    const rows = Object.values(tab).sort((a, b) => b.w - a.w || a.l - b.l || b.diff - a.diff);
    rows.forEach((r, i) => { r.pos = i + 1; r.p = r.w + r.l; r.mine = r.code === code; });
    return rows;
  }
  async function elGames(code) {
    const d = await getJSON(EL + 'games?teamCode=' + code);
    return (d.data || []).map(g => ({ date: g.utcDate || g.date, home: g.local.club.name, away: g.road.club.name, hs: num(g.local.score), as: num(g.road.score), done: !!g.played,
      mine: g.local.club.code === code ? 'home' : 'away', time: g.played ? '' : fmtTime(g.utcDate || g.date), note: g.phaseType && g.phaseType.code !== 'RS' ? g.phaseType.name : '' }))
      .filter(g => g.done || new Date(g.date) < Date.now() + 1000 * 60 * 60 * 24 * 45);
  }
  const elTab = (code) => ({ label: 'יורוליג', build: async () => {
    const box = h('div');
    box.append(h('h3', 'sub', 'טבלה'), standings(await elStandings(code), 'bb', 'הדירוג מחושב לפי מאזן ניצחונות והפרש סלים.'));
    box.append(h('h3', 'sub', 'משחקים'), gamesList(await elGames(code)));
    return box;
  } });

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
    el.innerHTML = ''; const holder = h('div'); el.append(holder);
    const legend = h('p', 'legend'); legend.append(h('span', 'lw', 'ניצחון'), h('span', 'll', 'הפסד'), h('span', 'ld', 'תיקו'));
    if (t.src === 'espn') await espnTeam(t, holder);
    else if (t.src === 'nba') await nbaTeam(t, holder);
    else if (t.src === 'el') tabs(holder, [elTab(t.el)]);
    else if (t.src === 'local') tabs(holder, await localTabs(t).catch(() => []));
    else if (t.src === 'mix') tabs(holder, [...(await localTabs(t).catch(() => [])), elTab(t.el)]);
    el.append(legend);
    const src = h('p', 'tnote', t.src === 'local' || t.src === 'mix' ? 'ליגות ישראליות ונבחרות מתעדכנות כל בוקר. נתוני ESPN ויורוליג מתעדכנים בזמן אמת.' : 'הנתונים מתעדכנים בזמן אמת.');
    el.append(src);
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
