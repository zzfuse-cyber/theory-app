// המסך של "נוהגים בצומת": ציור הצומת, גרירה באצבע או בעכבר, צ'ופר והשוטר.
(function () {
  const D = window.Drive, KEY = 'theory-drive', TREATS = ['🍦', '🍕', '🎧', '🍩', '🏆', '🎁', '🍿', '🍓', '🎈', '🍫', '🎸', '🧢', '🛴', '🍉', '⭐', '🥨', '🚲', '🎮', '🍪', '👑'];
  let A, done = {}; try { done = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch {} };
  const $ = s => document.querySelector(s), n1 = v => Math.round(v * 10) / 10, pathD = P => 'M' + P.map(p => p.map(n1).join(' ')).join('L');
  const left = () => D.M.filter(m => !done[m.id]).length;

  // ---- ציור ----
  const head = (y, r = 8) => `<circle cy="${y}" r="${r}" fill="#fff" stroke="#1d1a33" stroke-width="1.500"/><path d="M-3 ${y - r + 2}V${y + r - 2}M3 ${y - r + 2}V${y + r - 2}" stroke="#1d1a33" stroke-width="1.500"/>`;
  const V2 = {
    bike: c => `<rect x="-2.500" y="-29" width="5" height="21" rx="2.500" fill="#1d1a33"/><rect x="-2.500" y="9" width="5" height="21" rx="2.500" fill="#1d1a33"/><path d="M-12 -13H12" stroke="#1d1a33" stroke-width="4" stroke-linecap="round"/><path d="M-10 -12L-8 4M10 -12L8 4" stroke="#f6c79b" stroke-width="5" stroke-linecap="round"/><ellipse cy="6" rx="12" ry="9" fill="${c.c}" stroke="#fff" stroke-width="2"/>${head(1)}`,
    scoot: c => `<rect x="-4" y="-22" width="8" height="46" rx="4" fill="#1d1a33"/><path d="M-13 -19H13" stroke="#1d1a33" stroke-width="4" stroke-linecap="round"/><path d="M-11 -18L-9 2M11 -18L9 2" stroke="#f6c79b" stroke-width="5" stroke-linecap="round"/><ellipse cy="5" rx="13" ry="9" fill="${c.c}" stroke="#fff" stroke-width="2"/>${head(2)}`,
    walk: c => `<g transform="translate(17 0)"><rect x="-3" y="-20" width="6" height="42" rx="3" fill="#1d1a33"/><path d="M-9 -18H9" stroke="#1d1a33" stroke-width="4" stroke-linecap="round"/></g><path d="M7 0L12 -15" stroke="#f6c79b" stroke-width="5" stroke-linecap="round"/><ellipse cx="-3" cy="9" rx="4" ry="6" fill="#1d1a33"/><ellipse rx="13" ry="8" fill="${c.c}" stroke="#fff" stroke-width="2"/>${head(-1)}`,
    ped: c => `<ellipse cx="-5" cy="-7" rx="4" ry="6" fill="#1d1a33"/><ellipse cx="5" cy="7" rx="4" ry="6" fill="#1d1a33"/><ellipse rx="14" ry="8" fill="${c.c}" stroke="#fff" stroke-width="2"/><circle cy="1" r="8" fill="#5a2e14"/><path d="M-6 5Q0 16 6 5Z" fill="#5a2e14"/>`,
    truck: c => `<rect x="-19" y="-10" width="38" height="44" rx="4" fill="${c.c}" stroke="#fff" stroke-width="2.500"/><path d="M-19 5H19M-19 20H19" stroke="#000" stroke-opacity=".18" stroke-width="2"/><rect x="-17" y="-34" width="34" height="22" rx="6" fill="#5a5f6e" stroke="#fff" stroke-width="2.500"/><path d="M-13 -28Q0 -33 13 -28L11 -21H-11Z" fill="#d8f4ff"/>`
  };
  const car = c => V2[c.v] ? V2[c.v](c) : c.moto
    ? `<ellipse rx="7" ry="25" fill="#1d1a33"/><path d="M-13 -13H13" stroke="#1d1a33" stroke-width="5" stroke-linecap="round"/><ellipse cy="4" rx="11" ry="13" fill="${c.c}"/><circle cy="1" r="8" fill="#fff"/><path d="M-6 -3A7 7 0 016 -3Z" fill="#1d1a33"/>`
    : `<rect x="-17" y="-19" width="34" height="9" rx="3" fill="#1d1a33"/><rect x="-17" y="11" width="34" height="9" rx="3" fill="#1d1a33"/><rect x="-15" y="-27" width="30" height="54" rx="9" fill="${c.c}" stroke="#fff" stroke-width="2.500"/><path d="M-11 -10Q0 -17 11 -10L9 -2H-9Z" fill="#d8f4ff"/><path d="M-9 13H9L11 19H-11Z" fill="#d8f4ff"/><path d="M-11 -24h6M5 -24h6" stroke="#fff3a0" stroke-width="4" stroke-linecap="round"/>`;
  const blink = t => t ? [-21, 21].map(y => `<circle class="blink" cx="${t === 'l' ? -14 : 14}" cy="${y}" r="5" fill="#ff9d00" stroke="#fff" stroke-width="1.500"/>`).join('') : '';
  const sign301 = '<path d="M-27 -22H27L0 25Z" fill="#fff" stroke="#e30613" stroke-width="9" stroke-linejoin="round"/>';
  const BIKE = '<g fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><circle cx="-8" cy="4" r="6"/><circle cx="8" cy="4" r="6"/><path d="M-8 4L-3 -5H6L8 4M-8 4H1L6 -5M-5 -8H-1M6 -5L5 -9H9"/></g>';
  const SIGN = {
    301: sign301,
    302: '<path d="M-11 -27H11L27 -11V11L11 27H-11L-27 11V-11Z" fill="#e30613" stroke="#fff" stroke-width="3"/><path d="M-9 16V-6Q-9 -9 -7 -9T-5 -6V-15Q-5 -18 -3 -18T-1 -15V-18Q-1 -20 1 -20T3 -18V-15Q3 -17 5 -17T7 -15V2L10 -2Q13 -3 13 0L7 16Z" fill="#fff"/>',
    303: '<circle r="27" fill="#0b3fd1" stroke="#fff" stroke-width="3"/>' + [0, 120, 240].map(a => `<g transform="rotate(${a})"><path d="M14 -8A16 16 0 00-4 -15.500" fill="none" stroke="#fff" stroke-width="6"/><path d="M-3 -24V-7L-14 -13Z" fill="#fff"/></g>`).join(''),
    220: '<circle r="22" fill="#0b3fd1" stroke="#fff" stroke-width="3"/>' + BIKE
  };
  const zebra = (x0, x1, y0, y1, up) => { let z = ''; if (up) for (let y = y0 + 5; y < y1 - 5; y += 17) z += `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="10" fill="#fff"/>`; else for (let x = x0 + 5; x < x1 - 5; x += 18) z += `<rect x="${x}" y="${y0}" width="11" height="${y1 - y0}" fill="#fff"/>`; return z; };
  // רחוב לאורך המסך, למשימות של רוכבים
  function street(m) {
    const s = D.SC[m.scene], { W, H } = D, band = (b, c) => b ? `<rect x="${b[0]}" y="-5" width="${b[1] - b[0]}" height="${H + 10}" fill="${c}"/>` : '', L = (x, dash) => `<path d="M${x} 0V${H}" stroke="#fff" stroke-width="4" ${dash ? 'stroke-dasharray="16 13"' : ''}/>`;
    const slabs = b => { let z = ''; if (b) for (let y = 0; y < H; y += 28) z += `<path d="M${b[0]} ${y}H${b[1]}" stroke="#cfc7b6" stroke-width="1.500"/>`; return z; };
    let o = `<rect width="${W}" height="${H}" fill="#a9e08c"/><rect x="${s.opp[0] - 9}" y="-5" width="${s.my[1] - s.opp[0] + 18}" height="${H + 10}" fill="#c9c1b0"/>` + band([s.opp[0], s.my[1]], '#4b4a5a') + band(s.walk, '#e9e4da') + slabs(s.walk) + band(s.left, '#e9e4da') + slabs(s.left);
    if (s.path) { o += band(s.path, '#a8573a'); for (const y of [70, 380]) o += `<g transform="translate(${(s.path[0] + s.path[1]) / 2} ${y})">${BIKE}</g>`; }
    o += L(s.my[0], m.scene === 'truck'); for (const x of s.lanes || []) o += L(x, 1);
    const ar = (x, y, d) => `<path transform="translate(${x} ${y}) rotate(${d ? 180 : 0})" d="M0 -22L9 -7H3V20H-3V-7H-9Z" fill="#fff" fill-opacity=".75"/>`;
    o += ar((s.opp[0] + s.opp[1]) / 2, m.scene === 'truck' ? 480 : 400, 1); if (!s.zebra) o += ar(m.scene === 'edge' ? 205 : (s.my[0] + (s.lanes ? s.lanes[0] : s.my[1])) / 2, 380, 0);
    if (s.junction) o += `<rect x="-5" y="${s.junction}" width="${W + 10}" height="${H}" fill="#4b4a5a"/>`;
    if (s.zebra) o += zebra(s.opp[0], s.my[1], s.zebra[0], s.zebra[1]);
    if (s.bikes) for (const y of s.bikes) o += `<path d="M${s.opp[0] + 6} ${y}H${s.my[1]}" stroke="#fff" stroke-width="9" stroke-dasharray="11 11"/>`;
    if (s.bikes) o += `<g transform="translate(125 160)">${BIKE}</g>`;
    if (m.scene === 'lane') o += `<g transform="translate(228 330)"><path d="M0 20V56" stroke="#777" stroke-width="5"/>${SIGN[220]}</g>`;
    if (s.zebra) for (const [x, y, d] of s.bikes ? [[125, 72, 180], [215, 400, 0]] : [[125, 142, 180], [215, 368, 0]]) o += `<g transform="translate(${x} ${y}) rotate(${d}) scale(1.200)">${car({ c: d ? '#1c7df0' : '#ffffff' })}</g>`;
    if (s.ob) o += `<g transform="translate(${s.ob.x} ${s.ob.y}) scale(${s.ob.v === 'truck' ? 1.8 : 1.15})">${car(s.ob)}</g>`;
    return o;
  }
  // איתות: ברכב פנסים, ברוכב יד מושטת, והולכת רגל לא מאותתת
  const signal = (v, d) => v === 'ped' || !d ? '' : v === 'bike' || v === 'scoot' ? `<path class="hand" d="M${d === 'l' ? -9 : 9} 3H${d === 'l' ? -29 : 29}" stroke="#f6c79b" stroke-width="6" stroke-linecap="round"/>` : blink(d);
  function board(m) {
    if (m.kind === 'ride') return street(m);
    const g = m.g, h = D.half(g), { W, H } = D, x0 = g.cx - h, x1 = g.cx + h, y0 = g.cy - h, y1 = g.cy + h, has = a => g.arms.includes(a);
    let s = `<rect width="${W}" height="${H}" fill="#a9e08c"/>`;
    const roads = `${has('t') ? `M${x0} -9H${x1}V${y1}H${x0}Z` : ''}M${x0} ${y0}H${x1}V${H + 9}H${x0}Z${has('l') ? `M-9 ${y0}H${x1}V${y1}H-9Z` : ''}${has('r') ? `M${x0} ${y0}H${W + 9}V${y1}H${x0}Z` : ''}`;
    s += `<path d="${roads}" fill="#e9e4da" stroke="#e9e4da" stroke-width="18" stroke-linejoin="round"/><path d="${roads}" fill="#4b4a5a"/>`;
    if (g.round) s += `<circle cx="${g.cx}" cy="${g.cy}" r="${g.round + 5}" fill="#4b4a5a" stroke="#e9e4da" stroke-width="9"/><path d="${roads}" fill="#4b4a5a"/>`;
    // קווי הפרדה: מקווקו לבן בין נתיבים באותו כיוון, רציף לבן בין כיוונים, או אי תנועה
    const seg = (arm, d, dash) => { const e = g.round ? g.round - h + 8 : 12, q = { b: [g.cx + d, y1 + e, g.cx + d, H], t: [g.cx + d, y0 - e, g.cx + d, 0], l: [x0 - e, g.cy - d, 0, g.cy - d], r: [x1 + e, g.cy + d, W, g.cy + d] }[arm]; return `<path d="M${q[0]} ${q[1]}L${q[2]} ${q[3]}" stroke="#fff" stroke-width="4" ${dash ? 'stroke-dasharray="16 13"' : ''}/>`; };
    for (const a of g.arms) {
      if (g.med) { const e = 6, r = { b: [g.cx - 6, y1 + e, 12, H], t: [g.cx - 6, -20, 12, y0 - e + 20], l: [-20, g.cy - 6, x0 - e + 20, 12], r: [x1 + e, g.cy - 6, W, 12] }[a]; s += `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="6" fill="#8fce74" stroke="#fff" stroke-width="2.500"/>`; }
      else s += seg(a, 0);
      for (let i = 1; i < g.n; i++) s += seg(a, g.med / 2 + i * g.w, 1) + seg(a, -(g.med / 2 + i * g.w), 1);
    }
    if (g.round) s += `<circle cx="${g.cx}" cy="${g.cy}" r="44" fill="#8fce74" stroke="#fff" stroke-width="4"/>`;
    if (m.zebra) s += zebra(x1 + 22, x1 + 62, y0, y1, 1);
    // מעט נוף בפינות, רחוק מהכביש
    const tree = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3f9d4f"/><circle cx="${x - r * .25}" cy="${y - r * .3}" r="${r * .55}" fill="#5dbb63"/>`;
    s += tree(28, H - 40, 20) + tree(W - 26, H - 110, 18) + tree(W - 34, H - 36, 22) + tree(24, 34, 18) + tree(W - 24, 30, 20);
    const st = m.street || {}, lab = (x, y, t) => `<g transform="translate(${x} ${y})"><rect x="-37" y="-15" width="74" height="30" rx="8" fill="#fff"/><text class="dt" direction="rtl" y="6">רחוב ${t}'</text></g>`;
    if (st.b) s += lab(x1 + 9 + 38 > W - 2 ? W - 40 : x1 + 50, H - 78, st.b); if (st.l) s += lab(42, y0 - 32, st.l); if (st.r) s += lab(W - 42, y0 - 32, st.r);
    for (const [k, a] of m.signs || []) s += `<g transform="translate(${x1 + 44} ${y1 + 44})"><path d="M0 20V58" stroke="#777" stroke-width="6"/>${SIGN[k]}<text class="dt" y="78" font-size="17">${k}</text></g>`;
    return s;
  }
  // שוטר תנועה ידידותי: כובע, שפם ויד מורמת
  const COP = `<svg class="cop" viewBox="0 0 120 130" aria-hidden="true"><path d="M22 130Q22 86 60 86T98 130Z" fill="#2456b8"/><path d="M50 88L60 102L70 88Z" fill="#fff"/><path d="M34 112H50" stroke="#ffd02e" stroke-width="5"/><g class="arm"><path d="M92 108Q110 92 104 58" stroke="#2456b8" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M94 52Q92 34 96 34T100 44L101 28Q105 24 107 30V44L112 32Q117 32 115 40L112 56Q104 64 96 58Z" fill="#fff" stroke="#c9c6d8" stroke-width="1.500"/></g><circle cx="60" cy="60" r="29" fill="#f6c79b"/><path d="M27 44Q24 18 60 16T93 44Q60 34 27 44Z" fill="#2456b8"/><path d="M28 44Q60 32 92 44Q94 53 86 51Q60 42 34 51Q26 53 28 44Z" fill="#12306e"/><path d="M60 20L63 27H70L64 31L66 38L60 34L54 38L56 31L50 27H57Z" fill="#ffd02e"/><circle cx="49" cy="58" r="4" fill="#1d1a33"/><circle cx="71" cy="58" r="4" fill="#1d1a33"/><path d="M60 70Q50 64 42 73Q52 78 60 73Q68 78 78 73Q70 64 60 70Z" fill="#6b3f1d"/><path d="M52 79Q60 86 68 79" stroke="#9c4a2a" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;

  // ---- תפריט ----
  function menu(api) {
    A = api; A.stop(); document.body.className = 'road';
    const jobs = f => `<div class="jobs">${D.M.map((m, i) => f(m) ? `<button class="job" data-i="${i}"><b>${done[m.id] ? TREATS[i] : i + 1}</b><span>${m.title}</span></button>` : '').join('')}</div>`;
    A.show(`<div class="bar"><button class="x" id="out" aria-label="חזרה">✕</button></div><h1>נוהגים בצומת</h1><p>גוררים באצבע או בעכבר. אפשר גם ללחוץ במקום לגרור.</p>
    <h2>נוהגים ברכב</h2>${jobs(m => !m.ride)}<h2 class="gap">רוכבים על אופניים וקורקינט</h2><p>אותם רחובות, הפעם מהצד של מי שרוכב.</p>${jobs(m => m.ride)}
    <small>על כל משימה שמצליחים מקבלים צ'ופר. המשימות הן תרגול, ולא חלק מהמבחן הרשמי.</small>`);
    $('#out').onclick = A.home; document.querySelectorAll('.job').forEach(b => b.onclick = () => play(+b.dataset.i));
  }

  // ---- משימה ----
  function play(i) {
    const m = D.M[i]; A.stop(); document.body.className = 'road';
    A.show(`<div class="bar"><button class="x" id="out" aria-label="לכל המשימות">✕</button><span>${i + 1} מתוך ${D.M.length}</span></div>
    <div id="msg" class="ask"><h2>${m.task}</h2></div><svg id="bd" viewBox="0 0 ${D.W} ${D.H}" role="group" aria-label="${m.title}"></svg>`);
    $('#out').onclick = () => menu(A);
    const bd = $('#bd'), msg = $('#msg'); let live = true, tries = 0, raf = 0;
    const alive = () => bd.isConnected || m.kind === 'check';
    const pt = e => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(bd.getScreenCTM().inverse()); return [q.x, q.y]; };
    const task = () => { msg.className = 'ask'; msg.innerHTML = `<h2>${m.task}</h2>`; };
    const slow = matchMedia('(prefers-reduced-motion:reduce)').matches;
    function anim(P, from, step, fin) {                        // נסיעה לבד לאורך מסלול, במהירות קבועה
      cancelAnimationFrame(raf); if (slow) { for (let k = from; k < P.length; k++) if (step(k)) return; return fin && fin(); }
      let t0;
      const base = from; const run = t => { if (!alive()) return; t0 ??= t; const k = Math.min(P.length - 1, base + Math.floor((t - t0) / 11)); while (from <= k) if (step(from++)) return; if (from >= P.length) return fin && fin(); raf = requestAnimationFrame(run); };
      raf = requestAnimationFrame(run);
    }
    function win() {
      live = false; done[m.id] = 1; keep(); A.party(); A.toot && A.toot(1);
      const last = i === D.M.length - 1;
      msg.className = 'win'; msg.innerHTML = `<i class="treat">${TREATS[i]}</i><div><b>${['בול!', 'יופי של נהיגה!', 'בדיוק ככה!'][i % 3]} קיבלת צ'ופר</b><p>${m.why}</p></div><button class="big" id="nx">${last ? 'לכל המשימות' : 'למשימה הבאה'}</button>`;
      $('#nx').onclick = () => last ? menu(A) : play(i + 1); $('#nx').focus({ preventScroll: true }); scrollTo(0, 0); A.say("נכון! קיבלת צ'ופר. " + m.why);
    }
    function lose(t, help) {
      live = false; tries++; A.toot && A.toot(0);
      msg.className = 'cops'; msg.innerHTML = `${COP}<div><b>רגע, עוצרים!</b><p>${t}</p></div><div class="two"><button class="big" id="re">מנסים שוב</button>${help ? '<button class="second" id="hp">תראו לי איך</button>' : ''}</div>`;
      $('#re').onclick = start; if (help) $('#hp').onclick = help; $('#re').focus({ preventScroll: true }); scrollTo(0, 0); A.say('עוד לא. ' + t);
    }
    const start = { path: startPath, ride: startPath, order: startOrder, check: startCheck }[m.kind], ride = m.kind === 'ride';

    // --- מסלול: הרכב נגרר חופשי, וכל צעד נבדק
    function startPath(quiet) {
      cancelAnimationFrame(raf); live = true; if (quiet !== true) task();
      const col = { c: '#ff9426', v: m.v }; let walk = false, p = ride ? m.begin : D.begin(m), tail = [p[0], p[1] + 30], trail = [p], drag = null;
      bd.innerHTML = board(m) + (ride ? m.nums.map(([x, n, y]) => `<g class="num" role="button" tabindex="0" aria-label="מקום ${n}" data-n="${n}" transform="translate(${x} ${y || (m.scene === 'pass' || m.scene === 'truck' ? 150 : 200)})"><circle r="24" fill="transparent"/><circle r="16" fill="#fff" stroke="#1d1a33" stroke-width="2"/><text class="dt" y="7" font-size="20">${n}</text></g>`).join('') : m.nums.map(([a, l, n]) => { const g = m.g, h = D.half(g), q = D.spot(g, a, l, a === 'b' ? g.cy + h + 40 : a === 'l' ? 34 : D.W - 34); return `<g class="num" role="button" tabindex="0" aria-label="נתיב ${n}" data-a="${a}" data-l="${l}" transform="translate(${n1(q[0])} ${n1(q[1])})"><circle r="21" fill="transparent"/><circle r="15" fill="#fff" fill-opacity=".92"/><text class="dt" y="7" font-size="20">${n}</text></g>`; }).join(''))
        + `<path id="tr" fill="none" stroke="#ffd02e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><g id="me" class="mine"></g>`;
      const me = $('#me'), tr = $('#tr'), dress = () => { me.innerHTML = `<g transform="scale(${m.v && m.v !== 'car' ? 1.15 : 1})">${car(walk ? { ...col, v: 'walk' } : col)}</g>${m.goal ? signal(m.v, m.goal.arm) : ''}`; };
      dress();
      const off = () => { if (m.scene !== 'walk' || !live) return; msg.insertAdjacentHTML('beforeend', '<button class="second" id="off"></button>'); const b = $('#off'), t = () => { b.textContent = walk ? 'עולים חזרה על הקורקינט' : 'יורדים והולכים ברגל'; }; t(); b.onclick = () => { if (!live) return; walk = !walk; dress(); t(); A.say(walk ? 'ירדתם. עכשיו הולכים ברגל.' : 'חזרתם לרכוב.'); }; };
      if (quiet !== true) off();
      const place = () => { const a = Math.atan2(p[0] - tail[0], tail[1] - p[1]) * 180 / Math.PI; me.setAttribute('transform', `translate(${n1(p[0])} ${n1(p[1])}) rotate(${n1(a)})`); tr.setAttribute('d', pathD(trail)); };
      const step = q => {                                      // מחזיר true כשהמשימה נגמרה
        const r = ride ? D.rideJudge(m, p, q, walk) : D.judge(m, p, q); p = q; trail.push(q); const d = Math.hypot(p[0] - tail[0], p[1] - tail[1]) || 1; if (d > 30) tail = [p[0] + (tail[0] - p[0]) * 30 / d, p[1] + (tail[1] - p[1]) * 30 / d];
        place(); if (!r) return false; drag = null;
        if (r.ok && ride) { live = false; cancelAnimationFrame(raf); tr.setAttribute('stroke', '#7dff9b'); win(); }
        else if (r.ok) { live = false; const e = D.spot(m.g, m.goal.arm, m.goal.lane, m.goal.arm === 'l' ? -60 : D.W + 60), P = D.smooth([p, e]); tr.setAttribute('stroke', '#7dff9b'); anim(P, 1, k => { p = P[k]; trail.push(p); const d = Math.hypot(p[0] - tail[0], p[1] - tail[1]) || 1; tail = [p[0] + (tail[0] - p[0]) * 30 / d, p[1] + (tail[1] - p[1]) * 30 / d]; place(); }, win); }
        else { tr.setAttribute('stroke', '#ff3d68'); bd.insertAdjacentHTML('beforeend', `<circle class="hit" cx="${n1(p[0])}" cy="${n1(p[1])}" r="34" fill="none" stroke="#ff3d68" stroke-width="6"/>`); lose(r.bad, show); }
        return true;
      };
      const auto = P => anim(P, 1, k => !live || step(P[k]));
      const tap = t => { if (ride) return auto(D.rideTo(m, p, +t.dataset.n)); const a = t.dataset.a, l = +t.dataset.l; if (a === 'b') { const x = D.spot(m.g, 'b', l, 0)[0], y = Math.max(m.g.cy + D.half(m.g) + 70, p[1] - 110); auto(D.smooth([p, [p[0], (p[1] + y) / 2 + 20], [x, (p[1] + y) / 2 - 20], [x, y]], 30)); } else { const s = p[0] > m.g.cx ? [0, 1].slice(0, m.g.n).sort((u, v) => Math.abs(D.off(m.g, u) + m.g.cx - p[0]) - Math.abs(D.off(m.g, v) + m.g.cx - p[0]))[0] : 0; auto(D.route(m, p, s, a, l)); } };
      bd.onpointerdown = e => { if (!live || !e.isPrimary) return; cancelAnimationFrame(raf); const a = pt(e); drag = { a, o: p, t: e.target.closest('.num'), far: 0 }; try { bd.setPointerCapture(e.pointerId); } catch {} e.preventDefault(); };
      bd.onpointermove = e => {
        if (!drag || !live) return; const q = pt(e), dx = q[0] - drag.a[0], dy = q[1] - drag.a[1]; drag.far = Math.max(drag.far, Math.hypot(dx, dy)); if (drag.far < 7) return;
        const to = [drag.o[0] + dx, drag.o[1] + dy]; let d; while (drag && (d = Math.hypot(to[0] - p[0], to[1] - p[1])) > 4) if (step([p[0] + (to[0] - p[0]) * 4 / d, p[1] + (to[1] - p[1]) * 4 / d])) return;
      };
      bd.onpointerup = () => { const d = drag; drag = null; if (d && live && d.far < 7 && d.t) tap(d.t); }; bd.onpointercancel = () => { drag = null; };
      bd.onkeydown = e => { const t = e.target.closest && e.target.closest('.num'); if (t && live && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tap(t); } };
      place();
      function show() {                                        // הדגמה: הרכב נוסע לבד במסלול הנכון
        startPath(true); live = false; msg.className = 'ask'; msg.innerHTML = `<h2>ככה עושים את זה</h2><p>${m.why}</p>`; const P = ride ? D.rideBest(m) : D.best(m); tr.setAttribute('stroke', '#7dff9b');
        anim(P, 1, k => { p = P[k]; if (m.scene === 'walk' && !walk && p[1] < 262) { walk = true; dress(); } trail.push(p); const d = Math.hypot(p[0] - tail[0], p[1] - tail[1]) || 1; if (d > 30) tail = [p[0] + (tail[0] - p[0]) * 30 / d, p[1] + (tail[1] - p[1]) * 30 / d]; place(); }, () => { msg.innerHTML += '<button class="big" id="re">עכשיו אני</button>'; $('#re').onclick = start; $('#re').focus({ preventScroll: true }); });
      }
    }

    // --- סדר: כל רכב נע רק לאורך המסלול שלו
    function startOrder() {
      cancelAnimationFrame(raf); live = true; task(); let gone = 0, drag = null, busy = false;
      const V = Object.fromEntries(m.cars.map(c => { const P = D.lane(m, c); return [c.id, { c, P, k: 0, stop: c.hold || P.findIndex(p => D.armOf(m.g, p) === 'box') }]; }));
      const all = Object.values(V);
      const pose = v => { const P = v.P, k = Math.min(v.k, P.length - 1), a = P[Math.max(0, k - 5)], b = P[Math.min(P.length - 1, k + 5)]; return `translate(${n1(P[k][0])} ${n1(P[k][1])}) rotate(${n1(Math.atan2(b[0] - a[0], a[1] - b[1]) * 180 / Math.PI)})`; };
      const arrow = v => { const P = v.c.v === 'ped' ? v.P.slice(9, -6) : v.P.slice(9).filter(p => { const h = D.half(m.g); return Math.abs(p[0] - m.g.cx) < h + 22 && Math.abs(p[1] - m.g.cy) < h + 22; }), e = P.at(-1), b = P.at(-4), a = Math.atan2(e[0] - b[0], b[1] - e[1]) * 180 / Math.PI; return `<g class="arr" id="a-${v.c.id}" transform="translate(${v.c.to === 't' && all.some(u => u !== v && u.c.to === 't') ? v.c.me ? -10 : 10 : 0} 0)"><path d="${pathD(P)}" fill="none" stroke="#fff" stroke-width="11"/><path d="${pathD(P)}" fill="none" stroke="${v.c.c}" stroke-width="7"/><path transform="translate(${n1(e[0])} ${n1(e[1])}) rotate(${n1(a)})" d="M-15 3L0 -19L15 3Z" fill="${v.c.c}" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/></g>`; };
      bd.innerHTML = board(m) + all.map(arrow).join('') + all.map(v => `<g class="veh" id="v-${v.c.id}" data-v="${v.c.id}" role="button" tabindex="0" aria-label="${v.c.name}" transform="${pose(v)}"><circle r="40" fill="transparent"/><g transform="scale(1.3)">${car(v.c)}${signal(v.c.v, D.turn(v.c))}</g></g>`).join('')
        + (all.some(v => v.c.me) ? `<g transform="translate(${n1(V.me.P[0][0])} ${n1(V.me.P[0][1] + 60)})" id="you"><rect x="-32" y="-14" width="64" height="28" rx="14" fill="#ff9426"/><text class="dt" y="6" font-size="17">אתם</text></g>` : '');
      const draw = v => $('#v-' + v.c.id).setAttribute('transform', pose(v));
      const leave = v => { busy = true; drag = null; anim(v.P, v.k, k => { v.k = k; draw(v); }, () => { $('#v-' + v.c.id).remove(); $('#a-' + v.c.id).remove(); if (v.c.me) $('#you').remove(); gone++; busy = false; if (gone === m.order.length) win(); }); };
      const enter = v => {                                     // הרכב הגיע לכניסה לצומת: מותר לו?
        const no = D.mayGo(m, v.c.id, gone); if (!no) return leave(v), true;
        drag = null; const w = V[m.order[gone]], q = w.P[w.k], p = v.P[v.k]; bd.insertAdjacentHTML('beforeend', `<circle class="hit" cx="${n1(p[0])}" cy="${n1(p[1])}" r="36" fill="none" stroke="#ff3d68" stroke-width="6"/><circle class="wait" cx="${n1(q[0])}" cy="${n1(q[1])}" r="40" fill="none" stroke="#7dff9b" stroke-width="7"/>`); lose(no); return true;
      };
      const push = (v, k) => { while (v.k < k) { v.k++; draw(v); if (v.k >= v.stop) return enter(v); } };
      const tap = v => anim(v.P, v.k + 1, k => push(v, k));
      bd.onpointerdown = e => { if (!live || busy || !e.isPrimary) return; const t = e.target.closest('.veh'); if (!t) return; cancelAnimationFrame(raf); drag = { v: V[t.dataset.v], a: pt(e), far: 0 }; drag.o = drag.v.P[drag.v.k]; try { bd.setPointerCapture(e.pointerId); } catch {} e.preventDefault(); };
      bd.onpointermove = e => {
        if (!drag || !live || busy) return; const q = pt(e), dx = q[0] - drag.a[0], dy = q[1] - drag.a[1]; drag.far = Math.max(drag.far, Math.hypot(dx, dy)); if (drag.far < 7) return;
        const v = drag.v, to = [drag.o[0] + dx, drag.o[1] + dy]; let b = v.k, bd2 = 1e9; for (let k = v.k; k <= Math.min(v.stop, v.P.length - 1); k++) { const d = Math.hypot(v.P[k][0] - to[0], v.P[k][1] - to[1]); if (d < bd2) { bd2 = d; b = k; } } push(v, b);
      };
      bd.onpointerup = () => { const d = drag; drag = null; if (d && live && !busy && d.far < 7) tap(d.v); }; bd.onpointercancel = () => { drag = null; };
      bd.onkeydown = e => { const t = e.target.closest && e.target.closest('.veh'); if (t && live && !busy && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tap(V[t.dataset.v]); } };
    }

    // --- מותר או אסור: משפט אחד בכל פעם
    function startCheck() {
      let k = 0; bd.remove(); const next = () => {
        live = true; const [t] = m.items[k]; msg.className = 'ask'; msg.innerHTML = `<small>${k + 1} מתוך ${m.items.length}. מותר או אסור?</small><h2 id="sq" tabindex="-1">${t}</h2><div class="two"><button class="big" data-y="1">מותר</button><button class="big ban" data-y="0">אסור</button></div>`;
        $('#sq').focus({ preventScroll: true }); A.say(t);
        msg.querySelectorAll('[data-y]').forEach(b => b.onclick = () => {
          const [, y, why] = m.items[k], ok = +b.dataset.y === y, last = k === m.items.length - 1; k++;
          msg.innerHTML = `<h2>${t}</h2><div class="fb ${ok ? 'yes' : 'no'}"><b>${ok ? 'נכון!' : 'עוד לא.'} ${y ? 'זה מותר' : 'זה אסור'}</b>${why}</div><button class="big" id="go">${last ? 'סיימנו' : 'הלאה'}</button>`;
          A.say((ok ? 'נכון. ' : 'עוד לא. ') + why); $('#go').onclick = last ? win : next; $('#go').focus({ preventScroll: true });
        });
      }; next();
    }
    start();
  }
  Object.assign(D, { menu, left, done: () => D.M.length - left() });
})();
