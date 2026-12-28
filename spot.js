// "איפה התמרור?": סרט נהיגה אמיתי, לוחצים על תמרורים, והסרט עוצר לשאלה קצרה.
// המיקומים והזמנים ב-spots.js (נבנה בכלי build_film.py). כאן: החישוב, השאלות והמסך.
(function () {
  const G = typeof window === 'undefined' ? globalThis : window, W = 1280, H = 720;

  // ---- חישוב: איפה כל תמרור נמצא בכל רגע ----
  function at(K, t, slack = 0) {
    const a = K[0], z = K[K.length - 1]; if (t < a[0] - slack || t > z[0] + slack) return null;
    if (t <= a[0]) return a.slice(1); if (t >= z[0]) return z.slice(1);
    for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const p = K[i - 1], q = K[i], f = (t - p[0]) / (q[0] - p[0]); return [1, 2, 3, 4].map(j => p[j] + (q[j] - p[j]) * f); }
  }
  // התמרור שנלחץ, או null. min: חצי גודל מינימלי של אזור הלחיצה, ביחידות של הסרט
  function hit(signs, t, x, y, min, slack = .35) {
    let best = null;
    for (const s of signs) for (const K of s.r) {
      const b = at(K, t, slack); if (!b) continue;
      const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, hw = Math.max(min, (b[2] - b[0]) * .75), hh = Math.max(min, (b[3] - b[1]) * .75);
      if (Math.abs(x - cx) <= hw && Math.abs(y - cy) <= hh) { const d = Math.hypot(x - cx, y - cy); if (!best || d < best.d) best = { s, b, d, t: Math.min(K[K.length - 1][0], Math.max(K[0][0], t)) }; }
    }
    return best;
  }

  // ---- השאלות. התשובה הראשונה היא הנכונה, והסדר מתערבב על המסך ----
  const Q = {
    speed: n => [['מה המהירות הכי גבוהה שמותר לנסוע כאן?', [`${n} קמ"ש`, `${n + 10} קמ"ש`, `${n - 20} קמ"ש`], `המספר הוא הגבול. אסור לנסוע מהר יותר מ-${n} קמ"ש.`],
      ['עד איפה ההגבלה הזאת תקפה?', ['עד הצומת הקרוב, או עד תמרור שמשנה או מבטל אותה', 'עד הרמזור הקרוב, אם האור בו ירוק', 'רק ליד התמרור עצמו'], 'ההגבלה נמשכת עד הצומת הקרוב, או עד תמרור אחר שמשנה או מבטל אותה.']],
    work: () => [['מה התמרור אומר?', ['עבודות בדרך', 'כביש משובש', 'אבנים מתדרדרות'], 'האיש עם האת אומר: עובדים כאן על הכביש.'],
      ['מה עושים כשרואים אותו?', ['מאטים ומצייתים לעובדים ולתמרורים באתר', 'עוברים מהר, כדי לא להפריע לעובדים', 'עוצרים ומחכים לאישור'], 'מאטים, ומצייתים להוראות של העובדים ולכל התמרורים באתר.']],
    narrow: () => [['מה קורה בהמשך הכביש?', ['הכביש הולך וצר מצד ימין', 'מתחיל עוד נתיב מימין', 'יש פנייה חדה ימינה'], 'הקו הימני בציור מתקרב לשמאלי: הכביש נעשה צר מצד ימין.']],
    merge: () => [['דרך צדדית מתמזגת מימין. מי נותן זכות קדימה?', ['מי שמצטרף מימין נותן לך', 'את או אתה נותנים למי שמצטרף', 'מי שנוסע לאט יותר'], 'החץ העבה הוא הדרך שלך. מי שמצטרף מימין צריך לתת לך זכות קדימה.'],
      ['מה התמרור מראה?', ['דרך צדדית שמתמזגת מימין', 'צומת עם רמזור', 'פנייה ימינה שמותר לפנות בה'], 'הקו הדק הוא דרך צדדית שמתמזגת מימין. אסור לפנות אליה.']],
    height: n => [['לאיזה רכב אסור להיכנס?', [`לרכב שגובהו עם המטען יותר מ-${n} מטר`, `לרכב שאורכו יותר מ-${n} מטר`, `לרכב ששוקל יותר מ-${n} טון`], `המשולשים מעל ומתחת למספר מסמנים גובה. אסור לעבור עם רכב גבוה מ-${n} מטר, כולל המטען.`],
      ['גובה של משאית עם המטען: 5 מטר. מותר לה לעבור מתחת?', [`לא, היא גבוהה מ-${n} מטר`, 'כן, אם נוסעים לאט', 'כן, אבל רק ביום'], `המטען נחשב חלק מהגובה. 5 מטר זה יותר מ-${n}, אז אסור.`]],
    both: () => [['מאיזה צד מותר לעבור את המקום המסומן?', ['מימין או משמאל', 'רק מימין', 'רק משמאל'], 'שני חצים לשני הצדדים: מותר לעבור מימין או משמאל.']],
    right: () => [['מאיזה צד עוברים את המקום המסומן?', ['רק מימין', 'רק משמאל', 'מימין או משמאל'], 'החץ פונה למטה וימינה, ומראה את הצד שבו עוברים.']],
    lane: () => [['מה קורה לנתיבים בהמשך?', ['מספר הנתיבים קטן', 'מספר הנתיבים גדל', 'הכביש נעשה דו-סטרי'], 'שני קווים נעשים לחץ אחד: יש פחות נתיבים, ומתכוננים להשתלב.']],
    bay: () => [['מה התמרור מראה?', ['מפרץ בצד ימין של הכביש', 'פנייה ימינה', 'נתיב לאוטובוסים'], 'הקו הימני יוצא החוצה וחוזר. כך מציירים מפרץ בצד הכביש.']],
    dirUp: () => [['מה מספר השלט הזה?', ['לאן מוביל כל נתיב', 'באיזה נתיב אסור לנסוע', 'מה המהירות בכל נתיב'], 'השלט תלוי מעל הנתיבים, והחצים מראים איזה נתיב מוביל לכל יעד. כדאי לבחור נתיב מוקדם.']],
    dirSide: () => [['מה מספר השלט הזה?', ['לאן מגיעים בפנייה ימינה', 'שחייבים לפנות ימינה', 'שהפנייה ימינה סגורה'], 'זה שלט הכוונה. החץ מראה את הדרך ליעד, ולא מחייב לפנות.']],
    closed: () => [['למי מותר להיכנס למקום שהתמרור סוגר?', ['לאף רכב, משני הכיוונים', 'רק לאופנועים', 'רק למי שבא מהכיוון הנגדי'], 'עיגול ריק עם מסגרת אדומה: סגור לכל רכב, בשני הכיוונים. כאן הוא סוגר את השטח שבצד, ולא את הכביש שלנו.']],
    nopark: () => [['מה אסור כאן?', ['לחנות', 'לפנות ימינה', 'לעקוף'], 'עיגול כחול עם פס אדום אחד: אסור לחנות בצד הזה של הדרך.']],
    uturn: () => [['מה אסור כאן?', ['פניית פרסה שמאלה', 'פנייה ימינה', 'נסיעה ישר'], 'החץ מסתובב לאחור ועליו פס אדום: אסור לעשות פניית פרסה.']],
    lanes: () => [['התמרור כתום. מה זה מספר?', ['שיש כאן אתר עבודה', 'שמתחילה דרך מהירה', 'שיש תחנת דלק'], 'תמרורים כאלה מוצבים רק באתרי עבודה. כאן הם מראים שהנתיבים זזים ושהדרך נעשית צרה.']],
    noped: () => [['למי אסור להיכנס לדרך הזאת?', ['להולכי רגל, לאופניים ולבעלי חיים', 'לכל כלי הרכב', 'רק למשאיות'], 'שלושה ציורים בעיגול אחד: האיסור חל על כל מי שמצויר בו.']]
  };
  const NAME = { speed: n => 'מהירות מותרת: ' + n, work: 'עבודות בדרך', narrow: 'הכביש הולך וצר', merge: 'התמזגות מימין', height: n => `הגבלת גובה: ${n} מטר`, both: 'לעבור מימין או משמאל', right: 'לעבור מימין', lane: 'פחות נתיבים', bay: 'מפרץ בצד הדרך', dirUp: 'שלט מעל הנתיבים', dirSide: 'שלט הכוונה', closed: 'סגור לכל רכב', nopark: 'אסור לחנות', uturn: 'אסורה פניית פרסה', lanes: 'שינוי נתיבים באתר עבודה', noped: 'אסור להולכי רגל, אופניים ובעלי חיים' };
  const NUM = { s70a: 70, s80: 80, s50: 50, s70b: 70, s70c: 70, e50: 50, s70d: 70, s70e: 70, h44: 4.4, h48a: 4.8, h48b: 4.8 };
  const SECOND = ['s80', 's70b', 'e50', 's70e', 'work3', 'merge2', 'merge4', 'h48a', 'h48b'], KIND = { dir1: 'dirUp', dir2: 'dirSide' };
  const kind = s => KIND[s.id] || s.k, name = s => { const v = NAME[kind(s)]; return typeof v === 'function' ? v(NUM[s.id]) : v; };
  const quiz = s => { const L = Q[kind(s)](NUM[s.id]); return L[SECOND.includes(s.id) ? 1 : 0]; };
  const TITLES = ['נכנסים לעיר', 'מתחת לגשרים', 'רחוב עם רמזורים', 'אתר עבודות', 'הדרך הביתה'];
  const Spot = { at, hit, quiz, name, TITLES, W, H }; G.Spot = Spot;
  if (typeof document === 'undefined') return;

  // ---- המסך ----
  const KEY = 'theory-signs', D = G.SPOTS, $ = s => document.querySelector(s);
  let A, mem = {}; try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  mem.best ??= {}; const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch {} };
  const TOTAL = D.reduce((n, d) => n + d.signs.length, 0), found = () => D.reduce((n, d, i) => n + Math.min(mem.best[i] || 0, d.signs.length), 0);
  const CREDIT = '<small>הסרט: ערוץ NORA, <a href="https://www.youtube.com/watch?v=xtavxdaY86k" target="_blank" rel="noopener" dir="ltr">4k view of driving in beautiful TELAVIV city</a>, ברישיון <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener" dir="ltr">Creative Commons Attribution</a>. קיצרנו, הקטנו וטשטשנו לוחיות רישוי.</small>';
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>', STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';

  const LOUD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9z"/><path d="M15.500 8.500a5 5 0 010 7M18 6a8.500 8.500 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', MUTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9z"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  let halt = null;                                              // כשעוברים לחלון אחר, הסרט מחכה
  document.addEventListener('visibilitychange', () => { if (document.hidden && halt) halt(); });

  function menu(api) {
    A = api; A.stop(); document.body.className = 'road';
    A.show(`<div class="bar"><button class="x" id="out" aria-label="חזרה">✕</button></div><h1>איפה התמרור?</h1><p>סרט נהיגה אמיתי. לוחצים על כל תמרור שרואים, והסרט מחכה לשאלה קצרה.</p>
    <div class="jobs">${D.map((d, i) => { const b = mem.best[i]; return `<button class="job" data-i="${i}"><b>${b === d.signs.length ? '✓' : i + 1}</b><span>${TITLES[i]}<small>${b === undefined ? `${d.signs.length} תמרורים, ${Math.round(d.len)} שניות` : `מצאת ${b} מתוך ${d.signs.length}`}</small></span></button>`; }).join('')}</div>
    <p class="tip">בטלפון כדאי לסובב את המסך לרוחב.</p>${CREDIT}`);
    $('#out').onclick = A.home; document.querySelectorAll('.job').forEach(b => b.onclick = () => play(+b.dataset.i));
  }

  function play(n) {
    const d = D[n], got = new Map(); let url = null, busy = true, on = false, over = false, note = 0, cross = null;
    A.stop(); document.body.className = 'road film';
    A.show(`<div class="bar"><button class="x" id="out" aria-label="לכל הנסיעות">✕</button><h2 id="cnt"></h2><button class="pace" id="snd"></button><button class="pace" id="pace"></button></div>
    <div class="cine"><div id="scr" tabindex="0" role="application" aria-label="סרט נהיגה. לחיצה על תמרור עוצרת את הסרט. במקלדת: חצים מזיזים סמן, Enter בוחר, רווח עוצר וממשיך."><video id="vid" playsinline preload="auto" disablepictureinpicture></video><div id="mark" hidden></div><div id="aim" hidden></div><button id="start" disabled>טוענים את הסרט…</button><i id="time"></i></div>
    <div id="side"><p id="hint">לוחצים על כל תמרור שרואים.</p><button class="second" id="hold" disabled>${STOP}<span>עצירה</span></button></div></div>`);
    const v = $('#vid'), scr = $('#scr'), mark = $('#mark'), aim = $('#aim'), side = $('#side'), alive = () => v.isConnected;
    const sound = () => { v.muted = !!mem.mute; v.volume = .6; const b = $('#snd'); b.innerHTML = mem.mute ? MUTE : LOUD; b.setAttribute('aria-label', mem.mute ? 'להפעיל את הקול של הסרט' : 'להשתיק את הסרט'); };
    sound(); $('#snd').onclick = () => { mem.mute = !mem.mute; keep(); sound(); };
    const count = () => { $('#cnt').textContent = `נמצאו ${got.size} מתוך ${d.signs.length}`; };
    const pace = () => { v.playbackRate = v.defaultPlaybackRate = mem.fast ? 1 : .6; $('#pace').textContent = mem.fast ? 'קצב: רגיל' : 'קצב: רגוע'; };
    const idle = side.innerHTML;
    const leave = () => { v.pause(); if (url) URL.revokeObjectURL(url); url = null; };
    const holdUi = () => { const h = $('#hold'); if (h) { h.disabled = busy; h.innerHTML = on ? STOP + '<span>עצירה</span>' : PLAY + '<span>ממשיכים</span>'; h.onclick = toggle; } };
    const go = () => { if (!alive() || over) return; on = true; busy = false; holdUi(); v.play().catch(() => { on = false; holdUi(); }); };
    const toggle = () => { if (busy) return; if (on) { on = false; v.pause(); holdUi(); } else go(); };
    halt = () => { if (on) toggle(); };
    const hint = t => { const h = $('#hint'); if (!h) return; h.textContent = t; clearTimeout(note); note = setTimeout(() => { if (h.isConnected) h.textContent = 'לוחצים על כל תמרור שרואים.'; }, 1800); };
    count(); pace();
    $('#pace').onclick = () => { mem.fast = !mem.fast; keep(); pace(); };
    $('#out').onclick = () => { leave(); menu(A); };

    // טוענים את כל הקטע לזיכרון: כך זה עובד בכל שרת, והסרט לא נתקע באמצע
    async function load() {
      const s = $('#start'); s.disabled = true; s.textContent = 'טוענים את הסרט…';
      try {
        const r = await fetch(`film/d${n + 1}.mp4?s=1`); if (!r.ok) throw 0; const b = await r.blob(); if (!alive()) return;
        url = URL.createObjectURL(b); v.src = url;
        await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = no; v.load(); }); if (!alive()) return leave();
        pace(); s.disabled = false; s.innerHTML = PLAY + 'יוצאים לדרך'; s.onclick = () => { s.remove(); scr.focus({ preventScroll: true }); go(); }; s.focus({ preventScroll: true });
      } catch { if (!alive()) return; s.disabled = false; s.textContent = 'הסרט לא נטען. לנסות שוב'; s.onclick = load; }
    }
    load();

    const ring = b => { const w = Math.max(b[2] - b[0], b[3] - b[1]) * 1.5 + 16; mark.hidden = false; mark.style.cssText = `left:${(b[0] + b[2]) / 2 / W * 100}%;top:${(b[1] + b[3]) / 2 / H * 100}%;width:${w / W * 100}%`; };
    function tap(x, y) {                                         // x, y ביחידות של הסרט
      if (busy || over) return; const now = v.currentTime, h = hit(d.signs, now, x, y, 24 * W / scr.clientWidth);
      if (!h) return hint('כאן לא סימנו תמרור. ממשיכים לחפש.');
      if (got.has(h.s.id)) return hint('את התמרור הזה כבר מצאת.');
      busy = true; on = false; v.pause(); v.currentTime = h.t; /* חוזרים לתמונה שעליה לחצו, כדי שהעיגול יישב על התמרור */ got.set(h.s.id, false); count(); ring(h.b); aim.hidden = true; ask(h.s);
    }
    scr.onpointerdown = e => { if (!e.isPrimary || e.button || e.target.closest('button')) return; const r = scr.getBoundingClientRect(); cross = null; aim.hidden = true; tap((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H); };
    scr.onkeydown = e => {
      if (e.target !== scr) return; const go4 = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (go4) { cross = cross || [W / 2, H / 2]; cross = [Math.min(W, Math.max(0, cross[0] + go4[0] * 40)), Math.min(H, Math.max(0, cross[1] + go4[1] * 40))]; aim.hidden = false; aim.style.cssText = `left:${cross[0] / W * 100}%;top:${cross[1] / H * 100}%`; }
      else if (e.key === 'Enter') { if (cross) tap(...cross); } else if (e.key === ' ') toggle(); else return;
      e.preventDefault();
    };
    function ask(s) {
      const [q, o, why] = quiz(s), ord = [0, 1, 2]; for (let i = 2; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [ord[i], ord[j]] = [ord[j], ord[i]]; }
      side.innerHTML = `<h2 id="sq" tabindex="-1"><span class="right">מצאת!</span> ${q}</h2><div id="opts">${ord.map((k, i) => `<button class="o" data-k="${k}"><i>${'אבג'[i]}</i><span>${o[k]}</span></button>`).join('')}</div><div id="after"></div>`;
      A.say('מצאת תמרור. ' + q); $('#sq').focus({ preventScroll: true });
      side.querySelectorAll('.o').forEach(b => b.onclick = () => {
        const ok = b.dataset.k === '0'; got.set(s.id, ok); side.querySelectorAll('.o').forEach(c => { c.disabled = true; if (c.dataset.k === '0') { c.classList.add('ok'); c.querySelector('i').textContent = '✓'; } else if (c === b) { c.classList.add('no'); c.querySelector('i').textContent = '✕'; } else c.hidden = true; });
        $('#after').innerHTML = `<div class="fb ${ok ? 'yes' : 'no'}"><b>${ok ? 'נכון!' : 'עוד לא. התשובה בירוק'}</b>${why}</div><button class="big" id="nx">ממשיכים בנסיעה</button>`;
        A.say((ok ? 'נכון. ' : 'עוד לא. ') + why); if (ok) A.party(); const x = $('#nx');
        x.onclick = () => { mark.hidden = true; side.innerHTML = idle; if (v.ended || v.currentTime >= v.duration - .05) return end(); scr.focus({ preventScroll: true }); scr.scrollIntoView({ block: 'nearest' }); go(); };
        x.focus({ preventScroll: true }); x.scrollIntoView({ block: 'nearest' });
      });
    }
    v.ontimeupdate = () => { const t = $('#time'); if (t && v.duration) t.style.width = v.currentTime / v.duration * 100 + '%'; };
    v.onended = () => { if (!busy) end(); };
    v.onpause = () => { if (on && !v.ended) { on = false; holdUi(); } };    // הטלפון עצר לבד, למשל כשהמסך ננעל

    function end() {
      if (over) return; over = true; leave(); const all = d.signs.length, k = got.size, lost = d.signs.filter(s => !got.has(s.id)), wrong = d.signs.filter(s => got.get(s.id) === false), prev = mem.best[n] || 0;
      mem.best[n] = Math.max(prev, k); keep(); document.body.className = 'road end'; if (k) A.party(); const last = n === D.length - 1;
      const shot = s => `<figure><img loading="lazy" src="film/${s.id}.jpg" width="480" height="270" alt=""><figcaption><b>${name(s)}</b>${quiz(s)[2]}</figcaption></figure>`;
      A.show(`<h1>${k === all ? 'מצאת הכול!' : k ? `מצאת ${k} מתוך ${all}` : 'הנסיעה נגמרה'}</h1><p>${k === all ? `${all} תמרורים, ואף אחד לא חמק.` : k > prev && prev ? 'זה יותר מבפעם הקודמת.' : 'התמרורים עוברים מהר, גם בנהיגה אמיתית. בסיבוב הבא כבר יודעים איפה לחפש.'}</p>
      <button class="big" id="nx">${last ? 'לכל הנסיעות' : 'לנסיעה הבאה'}</button><button class="second" id="re">עוד פעם את הנסיעה הזאת</button>
      ${lost.length ? `<h2 class="gap">${lost.length === 1 ? 'תמרור אחד שחמק' : lost.length + ' תמרורים שחמקו'}</h2><div class="shots">${lost.map(shot).join('')}</div>` : ''}
      ${wrong.length ? `<h2 class="gap">מצאת, וכדאי לקרוא שוב</h2><div class="shots">${wrong.map(shot).join('')}</div>` : ''}
      <button class="link" id="mn">חזרה לרשימת הנסיעות</button>`);
      $('#nx').onclick = () => last ? menu(A) : play(n + 1); $('#re').onclick = () => play(n); $('#mn').onclick = () => menu(A);
    }
  }
  Object.assign(Spot, { menu, found, TOTAL });
})();
