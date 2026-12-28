// "נוהגים בצומת": גוררים רכב במסלול הנכון, או מזיזים כלי רכב לפי סדר זכות הקדימה.
// החלק הראשון הוא חוקים וגאומטריה בלי מסך, כדי שאפשר יהיה לבדוק אותו לבד (tools/test_drive.js).
(function (root) {
  const W = 400, H = 560, CAR = 54;
  // כל המשימות נשענות על שאלה רשמית (src) ועל תקנות התעבורה 42, 43, 64.
  // מסלול: n נתיבים לכל כיוון, w רוחב נתיב, med אי תנועה, lane 0 = הנתיב הקרוב לאמצע הכביש.
  const M = [
    { id: 'left1', kind: 'path', src: '0115', title: 'פנייה שמאלה', g: { cx: 200, cy: 240, n: 1, w: 58, med: 0, arms: 'blr' }, from: 0, start: 0, goal: { arm: 'l', lane: 0 },
      nums: [['b', 0, 1], ['b', -1, 2], ['l', -1, 3], ['l', 0, 4]], street: { b: 'א', l: 'ב', r: 'ג' },
      task: 'פנו שמאלה לרחוב ב\'. בכל כביש כאן יש נתיב אחד לכל כיוון.',
      why: 'בפנייה שמאלה עוברים בקשת רחבה ונכנסים לצד הימני של הכביש החדש. כך לא פוגשים את מי שבא ממול.' },
    { id: 'left', kind: 'order', src: '0718', title: 'מי נוסע קודם? פונים שמאלה', g: { cx: 200, cy: 240, n: 1, w: 58, med: 0, arms: 'blrt' }, signs: [],
      cars: [{ id: 'blue', name: 'הרכב הכחול', c: '#1c7df0', at: 't', to: 'b' }, { id: 'me', me: 1, name: 'הרכב שלך', c: '#ff3d68', at: 'b', to: 'l' }],
      order: ['blue', 'me'], task: 'אין תמרורים בצומת. הזיזו קודם את מי שנוסע ראשון, ואחריו את השני.',
      no: { me: 'הפנייה שמאלה חוצה את הדרך של הרכב הכחול, שבא ממול. קודם הוא עובר.' },
      why: 'מי שפונה שמאלה נותן זכות קדימה למי שבא ממולו. קודם הכחול עבר, ורק אז פנית.' },
    { id: 'left2', kind: 'path', src: 'e1546', title: 'פנייה שמאלה, שני נתיבים', g: { cx: 200, cy: 220, n: 2, w: 44, med: 12, arms: 'blrt' }, from: 1, start: 0, goal: { arm: 'l', lane: 0 },
      nums: [['b', 1, 1], ['b', 0, 2], ['b', -1, 3], ['b', -2, 4], ['l', -2, 5], ['l', -1, 6], ['l', 0, 7], ['l', 1, 8]], street: { b: 'א', l: 'ב' },
      task: 'פנו שמאלה לרחוב ב\'. שימו לב: הרכב מתחיל בנתיב 1.',
      badStart: 'פנייה שמאלה מתחילים מהנתיב השמאלי שבכיוון הנסיעה, נתיב 2. עוברים אליו לפני הצומת.', badLane: 'בפנייה שמאלה נכנסים לנתיב השמאלי שבכיוון הנסיעה, הקרוב לאי התנועה: נתיב 7.',
      why: 'שמאלה פונים משמאל לשמאל: מהנתיב השמאלי שלך, 2, אל הנתיב השמאלי בכביש החדש, 7.' },
    { id: 'right', kind: 'order', src: '0724', title: 'מי נוסע קודם? צומת בלי תמרורים', g: { cx: 200, cy: 240, n: 1, w: 58, med: 0, arms: 'blrt' }, signs: [],
      cars: [{ id: 'me', me: 1, name: 'הרכב שלך', c: '#ff3d68', at: 'b', to: 't' }, { id: 'yellow', name: 'הרכב הצהוב', c: '#ffb700', at: 'l', to: 't' }, { id: 'blue', name: 'הרכב הכחול', c: '#1c7df0', at: 'r', to: 'l' }],
      order: ['blue', 'me', 'yellow'], task: 'אין תמרורים, וכולם הגיעו יחד. הזיזו את כלי הרכב לפי הסדר.',
      no: { 'me<blue': 'הרכב הכחול בא מימין שלך. בצומת בלי תמרורים נותנים זכות קדימה למי שבא מימין.', 'yellow<blue': 'הרכב הצהוב פונה שמאלה, והכחול בא ממולו. קודם הכחול.', 'yellow<me': 'הרכב שלך בא מימין לצהוב, ולכן הצהוב מחכה.' },
      why: 'בלי תמרורים, הרכב שמימין קודם. הכחול מימין שלך, והרכב שלך מימין לצהוב.' },
    { id: 'right2', kind: 'path', src: '0108, תקנה 42', title: 'פנייה ימינה, שני נתיבים', g: { cx: 200, cy: 220, n: 2, w: 44, med: 12, arms: 'blrt' }, from: 0, start: 1, goal: { arm: 'r', lane: 1 },
      nums: [['b', 1, 1], ['b', 0, 2], ['b', -1, 3], ['b', -2, 4], ['r', 1, 5], ['r', 0, 6], ['r', -1, 7], ['r', -2, 8]], street: { b: 'א', r: 'ב' },
      task: 'פנו ימינה לרחוב ב\'. שימו לב: הרכב מתחיל בנתיב 2.',
      badStart: 'פנייה ימינה מתחילים צמוד לצד ימין, מנתיב 1. עוברים אליו לפני הצומת.', badLane: 'פנייה ימינה היא פנייה חדה וצמודה לימין. נכנסים לנתיב הימני, 5.',
      why: 'ימינה פונים מימין לימין: מהנתיב הימני, 1, בפנייה חדה אל הנתיב הימני בכביש החדש, 5.' },
    { id: 'yield', kind: 'order', src: '0717', title: 'מי נוסע קודם? יש תמרור', g: { cx: 200, cy: 240, n: 1, w: 58, med: 0, arms: 'blrt' }, signs: [['301', 'b']],
      cars: [{ id: 'me', me: 1, name: 'הרכב שלך', c: '#ff3d68', at: 'b', to: 't' }, { id: 'moto', moto: 1, name: 'האופנוע', c: '#109a48', at: 'l', to: 't' }, { id: 'blue', name: 'הרכב הכחול', c: '#1c7df0', at: 'r', to: 'l' }],
      order: ['blue', 'moto', 'me'], task: 'התמרור עומד בכיוון שלך. הזיזו את כלי הרכב לפי הסדר.',
      no: { me: 'מולך תמרור 301, "תן זכות קדימה". מחכים עד שכל מי שבדרך החוצה עובר.', 'moto<blue': 'האופנוע פונה שמאלה, והרכב הכחול בא ממולו. קודם הכחול.' },
      why: 'תמרור 301 מולך, ולכן עוברים אחרונים. בין השניים האחרים, האופנוע פונה שמאלה ונותן לכחול שבא ממולו.' }
  ];

  const half = g => g.med / 2 + g.n * g.w, off = (g, l) => l >= 0 ? g.med / 2 + (l + .5) * g.w : -(g.med / 2 + (-l - .5) * g.w);
  // מרחק מאמצע הכביש. חיובי = הצד של מי שיוצא מהצומת; בזרוע התחתונה חיובי = הצד של מי שנוסע אל הצומת.
  const side = (g, arm, p) => arm === 'l' ? g.cy - p[1] : arm === 'r' ? p[1] - g.cy : p[0] - g.cx;
  const spot = (g, arm, l, along) => { const d = off(g, l); return arm === 'l' ? [along, g.cy - d] : arm === 'r' ? [along, g.cy + d] : [g.cx + d, along]; };
  function armOf(g, p) {
    const h = half(g), x = p[0] - g.cx, y = p[1] - g.cy;
    if (Math.abs(x) <= h && Math.abs(y) <= h) return 'box';
    return Math.abs(x) < Math.abs(y) ? y > 0 ? 'b' : 't' : x < 0 ? 'l' : 'r';
  }
  const inLane = (g, d, l, tol) => { const a = g.med / 2 + l * g.w; return d > a - tol && d < a + g.w + tol; };
  // צעד אחד של הרכב. null = הכול בסדר, {ok} = הגיע, {bad} = מה השתבש
  function judge(m, a, p) {
    const g = m.g, h = half(g), arm = armOf(g, p), S = m.street;
    if (arm === 'box') {
      if (armOf(g, a) === 'b' && !inLane(g, side(g, 'b', a), m.start, 10)) return { bad: m.badStart };
      return null;
    }
    const d = side(g, arm, p);
    if (!g.arms.includes(arm) || Math.abs(d) > h + 6 || p[1] > H + 10) return { bad: 'הרכב ירד מהכביש. מנסים להישאר על האספלט.' };
    if (arm === 'b') return d < -6 ? { bad: 'הרכב עבר לצד הנגדי של הכביש. בישראל נוסעים בצד ימין.' } : null;
    const dist = (arm === 'l' || arm === 'r' ? Math.abs(p[0] - g.cx) : Math.abs(p[1] - g.cy)) - h;
    if (dist < 12) return null;
    if (arm !== m.goal.arm) return { bad: `זה לא הכיוון. המשימה היא לפנות ${m.goal.arm === 'l' ? 'שמאלה' : 'ימינה'}, לרחוב ${S[m.goal.arm]}'.` };
    if (d < -4) return { bad: 'הרכב נכנס לצד של מי שבא ממול. בכביש החדש נשארים בצד ימין.' };
    if (!inLane(g, d, m.goal.lane, 10)) return { bad: m.badLane || 'הרכב ירד מהכביש.' };
    return dist > 40 ? { ok: 1 } : null;
  }
  // מסלול חלק: קווים ישרים עם פינות מעוגלות
  function smooth(P, r = 40) {
    const out = [P[0]], L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const line = (a, b) => { const n = Math.max(1, Math.ceil(D(a, b) / 4)); for (let i = 1; i <= n; i++) out.push(L(a, b, i / n)); };
    let c = P[0];
    for (let i = 1; i < P.length; i++) {
      if (i === P.length - 1) { line(c, P[i]); break; }
      const d1 = D(c, P[i]), d2 = D(P[i], P[i + 1]), q = Math.min(r, d1, i + 1 === P.length - 1 ? d2 : d2 / 2), a = L(P[i], c, q / d1), b = L(P[i], P[i + 1], q / d2);
      line(c, a); for (let k = 1; k <= 14; k++) { const t = k / 14; out.push(L(L(a, P[i], t), L(P[i], b, t), t)); } c = b;
    }
    return out;
  }
  // מסלול מהמקום הנוכחי דרך נתיב s אל נתיב e בזרוע arm
  function route(m, p, s, arm, e) {
    const g = m.g, h = half(g), x = spot(g, 'b', s, 0)[0], end = spot(g, arm, e, arm === 'l' ? -50 : W + 50), y = g.cy + h;
    return smooth(Math.abs(x - p[0]) < 2 ? [p, [x, end[1]], end] : [p, [p[0], Math.min(p[1], y + 150)], [x, y + 60], [x, end[1]], end], Math.min(g.w * 1.3, 58));
  }
  const best = m => route(m, begin(m), m.start, m.goal.arm, m.goal.lane), begin = m => spot(m.g, 'b', m.from, H - 62);
  function run(m, P) { for (let i = 1; i < P.length; i++) { const r = judge(m, P[i - 1], P[i]); if (r) return { ...r, i }; } return null; }

  // מי נוסע קודם: המסלול של כל כלי רכב
  function lane(m, c) {
    const g = m.g, h = half(g), o = off(g, 0), gap = CAR * .65 + 8;
    const A = { b: [g.cx + o, g.cy + h + gap], t: [g.cx - o, g.cy - h - gap], l: [g.cx - h - gap, g.cy + o], r: [g.cx + h + gap, g.cy - o] };
    const Z = { b: [g.cx - o, H + 60], t: [g.cx + o, -60], l: [-60, g.cy - o], r: [W + 60, g.cy + o] }, a = A[c.at], z = Z[c.to];
    const straight = Math.abs(a[0] - z[0]) < 1 || Math.abs(a[1] - z[1]) < 1;
    return smooth(straight ? [a, z] : [a, 'bt'.includes(c.at) ? [a[0], z[1]] : [z[0], a[1]], z], 62);
  }
  const mayGo = (m, id, gone) => m.order[gone] === id ? null : m.no[id + '<' + m.order[gone]] || m.no[id];
  const turn = c => ({ bl: 'l', tr: 'l', lt: 'l', rb: 'l', br: 'r', tl: 'r', lb: 'r', rt: 'r' })[c.at + c.to] || '';
  root.Drive = { M, W, H, CAR, half, off, side, spot, armOf, judge, route, best, begin, run, lane, mayGo, turn, smooth };
})(typeof window === 'undefined' ? globalThis : window);
