{
const Q = window.QUESTIONS, WHY = window.EXPLAIN || {}, OLD = window.CHANGED || {}, L = window.Logic, Drive = window.Drive, KEY = 'theory-app', byId = Object.fromEntries(Q.map(q => [q.id, q]));
const X = Q.filter(q => q.x);
const TOPICS = ['תמרורים', 'חוקי התנועה', 'בטיחות', 'הכרת הרכב'];
const $ = s => document.querySelector(s), m = $('#m');
const esc = t => String(t).replace(/[&<>"]/g, c => '&#' + c.charCodeAt() + ';');
const hot = t => esc(t).replace(/(^|[\s(])(רק|תמיד|אסור|אסורה|חובה|לא|ללא|אין|אינו|אינה|בלבד|פרט)(?=[\s.,:;?)]|$)/g, '$1<mark>$2</mark>');
const EAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9zM15 8a5 5 0 010 8v-2.200a3 3 0 000-3.600zM15 3.500a9 9 0 010 17v-2.200a7 7 0 000-12.600z"/></svg>';

let saved = null; try { saved = localStorage.getItem(KEY); } catch {}
let S = (saved && L.load(saved, Q)) || L.fresh(), canSave = true, cur, ord;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch { canSave = false; } }

// ---- קול: כל משפט הוא קובץ קטן. נגן אחד לכל האפליקציה, אחרת הטלפון חוסם ניגון אוטומטי ----
const au = new Audio(), blobs = new Map(); let run = 0;
function clip(k) {
  if (!blobs.has(k)) {
    if (blobs.size > 40) { const [o, p] = blobs.entries().next().value; blobs.delete(o); p.then(u => u && URL.revokeObjectURL(u)); }
    blobs.set(k, fetch('audio/' + k + '.mp3').then(r => r.ok ? r.blob() : null).then(b => b && URL.createObjectURL(b)).catch(() => null)
      .then(u => { if (!u) blobs.delete(k); return u; }));
  }
  return blobs.get(k);
}
async function play(k, id) {
  const u = await clip(k); if (id !== run) return true; if (!u) return false;
  return new Promise(res => { au.src = u; au.playbackRate = au.defaultPlaybackRate = S.speed; stopNow = () => res(true); au.onended = () => res(true); au.onerror = () => res(false); au.play().catch(() => res(false)); });
}
let stopNow = null;
// אייפון מרשה ניגון רק בתוך לחיצה: בלחיצה הראשונה מנגנים רגע של שקט, ומשם הנגן פתוח
addEventListener('click', () => { au.src = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA'; au.play().catch(() => {}); }, { once: true, capture: true });
function stop() {
  run++; au.pause(); if (stopNow) { stopNow(); stopNow = null; }
  document.querySelectorAll('.read').forEach(e => e.classList.remove('read')); const b = $('.say'); if (b) b.classList.remove('on');
}
async function read(byHand) {
  stop(); const id = run, b = $('.say'); b.classList.add('on');
  let ok = await play(cur.a[0], id);
  for (let i = 0; ok && i < 4 && id === run; i++) { const e = $('#o' + i); e.classList.add('read'); ok = await play(cur.a[ord[i] + 1], id); e.classList.remove('read'); }
  if (id === run) { b.classList.remove('on'); if (!ok && byHand) say('ההקראה של השאלה הזאת לא זמינה כרגע.', true); }
}

// אחרי טעות: התשובה הנכונה, ואז ההסבר
async function tell(q, id) { await play(q.a[q.c + 1], id); if (id === run && WHY[q.id]) play(WHY[q.id][1], id); }

// ---- עזרים למסך ----
function say(t, show) { $('#live').textContent = t; const n = $('#note'); if (show && n) n.textContent = t; }
function look(c, tab) { document.body.className = c; document.querySelectorAll('#nav button').forEach(b => b.dataset.t === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); }
const CARS = ['#ff9426', '#7a3e12', '#ffd02e', '#1f1a16', '#e85d00', '#b8752f', '#f2a900'];
let at = 0;
function drive(p) { at = p; const w = $('#track').clientWidth; $('#car').style.transform = `translateX(${-(w - 62) * p}px)`; $('#fill').style.width = p ? `${31 + (w - 62) * p}px` : 0; $('#car').style.setProperty('--car', CARS[(L.level(S).n - 1) % CARS.length]); }
function spin() { const c = $('#car'); c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); }
function party() {
  for (let i = 0; i < 18; i++) {
    const b = document.createElement('i'); b.className = 'bit';
    b.style.cssText = `background:${['#ff9426', '#7a3e12', '#ffd02e', '#1f1a16'][i % 4]};--x:${(Math.random() - .5) * 360}px;--y:${Math.random() * 340 - 120}px`;
    document.body.append(b); setTimeout(() => b.remove(), 950);
  }
}
function show(html) { m.innerHTML = html; scrollTo(0, 0); const h = $('h1,h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
const part = () => S.round ? S.round.done / S.round.total : 0;

// ---- שלוש הלשוניות: מסלול, תרגול, התקדמות ----
const ICO = {
  eye: '<path d="M2 12q10-14 20 0-10 14-20 0z"/><circle cx="12" cy="12" r="3"/>',
  exam: '<path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h3"/>', road: '<path d="M7 21L10 3M17 21L14 3M12 5v2M12 11v2M12 17v3"/>',
  fix: '<path d="M4 12a8 8 0 1 0 3-6.200M4 4v4h4"/>', school: '<path d="M2 9l10-5 10 5-10 5zM6 11.500V17c4 3 8 3 12 0v-5.500"/>', go: '<path d="M15 5l-7 7 7 7"/>'
};
const ico = k => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
const noSave = () => canSave ? '' : '<p class="fb no">הדפדפן לא מאפשר לשמור, וההתקדמות תימחק כשהדף ייסגר. כדאי לצאת ממצב גלישה פרטית.</p>';
let open = null, all = false;                             // הנושא הפתוח במסלול, והאם מוצגות כל היחידות
const nowUnit = U => { const i = U.findIndex(u => u.seen < u.of); return i < 0 ? U.findIndex(u => u.known < u.of) : i; };
function path(t) {
  const U = L.units(Q, S, t), now = nowUnit(U), from = all ? 0 : Math.max(0, Math.min(Math.floor(Math.max(0, now) / 3) * 3 - 3, Math.ceil(U.length / 3) * 3 - 9)), to = all ? U.length : from + 9, rows = [];
  for (let i = from; i < Math.min(to, U.length); i += 3) rows.push(U.slice(i, Math.min(i + 3, to)).map((u, k) => [u, i + k]));
  return `<div class="path">${rows.map((r, n) => `<div class="row${n % 2 ? ' back' : ''}${n < rows.length - 1 ? ' turn' : ''}">${r.map(([u, i]) => `<button class="node${i === now ? ' now' : u.seen === u.of ? ' full' : u.seen ? ' some' : ''}" data-u="${i}" aria-label="יחידה ${i + 1}, ${u.known} מתוך ${u.of} יושבות בראש${i === now ? ', היחידה הבאה' : ''}"><b>${i + 1}</b>${u.seen ? `<em>${Math.round(u.known / u.of * 100)}%</em>` : ''}<span>${i === now ? 'כאן עכשיו' : 'יחידה ' + (i + 1)}</span></button>`).join('')}</div>`).join('')}</div>
  ${U.length > 9 ? `<button class="link" id="allu">${all ? 'להציג פחות' : `לכל ${U.length} היחידות`}</button>` : ''}`;
}
function home() {
  stop(); look('tab', 'home'); const lv = L.level(S), r = S.round; drive(lv.part);
  open ??= TOPICS.find(t => nowUnit(L.units(Q, S, t)) >= 0) || TOPICS[0];
  show(`<div class="lvl"><b>שלב ${lv.n}: ${lv.pts} נקודות</b><span>עוד ${lv.left} לשלב הבא</span></div>
  <h1>${S.name ? 'היי ' + esc(S.name) + ', ' : ''}יוצאים לסיבוב?</h1>
  <p>${r ? r.total - r.done === 1 ? 'נשארה שאלה אחת בסבב שהתחלת.' : `נשארו ${r.total - r.done} מתוך ${r.total} בסבב שהתחלת.` : S.days[L.day()] ? 'כבר תרגלת היום. כל סבב נוסף הוא בונוס.' : '5 שאלות, כמה דקות. אפשר לעצור מתי שרוצים.'}</p>
  <button class="big" id="go">${r ? 'ממשיכים מאיפה שעצרת' : 'יאללה, 5 שאלות'}</button>
  <h2 class="gap">המסלול שלך</h2>
  ${TOPICS.map((t, i) => { const P = Q.filter(q => q.t === t && !q.x), p = Math.round(L.known(P, S) / P.length * 100); return `<button class="pill" data-i="${i}" aria-expanded="${t === open}"><i style="width:${p}%"></i><b>${t}</b><span>${p}%</span></button>${t === open ? path(t) : ''}`; }).join('')}
  <small>כל עיגול הוא יחידה של כ-20 שאלות. האחוז מראה כמה מהן כבר יושבות בראש.</small>${noSave()}`);
  $('#go').onclick = () => r ? next() : begin({});
  document.querySelectorAll('.pill').forEach(b => b.onclick = () => { const t = TOPICS[b.dataset.i], y = scrollY; all = false; open = t === open ? '' : t; home(); scrollTo(0, y); $(`.pill[data-i="${b.dataset.i}"]`).focus({ preventScroll: true }); });
  document.querySelectorAll('.node').forEach(b => b.onclick = () => begin({ unit: L.units(Q, S, open)[b.dataset.u].ids }));
  if ($('#allu')) $('#allu').onclick = () => { const y = scrollY; all = !all; home(); scrollTo(0, y); $('#allu').focus({ preventScroll: true }); };
}
function practice() {
  stop(); look('tab', 'practice'); const bad = L.mistakes(Q, S).length;
  const card = (id, i, t, s, off) => `<button class="card" id="${id}" ${off ? 'disabled' : ''}><i>${ico(i)}</i><span><b>${t}</b>${s}</span>${off ? '' : ico('go')}</button>`;
  show(`<h1>תרגול</h1>
  ${card('ex', 'exam', S.exam ? 'חזרה למבחן שהתחלת' : 'מבחן שלם', S.exam ? S.exam.ans.filter(x => x !== null).length + ' מתוך 30 נענו' : '30 שאלות, כמו במבחן')}
  ${card('rd', 'road', 'נוהגים בצומת', `רכב, אופניים וקורקינט. ${Drive.done()} מתוך ${Drive.M.length} צ'ופרים`)}
  ${card('sg', 'eye', 'איפה התמרור?', `סרט נהיגה אמיתי. נמצאו ${Spot.found()} מתוך ${Spot.TOTAL} תמרורים`)}
  ${card('bad', 'fix', 'לתרגל טעויות', bad ? bad === 1 ? 'שאלה אחת מחכה' : bad + ' שאלות מחכות' : 'אין כרגע טעויות לתקן', !bad)}
  ${X.length ? card('xt', 'school', 'החינוך התעבורתי (בית ספר)', `${L.known(X, S)} מתוך ${X.length} יושבות בראש`) : ''}
  ${X.length ? '<small>השאלות של בית הספר לא נכנסות לסבב הרגיל.</small>' : ''}${noSave()}`);
  $('#ex').onclick = () => S.exam ? examQ() : examStart(); $('#rd').onclick = () => Drive.menu({ show, stop, say, party, home: practice });
  $('#sg').onclick = () => Spot.menu({ show, stop, say, party, home: practice });
  $('#bad').onclick = () => begin({ mode: 'mistakes' }); if (X.length) $('#xt').onclick = () => begin({ extra: true });
}
function progress() {
  stop(); look('tab', 'progress'); const lv = L.level(S), O = Q.filter(q => !q.x), k = L.known(O, S), p = k / O.length, seen = O.filter(q => S.q[q.id]).length, wk = L.week(S), days = wk.filter(d => d.n).length;
  const letter = d => 'אבגדהוש'[(d + 4) % 7];           // יום 0 (1.1.1970) היה יום חמישי
  const pc = p && p < .01 ? 'פחות מ-1%' : Math.round(p * 100) + '%';
  show(`<h1>התקדמות</h1>
  <div class="me"><span>שלב<b>${lv.n}</b></span><i>${CAR(CARS[(lv.n - 1) % CARS.length])}</i><span>נקודות<b>${lv.pts}</b></span></div>
  <p class="who">${S.name ? `התלמיד/ה: <b>${esc(S.name)}</b>` : 'עוד לא נרשם שם.'} <button class="link" id="nam">${S.name ? 'החלפת שם' : 'רישום שם'}</button></p>
  <section class="box"><h2>השאלות שלך</h2><svg class="gauge" viewBox="0 0 200 108" role="img" aria-label="${pc} מהמאגר יושבות בראש"><path d="M16 100A84 84 0 0 1 184 100" pathLength="100"/>${p ? `<path class="on" d="M184 100A84 84 0 0 0 16 100" pathLength="100" stroke-dasharray="${Math.max(1, p * 100)} 200"/>` : ''}<text x="100" y="94">${Math.round(p * 100)}%</text></svg>
  <div class="nums"><span>כבר נענו<b>${seen} מתוך ${O.length}</b></span><span>יושבות בראש<b>${k}</b></span></div></section>
  <section class="box"><h2>השבוע</h2><div class="week" role="img" aria-label="תרגלת ${days} ימים בשבוע האחרון">${wk.map(d => `<span class="${d.n ? 'on' : ''}"><i></i>${letter(d.day)}</span>`).join('')}</div></section>
  <section class="box"><h2>לפי נושא</h2><div class="rings">${TOPICS.map((t, i) => { const P = O.filter(q => q.t === t), v = Math.round(L.known(P, S) / P.length * 100); return `<button class="ring" data-i="${i}"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34"/>${v ? `<circle class="on" cx="40" cy="40" r="34" pathLength="100" stroke-dasharray="${v} 100" transform="rotate(-90 40 40)"/>` : ''}<text x="40" y="47">${v}%</text></svg>${t}</button>`; }).join('')}</div><small>לחיצה על נושא פותחת סבב רק ממנו.</small></section>
  <button class="second" id="sc">טבלת ציונים${S.scores.length ? ` (${S.scores.length})` : ''}</button>${noSave()}`);
  $('#nam').onclick = () => { settings(); $('#nm').focus(); }; $('#sc').onclick = scores;
  document.querySelectorAll('.ring').forEach(b => b.onclick = () => begin({ topic: TOPICS[b.dataset.i] }));
}
const CAR = c => `<svg viewBox="0 0 120 62" style="--car:${c}" aria-hidden="true">${$('#car svg').innerHTML}</svg>`;
function begin(opt) { S.round = L.start(L.build(Q, S, opt)); save(); next(); }

// ---- שאלה ----
function next() {
  stop(); const r = S.round; if (!r || !r.queue.length) return finish();
  cur = byId[r.queue[0]]; ord = L.order(cur); drive(part());
  look('');
  show(`<div class="bar"><button class="x" id="out" aria-label="חזרה להתחלה">✕</button><span>${r.done + 1} מתוך ${r.total}</span></div>
  ${cur.i ? `<button class="pic" aria-label="הגדלת התמונה"><img src="img/${cur.i}" alt="התמונה של השאלה"></button>` : ''}
  <div class="top"><h2>${hot(cur.q)}</h2><button class="say" aria-label="הקראת השאלה או עצירת ההקראה">${EAR}</button></div>
  <div id="opts">${ord.map((o, i) => `<button class="o" id="o${i}"><i>${'אבגד'[i]}</i><span>${hot(cur.o[o])}</span></button>`).join('')}</div><small id="note"></small><div id="after"></div>`);
  $('#out').onclick = home;
  $('.say').onclick = () => $('.say').classList.contains('on') ? stop() : read(true);
  if (cur.i) { $('.pic').onclick = e => e.currentTarget.classList.toggle('zoom'); $('.pic img').onerror = () => { $('#note').textContent = 'התמונה לא נטענה. כדאי לבדוק את החיבור לאינטרנט.'; }; }
  ord.forEach((o, i) => $('#o' + i).onclick = () => pick(i));
  if (S.auto) read(); 
  const n = byId[r.queue[1]]; if (n) { if (n.i) new Image().src = 'img/' + n.i; if (S.auto) clip(n.a[0]); }
}
function pick(i) {
  stop(); const ok = ord[i] === cur.c, right = ord.indexOf(cur.c);
  L.answer(S, ok); const over = !S.round.queue.length; save();
  document.querySelectorAll('.o').forEach(b => b.disabled = true);
  $('#o' + right).classList.add('ok'); $('#o' + right + ' i').textContent = '✓';
  if (ok) { drive(part()); spin(); party(); } else { $('#o' + i).classList.add('no'); $('#o' + i + ' i').textContent = '✕'; }
  const title = ok ? L.shuffle(['בול!', 'בדיוק!', 'יש!', 'נכון!'])[0] : 'עוד לא. התשובה הנכונה בירוק';
  $('#note').textContent = '';
  $('#after').innerHTML = `<div class="fb ${ok ? 'yes' : 'no'}"><b>${title}</b>${ok ? '' : WHY[cur.id] ? `<p class="why">${esc(WHY[cur.id][0])}</p><small>השאלה תחזור עוד מעט.</small>` : 'קוראים אותה רגע, והשאלה תחזור עוד מעט.'}${OLD[cur.id] ? `<p class="old"><b>שימו לב</b>${esc(OLD[cur.id])} התשובה המסומנת היא זו שבמאגר הרשמי.</p>` : ''}</div><button class="big" id="nx">${over ? 'לקו הסיום' : 'ממשיכים'}</button>`;
  say(title + (ok ? '' : ': ' + cur.o[cur.c] + ' ' + (WHY[cur.id] ? WHY[cur.id][0] : '')));
  $('#nx').onclick = next; $('#nx').focus({ preventScroll: true }); $('#nx').scrollIntoView({ block: 'nearest' });
  if (!ok && S.auto) tell(cur, run);
}
function finish() {
  const r = S.round; S.round = null; save(); if (!r) return home();
  look('end'); drive(1); party(); const lv = L.level(S), up = lv.n > L.level(S, r.total).n;
  show(`<div class="cheer">${CAR(CARS[(lv.n - 1) % CARS.length])}</div><h1>${up ? 'הגעת לשלב ' + lv.n + '!' : 'הגעת!'}</h1>${up ? '<p>קיבלת רכב בצבע חדש.</p>' : ''}<p>${r.missed.length ? `${r.total === 1 ? 'השאלה מאחורייך' : r.total + ' שאלות מאחורייך'}. ${r.missed.length === 1 ? 'שאלה אחת שתיקנת תחזור מחר, כדי שתישאר בראש.' : r.missed.length + ' שאלות שתיקנת יחזרו מחר, כדי שיישארו בראש.'}` : r.total === 1 ? 'שאלה אחת, בלי טעות.' : `${r.total} מתוך ${r.total} בלי טעות אחת.`}</p>
  <p>זה מספיק להיום. אם בא לך עוד, הדרך פתוחה.</p><button class="big" id="again">עוד סבב</button><button class="link" id="fin">סיימתי להיום</button>`);
  $('#again').onclick = () => begin({}); $('#fin').onclick = home;
}

// ---- מבחן שלם ----
let tick = 0;
const left = () => S.exam.min ? Math.round((S.exam.t0 + S.exam.min * 6e4 - Date.now()) / 1000) : null;
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function examStart() {
  stop(); look('plain');
  show(`<div class="bar"><button class="x" id="out" aria-label="חזרה">✕</button></div><h1>מבחן שלם</h1>
  <p>30 שאלות מהמאגר הרשמי. כדי לעבור צריך 26 תשובות נכונות. את התוצאה וההסברים רואים רק בסוף, ואפשר לדלג ולחזור.</p>
  <label>שם התלמיד או התלמידה<input id="nm" maxlength="20" autocomplete="off" value="${esc(S.name)}"></label>
  <label>זמן<select id="mn"><option value="40">40 דקות, כמו במבחן</option><option value="60">60 דקות</option><option value="0">בלי שעון</option></select></label>
  <button class="big" id="ok">מתחילים</button><p id="note" class="note"></p>
  <small>השם והציון נשמרים רק במכשיר הזה. זה מבחן תרגול, לא מבחן רשמי.</small>`);
  $('#out').onclick = practice;
  $('#ok').onclick = () => { const n = $('#nm').value.trim(); if (!n) { say('צריך לכתוב שם, כדי שהציון יירשם עליו.', true); return $('#nm').focus(); } S.name = n; S.exam = L.exam(Q, n, +$('#mn').value, Date.now()); save(); examQ(); };
}
function examQ() {
  stop(); clearInterval(tick); const e = S.exam; if (!e) return home(); if (e.min && left() <= 0) return examEnd(true);
  const i = e.at; cur = byId[e.ids[i]]; ord = e.ord[i]; look(''); drive(i / 29);
  show(`<div class="bar"><button class="x" id="out" aria-label="חזרה, המבחן נשמר">✕</button><span>${e.min ? '<b id="clk" role="timer"></b> · ' : ''}${i + 1} מתוך 30</span></div>
  ${cur.i ? `<button class="pic" aria-label="הגדלת התמונה"><img src="img/${cur.i}" alt="התמונה של השאלה"></button>` : ''}
  <div class="top"><h2>${hot(cur.q)}</h2><button class="say" aria-label="הקראת השאלה או עצירת ההקראה">${EAR}</button></div>
  <div id="opts">${ord.map((o, k) => `<button class="o${e.ans[i] === o ? ' sel' : ''}" id="o${k}" aria-pressed="${e.ans[i] === o}"><i>${'אבגד'[k]}</i><span>${hot(cur.o[o])}</span></button>`).join('')}</div><small id="note"></small>
  <div class="two"><button class="second" id="pv" ${i ? '' : 'disabled'}>הקודמת</button><button class="big" id="nx">${i < 29 ? 'הבאה' : 'לסיום'}</button></div>
  <div class="grid30" role="group" aria-label="מעבר לשאלה">${e.ids.map((_, k) => `<button data-k="${k}" class="${e.ans[k] !== null ? 'has' : ''}${k === i ? ' now' : ''}" aria-label="שאלה ${k + 1}${e.ans[k] !== null ? ', נענתה' : ''}">${k + 1}</button>`).join('')}</div>
  <button class="link" id="fin">לסיים ולקבל ציון</button>`);
  const to = k => { e.at = k; save(); examQ(); };
  $('#out').onclick = () => { clearInterval(tick); practice(); };
  $('.say').onclick = () => $('.say').classList.contains('on') ? stop() : read(true);
  if (cur.i) { $('.pic').onclick = v => v.currentTarget.classList.toggle('zoom'); $('.pic img').onerror = () => { $('#note').textContent = 'התמונה לא נטענה. כדאי לבדוק את החיבור לאינטרנט.'; }; }
  ord.forEach((o, k) => $('#o' + k).onclick = () => { e.ans[i] = o; save(); document.querySelectorAll('.o').forEach((b, j) => { b.classList.toggle('sel', j === k); b.setAttribute('aria-pressed', j === k); }); document.querySelector(`.grid30 [data-k="${i}"]`).classList.add('has'); });
  $('#pv').onclick = () => to(i - 1); $('#nx').onclick = () => i < 29 ? to(i + 1) : ask(); $('#fin').onclick = ask;
  document.querySelectorAll('.grid30 button').forEach(b => b.onclick = () => to(+b.dataset.k));
  function ask() {
    const n = e.ans.filter(a => a === null).length; stop(); clearInterval(tick);
    show(`<h1>לסיים את המבחן?</h1><p>${n === 0 ? 'ענית על כל השאלות.' : n === 1 ? 'נשארה שאלה אחת בלי תשובה. היא תיחשב טעות.' : `נשארו ${n} שאלות בלי תשובה. הן ייחשבו טעות.`}</p><button class="big" id="ok">כן, לציון</button><button class="second" id="no">חזרה למבחן</button>`);
    $('#ok').onclick = () => examEnd(false); $('#no').onclick = () => { if (n) e.at = e.ans.indexOf(null); examQ(); };
  }
  if (e.min) { const f = () => { if (!$('#clk')) return clearInterval(tick); const s = left(); if (s <= 0) return examEnd(true); $('#clk').textContent = mmss(s); }; tick = setInterval(f, 1000); f(); }
  if (S.auto) read();
}
function examEnd(late) {
  stop(); clearInterval(tick); const r = L.grade(Q, S, late && S.exam.min ? Math.min(Date.now(), S.exam.t0 + S.exam.min * 6e4) : Date.now()); save();
  look('end'); drive(1); if (r.pass) party(); const line = `${r.who}: ${r.ok} מתוך ${r.of} במבחן תרגול בתיאוריה, ${new Date(r.t).toLocaleDateString('he-IL')}`;
  show(`<h1>${r.pass ? 'עברת!' : 'עוד קצת וזה שם'}</h1>${late ? '<p>הזמן נגמר, אז המבחן נסגר.</p>' : ''}
  <div class="score ${r.pass ? 'yes' : ''}"><b>${r.ok}</b><span>מתוך ${r.of}<br>${r.who ? esc(r.who) + ', ' : ''}${mmss(r.sec)} דקות</span></div>
  <p>${r.pass ? 'צריך 26 כדי לעבור, ויש לך את זה.' : `צריך 26 כדי לעבור. ${r.wrong.length} השאלות שטעית בהן מחכות בתרגול הטעויות.`}</p>
  <button class="second" id="shr">שליחת הציון למורה</button><p id="note" class="note"></p>
  ${r.wrong.length ? `<h2>מה כדאי לראות שוב</h2>${r.wrong.map(([id, a]) => { const q = byId[id]; return `<details><summary>${esc(q.q)}</summary>${q.i ? `<img loading="lazy" src="img/${q.i}" alt="התמונה של השאלה">` : ''}<p class="mine2">${a === null ? 'לא ענית על השאלה.' : 'ענית: ' + esc(q.o[a])}</p><p class="right">נכון: ${esc(q.o[q.c])}</p>${WHY[id] ? `<p>${esc(WHY[id][0])}</p>` : ''}${OLD[id] ? `<p class="old"><b>שימו לב</b>${esc(OLD[id])} התשובה המסומנת היא זו שבמאגר הרשמי.</p>` : ''}</details>`; }).join('')}` : ''}
  <button class="big" id="hm">חזרה להתחלה</button>`);
  $('#hm').onclick = home; $('#shr').onclick = () => send(line);
}
async function send(t) {
  if (navigator.share) { try { return await navigator.share({ text: t }); } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(t); say('הציון הועתק. אפשר להדביק אותו בהודעה למורה.', true); } catch { say(t, true); }
}
// ---- טבלת ציונים: כל המבחנים שנעשו במכשיר הזה ----
function scores() {
  stop(); look('plain'); const R = S.scores.slice().reverse(), names = [...new Set(R.map(r => r.who))].sort((a, b) => a.localeCompare(b, 'he'));
  show(`<div class="bar"><button class="x" id="out" aria-label="חזרה">✕</button></div><h1>ציונים</h1>
  ${R.length ? `<h2>סיכום לפי תלמיד</h2><div class="tb"><table><thead><tr><th>שם</th><th>מבחנים</th><th>הכי גבוה</th><th>ממוצע</th></tr></thead><tbody>${names.map(n => { const a = R.filter(r => r.who === n).map(r => r.ok); return `<tr><th scope="row">${esc(n || 'בלי שם')}</th><td>${a.length}</td><td>${Math.max(...a)}</td><td>${(a.reduce((x, y) => x + y) / a.length).toFixed(1)}</td></tr>`; }).join('')}</tbody></table></div>
  <h2>כל המבחנים</h2><div class="tb"><table><thead><tr><th>שם</th><th>ציון</th><th>תוצאה</th><th>תאריך</th></tr></thead><tbody>${R.map(r => `<tr><th scope="row">${esc(r.who || 'בלי שם')}</th><td>${r.ok}/${r.of}</td><td>${r.ok >= L.EXAM.pass ? 'עבר/ה' : 'עוד לא'}</td><td>${new Date(r.t).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' })}</td></tr>`).join('')}</tbody></table></div>
  <button class="second" id="csv">שמירה כקובץ לאקסל</button>` : '<p>עוד לא נעשה כאן מבחן שלם. אחרי המבחן הראשון הציון יופיע כאן.</p>'}
  <p id="note" class="note"></p><small>הטבלה כוללת רק מבחנים שנעשו במכשיר ובדפדפן האלה.</small>`);
  $('#out').onclick = progress;
  if (R.length) $('#csv').onclick = () => { const c = t => '"' + String(t).replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""') + '"'; down('\ufeff' + [['שם', 'נכונות', 'מתוך', 'עבר/ה', 'תאריך', 'משך בדקות'], ...R.map(r => [r.who, r.ok, r.of, r.ok >= L.EXAM.pass ? 'כן' : 'לא', new Date(r.t).toLocaleString('he-IL'), (r.sec / 60).toFixed(1)])].map(x => x.map(c).join(',')).join('\r\n'), 'text/csv', 'theory-scores.csv'); say('הקובץ נשמר בהורדות.', true); };
}
function down(t, type, name) { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([t], { type })); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }

// ---- הגדרות וגיבוי ----
function settings() {
  stop(); look('tab', 'settings');
  show(`<h1>הגדרות</h1>
  <label>איך קוראים לך?<input id="nm" maxlength="20" autocomplete="off" value="${esc(S.name)}"></label>
  <label>הקראה<select id="au"><option value="1">מתחילה לבד בכל שאלה</option><option value="">רק כשלוחצים על הרמקול</option></select></label>
  <label>מהירות ההקראה<select id="sp"><option value="1">רגילה</option><option value="1.25">מהירה</option><option value="1.5">מהירה מאוד</option></select></label>
  <small>כדי לשמוע מוזיקה תוך כדי תרגול, בוחרים הקראה רק בלחיצה.</small>
  <button class="big" id="ok">שמירה</button>
  <h2>גיבוי</h2><p>ההתקדמות נשמרת רק במכשיר הזה. קובץ גיבוי מאפשר להעביר אותה למכשיר אחר.</p>
  <button class="second" id="bk">שמירת קובץ גיבוי</button><button class="second" id="rs">טעינת קובץ גיבוי</button><input type="file" id="fl" accept=".json,application/json" hidden>
  <p id="note" class="note"></p>
  <small>השאלות, התשובות והתמונות: המאגר הרשמי של משרד התחבורה, data.gov.il, ברישיון CC BY. שתי שאלות הושמטו כי התמונה שלהן חסרה במאגר. השאלות תחת "החינוך התעבורתי": מאגר משרד החינוך, 2020. ההסברים אחרי טעות והערות "החוק השתנה" נכתבו בעזרת בינה מלאכותית ואינם חלק מהמאגרים הרשמיים. האפליקציה אינה אתר רשמי.</small>`);
  $('#au').value = S.auto ? '1' : ''; $('#sp').value = String(S.speed);
  $('#ok').onclick = () => { S.name = $('#nm').value.trim(); S.auto = !!$('#au').value; S.speed = +$('#sp').value; save(); home(); };
  $('#bk').onclick = () => { down(JSON.stringify(S), 'application/json', 'theory-backup.json'); say('קובץ הגיבוי נשמר בהורדות.', true); };
  $('#rs').onclick = () => $('#fl').click();
  $('#fl').onchange = async e => {
    const f = e.target.files[0]; if (!f) return; const p = L.load(await f.text(), Q); e.target.value = '';
    if (!p) return say('זה לא קובץ גיבוי של האפליקציה. לא שיניתי כלום.', true);
    if ((Object.keys(S.q).length || S.scores.length) && !confirm('הגיבוי יחליף את ההתקדמות שיש עכשיו במכשיר. להמשיך?')) return;
    S = p; save(); home();
  };
}
addEventListener('resize', () => drive(at));
const TABS = { home, practice, progress, settings };
document.querySelectorAll('#nav button').forEach(b => b.onclick = () => TABS[b.dataset.t]());
addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
home();
}
