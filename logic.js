// הלוגיקה של הלמידה, בלי שום קשר למסך — כך אפשר לבדוק אותה לבד.
// לכל שאלה שנענתה נשמרת "קופסה" (b): 0 = טעות שעוד לא תוקנה, 4 = יושבת טוב בראש. d = היום שבו היא חוזרת.
(function (root) {
  const GAP = [0, 1, 7, 21, 60];                 // כמה ימים עד שהשאלה חוזרת, לפי הקופסה
  const day = (t = new Date()) => Math.floor((t - t.getTimezoneOffset() * 6e4) / 864e5);   // מספר היום לפי השעון המקומי
  const fresh = () => ({ v: 1, name: '', auto: true, speed: 1, q: {}, days: {}, round: null, exam: null, scores: [] });

  function shuffle(a, rnd = Math.random) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // סדר התשובות מתחלף בכל פעם, כדי שלא יזכרו "התשובה השנייה". "כל התשובות נכונות" נשארת אחרונה.
  function order(q, rnd) {
    const last = q.o.findIndex(t => /^כל התשובות/.test(t));
    const o = shuffle([0, 1, 2, 3].filter(i => i !== last), rnd);
    return last < 0 ? o : [...o, last];
  }
  const mistakes = (Q, s) => Q.filter(q => s.q[q.id] && s.q[q.id].b <= 1);

  // בונה סבב: קודם חזרות שהגיע זמנן (עד 3 מתוך 5), אחר כך חדשות, ואם נגמרו — מה שהכי קרוב לחזור.
  function build(Q, s, { mode = 'daily', topic = null, unit = null, extra = false, size = 5, today = day(), rnd = Math.random } = {}) {
    if (mode === 'mistakes') return shuffle(mistakes(Q, s), rnd).sort((a, b) => s.q[a.id].b - s.q[b.id].b).slice(0, size).map(q => q.id);
    // שאלות משרד החינוך (x) נפתחות רק מהכפתור שלהן; בסבב הרגיל הן מופיעות רק כחזרה על שאלה שכבר נענתה
    const P = unit ? Q.filter(q => unit.includes(q.id)) : extra ? Q.filter(q => q.x) : topic ? Q.filter(q => q.t === topic && !q.x) : Q.filter(q => !q.x || s.q[q.id]);
    const seen = P.filter(q => s.q[q.id]).sort((a, b) => s.q[a.id].d - s.q[b.id].d || s.q[a.id].b - s.q[b.id].b);
    const due = seen.filter(q => s.q[q.id].d <= today), later = seen.filter(q => s.q[q.id].d > today);
    const isNew = shuffle(P.filter(q => !s.q[q.id]), rnd);
    const pick = due.slice(0, Math.max(3, size - isNew.length)).slice(0, size);
    pick.push(...isNew.slice(0, size - pick.length));
    pick.push(...later.slice(0, size - pick.length));
    return shuffle(pick, rnd).map(q => q.id);
  }
  const start = ids => ({ queue: ids.slice(), total: ids.length, done: 0, missed: [] });

  // תשובה על השאלה הראשונה בתור. מעדכן את המצב ומחזיר אם צדקו.
  function answer(s, ok, today = day()) {
    const r = s.round, id = r.queue.shift(), old = s.q[id];
    const x = s.q[id] = old ? { ...old } : { b: 0, d: today, n: 0, w: 0 };
    x.n++;
    if (!ok) {
      x.w++; x.b = 0; x.d = today;
      if (!r.missed.includes(id)) r.missed.push(id);
      r.queue.splice(Math.min(3, r.queue.length), 0, id);        // חוזרת אחרי 3 שאלות, או בסוף הסבב
    } else {
      if (!old) x.b = 4;                                         // ידעו מיד: לא חופרים
      else if (old.b === 0) x.b = 1;                             // תוקנה טעות: מחר שוב
      else if (old.d <= today) x.b = Math.min(4, old.b + 1);     // חזרה בזמן: מתקדמים
      x.d = old && old.b > 0 && old.d > today ? old.d : today + GAP[x.b];   // תרגול מוקדם לא דוחה את החזרה
      r.done++;
      s.days[today] = (s.days[today] || 0) + 1;
    }
    return ok;
  }
  // ---- מבחן שלם: 30 שאלות מהמאגר הרשמי, 26 נכונות כדי לעבור ----
  const EXAM = { size: 30, pass: 26, min: 40 };
  const exam = (Q, who, min, now, rnd) => { const ids = shuffle(Q.filter(q => !q.x), rnd).slice(0, EXAM.size), by = Object.fromEntries(Q.map(q => [q.id, q])); return { ids: ids.map(q => q.id), ord: ids.map(q => order(by[q.id], rnd)), ans: ids.map(() => null), at: 0, who, min, t0: now }; };
  // בודק את המבחן, שומר ציון, ומכניס טעויות לתרגול. ans הוא מספר התשובה המקורי במאגר
  function grade(Q, s, now, today = day()) {
    const e = s.exam, by = Object.fromEntries(Q.map(q => [q.id, q])), wrong = [];
    e.ids.forEach((id, i) => { if (e.ans[i] === by[id].c) return; wrong.push([id, e.ans[i]]); const x = s.q[id] || { n: 0, w: 0 }; s.q[id] = { b: 0, d: today, n: x.n + 1, w: x.w + 1 }; });
    const r = { who: e.who, t: now, ok: e.ids.length - wrong.length, of: e.ids.length, sec: Math.max(0, Math.round((now - e.t0) / 1000)), min: e.min };
    s.scores.push(r); s.scores = s.scores.slice(-300); s.exam = null; s.days[today] = (s.days[today] || 0) + e.ans.filter(a => a !== null).length;
    return { ...r, pass: r.ok >= EXAM.pass, wrong };
  }
  // המסלול: כל נושא מחולק ליחידות קטנות. seen = כמה כבר נענו, known = כמה יושבות בראש
  const UNIT = 20, LEVEL = 50;
  function units(Q, s, topic) {
    const P = Q.filter(q => q.t === topic && !q.x), n = Math.max(1, Math.round(P.length / UNIT)), out = [];
    for (let i = 0; i < n; i++) { const u = P.slice(Math.round(i * P.length / n), Math.round((i + 1) * P.length / n)); out.push({ ids: u.map(q => q.id), of: u.length, seen: u.filter(q => s.q[q.id]).length, known: known(u, s) }); }
    return out;
  }
  // נקודות: 10 לכל תשובה נכונה. אף פעם לא יורדות
  function level(s, minus = 0) { const n = Math.max(0, Object.values(s.days).reduce((a, b) => a + b, 0) - minus); return { n: Math.floor(n / LEVEL) + 1, pts: n * 10, part: n % LEVEL / LEVEL, left: (LEVEL - n % LEVEL) * 10 }; }
  const known = (Q, s) => Q.filter(q => s.q[q.id] && s.q[q.id].b >= 2).length;
  const week = (s, today = day()) => Array.from({ length: 7 }, (_, i) => ({ day: today - 6 + i, n: s.days[today - 6 + i] || 0 }));
  // קורא מצב שמור או גיבוי; מחזיר null אם הקובץ לא שלנו
  function load(text, Q) {
    let p; try { p = JSON.parse(text); } catch { return null; }
    if (!p || p.v !== 1 || typeof p.q !== 'object' || !p.q || typeof p.days !== 'object' || !p.days) return null;
    const s = fresh(), ids = new Set(Q.map(q => q.id)), num = v => Number.isFinite(v) && v >= 0;
    s.name = String(p.name || '').slice(0, 20); s.auto = p.auto !== false; s.speed = [1, 1.25, 1.5].includes(p.speed) ? p.speed : 1;
    for (const [k, x] of Object.entries(p.q)) if (ids.has(k) && x && num(x.b) && x.b <= 4 && num(x.d)) s.q[k] = { b: Math.floor(x.b), d: x.d, n: +x.n || 0, w: +x.w || 0 };
    for (const [k, n] of Object.entries(p.days)) if (/^\d+$/.test(k) && num(n)) s.days[k] = n;
    const r = p.round;
    if (r && Array.isArray(r.queue) && r.queue.length && r.queue.every(i => ids.has(i)) && num(r.done) && num(r.total))
      s.round = { queue: r.queue, total: r.total, done: r.done, missed: Array.isArray(r.missed) ? r.missed.filter(i => ids.has(i)) : [] };
    const e = p.exam, n4 = o => Array.isArray(o) && o.length === 4 && [0, 1, 2, 3].every(i => o.includes(i));
    if (e && Array.isArray(e.ids) && e.ids.length === EXAM.size && e.ids.every(i => ids.has(i)) && Array.isArray(e.ord) && e.ord.length === EXAM.size && e.ord.every(n4) && Array.isArray(e.ans) && e.ans.length === EXAM.size && e.ans.every(a => a === null || [0, 1, 2, 3].includes(a)) && num(e.t0) && num(e.min))
      s.exam = { ids: e.ids, ord: e.ord, ans: e.ans, at: num(e.at) && e.at < EXAM.size ? Math.floor(e.at) : 0, who: String(e.who || '').slice(0, 20), min: e.min, t0: e.t0 };
    if (Array.isArray(p.scores)) s.scores = p.scores.filter(r => r && num(r.t) && num(r.ok) && num(r.of) && r.of > 0 && r.ok <= r.of).slice(-300).map(r => ({ who: String(r.who || '').slice(0, 20), t: r.t, ok: r.ok, of: r.of, sec: num(r.sec) ? r.sec : 0, min: num(r.min) ? r.min : 0 }));
    return s;
  }
  root.Logic = { GAP, EXAM, exam, grade, day, fresh, shuffle, order, mistakes, build, start, answer, known, units, level, week, load };
})(typeof window === 'undefined' ? globalThis : window);
