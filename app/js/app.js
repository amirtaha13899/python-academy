/* PYTHON ACADEMY — core: helpers, data index, progress rules,
 * dashboard, roadmap, courses, lesson reader. */
(function () {
  'use strict';

  const S = window.Storage;
  const PA = window.PA = { views: {} };
  const main = document.getElementById('main');
  const topbarTitle = document.getElementById('topbarTitle');

  /* ---------------- helpers ---------------- */
  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  const br = s => esc(s).replace(/\n/g, '<br>');
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const pad = n => (n < 10 ? '۰' + fa(n) : fa(n));

  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
    map: '<path d="M9 4 3 6.5v14L9 18l6 3 6-2.5v-14L15 7z"/><path d="M9 4v14M15 7v14"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20"/>',
    code: '<path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    chart: '<path d="M3 21h18"/><path d="M6 21V11M12 21V4M18 21v-7"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 5H5v2a3 3 0 0 0 3 3"/><path d="M16 5h3v2a3 3 0 0 1-3 3"/><path d="M12 13v4M8 21h8"/>',
    note: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.2.2a2 2 0 1 1-2.8 2.8l-.2-.2a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.2.2a2 2 0 1 1-2.8-2.8l.2-.2A1.7 1.7 0 0 0 4.6 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.2-.2a2 2 0 1 1 2.8-2.8l.2.2A1.7 1.7 0 0 0 11.5 4a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.2-.2a2 2 0 1 1 2.8 2.8l-.2.2a1.7 1.7 0 0 0 1.2 2.9 2 2 0 1 1 0 4z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    cards: '<rect x="3" y="6" width="13" height="14" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v12"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-3.6 3.6-6 8-6s8 2.4 8 6"/>',
    play: '<path d="M6 4l14 8-14 8z"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    arrow: '<path d="m14 6-6 6 6 6"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z"/>',
    flame: '<path d="M12 3s5 4.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5C10 9.5 12 8 12 3z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>'
  };
  const icon = (n, cls) => '<svg viewBox="0 0 24 24" class="' + (cls || '') + '">' + (ICONS[n] || '') + '</svg>';

  PA.esc = esc;
  PA.fa = fa;
  PA.icon = icon;

  PA.toast = function (msg, kind) {
    const wrap = document.getElementById('toastWrap');
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; }, 2200);
    setTimeout(() => el.remove(), 2600);
  };

  PA.go = function (hash) { location.hash = hash; };

  /* ---------------- data index ---------------- */
  const COURSES = window.COURSES || [];
  const ROADMAP = window.ROADMAP || [];
  const TRACKS = window.TRACKS || [];
  const GLOSSARY = window.GLOSSARY || [];

  const lessonMeta = {};
  const flat = [];
  const courseMeta = {};
  COURSES.forEach(c => {
    c.lessons.forEach(l => {
      lessonMeta[l.id] = { lesson: l, course: c };
    });
  });
  ROADMAP.forEach(st => {
    (st.lessons || []).forEach(id => {
      if (!lessonMeta[id]) return;
      flat.push({ id, stage: st.n });
      lessonMeta[id].stage = st;
      lessonMeta[id].order = flat.length - 1;
    });
  });
  // safety: any lesson missing from the roadmap goes at the end
  COURSES.forEach(c => c.lessons.forEach(l => {
    if (lessonMeta[l.id].order === undefined) {
      flat.push({ id: l.id, stage: { n: 0, title: c.title } });
      lessonMeta[l.id].order = flat.length - 1;
      lessonMeta[l.id].stage = lessonMeta[l.id].stage || { n: 0, title: c.title };
    }
  }));
  COURSES.forEach(c => {
    courseMeta[c.id] = { total: c.lessons.length };
  });

  PA.data = { COURSES, ROADMAP, TRACKS, GLOSSARY, flat, lessonMeta };
  PA.meta = id => lessonMeta[id];
  PA.course = id => COURSES.find(c => c.id === id);
  PA.lesson = (cid, lid) => {
    const c = COURSES.find(x => x.id === cid);
    return c ? c.lessons.find(l => l.id === lid) : null;
  };

  /* ---------------- progress rules ---------------- */
  PA.status = function (id) {
    const st = S.lessonStatus(id);
    if (st === 'done') return 'done';
    if (!PA.unlocked(id)) return 'locked';
    if (st === 'project') return 'project';
    if (st === 'learning' || st === 'inprogress') return 'learning';
    return 'ready';
  };
  PA.unlocked = function (id) {
    if (S.getFreeMode()) return true;
    const m = lessonMeta[id];
    if (!m) return false;
    if (m.order === 0) return true;
    const prev = flat[m.order - 1];
    return S.lessonStatus(prev.id) === 'done';
  };
  PA.courseProgress = function (cid) {
    const c = PA.course(cid);
    if (!c) return { done: 0, total: 0, pct: 0 };
    const done = c.lessons.filter(l => S.lessonStatus(l.id) === 'done').length;
    return { done, total: c.lessons.length, pct: Math.round(done / c.lessons.length * 100) };
  };
  PA.overall = function () {
    const done = flat.filter(x => S.lessonStatus(x.id) === 'done').length;
    return { done, total: flat.length, pct: flat.length ? Math.round(done / flat.length * 100) : 0 };
  };
  PA.nextLesson = function () {
    for (const x of flat) {
      if (S.lessonStatus(x.id) !== 'done') return x.id;
    }
    return null;
  };
  PA.projectsPassed = () => Object.keys(S.getProjects()).filter(k => S.passedProject(k)).length;
  PA.totalMinutes = () => Object.values(S.getActivity()).reduce((a, b) => a + b, 0);

  PA.achievements = function () {
    const done = flat.filter(x => S.lessonStatus(x.id) === 'done').length;
    const prj = PA.projectsPassed();
    const quiz = Object.keys(S.getQuiz()).length;
    const notes = S.getNotes().length;
    const marks = S.getBookmarks().length;
    const streak = S.getStreak().count;
    const stageDone = n => {
      const st = ROADMAP.find(s => s.n === n);
      return st && st.lessons.length && st.lessons.every(id => S.lessonStatus(id) === 'done');
    };
    return [
      { id: 'a1', name: 'قدم اول', desc: 'اولین درس را کامل کن', got: done >= 1, ico: '🌱' },
      { id: 'a2', name: 'پنج درس', desc: '۵ درس را کامل کن', got: done >= 5, ico: '📚' },
      { id: 'a3', name: 'بیست درس', desc: '۲۰ درس را کامل کن', got: done >= 20, ico: '🎓' },
      { id: 'a4', name: 'اولین پروژه', desc: 'یک پروژه را با موفقیت پاس کن', got: prj >= 1, ico: '🛠️' },
      { id: 'a5', name: 'پروژه‌ساز', desc: '۵ پروژه را پاس کن', got: prj >= 5, ico: '⚙️' },
      { id: 'a6', name: 'آزمون‌ده', desc: 'در ۵ آزمون پاسخ درست بده', got: quiz >= 5, ico: '📝' },
      { id: 'a7', name: 'یادداشت‌بردار', desc: 'اولین یادداشت را بنویس', got: notes >= 1, ico: '🗒️' },
      { id: 'a8', name: 'نشان‌گذار', desc: 'یک درس را نشان کن', got: marks >= 1, ico: '🔖' },
      { id: 'a9', name: 'سه روز پیوسته', desc: '۳ روز پشت سر هم تمرین کن', got: streak >= 3, ico: '🔥' },
      { id: 'a10', name: 'دو هفته پیوسته', desc: '۱۴ روز پیوسته تمرین کن', got: streak >= 14, ico: '🏅' },
      { id: 'a11', name: 'پایان مبانی', desc: 'مرحله‌های ۱ تا ۸ را کامل کن', got: [1,2,3,4,5,6,7,8].every(stageDone), ico: '🧱' },
      { id: 'a12', name: 'آکادمی کامل', desc: 'همه درس‌ها را کامل کن', got: done > 0 && done === flat.length, ico: '🏆' }
    ];
  };

  /* ---------------- shell ---------------- */
  const NAV = [
    { route: '/', label: 'داشبورد', ico: 'home' },
    { route: '/roadmap', label: 'نقشه راه', ico: 'map' },
    { route: '/courses', label: 'دوره‌ها', ico: 'book' },
    { route: '/code', label: 'ویرایشگر کد', ico: 'code' },
    { route: '/search', label: 'جستجو', ico: 'search' },
    { route: '/progress', label: 'پیشرفت', ico: 'chart' },
    { route: '/achievements', label: 'دستاوردها', ico: 'trophy' },
    { route: '/notes', label: 'یادداشت‌ها', ico: 'note' },
    { route: '/glossary', label: 'واژه‌نامه', ico: 'cards' },
    { route: '/profile', label: 'پروفایل', ico: 'user' },
    { route: '/settings', label: 'تنظیمات', ico: 'gear' },
    { route: '/about', label: 'درباره', ico: 'info' }
  ];
  const BOTTOM = ['/', '/roadmap', '/courses', '/code', '/progress'];

  function buildNav() {
    const drawer = document.getElementById('drawerNav');
    drawer.innerHTML = NAV.map(n =>
      '<a href="#' + n.route + '" data-route="' + n.route + '">' + icon(n.ico) + n.label + '</a>'
    ).join('');
    const desk = document.getElementById('deskSide');
    desk.innerHTML =
      '<div class="brand"><span class="logo-mark">PY</span><div><b style="display:block;font-size:14px">PYTHON ACADEMY</b><small style="color:var(--muted);font-size:11px">آکادمی پایتون</small></div></div>' +
      NAV.map(n => '<a href="#' + n.route + '" data-route="' + n.route + '">' + icon(n.ico) + n.label + '</a>').join('') +
      '<div class="foot">نسخه ۲.۰ · آفلاین</div>';
    const bottom = document.getElementById('bottomNav');
    bottom.innerHTML = BOTTOM.map(r => {
      const n = NAV.find(x => x.route === r);
      return '<a href="#' + n.route + '" data-route="' + n.route + '">' + icon(n.ico) + '<span>' + n.label.replace('ویرایشگر کد', 'کد') + '</span></a>';
    }).join('');
  }

  PA.buildNav = buildNav;

  PA.updateNav = function (force) {
    const hash = (location.hash || '#/').replace(/^#/, '') || '/';
    const first = '/' + (hash.split('/').filter(Boolean)[0] || '');
    document.querySelectorAll('[data-route]').forEach(a => {
      const r = a.getAttribute('data-route');
      let match = r === first;
      if (r === '/' && (hash === '/' || hash === '')) match = true;
      if (r === '/courses' && (first === '/course' || first === '/lesson')) match = true;
      if (r === '/roadmap' && (first === '/stage' || first === '/track')) match = true;
      if (r === '/progress' && first === '/project') match = true;
      a.classList.toggle('active', match);
    });
    const st = S.getStreak();
    const n = (PA.nextLesson() && lessonMeta[PA.nextLesson()]) || null;
    const statEl = document.getElementById('drawerStat');
    if (statEl) {
      statEl.innerHTML = '<div class="row" style="gap:6px"><span class="chip teal">' + icon('flame') + ' ' + fa(st.count) + ' روز</span>' +
        '<span class="chip brand">' + icon('star') + ' سطح ' + fa(S.level()) + '</span></div>' +
        (n ? '<a href="#/lesson/' + n.course.id + '/' + n.lesson.id + '" style="display:block;margin-top:8px;font-size:12px">ادامه: ' + esc(n.lesson.title) + '</a>' : '');
    }
  };

  PA.render = function (html, title) {
    if (title) topbarTitle.textContent = title;
    main.innerHTML = '<div class="page">' + html + '</div>';
    window.scrollTo(0, 0);
    main.scrollTop = 0;
    setTimeout(() => window.scrollTo(0, 0), 30);
  };

  /* ---------------- shared UI ---------------- */
  const statusChip = (id) => {
    const st = PA.status(id);
    if (st === 'done') return '<span class="chip teal">' + icon('check') + ' تکمیل</span>';
    if (st === 'locked') return '<span class="chip locked">' + icon('lock') + ' قفل</span>';
    if (st === 'project') return '<span class="chip amber">پروژه باقی‌مانده</span>';
    if (st === 'learning') return '<span class="chip brand">در حال یادگیری</span>';
    return '<span class="chip">آماده شروع</span>';
  };
  PA.statusChip = statusChip;

  function ring(pct, size, label) {
    const r = (size - 10) / 2;
    const c = 2 * Math.PI * r;
    const off = c - (c * pct / 100);
    return '<div class="ring" style="width:' + size + 'px;height:' + size + 'px">' +
      '<svg width="' + size + '" height="' + size + '">' +
      '<circle class="track" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '"/>' +
      '<circle class="val" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '" style="--len:' + c + ';--off:' + off + '"/>' +
      '</svg><div class="label"><b>' + fa(pct) + '٪</b><span>' + label + '</span></div></div>';
  }
  PA.ring = ring;

  function heatmap(days) {
    const act = S.getActivity();
    const cells = [];
    const start = new Date();
    start.setHours(12, 0, 0, 0);
    start.setDate(start.getDate() - (days - 1));
    // align to week start (Saturday)
    const shift = (start.getDay() + 1) % 7;
    start.setDate(start.getDate() - shift);
    for (let i = 0; i < days + shift; i++) {
      const d = new Date(start.getTime() + i * 864e5);
      const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const m = act[key] || 0;
      const lvl = m >= 45 ? 3 : m >= 20 ? 2 : m > 0 ? 1 : 0;
      cells.push('<i data-l="' + lvl + '" title="' + key + ' · ' + m + ' دقیقه"></i>');
    }
    return '<div class="heat">' + cells.join('') + '</div>';
  }
  PA.heatmap = heatmap;

  /* ---------------- code highlight ---------------- */
  const PY_KW = new Set(('False None True and as assert async await break class continue def del elif else except ' +
    'finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case').split(' '));
  const PY_BUILTIN = new Set(('print len range input int float str bool list dict set tuple sum min max abs round sorted ' +
    'enumerate zip open type isinstance map filter super object Exception ValueError TypeError KeyError IndexError ' +
    'ZeroDivisionError AttributeError RuntimeError FileNotFoundError __init__ __str__ __repr__ __name__ self cls').split(' '));
  const PY_TOKEN = /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?)\b)|(@[A-Za-z_][\w.]*)|([A-Za-z_]\w*)|([+\-*/%=<>!&|^~]+)/g;

  /* هر توکن رنگ خودش را دارد: کامنت، رشته، عدد، کلمه کلیدی، تابع داخلی،
   * نام تابع، عملگر و دکوراتور. رشته و کامنت دیگر داخل هم رنگ نمی‌شوند. */
  PA.highlight = function (code) {
    const src = String(code == null ? '' : code);
    let out = '', last = 0, m;
    PY_TOKEN.lastIndex = 0;
    while ((m = PY_TOKEN.exec(src))) {
      out += esc(src.slice(last, m.index));
      last = PY_TOKEN.lastIndex;
      if (m[1]) out += '<span class="cm">' + esc(m[1]) + '</span>';
      else if (m[2]) out += '<span class="st">' + esc(m[2]) + '</span>';
      else if (m[3]) out += '<span class="nm">' + esc(m[3]) + '</span>';
      else if (m[4]) out += '<span class="dc">' + esc(m[4]) + '</span>';
      else if (m[5]) {
        let cls = '';
        if (PY_KW.has(m[5])) cls = 'kw';
        else if (PY_BUILTIN.has(m[5])) cls = 'bi';
        else if (src.charAt(PY_TOKEN.lastIndex) === '(') cls = 'fn';
        out += cls ? '<span class="' + cls + '">' + esc(m[5]) + '</span>' : esc(m[5]);
      } else if (m[6]) {
        out += '<span class="op">' + esc(m[6]) + '</span>';
      }
    }
    out += esc(src.slice(last));
    return out;
  };

  PA.codeBlock = function (code, opts) {
    opts = opts || {};
    const id = 'c' + Math.random().toString(36).slice(2, 8);
    return '<div class="code-wrap"><div class="code-head">' +
      '<span class="code-lang">' + icon('code') + 'Python</span>' +
      '<div class="code-actions">' +
      '<button title="کپی" aria-label="کپی کد" data-copy="' + id + '"><svg viewBox="0 0 24 24"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg></button>' +
      (opts.run !== false ? '<button title="اجرا" aria-label="اجرای کد" data-run="' + id + '"><svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg></button>' : '') +
      '</div></div><pre class="code" id="' + id + '">' + PA.highlight(code) + '</pre></div>' +
      '<textarea style="display:none" id="src-' + id + '">' + esc(code) + '</textarea>';
  };

  /* تصویر گرافیکی هر درس و مرحله (SVG آفلاین) */
  PA.illusFor = function (lesson, stage) {
    if (!window.PA_ILLUS) return '';
    return '<div class="illus-card"><div class="illus-box">' + window.PA_ILLUS.forLesson(lesson, stage) + '</div>' +
      '<div class="illus-cap"><b>' + esc(lesson && lesson.title || '') + '</b>' +
      '<small>' + esc(window.PA_ILLUS.word(window.PA_ILLUS.keyFor([lesson && lesson.title, stage && stage.title].join(' ')))) + ' — تصویر آموزشی این درس</small></div></div>';
  };

  /* ---------------- dashboard ---------------- */
  PA.views.dashboard = function () {
    const ov = PA.overall();
    const nextId = PA.nextLesson();
    const next = nextId ? lessonMeta[nextId] : null;
    const last = S.getLastLesson();
    const until = S.getLastLesson ? S.getLastLesson() : null;
    const level = S.level();
    const streak = S.getStreak();
    const mins = S.todayMinutes();
    const goal = S.getGoal();
    const goalPct = Math.min(100, Math.round(mins / goal * 100));
    const hour = new Date().getHours();
    const greet = hour < 6 ? 'شب بخیر' : hour < 12 ? 'صبح بخیر' : hour < 18 ? 'وقت بخیر' : 'شب بخیر';

    let cont = '';
    const lastMeta = last && lessonMeta[last.split('|')[1]];
    if (lastMeta) {
      const cid = last.split('|')[0];
      cont = '<div class="card continue click" data-go="#/lesson/' + cid + '/' + lastMeta.lesson.id + '">' +
        '<div class="ico" style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--teal-soft);color:var(--teal);flex:none">' + icon('play') + '</div>' +
        '<div class="meta"><small>ادامه آخرین درس</small><h3>' + esc(lastMeta.lesson.title) + '</h3>' +
        '<small>' + esc(lastMeta.course.title) + ' · ' + (S.lessonStatus(lastMeta.lesson.id) === 'done' ? 'تکمیل‌شده' : 'در حال یادگیری') + '</small></div>' +
        '<span class="chev">‹</span></div>';
    } else if (next) {
      cont = '<div class="card continue click" data-go="#/lesson/' + next.course.id + '/' + next.lesson.id + '">' +
        '<div class="ico" style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--brand-soft);color:var(--brand)">' + icon('play') + '</div>' +
        '<div class="meta"><small>شروع مسیر</small><h3>' + esc(next.lesson.title) + '</h3>' +
        '<small>' + esc(next.stage ? next.stage.title : next.course.title) + '</small></div>' +
        '<span class="chev">‹</span></div>';
    }

    const stage = ROADMAP.find(s => s.n === (next && next.stage ? next.stage.n : 1)) || ROADMAP[0];
    let stageDone = 0;
    if (stage) stage.lessons.forEach(id => { if (S.lessonStatus(id) === 'done') stageDone++; });
    const stagePct = stage && stage.lessons.length ? Math.round(stageDone / stage.lessons.length * 100) : 0;

    const recentAch = PA.achievements().filter(a => a.got).slice(-3).reverse();

    const skillGroups = [
      { name: 'مبانی و انواع داده', stages: [1,2,3,4,5,6] },
      { name: 'منطق، حلقه و داده‌ها', stages: [7,8,9,10] },
      { name: 'توابع، ماژول و خطا', stages: [11,12,13,14] },
      { name: 'شی‌گرا و پیشرفته', stages: [15,16,17,18,23] },
      { name: 'تست، Git و API', stages: [19,20,21,22] },
      { name: 'هم‌زمانی و پروژه', stages: [24,25,26] }
    ];
    const skills = skillGroups.map(g => {
      const ids = [];
      g.stages.forEach(n => {
        const st = ROADMAP.find(x => x.n === n);
        if (st) st.lessons.forEach(i => ids.push(i));
      });
      const done = ids.filter(i => S.lessonStatus(i) === 'done').length;
      return { name: g.name, pct: ids.length ? Math.round(done / ids.length * 100) : 0, done, total: ids.length };
    });

    const html =
      '<div class="hero">' +
        '<div class="greet">' + icon('star') + '<span>' + greet + '، برنامه‌نویس آینده</span></div>' +
        '<h1>امروز یک قدم<br>به پایتون نزدیک‌تر شو</h1>' +
        '<p>' + esc(stage ? stage.title : 'مسیر یادگیری') + ' — مرحله ' + fa(stage ? stage.n : 1) + ' از ' + fa(ROADMAP.length) + '</p>' +
        '<div class="progress"><i style="width:' + ov.pct + '%"></i></div>' +
        '<div class="row between" style="margin-top:8px"><small class="muted">' + fa(ov.done) + ' از ' + fa(ov.total) + ' درس</small><small class="muted">' + fa(ov.pct) + '٪ کل مسیر</small></div>' +
        '<div class="stats">' +
          '<div class="stat brand"><b>' + fa(level) + '</b><span>سطح</span></div>' +
          '<div class="stat teal"><b>' + fa(streak.count) + '</b><span>روز پیوسته</span></div>' +
          '<div class="stat amber"><b>' + fa(PA.projectsPassed()) + '</b><span>پروژه</span></div>' +
          '<div class="stat"><b>' + fa(S.getXP()) + '</b><span>امتیاز</span></div>' +
        '</div>' +
      '</div>' +
      cont +
      '<div class="grid">' +
        '<div class="card"><div class="card-title"><span class="dot"></span>هدف امروز</div>' +
          '<div class="row" style="gap:16px">' + ring(goalPct, 84, 'امروز') +
          '<div style="flex:1"><p style="margin:0 0 4px"><b>' + fa(mins) + '</b> از ' + fa(goal) + ' دقیقه</p>' +
          '<small class="muted">' + (goalPct >= 100 ? 'هدف امروز کامل شد. عالی بود!' : 'با خواندن یک درس به هدف نزدیک می‌شوی.') + '</small></div></div></div>' +
        '<div class="card"><div class="card-title"><span class="dot" style="background:var(--teal)"></span>مرحله فعلی</div>' +
          (stage ? '<h3 style="font-size:15px;margin-bottom:6px">' + esc(stage.title) + '</h3>' +
          '<div class="progress"><i style="width:' + stagePct + '%"></i></div>' +
          '<div class="row between" style="margin-top:6px"><small class="muted">' + fa(stageDone) + ' از ' + fa(stage.lessons.length) + ' درس</small>' +
          '<a href="#/stage/' + stage.n + '" style="font-size:12px;font-weight:700">جزئیات مرحله ›</a></div>' : '') +
        '</div>' +
      '</div>' +
      '<div class="card"><div class="card-title"><span class="dot" style="background:var(--amber)"></span>فعالیت ۱۰ هفته اخیر</div>' +
        heatmap(70) +
        '<div class="row between" style="margin-top:8px"><small class="muted">' + fa(PA.totalMinutes()) + ' دقیقه مطالعه کل</small>' +
        '<small class="muted">' + fa(Object.keys(S.getActivity()).length) + ' روز فعال</small></div></div>' +
      '<div class="card"><div class="card-title"><span class="dot"></span>مهارت‌های پایتون</div>' +
        skills.map(s => '<div class="skill"><div class="top"><b>' + s.name + '</b><span>' + fa(s.done) + '/' + fa(s.total) + '</span></div>' +
          '<div class="bar"><i style="width:' + s.pct + '%"></i></div></div>').join('') +
        '<a href="#/progress" class="btn secondary block sm" style="margin-top:8px">گزارش کامل پیشرفت</a></div>' +
      '<div class="card"><div class="card-title"><span class="dot" style="background:var(--rose)"></span>دستاوردهای اخیر</div>' +
        (recentAch.length ? '<div class="grid">' + recentAch.map(a =>
          '<div class="card flat tight"><div class="row"><span style="font-size:22px">' + a.ico + '</span><div><b style="font-size:13px">' + a.name + '</b><br><small class="muted">' + a.desc + '</small></div></div></div>').join('') + '</div>'
          : '<p class="muted" style="font-size:13px">هنوز دستاوردی نداری. اولین درس را کامل کن.</p>') +
        '<a href="#/achievements" class="btn ghost block sm" style="margin-top:8px">همه دستاوردها</a></div>' +
      '<div class="card"><div class="card-title"><span class="dot"></span>میان‌برهای یادگیری</div>' +
        '<div class="grid">' +
          '<a class="btn secondary" href="#/code">' + icon('code') + ' ویرایشگر کد</a>' +
          '<a class="btn secondary" href="#/glossary">' + icon('cards') + ' واژه‌نامه</a>' +
          '<a class="btn secondary" href="#/notes">' + icon('note') + ' یادداشت‌ها</a>' +
          '<a class="btn secondary" href="#/search">' + icon('search') + ' جستجوی درس</a>' +
        '</div></div>';

    PA.render(html, 'داشبورد');
  };

  /* ---------------- roadmap ---------------- */
  const stageStatus = (st) => {
    const done = st.lessons.filter(id => S.lessonStatus(id) === 'done').length;
    if (done === st.lessons.length && st.lessons.length) return 'done';
    const firstId = st.lessons[0];
    if (S.getFreeMode() || done > 0 || (firstId && PA.unlocked(firstId))) return 'current';
    return 'locked';
  };

  PA.views.roadmap = function () {
    const stages = ROADMAP.map(st => {
      const state = stageStatus(st);
      const done = st.lessons.filter(id => S.lessonStatus(id) === 'done').length;
      return '<div class="stage ' + state + '">' +
        '<span class="node">' + (state === 'done' ? '✓' : fa(st.n)) + '</span>' +
        '<div class="stage-card' + (state !== 'locked' ? ' click' : '') + '"' + (state !== 'locked' ? ' data-go="#/stage/' + st.n + '"' : '') + '>' +
          '<h4>' + esc(st.title) + '</h4>' +
          '<div class="meta">' +
            '<span class="chip">' + fa(st.lessons.length) + ' درس</span>' +
            '<span class="chip">' + fa(st.hours) + ' ساعت</span>' +
            (state === 'done' ? '<span class="chip teal">تکمیل‌شده</span>' :
             state === 'current' ? '<span class="chip brand">' + fa(done) + '/' + fa(st.lessons.length) + ' در جریان</span>' :
             '<span class="chip locked">' + icon('lock') + ' قفل</span>') +
          '</div>' +
        '</div></div>';
    }).join('');

    const tracks = TRACKS.map(t =>
      '<div class="card click" data-go="#/track/' + t.id + '">' +
        '<div class="row between"><div class="row" style="gap:10px"><span style="font-size:22px">' + t.icon + '</span>' +
        '<b style="font-size:14px">' + t.title + '</b></div><span class="chev">‹</span></div>' +
        '<p class="muted" style="font-size:12.5px;margin:8px 0 0">' + t.desc + '</p>' +
        '<div class="row" style="margin-top:8px"><span class="chip">' + fa(t.hours) + ' ساعت</span><span class="chip brand">' + t.outcomes.length + ' مهارت</span></div>' +
      '</div>').join('');

    PA.render(
      '<div class="card"><div class="card-title"><span class="dot"></span>مسیر کامل پایتون در ۲۶ مرحله</div>' +
      '<p class="muted" style="font-size:13px">هر مرحله از یک پیش‌نیاز شروع می‌شود و با یک پروژه پایانی تمام می‌شود. درس بعدی وقتی باز می‌شود که پروژه درس فعلی تأیید شود.</p>' +
      '<div class="row"><span class="chip brand">' + fa(PA.overall().done) + '/' + fa(PA.overall().total) + ' درس</span><span class="chip teal">' + fa(ROADMAP.length) + ' مرحله</span></div></div>' +
      stages +
      '<h2 style="font-size:16px;margin:20px 0 10px">مسیرهای تخصصی</h2>' +
      '<div class="grid">' + tracks + '</div>', 'نقشه راه');
  };

  PA.views.stage = function (n) {
    const st = ROADMAP.find(s => s.n === n);
    if (!st) return PA.views.roadmap();
    const state = stageStatus(st);
    const lessons = st.lessons.map((id, i) => {
      const m = lessonMeta[id];
      if (!m) return '';
      const locked = !PA.unlocked(id);
      return '<button class="list-item ' + (S.lessonStatus(id) === 'done' ? 'done' : '') + (locked ? ' locked' : '') + '" ' +
        (locked ? 'disabled' : 'data-go="#/lesson/' + m.course.id + '/' + id + '"') + '>' +
        '<span class="ico">' + (S.lessonStatus(id) === 'done' ? '✓' : locked ? icon('lock') : fa(i + 1)) + '</span>' +
        '<span class="body"><b>' + esc(m.lesson.title) + '</b><small>' + esc(m.course.title) + '</small></span>' +
        statusChip(id) + '</button>';
    }).join('');

    PA.render(
      '<div class="card stage-hero">' +
        '<div class="row between"><span class="chip brand">مرحله ' + fa(st.n) + '</span>' + (state === 'done' ? '<span class="chip teal">تکمیل‌شده</span>' : '') + '</div>' +
        '<h1 style="font-size:20px;margin:10px 0 6px">' + esc(st.title) + '</h1>' +
        '<p class="muted" style="font-size:13.5px">' + esc(st.desc) + '</p>' +
        '<div class="row"><span class="chip">' + fa(st.lessons.length) + ' درس</span><span class="chip">' + fa(st.hours) + ' ساعت</span>' +
        '<span class="chip">' + fa(st.prereq.length ? 'پیش‌نیاز: مرحله ' + st.prereq.join('، ') : 'بدون پیش‌نیاز') + '</span></div>' +
        (window.PA_ILLUS ? '<div class="illus-box tight">' + window.PA_ILLUS.forTitle(st.title + ' ' + st.desc) + '</div>' : '') +
      '</div>' +
      '<div class="card"><div class="card-title"><span class="dot"></span>مهارت‌های این مرحله</div>' +
        '<ul class="check-list">' + st.skills.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul></div>' +
      '<div class="card"><div class="card-title"><span class="dot" style="background:var(--teal)"></span>درس‌ها</div>' + lessons + '</div>' +
      '<div class="card"><div class="card-title"><span class="dot" style="background:var(--amber)"></span>پروژه پایانی مرحله</div>' +
        '<p style="font-size:13.5px">' + esc(st.project) + '</p>' +
        '<div class="callout tip">پروژه‌های هر درس در صفحه همان درس بررسی می‌شوند. تا پروژه درس قبل تأیید نشود، درس بعد باز نمی‌شود.</div></div>' +
      '<a href="#/roadmap" class="btn ghost block">بازگشت به نقشه راه</a>', 'مرحله ' + fa(st.n));
  };

  PA.views.track = function (id) {
    const t = TRACKS.find(x => x.id === id);
    if (!t) return PA.views.roadmap();
    const lessons = t.stages.map(n => {
      const st = ROADMAP.find(s => s.n === n);
      return st ? '<button class="list-item" data-go="#/stage/' + st.n + '"><span class="ico">' + fa(st.n) + '</span>' +
        '<span class="body"><b>' + esc(st.title) + '</b><small>' + fa(st.lessons.length) + ' درس</small></span><span class="chev">‹</span></button>' : '';
    }).join('');
    PA.render(
      '<div class="card"><div class="row" style="gap:12px"><span style="font-size:34px">' + t.icon + '</span>' +
        '<div><h1 style="font-size:19px">' + esc(t.title) + '</h1><small class="muted">' + fa(t.hours) + ' ساعت · مسیر تخصصی</small></div></div>' +
        '<p style="margin-top:10px;font-size:13.5px">' + esc(t.desc) + '</p></div>' +
      '<div class="card"><div class="card-title"><span class="dot"></span>چه چیزی یاد می‌گیری</div>' +
        '<ul class="check-list">' + t.outcomes.map(o => '<li>' + esc(o) + '</li>').join('') + '</ul></div>' +
      '<div class="card"><div class="card-title"><span class="dot" style="background:var(--teal)"></span>مرحله‌های مرتبط</div>' + lessons + '</div>' +
      '<div class="card"><div class="card-title"><span class="dot" style="background:var(--amber)"></span>پروژه مسیر</div><p style="font-size:13.5px">' + esc(t.project) + '</p></div>' +
      '<a href="#/roadmap" class="btn ghost block">بازگشت</a>', t.title);
  };

  /* ---------------- courses ---------------- */
  PA.views.courses = function () {
    const cards = COURSES.map(c => {
      const p = PA.courseProgress(c.id);
      const st = ROADMAP.find(s => s.lessons.indexOf(c.lessons[0].id) >= 0);
      return '<div class="card click" data-go="#/course/' + c.id + '">' +
        '<div class="row between"><b style="font-size:14.5px">' + esc(c.title) + '</b>' + statusChip(c.lessons[0].id).replace(/^\<span class="chip[^"]*"\>/, '<span class="chip">') + '</div>' +
        '<p class="muted" style="font-size:12.5px;margin:6px 0 10px">' + esc(c.desc) + '</p>' +
        '<div class="progress"><i style="width:' + p.pct + '%"></i></div>' +
        '<div class="row between" style="margin-top:6px"><small class="muted">' + fa(p.done) + '/' + fa(p.total) + ' درس</small>' +
        (st ? '<small class="muted">مرحله ' + fa(st.n) + '</small>' : '<small class="muted">' + c.level + '</small>') + '</div></div>';
    }).join('');
    PA.render('<div class="card"><div class="card-title"><span class="dot"></span>' + fa(COURSES.length) + ' دوره · ' + fa(flat.length) + ' درس</div>' +
      '<p class="muted" style="font-size:13px">دوره‌ها به ترتیب نقشه راه مرتب شده‌اند. برای دسترسی آزاد به همه درس‌ها، «حالت آزاد» را در تنظیمات روشن کن.</p></div>' +
      '<div class="grid">' + cards + '</div>', 'دوره‌ها');
  };

  PA.views.course = function (cid) {
    const c = PA.course(cid);
    if (!c) return PA.views.courses();
    const p = PA.courseProgress(cid);
    const lessons = c.lessons.map((l, i) => {
      const locked = !PA.unlocked(l.id);
      return '<button class="list-item ' + (S.lessonStatus(l.id) === 'done' ? 'done' : '') + (locked ? ' locked' : '') + '" ' +
        (locked ? 'disabled' : 'data-go="#/lesson/' + cid + '/' + l.id + '"') + '>' +
        '<span class="ico">' + (S.lessonStatus(l.id) === 'done' ? '✓' : locked ? icon('lock') : fa(i + 1)) + '</span>' +
        '<span class="body"><b>' + esc(l.title) + '</b><small>' + esc(l.level) + '</small></span>' +
        statusChip(l.id) + '</button>';
    }).join('');
    PA.render(
      '<div class="card"><h1 style="font-size:19px">' + esc(c.title) + '</h1>' +
        '<p class="muted" style="font-size:13.5px">' + esc(c.desc) + '</p>' +
        (window.PA_ILLUS ? '<div class="illus-box tight">' + window.PA_ILLUS.forTitle(c.title + ' ' + c.desc) + '</div>' : '') +
        '<div class="progress"><i style="width:' + p.pct + '%"></i></div>' +
        '<div class="row between" style="margin-top:6px"><small class="muted">' + fa(p.done) + ' از ' + fa(p.total) + ' درس</small><small class="muted">' + fa(p.pct) + '٪</small></div></div>' +
      '<div class="card">' + lessons + '</div>', c.title.slice(0, 30));
  };

  /* ---------------- lesson reader ---------------- */
  let lessonStart = Date.now();
  PA.flushReadingTime = function () {
    if (!lessonStart) return;
    const min = (Date.now() - lessonStart) / 60000;
    if (min >= 0.75) S.addMinutes(Math.round(min));
    lessonStart = null;
  };

  function projectFor(l) {
    const ref = l.exercise || '';
    return {
      title: 'پروژه: ' + l.title,
      problem: 'برنامه‌ای بنویس که مفاهیم «' + l.title + '» را به کار ببرد و خروجی درست تولید کند. ' + ref,
      goal: 'هدف این پروژه تمرین عملی مفهوم درس است، نه تکرار متن درس.',
      difficulty: l.level,
      criteria: [
        'کد بدون خطای نگارشی اجرا شود.',
        'خروجی برنامه با خروجی مورد انتظار درس بخواند.',
        'از مفهوم اصلی درس استفاده شده باشد.'
      ]
    };
  }
  PA.projectFor = projectFor;

  PA.views.lesson = function (cid, lid) {
    const c = PA.course(cid);
    const l = c && c.lessons.find(x => x.id === lid);
    if (!c || !l) return PA.views.courses();
    if (!PA.unlocked(lid)) {
      PA.render('<div class="card empty"><img src="./img/empty.svg" alt=""><h2 style="font-size:16px">این درس هنوز قفل است</h2>' +
        '<p class="muted" style="font-size:13px;margin:8px 0 14px">برای باز شدن این درس، پروژه درس قبلی باید تأیید شود.</p>' +
        '<a class="btn" href="#/courses">بازگشت به دوره‌ها</a></div>', l.title);
      return;
    }
    S.setLastLesson(cid + '|' + lid);
    S.seen(lid);
    if (S.lessonStatus(lid) === 'notstarted') S.setLessonStatus(lid, 'learning');
    lessonStart = Date.now();

    const m = lessonMeta[lid];
    const idx = flat.findIndex(x => x.id === lid);
    const prev = idx > 0 ? flat[idx - 1] : null;
    const next = idx < flat.length - 1 ? flat[idx + 1] : null;
    const passed = S.passedProject(lid);
    const quizScore = S.getQuiz()[lid];

    const sections = [
      { id: 'goal', label: 'هدف' }, { id: 'explain', label: 'توضیح' }, { id: 'deep', label: 'عمیق‌تر' },
      { id: 'example', label: 'مثال' }, { id: 'code', label: 'کد' }, { id: 'run', label: 'خروجی' },
      { id: 'mistakes', label: 'اشتباهات' }, { id: 'tips', label: 'نکات' }, { id: 'practice', label: 'تمرین' },
      { id: 'quiz', label: 'آزمون' }, { id: 'project', label: 'پروژه' }, { id: 'summary', label: 'خلاصه' },
      { id: 'sources', label: 'منابع' }
    ];

    const prereqText = m && m.stage && m.stage.prereq.length
      ? 'مرحله ' + m.stage.prereq.join(' و ') + ' — ' + (prev ? 'درس قبلی: ' + lessonMeta[prev.id].lesson.title : '')
      : (prev ? 'درس قبلی: ' + lessonMeta[prev.id].lesson.title : 'این اولین درس مسیر است.');

    const html =
      '<div class="lesson-head">' +
        '<div class="row between"><div class="row" style="gap:6px">' + statusChip(lid) +
          '<span class="chip">' + esc(l.level) + '</span>' +
          (m && m.stage ? '<span class="chip">مرحله ' + fa(m.stage.n) + '</span>' : '') + '</div>' +
          '<button class="icon-btn" id="bmBtn" aria-label="نشان‌کردن" style="' + (S.isBookmarked(lid) ? 'color:var(--amber);border-color:rgba(255,180,67,.4)' : '') + '">' +
            '<svg viewBox="0 0 24 24">' + (S.isBookmarked(lid) ? '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z" fill="currentColor"/>' : '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z"/>') + '</svg></button>' +
        '</div>' +
        '<h1>' + esc(l.title) + '</h1>' +
        '<small class="muted">' + esc(c.title) + '</small>' +
      '</div>' +
      PA.illusFor(l, m && m.stage) +
      '<div class="lesson-nav">' + sections.map((s, i) => '<a href="#' + s.id + '" data-scroll="' + s.id + '">' + s.label + '</a>').join('') + '</div>' +

      '<div class="section" id="goal"><h2>هدف آموزشی</h2><p>' + esc(l.goal) + '</p>' +
        '<div class="callout"><b>پیش‌نیاز:</b> ' + esc(prereqText) + '</div></div>' +

      '<div class="section" id="explain"><h2>توضیح ساده و روان</h2><p>' + br(l.explain) + '</p></div>' +

      '<div class="section" id="deep"><h2>توضیح عمیق مفاهیم</h2>' +
        '<p><b style="color:var(--text)">چرا این مفهوم وجود دارد؟</b><br>' + br(l.why) + '</p>' +
        '<p><b style="color:var(--text)">چه مشکلی را حل می‌کند؟</b><br>' + br(l.problem) + '</p>' +
        '<p><b style="color:var(--text)">اجزای موضوع</b><br>' + br(l.parts) + '</p></div>' +

      '<div class="section" id="example"><h2>مثال از زندگی واقعی</h2><p>' + br(l.realworld) + '</p></div>' +

      '<div class="section" id="code"><h2>مثال کد و بررسی خط‌به‌خط</h2>' +
        PA.codeBlock(l.code || '') +
        '<p>' + br(l.codelines) + '</p></div>' +

      '<div class="section" id="run"><h2>خروجی اجرای کد</h2>' +
        '<div class="out"><span class="prompt">$ python main.py</span>\n' + esc(l.output || '') + '</div>' +
        '<div class="row" style="margin-top:8px"><a class="btn secondary sm" href="#/code" data-load-code="' + esc(l.code || '') + '">' + icon('play') + ' در ویرایشگر امتحان کن</a></div></div>' +

      '<div class="section" id="mistakes"><h2>اشتباهات رایج</h2><div class="callout warn">' + br(l.mistakes) + '</div></div>' +

      '<div class="section" id="tips"><h2>نکات مهم</h2><div class="callout tip">' + br(l.pro) + '</div>' +
        '<p><b style="color:var(--text)">مقایسه:</b> ' + br(l.compare) + '</p></div>' +

      '<div class="section" id="practice"><h2>تمرین مرحله‌ای</h2><p>' + br(l.exercise) + '</p>' +
        '<details class="card flat"><summary style="cursor:pointer;font-weight:700;font-size:13px">نمایش پاسخ تشریحی</summary>' +
        '<div style="margin-top:8px">' + PA.codeBlock(l.exerciseAnswer || '', { run: true }) + '</div></details></div>' +

      '<div class="section" id="quiz"><h2>آزمون پایان درس</h2>' +
        (l.quiz ? '<p>' + esc(l.quiz.q) + '</p><div id="quizBox">' +
          l.quiz.options.map((o, i) => '<div class="quiz-option" data-i="' + i + '"><span class="k">' + fa(i + 1) + '</span><span>' + esc(o) + '</span></div>').join('') +
          '</div><div id="quizResult" class="tiny muted" style="margin-top:6px">یک گزینه را انتخاب کن.</div>' +
          (quizScore ? '<small class="muted">بهترین نتیجه قبلی: ' + fa(quizScore) + '٪</small>' : '') : '<p class="muted">این درس آزمون ندارد.</p>') +
      '</div>' +

      '<div class="section" id="project"><h2>پروژه عملی درس</h2>' +
        '<div class="card ' + (passed ? '' : 'flat') + '"><div class="row between"><b style="font-size:14px">' + (passed ? 'پروژه تأیید شده ✓' : 'پروژه این درس') + '</b>' +
        (passed ? '<span class="chip teal">تأیید شد</span>' : '<span class="chip amber">لازم برای درس بعد</span>') + '</div>' +
        '<p style="font-size:13.5px;margin:8px 0">' + esc(l.project) + '</p>' +
        '<a class="btn ' + (passed ? 'secondary' : '') + ' block" href="#/project/' + cid + '/' + lid + '">' + (passed ? 'مشاهده پاسخ ثبت‌شده' : 'رفتن به پروژه و ارسال کد') + '</a></div></div>' +

      '<div class="section" id="summary"><h2>خلاصه درس</h2><div class="callout">' + br(l.summary) + '</div></div>' +

      '<div class="section" id="sources"><h2>منابع تکمیلی</h2>' +
        '<ul class="check-list"><li><a href="#/slides/' + cid + '/' + lid + '">اسلایدهای آماده این درس</a> — مرور سریع در ۱۲ اسلاید.</li>' +
        '<li><a href="#/glossary">واژه‌نامه پایتون</a> — اصطلاحات این درس را مرور کن.</li>' +
        '<li>مستندات رسمی: docs.python.org (نیازمند اینترنت)</li>' +
        (next ? '<li>درس بعدی: ' + esc(lessonMeta[next.id].lesson.title) + '</li>' : '<li>این آخرین درس مسیر است.</li>') +
        '</ul></div>' +

      '<div class="card"><div class="card-title"><span class="dot"></span>یادداشت سریع</div>' +
        '<textarea class="input" id="quickNote" rows="2" placeholder="نکته‌ای از این درس..."></textarea>' +
        '<div class="row" style="margin-top:8px"><button class="btn sm" id="saveNote">' + icon('plus') + ' ذخیره یادداشت</button>' +
        '<a class="btn ghost sm" href="#/notes">همه یادداشت‌ها</a></div></div>' +

      '<div class="row between" style="gap:8px">' +
        (prev ? '<a class="btn secondary" href="#/lesson/' + lessonMeta[prev.id].course.id + '/' + prev.id + '">قبلی</a>' : '<span></span>') +
        '<button class="btn ' + (passed ? 'accent' : 'secondary') + '" id="doneBtn"' + (S.lessonStatus(lid) === 'done' ? ' disabled' : '') + '>' +
          (S.lessonStatus(lid) === 'done' ? 'تکمیل شده' : 'تکمیل درس') + '</button>' +
        (next ? '<a class="btn secondary" href="#/lesson/' + lessonMeta[next.id].course.id + '/' + next.id + '" ' + (PA.unlocked(next.id) ? '' : 'aria-disabled="true" style="opacity:.5;pointer-events:none"') + '>بعدی</a>' : '<span></span>') +
      '</div>';

    PA.render(html, l.title);

    // interactions
    document.querySelectorAll('[data-scroll]').forEach(a => a.onclick = e => {
      e.preventDefault();
      const el = document.getElementById(a.getAttribute('data-scroll'));
      if (el) el.scrollIntoView({ behavior: S.getAnim() ? 'smooth' : 'auto', block: 'start' });
    });
    const bm = document.getElementById('bmBtn');
    if (bm) bm.onclick = () => {
      const on = S.toggleBookmark(lid);
      PA.toast(on ? 'درس نشان شد' : 'نشان حذف شد', 'ok');
      PA.views.lesson(cid, lid);
    };
    const sn = document.getElementById('saveNote');
    if (sn) sn.onclick = () => {
      const t = document.getElementById('quickNote').value.trim();
      if (!t) return PA.toast('یادداشت خالی است', 'bad');
      S.addNote({ id: 'n' + Date.now(), text: t, lessonId: lid, lessonTitle: l.title, ts: Date.now() });
      document.getElementById('quickNote').value = '';
      PA.toast('یادداشت ذخیره شد', 'ok');
    };
    const done = document.getElementById('doneBtn');
    if (done) done.onclick = () => {
      if (!passed) {
        PA.toast('اول پروژه این درس را با موفقیت پاس کن', 'bad');
        location.hash = '#/project/' + cid + '/' + lid;
        return;
      }
      PA.flushReadingTime();
      S.setLessonStatus(lid, 'done');
      S.addXP(10);
      S.touchDay();
      PA.celebrate('درس تکمیل شد!', '۱۰ امتیاز گرفتی. ' + (next ? 'درس بعدی باز شد.' : 'مسیر کامل شد.'), () => {
        if (next && PA.unlocked(next.id)) location.hash = '#/lesson/' + lessonMeta[next.id].course.id + '/' + next.id;
        else location.hash = '#/roadmap';
      });
    };
    if (l.quiz) {
      document.querySelectorAll('.quiz-option').forEach(el => el.onclick = () => {
        const i = Number(el.dataset.i);
        const right = i === l.quiz.answer;
        document.querySelectorAll('.quiz-option').forEach((e, j) => {
          e.classList.remove('correct', 'wrong');
          if (j === l.quiz.answer) e.classList.add('correct');
          else if (j === i) e.classList.add('wrong');
        });
        const res = document.getElementById('quizResult');
        res.style.color = right ? 'var(--teal)' : 'var(--rose)';
        res.textContent = right ? 'درست است. پاسخ صحیح گزینه ' + fa(l.quiz.answer + 1) + '.' : 'نادرست. پاسخ صحیح گزینه ' + fa(l.quiz.answer + 1) + ' است.';
        if (right) { S.setQuizScore(lid, 100); S.addXP(5); S.touchDay(); }
        else S.setQuizScore(lid, 0);
      });
    }
    const lc = document.querySelector('[data-load-code]');
    if (lc) lc.onclick = () => {
      try { localStorage.setItem('pa_playground', lc.getAttribute('data-load-code')); } catch (e) {}
    };
  };

  PA.celebrate = function (title, text, onClose) {
    const el = document.createElement('div');
    el.className = 'celebrate';
    el.innerHTML = '<div class="box"><span class="big">🎉</span><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p>' +
      '<button class="btn block" id="celOk">ادامه</button></div>';
    document.body.appendChild(el);
    if (S.getAnim()) {
      for (let i = 0; i < 14; i++) {
        const s = document.createElement('i');
        s.className = 'spark';
        s.style.left = (20 + Math.random() * 60) + '%';
        s.style.top = (30 + Math.random() * 30) + '%';
        s.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
        s.style.setProperty('--dy', (Math.random() * -140 - 30) + 'px');
        s.style.animationDelay = (Math.random() * .3) + 's';
        s.style.background = ['var(--amber)', 'var(--teal)', 'var(--brand)'][i % 3];
        el.appendChild(s);
      }
    }
    const close = () => { el.remove(); if (onClose) onClose(); };
    el.querySelector('#celOk').onclick = close;
    setTimeout(() => { if (document.body.contains(el)) close(); }, 4200);
  };

  PA.views._missing = function (name) {
    PA.render('<div class="card empty"><p>صفحه «' + esc(name) + '» بارگذاری نشد.</p></div>', 'خطا');
  };
})();
