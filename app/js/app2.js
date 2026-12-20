/* PYTHON ACADEMY — project lab, code editor, search, progress,
 * achievements, notes, glossary, flashcards, settings, router. */
(function () {
  'use strict';
  const S = window.Storage;
  const PA = window.PA;
  const esc = PA.esc, fa = PA.fa, icon = PA.icon, ring = PA.ring;

  /* ---------------- project lab ---------------- */
  function norm(s) {
    return String(s == null ? '' : s).replace(/\r/g, '').split('\n')
      .map(x => x.trim()).filter(Boolean).join('\n');
  }

  PA.evaluate = function (lesson, code, inputs) {
    const run = window.PyMini.run(code, inputs);
    const result = { pass: false, run, mode: 'exec', checks: [], expected: '', feedback: [] };
    if (!run.ok) {
      result.feedback.push('کد با خطا متوقف شد: ' + run.error + (run.line ? ' (خط ' + fa(run.line) + ')' : ''));
      result.feedback.push('خطا را برطرف کن و دوباره ارسال کن.');
      return result;
    }
    if (!norm(code)) {
      result.feedback.push('کد خالی است. کد پروژه را بنویس و دوباره ارسال کن.');
      return result;
    }
    const refSrc = (lesson.exerciseAnswer && lesson.exerciseAnswer.trim()) || lesson.code || '';
    const ref = window.PyMini.run(refSrc, inputs);
    const need = ['print', 'if', 'for', 'while', 'def', 'input', '['].filter(t => refSrc.indexOf(t) >= 0);
    const missing = need.filter(t => code.indexOf(t) < 0);
    result.checks.push({ name: 'کد بدون خطا اجرا می‌شود', ok: true });

    if (ref.ok && norm(ref.output)) {
      result.expected = ref.output;
      const same = norm(run.output) === norm(ref.output);
      result.checks.push({ name: 'خروجی با پاسخ مرجع می‌خواند', ok: same });
      if (!same) {
        result.feedback.push('خروجی برنامه با خروجی مورد انتظار یکی نیست.');
        if (!norm(run.output)) result.feedback.push('برنامه هیچ چیزی چاپ نکرد؛ از print استفاده کن.');
      }
      if (missing.length) {
        result.checks.push({ name: 'مفاهیم درس به کار رفته‌اند', ok: false });
        result.feedback.push('از این بخش‌های درس در کد استفاده کن: ' + missing.join('، '));
      } else {
        result.checks.push({ name: 'مفاهیم درس به کار رفته‌اند', ok: true });
      }
      result.pass = same && !missing.length;
    } else {
      if (norm(code).split('\n').length < 2) {
        result.feedback.push('کد بسیار کوتاه است. پروژه باید چند خط منطقی داشته باشد.');
        return result;
      }
      result.mode = 'structure';
      const used = ['print', 'def', 'if', 'for', 'while'].filter(t => code.indexOf(t) >= 0);
      result.checks.push({ name: 'دستور چاپ یا منطق اصلی موجود است', ok: used.length >= 1 });
      result.checks.push({ name: 'مفاهیم درس به کار رفته‌اند', ok: missing.length === 0 });
      if (!used.length) result.feedback.push('کد باید حداقل یک دستور اجرایی روشن داشته باشد (print، if یا for).');
      if (missing.length) result.feedback.push('از این بخش‌های درس در کد استفاده کن: ' + missing.join('، '));
      result.feedback.push('این درس به کتابخانه خارجی یا فایل نیاز دارد؛ موتور داخلی فقط کد پایه را اجرا می‌کند. بررسی به‌صورت ساختاری انجام شد.');
      result.pass = used.length >= 1 && missing.length === 0;
    }
    if (result.pass) result.feedback.unshift('همه معیارها برآورده شد.');
    return result;
  };

  function bindEditor(ta, gutter) {
    const sync = () => {
      const lines = ta.value.split('\n').length;
      let g = '';
      for (let i = 1; i <= Math.max(lines, 6); i++) g += i + '\n';
      if (gutter) gutter.textContent = g;
    };
    ta.addEventListener('input', sync);
    ta.addEventListener('keydown', e => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const st = ta.selectionStart, en = ta.selectionEnd;
        ta.value = ta.value.slice(0, st) + '    ' + ta.value.slice(en);
        ta.selectionStart = ta.selectionEnd = st + 4;
        sync();
      }
    });
    sync();
    return sync;
  }
  PA.bindEditor = bindEditor;

  PA.views.project = function (cid, lid) {
    const m = PA.meta(lid);
    const lesson = m && m.lesson;
    if (!lesson) return PA.views.courses();
    if (!PA.unlocked(lid)) return PA.views.lesson(cid, lid);
    const p = PA.projectFor(lesson);
    const saved = S.getProject(lid);
    const starter = saved && saved.code ? saved.code :
      '# پروژه درس: ' + lesson.title + '\n# صورت مسئله:\n# ' + String(lesson.project).replace(/\n/g, '\n# ') + '\n\n# کد خود را اینجا بنویس\n';
    const passed = !!(saved && saved.passed);

    PA.render(
      '<div class="card"><div class="row between"><span class="chip ' + (passed ? 'teal' : 'amber') + '">' + (passed ? 'تأیید شده' : 'در انتظار ارسال') + '</span>' +
        '<span class="chip">' + esc(p.difficulty) + '</span></div>' +
        '<h1 style="font-size:18px;margin:10px 0 6px">' + esc(p.title) + '</h1>' +
        '<p class="muted" style="font-size:13.5px">' + esc(p.problem) + '</p>' +
        '<div class="callout"><b>هدف:</b> ' + esc(p.goal) + '</div></div>' +

      '<div class="card"><div class="card-title"><span class="dot"></span>معیارهای ارزیابی</div>' +
        '<ul class="check-list">' + p.criteria.map(c => '<li>' + esc(c) + '</li>').join('') +
        '<li>خروجی با پاسخ مرجع مقایسه می‌شود، نه با فشردن یک دکمه.</li></ul></div>' +

      '<div class="card"><div class="card-title"><span class="dot" style="background:var(--teal)"></span>کد تو</div>' +
        '<div class="editor"><div class="gutter"></div><textarea id="pCode" spellcheck="false"></textarea></div>' +
        '<div class="field" style="margin-top:10px"><span>ورودی برنامه (هر مقدار در یک خط، اگر برنامه input دارد)</span>' +
        '<input class="input mono" id="pIn" placeholder="مثلا: 5" value="' + esc(saved && saved.inputs || '') + '"></div>' +
        '<div class="row"><button class="btn secondary" id="pRun">' + icon('play') + ' اجرا</button>' +
        '<button class="btn accent" id="pSend">ارسال و بررسی</button>' +
        '<button class="btn ghost sm" id="pClear">پاک کردن</button></div>' +
        '<div id="pOut" style="margin-top:10px"></div></div>' +

      '<div class="card"><div class="card-title"><span class="dot" style="background:var(--amber)"></span>راهنما</div>' +
        '<ul class="check-list"><li>اول صورت مسئله را بخوان و ورودی‌ها را مشخص کن.</li>' +
        '<li>کد را مرحله‌ای بنویس و بعد از هر مرحله «اجرا» را بزن.</li>' +
        '<li>اگر خطا دیدی، شماره خط را پیدا کن و همان خط را اصلاح کن.</li>' +
        '<li>بعد از اطمینان، «ارسال و بررسی» را بزن.</li></ul></div>' +
      '<a href="#/lesson/' + cid + '/' + lid + '" class="btn ghost block">بازگشت به درس</a>',
      'پروژه درس');

    const ta = document.getElementById('pCode');
    const gut = document.querySelector('.editor .gutter');
    ta.value = starter;
    const sync = bindEditor(ta, gut);
    const outBox = document.getElementById('pOut');
    const inputs = () => document.getElementById('pIn').value.split('\n').map(x => x.trim()).filter(Boolean);

    function showRun(res) {
      outBox.innerHTML = '<div class="out' + (res.ok ? '' : ' err') + '">' +
        (res.ok ? '<span class="prompt">$ python main.py</span>\n' + esc(res.output || '(بدون خروجی)')
          : '<span class="prompt">$ python main.py</span>\n' + esc(res.output ? res.output + '\n' : '') + 'خطا: ' + esc(res.error) + (res.line ? ' — خط ' + fa(res.line) : '')) +
        '</div>';
    }

    document.getElementById('pRun').onclick = () => {
      S.addXP(1);
      showRun(window.PyMini.run(ta.value, inputs()));
    };
    document.getElementById('pClear').onclick = () => {
      ta.value = '# کد جدید\n';
      sync();
      outBox.innerHTML = '';
    };
    document.getElementById('pSend').onclick = () => {
      const res = PA.evaluate(lesson, ta.value, inputs());
      S.setProject(lid, { passed: res.pass, ts: Date.now(), code: ta.value, inputs: document.getElementById('pIn').value, out: res.run.output, mode: res.mode });
      let html = '<div class="out' + (res.pass ? '' : ' err') + '">';
      html += res.checks.map(c => (c.ok ? '✓ ' : '✗ ') + c.name).join('\n');
      if (res.feedback.length) html += '\n\n' + res.feedback.join('\n');
      if (!res.pass && res.expected) html += '\n\nخروجی مورد انتظار:\n' + res.expected;
      if (!res.pass && res.run.ok && res.run.output) html += '\n\nخروجی کد تو:\n' + res.run.output;
      html += '</div>';
      outBox.innerHTML = html;

      if (res.pass) {
        if (S.lessonStatus(lid) !== 'done') {
          S.setLessonStatus(lid, 'done');
          S.addXP(40);
          S.touchDay();
          S.addMinutes(4);
          PA.celebrate('پروژه تأیید شد!', 'درس تکمیل شد، ۴۰ امتیاز گرفتی و درس بعدی باز شد.', () => {
            location.hash = '#/lesson/' + cid + '/' + lid;
          });
        } else {
          S.addXP(5);
          PA.toast('پروژه تأیید شد', 'ok');
        }
      } else {
        PA.toast('پروژه تأیید نشد؛ بازخورد را بخوان', 'bad');
      }
      PA.updateNav();
    };
  };

  /* ---------------- code playground ---------------- */
  const SAMPLES = [
    { name: 'سلام دنیا', code: 'name = "دوست من"\nprint(f"سلام {name}!")\nprint("پایتون آسان است.")' },
    { name: 'فاکتوریل با تابع', code: 'def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n-1)\n\nfor i in range(1, 6):\n    print(i, fact(i))' },
    { name: 'مجموع نمرات', code: 'scores = [18, 15, 20, 12]\ntotal = 0\nfor s in scores:\n    total += s\nprint("میانگین:", total / len(scores))' },
    { name: 'تشخیص عدد اول', code: 'n = int(input())\nis_prime = True\nfor i in range(2, n):\n    if n % i == 0:\n        is_prime = False\n        break\nif n < 2:\n    is_prime = False\nprint("اول است" if is_prime else "اول نیست")' },
    { name: 'دیکشنری و پیمایش', code: 'book = {"title": "پایتون از صفر", "pages": 240}\nfor k, v in book.items():\n    print(k, ":", v)\nprint("تعداد کلیدها:", len(book))' }
  ];

  PA.views.code = function () {
    const saved = (PA._playground != null) ? PA._playground : (localStorage.getItem('pa_playground') || SAMPLES[0].code);
    localStorage.removeItem('pa_playground');
    PA.render(
      '<div class="card"><div class="card-title"><span class="dot"></span>ویرایشگر کد آفلاین</div>' +
        '<p class="muted" style="font-size:13px">این ویرایشگر کد را با موتور Python داخلی اپ اجرا می‌کند. پشتیبانی: متغیر، شرط، حلقه، تابع، لیست، دیکشنری، print و input. کتابخانه‌های خارجی (requests، pandas، فایل و شبکه) اجرا نمی‌شوند.</p>' +
        '<div class="row"><select class="input" id="sampleSel" style="flex:1;min-width:140px">' +
          '<option value="">— نمونه کد —</option>' +
          SAMPLES.map((s, i) => '<option value="' + i + '">' + esc(s.name) + '</option>').join('') +
        '</select></div></div>' +
      '<div class="card"><div class="editor"><div class="gutter"></div><textarea id="gCode" spellcheck="false"></textarea></div>' +
        '<div class="field" style="margin-top:10px"><span>ورودی برنامه (هر مقدار یک خط)</span>' +
        '<input class="input mono" id="gIn" placeholder="ورودی input()"></div>' +
        '<div class="row"><button class="btn" id="gRun">' + icon('play') + ' اجرا</button>' +
        '<button class="btn secondary" id="gCopy">کپی کد</button>' +
        '<button class="btn ghost" id="gClear">پاک کردن</button></div>' +
        '<div id="gOut" style="margin-top:10px"><div class="out muted">خروجی اینجا نمایش داده می‌شود.</div></div></div>' +
      '<div class="card"><div class="card-title"><span class="dot" style="background:var(--teal)"></span>کدهای آماده برای تمرین</div>' +
        '<div class="list">' + SAMPLES.map((s, i) =>
          '<button class="list-item" data-sample="' + i + '"><span class="ico">' + fa(i + 1) + '</span><span class="body"><b>' + esc(s.name) + '</b></span><span class="chev">‹</span></button>').join('') +
        '</div></div>', 'ویرایشگر کد');

    const ta = document.getElementById('gCode');
    ta.value = saved;
    const sync = bindEditor(ta, document.querySelector('.editor .gutter'));
    const out = document.getElementById('gOut');
    const runNow = () => {
      const inputs = document.getElementById('gIn').value.split('\n').map(x => x.trim()).filter(Boolean);
      const res = window.PyMini.run(ta.value, inputs);
      out.innerHTML = res.ok
        ? '<div class="out"><span class="prompt">$ python main.py</span>\n' + esc(res.output || '(بدون خروجی)') + '</div>'
        : '<div class="out err"><span class="prompt">$ python main.py</span>\n' + esc(res.output ? res.output + '\n' : '') + 'خطا: ' + esc(res.error) + (res.line ? ' — خط ' + fa(res.line) : '') + '</div>';
      try { localStorage.setItem('pa_pg_code', ta.value); } catch (e) {}
      try { localStorage.setItem('pa_pg_in', document.getElementById('gIn').value); } catch (e) {}
    };
    document.getElementById('gRun').onclick = runNow;
    ta.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runNow(); } });
    document.getElementById('gCopy').onclick = () => {
      if (window.Native && window.Native.copyText) window.Native.copyText(ta.value);
      else { try { navigator.clipboard.writeText(ta.value); } catch (e) {} }
      PA.toast('کد کپی شد', 'ok');
    };
    document.getElementById('gClear').onclick = () => { ta.value = ''; sync(); out.innerHTML = ''; };
    document.getElementById('sampleSel').onchange = e => {
      const i = e.target.value;
      if (i === '') return;
      ta.value = SAMPLES[Number(i)].code;
      sync();
      e.target.value = '';
    };
    document.querySelectorAll('[data-sample]').forEach(b => b.onclick = () => {
      ta.value = SAMPLES[Number(b.getAttribute('data-sample'))].code;
      sync();
      window.scrollTo({ top: 0 });
    });
  };

  /* ---------------- search ---------------- */
  PA.views.search = function (q) {
    const query = (q || '').trim();
    const ql = query.toLowerCase();
    let results = [];
    if (query.length >= 2) {
      PA.data.COURSES.forEach(c => c.lessons.forEach(l => {
        const hay = [l.title, l.goal, l.explain, l.summary, l.exercise, l.project].join(' ');
        if (hay.toLowerCase().indexOf(ql) >= 0) results.push({ type: 'lesson', c, l });
      }));
      PA.data.GLOSSARY.forEach(g => {
        if ((g.fa + ' ' + g.en + ' ' + g.def).toLowerCase().indexOf(ql) >= 0) results.push({ type: 'term', g });
      });
    }
    const lessonRows = results.filter(r => r.type === 'lesson').map(r =>
      '<button class="list-item" data-go="#/lesson/' + r.c.id + '/' + r.l.id + '">' +
      '<span class="ico">' + icon('book') + '</span><span class="body"><b>' + esc(r.l.title) + '</b><small>' + esc(r.c.title) + '</small></span>' +
      PA.statusChip(r.l.id) + '</button>').join('');
    const termRows = results.filter(r => r.type === 'term').map(r =>
      '<div class="list-item"><span class="ico">Aa</span><span class="body"><b>' + esc(r.g.fa) + ' — ' + esc(r.g.en) + '</b><small>' + esc(r.g.def) + '</small></span></div>').join('');

    PA.render(
      '<div class="card"><div class="field" style="margin:0"><span>جستجو در درس‌ها و واژه‌نامه</span>' +
        '<input class="input" id="q" placeholder="مثلا: حلقه، دیکشنری، تابع" value="' + esc(query) + '"></div>' +
        '<div class="row" style="margin-top:8px"><span class="chip">' + fa(results.length) + ' نتیجه</span>' +
        '<span class="chip brand">درس‌ها</span><span class="chip teal">واژه‌نامه</span></div></div>' +
      (query.length < 2 ? '<div class="empty"><img src="./img/empty.svg" alt=""><p>حداقل دو حرف بنویس.</p></div>' :
        results.length === 0 ? '<div class="empty"><img src="./img/empty.svg" alt=""><p>نتیجه‌ای پیدا نشد.</p></div>' :
        '<div class="card">' + lessonRows + termRows + '</div>'), 'جستجو');

    const inp = document.getElementById('q');
    inp.focus();
    inp.selectionStart = inp.value.length;
    let t = null;
    inp.oninput = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const v = inp.value;
        PA._searchQ = v;
        PA.views.search(v);
      }, 260);
    };
  };

  /* ---------------- progress ---------------- */
  PA.views.progress = function () {
    const ov = PA.overall();
    const prj = PA.projectsPassed();
    const mins = PA.totalMinutes();
    const streak = S.getStreak();
    const skillGroups = [
      { name: 'مبانی', stages: [1,2,3,4,5,6] }, { name: 'منطق و داده', stages: [7,8,9,10] },
      { name: 'توابع و ماژول', stages: [11,12,13,14] }, { name: 'شی‌گرا و پیشرفته', stages: [15,16,17,18,23] },
      { name: 'تست، Git و API', stages: [19,20,21,22] }, { name: 'پروژه و تخصص', stages: [24,25,26] }
    ].map(g => {
      const ids = [];
      g.stages.forEach(n => { const st = PA.data.ROADMAP.find(x => x.n === n); if (st) ids.push(...st.lessons); });
      const done = ids.filter(i => S.lessonStatus(i) === 'done').length;
      return { name: g.name, pct: ids.length ? Math.round(done / ids.length * 100) : 0, done, total: ids.length };
    });

    const stageRows = PA.data.ROADMAP.map(st => {
      const done = st.lessons.filter(i => S.lessonStatus(i) === 'done').length;
      const pct = Math.round(done / st.lessons.length * 100);
      return '<div class="skill"><div class="top"><b>' + fa(st.n) + '. ' + esc(st.title) + '</b><span>' + fa(done) + '/' + fa(st.lessons.length) + '</span></div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div></div>';
    }).join('');

    const seen = Object.keys(S.getSeen()).sort((a, b) => S.getSeen()[b] - S.getSeen()[a]).slice(0, 5);
    const history = seen.map(id => {
      const m = PA.meta(id);
      if (!m) return '';
      return '<button class="list-item" data-go="#/lesson/' + m.course.id + '/' + id + '"><span class="ico">' + icon('clock') + '</span>' +
        '<span class="body"><b>' + esc(m.lesson.title) + '</b><small>' + new Date(S.getSeen()[id]).toLocaleDateString('fa-IR') + '</small></span><span class="chev">‹</span></button>';
    }).join('');

    const sorted = skillGroups.slice().sort((a, b) => a.pct - b.pct);
    const weak = sorted[0], strong = sorted[sorted.length - 1];

    PA.render(
      '<div class="card"><div class="row" style="gap:18px">' + ring(ov.pct, 96, 'کل مسیر') +
        '<div style="flex:1"><h2 style="font-size:16px">' + fa(ov.done) + ' از ' + fa(ov.total) + ' درس</h2>' +
        '<p class="muted" style="font-size:12.5px;margin:4px 0 0">' + fa(PA.projectsPassed()) + ' پروژه تأییدشده · ' + fa(S.getXP()) + ' امتیاز · سطح ' + fa(S.level()) + '</p></div></div>' +
        '<div class="stats"><div class="stat"><b>' + fa(mins) + '</b><span>دقیقه</span></div>' +
        '<div class="stat teal"><b>' + fa(streak.count) + '</b><span>روز پیوسته</span></div>' +
        '<div class="stat amber"><b>' + fa(prj) + '</b><span>پروژه</span></div>' +
        '<div class="stat brand"><b>' + fa(S.level()) + '</b><span>سطح</span></div></div></div>' +

      '<div class="grid"><div class="card"><div class="card-title"><span class="dot teal"></span>نقاط قوت</div>' +
        '<p style="font-size:13.5px;margin:0"><b>' + esc(strong.name) + '</b> با ' + fa(strong.pct) + '٪ پیشرفت</p>' +
        '<small class="muted">در این بخش خوب پیش رفته‌ای. سعی کن پروژه‌های همین بخش را هم کامل کنی.</small></div>' +
        '<div class="card"><div class="card-title"><span class="dot" style="background:var(--amber)"></span>نیاز به تمرین</div>' +
        '<p style="font-size:13.5px;margin:0"><b>' + esc(weak.name) + '</b> با ' + fa(weak.pct) + '٪ پیشرفت</p>' +
        '<small class="muted">از این بخش شروع کن؛ کوچک‌ترین قدم، بهترین قدم است.</small></div></div>' +

      '<div class="card"><div class="card-title"><span class="dot"></span>پیشرفت هر مرحله</div>' + stageRows + '</div>' +
      '<div class="card"><div class="card-title"><span class="dot" style="background:var(--teal)"></span>آخرین درس‌های دیده‌شده</div>' +
        (history || '<p class="muted" style="font-size:13px">هنوز درسی باز نکرده‌ای.</p>') + '</div>' +
      '<div class="card"><div class="card-title"><span class="dot" style="background:var(--amber)"></span>تقویم مطالعه</div>' + PA.heatmap(70) + '</div>', 'پیشرفت');
  };

  /* ---------------- achievements ---------------- */
  PA.views.achievements = function () {
    const list = PA.achievements();
    const got = list.filter(a => a.got).length;
    PA.render(
      '<div class="card about-row" style="display:flex;gap:14px;align-items:center">' +
        '<img src="./img/trophy.svg" alt="" style="width:56px;height:56px;flex:none">' +
        '<div><h2 style="font-size:16px;margin:0">' + fa(got) + ' از ' + fa(list.length) + ' دستاورد</h2>' +
        '<small class="muted">' + (got === list.length ? 'همه دستاوردها را گرفتی!' : 'با ادامه مسیر، نشان‌های بیشتری باز می‌شود.') + '</small></div></div>' +
      '<div class="grid">' + list.map(a =>
        '<div class="card" style="opacity:' + (a.got ? 1 : .55) + '">' +
        '<div class="row" style="gap:10px"><span style="font-size:24px">' + (a.got ? a.ico : '🔒') + '</span>' +
        '<div><b style="font-size:13.5px">' + esc(a.name) + '</b><br><small class="muted">' + esc(a.desc) + '</small></div></div></div>').join('') + '</div>', 'دستاوردها');
  };

  /* ---------------- notes ---------------- */
  PA.views.notes = function () {
    const notes = S.getNotes();
    PA.render(
      '<div class="card"><div class="card-title"><span class="dot"></span>یادداشت جدید</div>' +
        '<textarea class="input" id="nText" rows="3" placeholder="نکته، سؤال یا خلاصه درس..."></textarea>' +
        '<div class="row" style="margin-top:8px"><button class="btn" id="nAdd">' + icon('plus') + ' افزودن</button>' +
        '<span class="chip">' + fa(notes.length) + ' یادداشت</span></div></div>' +
      (notes.length === 0 ? '<div class="empty"><img src="./img/empty.svg" alt=""><p>هنوز یادداشتی نداری.</p></div>' :
        '<div class="card">' + notes.map(n =>
          '<div style="padding:10px 0;border-bottom:1px solid var(--line)">' +
          '<div class="row between"><small class="muted">' + new Date(n.ts).toLocaleString('fa-IR') + '</small>' +
          (n.lessonTitle ? '<span class="chip brand">' + esc(n.lessonTitle) + '</span>' : '') + '</div>' +
          '<p style="margin:6px 0 8px;font-size:13.5px">' + PA.esc(n.text).replace(/\n/g, '<br>') + '</p>' +
          '<button class="btn danger sm" data-del-note="' + n.id + '">حذف</button></div>').join('') + '</div>'), 'یادداشت‌ها');

    document.getElementById('nAdd').onclick = () => {
      const v = document.getElementById('nText').value.trim();
      if (!v) return PA.toast('یادداشت خالی است', 'bad');
      S.addNote({ id: 'n' + Date.now(), text: v, ts: Date.now() });
      PA.views.notes();
    };
    document.querySelectorAll('[data-del-note]').forEach(b => b.onclick = () => {
      S.deleteNote(b.getAttribute('data-del-note'));
      PA.views.notes();
    });
  };

  /* ---------------- glossary + flashcards ---------------- */
  PA.views.glossary = function () {
    const q = (PA._glossQ || '').toLowerCase();
    const list = PA.data.GLOSSARY.filter(g => !q || (g.fa + g.en + g.def).toLowerCase().indexOf(q) >= 0);
    PA.render(
      '<div class="card"><div class="field" style="margin:0"><span>واژه‌نامه تخصصی پایتون</span>' +
        '<input class="input" id="gq" placeholder="جستجوی اصطلاح فارسی یا انگلیسی" value="' + esc(PA._glossQ || '') + '"></div>' +
        '<div class="row" style="margin-top:8px"><a class="btn secondary sm" href="#/flashcards">' + icon('cards') + ' فلش‌کارت</a>' +
        '<span class="chip">' + fa(list.length) + ' اصطلاح</span></div></div>' +
      '<div class="card">' + list.map(g =>
        '<div style="padding:10px 0;border-bottom:1px solid var(--line)">' +
        '<div class="row between"><b style="font-size:14px">' + esc(g.fa) + '</b><code class="chip mono">' + esc(g.en) + '</code></div>' +
        '<p class="muted" style="font-size:13px;margin:4px 0">' + esc(g.def) + '</p>' +
        (g.ex ? '<div class="out" style="padding:6px 10px;font-size:11.5px">' + esc(g.ex) + '</div>' : '') + '</div>').join('') + '</div>', 'واژه‌نامه');

    const inp = document.getElementById('gq');
    let t = null;
    inp.oninput = () => {
      clearTimeout(t);
      t = setTimeout(() => { PA._glossQ = inp.value; PA.views.glossary(); }, 250);
    };
  };

  PA.views.flashcards = function () {
    const all = PA.data.GLOSSARY;
    if (!PA._deck) {
      PA._deck = all.map((_, i) => i).sort(() => Math.random() - .5).slice(0, 20);
      PA._deckPos = 0;
      PA._deckKnown = 0;
    }
    const pos = PA._deckPos % PA._deck.length;
    const g = all[PA._deck[pos]];
    PA.render(
      '<div class="card"><div class="row between"><span class="chip brand">کارت ' + fa(pos + 1) + ' از ' + fa(PA._deck.length) + '</span>' +
        '<span class="chip teal">درست: ' + fa(PA._deckKnown) + '</span></div>' +
        '<p class="muted" style="font-size:12.5px;margin:8px 0 0">روی کارت بزن تا معنی را ببینی. این کارت‌ها از واژه‌نامه اپ ساخته شده‌اند.</p></div>' +
      '<div class="flashcard" id="fc"><div class="inner">' +
        '<div class="face"><b>' + esc(g.fa) + '</b><small class="mono">' + esc(g.en) + '</small><small class="muted">برای دیدن معنی فشار بده</small></div>' +
        '<div class="face back"><b style="font-size:15px">' + esc(g.fa) + '</b><small>' + esc(g.def) + '</small>' +
        (g.ex ? '<code class="chip mono">' + esc(g.ex) + '</code>' : '') + '</div>' +
      '</div></div>' +
      '<div class="row" style="margin-top:12px"><button class="btn accent" id="fKnow">می‌دانستم</button>' +
        '<button class="btn secondary" id="fNext">کارت بعدی</button>' +
        '<a class="btn ghost sm" href="#/glossary">واژه‌نامه</a></div>', 'فلش‌کارت');

    const fc = document.getElementById('fc');
    fc.onclick = () => fc.classList.toggle('flip');
    document.getElementById('fKnow').onclick = () => {
      PA._deckKnown++;
      PA._deckPos++;
      PA.views.flashcards();
    };
    document.getElementById('fNext').onclick = () => {
      PA._deckPos++;
      PA.views.flashcards();
    };
  };

  /* ---------------- account (Supabase auth) ---------------- */
  const AUTH = window.PA_AUTH;
  function googIcon() {
    return '<svg viewBox="0 0 48 48" class="gicon" aria-hidden="true">' +
      '<path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.2 17.6 9.5 24 9.5z"/>' +
      '<path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-2.8-.4-4.1H24v8.4h12.5c-.3 2.1-1.6 5.2-4.6 7.3l7.6 5.9c4.4-4.1 6.6-10.1 6.6-17.5z"/>' +
      '<path fill="#FBBC05" d="M10.4 28.7A14.6 14.6 0 0 1 9.6 24c0-1.6.3-3.2.8-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8z"/>' +
      '<path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.5-5.9l-7.6-5.9c-2.1 1.4-4.8 2.4-7.9 2.4-6.4 0-11.7-3.7-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
  }
  function authError(msg) {
    const box = document.getElementById('aErr');
    if (!box) return;
    box.textContent = msg || '';
    box.hidden = !msg;
  }
  function authBusy(on) {
    const b = document.getElementById('aSubmit');
    if (b) { b.disabled = !!on; b.textContent = on ? 'لطفاً صبر کن…' : b.getAttribute('data-label'); }
  }

  async function afterAuth() {
    AUTH.setGuest(false);
    PA.toast('وارد شدی', 'ok');
    try {
      const cloud = await AUTH.pull();
      const doneOf = st => Object.keys((st && st.progress) || {}).filter(k => st.progress[k] === 'done').length;
      if (cloud && cloud.state && doneOf(cloud.state) > doneOf(S.state)) {
        if (confirm('در حساب تو پیشرفت بیشتری ذخیره شده است (' + fa(doneOf(cloud.state)) + ' درس). بارگیری شود؟ با تأیید، پیشرفت فعلی این گوشی جایگزین می‌شود.')) {
          S.restore(JSON.stringify({ data: cloud.state }));
          location.reload();
          return;
        }
      }
      await AUTH.push(S.state);
    } catch (e) {
      PA.toast(e.message || 'همگام‌سازی انجام نشد', 'bad');
    }
    location.hash = '#/';
    PA.views.dashboard();
    PA.updateNav();
  }

  PA.views.auth = function (mode) {
    if (!AUTH || !AUTH.enabled) {
      PA.render('<div class="card"><div class="card-title"><span class="dot"></span>حساب کاربری</div>' +
        '<p style="font-size:13px">ورود به حساب در این نسخه تنظیم نشده است. همه امکانات بدون حساب کار می‌کنند.</p></div>' +
        '<a class="btn ghost block" href="#/">بازگشت</a>', 'حساب من');
      return;
    }
    const signup = mode === 'signup';
    PA.render(
      '<div class="auth-hero"><div class="auth-logo">PY</div>' +
        '<h1>به PYTHON ACADEMY خوش آمدی</h1>' +
        '<p class="muted">با حساب، پیشرفت و پروژه‌هایت روی هر گوشی برمی‌گردد.</p></div>' +
      '<div class="seg auth-tabs">' +
        '<button data-auth-tab="login" class="' + (signup ? '' : 'on') + '">ورود</button>' +
        '<button data-auth-tab="signup" class="' + (signup ? 'on' : '') + '">ثبت‌نام</button>' +
      '</div>' +
      '<div class="card auth-card">' +
        '<button class="btn secondary block auth-google" id="aGoogle">' + googIcon() + '<span>ادامه با گوگل</span></button>' +
        '<p class="auth-hint muted">صفحه ورود گوگل باز می‌شود؛ یک حساب را انتخاب کن یا ایمیل و رمز بزن.</p>' +
        '<div class="auth-or"><span>یا با ایمیل</span></div>' +
        (signup ? '<label class="field"><span>نام نمایشی</span><input class="input" id="aName" type="text" autocomplete="name" placeholder="مثلاً امیر"></label>' : '') +
        '<label class="field"><span>ایمیل</span><input class="input" id="aEmail" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com"></label>' +
        '<label class="field"><span>رمز عبور</span><input class="input" id="aPass" type="password" autocomplete="' + (signup ? 'new-password' : 'current-password') + '" placeholder="حداقل ۶ کاراکتر"></label>' +
        '<div class="auth-err" id="aErr" hidden></div>' +
        '<button class="btn block" id="aSubmit" data-label="' + (signup ? 'ساخت حساب' : 'ورود') + '">' + (signup ? 'ساخت حساب' : 'ورود') + '</button>' +
      '</div>' +
      '<button class="btn ghost block" id="aGuest" style="margin-top:10px">ادامه بدون حساب (آفلاین)</button>' +
      '<p class="auth-note muted">ورود اختیاری است. همه درس‌ها، پروژه‌ها و امکانات بدون حساب هم کار می‌کنند.</p>', 'حساب من');

    document.querySelectorAll('[data-auth-tab]').forEach(b => b.onclick = () => PA.views.auth(b.getAttribute('data-auth-tab')));
    document.getElementById('aGuest').onclick = () => {
      AUTH.setGuest(true);
      location.hash = '#/';
      PA.views.dashboard();
      PA.updateNav();
    };
    document.getElementById('aGoogle').onclick = async (ev) => {
      if (window.PA_CONFIG && window.PA_CONFIG.google === false) return authError('ورود با گوگل خاموش است.');
      const btn = ev.currentTarget;
      btn.disabled = true;
      const ready = await AUTH.googleReady();
      if (!ready) {
        btn.disabled = false;
        authError('ورود با گوگل هنوز در سرور روشن نشده است. فعلاً با ایمیل وارد شو.');
        PA.toast('گوگل در Supabase فعال نیست', 'bad');
        return;
      }
      try { AUTH.signInWithGoogle(); } catch (e) { btn.disabled = false; authError('باز کردن صفحه گوگل انجام نشد.'); }
    };
    document.getElementById('aSubmit').onclick = async () => {
      const email = (document.getElementById('aEmail').value || '').trim();
      const pass = document.getElementById('aPass').value || '';
      const nameEl = document.getElementById('aName');
      const name = nameEl ? nameEl.value.trim() : '';
      authError('');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return authError('ایمیل معتبر نیست.');
      if (pass.length < 6) return authError('رمز عبور باید حداقل ۶ کاراکتر باشد.');
      authBusy(true);
      try {
        if (signup) {
          const r = await AUTH.signUp(email, pass, name);
          if (r.session) return afterAuth();
          authBusy(false);
          authError('');
          PA.toast('حساب ساخته شد. لینک تأیید را در ایمیلت باز کن و بعد وارد شو.', 'ok');
          PA.views.auth('login');
          return;
        }
        await AUTH.signIn(email, pass);
        await afterAuth();
      } catch (e) {
        authBusy(false);
        authError(e.message || 'ورود انجام نشد.');
      }
    };
  };

  function providerName(u) {
    const p = (u && u.app_metadata && u.app_metadata.provider) ||
      (u && u.identities && u.identities[0] && u.identities[0].provider) || '';
    if (p === 'google') return 'ورود با گوگل';
    if (p === 'email') return 'ورود با ایمیل';
    return p ? 'ورود با ' + p : 'حساب آکادمی';
  }
  function joinedAt(u) {
    if (!u || !u.created_at) return '';
    try { return new Date(u.created_at).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' }); }
    catch (e) { return ''; }
  }

  /* ---------------- profile ---------------- */
  PA.views.profile = function () {
    const enabled = !!(AUTH && AUTH.enabled);
    const signed = enabled && AUTH.signedIn();
    const u = (signed && AUTH.user) || {};
    const meta = u.user_metadata || {};
    const name = meta.full_name || meta.name || (u.email ? u.email.split('@')[0] : 'مهمان آکادمی');
    const av = meta.avatar_url || meta.picture || '';
    const ov = PA.overall();
    const passed = PA.projectsPassed();
    const streak = S.getStreak();
    const got = PA.achievements().filter(a => a.got);
    const since = joinedAt(u);

    const head =
      '<div class="card profile-top">' +
        '<div class="profile-av">' + (av ? '<img src="' + esc(av) + '" alt="" referrerpolicy="no-referrer">' : esc(name.slice(0, 2))) + '</div>' +
        '<h1>' + esc(name) + '</h1>' +
        '<div class="mail">' + (signed ? esc(u.email || '') : 'بدون حساب — حالت آفلاین') + '</div>' +
        '<div class="profile-chips">' +
          '<span class="chip ' + (signed ? 'teal' : 'amber') + '">' + (signed ? providerName(u) : 'مهمان') + '</span>' +
          '<span class="chip brand">سطح ' + fa(S.level()) + '</span>' +
          '<span class="chip">' + icon('flame') + ' ' + fa(streak.count) + ' روز پیوسته</span>' +
          (since ? '<span class="chip">عضو از ' + since + '</span>' : '') +
        '</div>' +
        '<div class="profile-stats">' +
          '<div class="ps"><b>' + fa(ov.done) + '</b><span>درس تکمیل‌شده</span></div>' +
          '<div class="ps"><b>' + fa(passed) + '</b><span>پروژه تأییدشده</span></div>' +
          '<div class="ps"><b>' + fa(S.getXP()) + '</b><span>امتیاز</span></div>' +
          '<div class="ps"><b>' + fa(PA.totalMinutes()) + '</b><span>دقیقه مطالعه</span></div>' +
          '<div class="ps"><b>' + fa(got.length) + '</b><span>دستاورد</span></div>' +
          '<div class="ps"><b>' + fa(ov.pct) + '٪</b><span>کل مسیر</span></div>' +
        '</div>' +
      '</div>';

    const accountCard = signed ?
      '<div class="card"><div class="card-title"><span class="dot"></span>حساب و همگام‌سازی</div>' +
        '<div class="set-row"><span class="ico">' + icon('user') + '</span><div class="txt"><b>نام نمایشی</b><small>در پروفایل و رتبه‌ها دیده می‌شود</small></div></div>' +
        '<label class="field" style="margin:8px 0 0"><input class="input" id="acName" value="' + esc(name) + '" placeholder="نام تو"></label>' +
        '<button class="btn secondary sm" data-act="saveName">ذخیره نام</button>' +
        '<div class="set-row" style="margin-top:12px"><span class="ico">' + icon('chart') + '</span>' +
          '<div class="txt"><b>پیشرفت روی حساب</b><small>' + fa(ov.done) + ' از ' + fa(ov.total) + ' درس · ' + fa(passed) + ' پروژه</small></div>' +
          '<button class="btn sm" data-act="syncNow">ذخیره</button></div>' +
        '<div class="set-row"><span class="ico">' + icon('clock') + '</span>' +
          '<div class="txt"><b>بارگیری از حساب</b><small>پیشرفت حساب را روی این گوشی بنشان</small></div>' +
          '<button class="btn secondary sm" data-act="pullCloud">بارگیری</button></div>' +
      '</div>' :
      '<div class="card"><div class="card-title"><span class="dot" style="background:var(--amber)"></span>حساب کاربری</div>' +
        '<p style="font-size:13px">الان مهمان هستی. همه درس‌ها و پروژه‌ها کار می‌کنند و پیشرفت روی همین گوشی ذخیره می‌شود.</p>' +
        '<div class="row" style="gap:8px;flex-wrap:wrap">' +
          '<a class="btn" href="#/auth">' + icon('user') + ' ورود یا ثبت‌نام</a>' +
          (enabled ? '' : '<span class="chip amber">سرور حساب تنظیم نشده</span>') +
        '</div>' +
        '<div class="callout tip" style="margin-bottom:0">با ورود، پیشرفت روی حساب ذخیره می‌شود و روی گوشی دیگر هم برمی‌گردد.</div></div>';

    const extras =
      '<div class="card"><div class="card-title"><span class="dot" style="background:var(--teal)"></span>دستاوردهای تو</div>' +
        (got.length ? '<div class="row" style="gap:8px;flex-wrap:wrap">' + got.map(a =>
          '<span class="chip teal">' + a.ico + ' ' + esc(a.name) + '</span>').join('') + '</div>'
          : '<p class="muted" style="font-size:13px;margin:0">هنوز دستاوردی نداری. اولین پروژه را تأیید کن.</p>') +
        '<a class="btn ghost block sm" href="#/achievements" style="margin-top:10px">همه دستاوردها</a></div>' +
      '<div class="card"><div class="card-title"><span class="dot" style="background:var(--brand)"></span>میان‌برهای من</div>' +
        '<div class="set-row"><span class="ico">' + icon('note') + '</span><div class="txt"><b>یادداشت‌ها</b><small>' + fa(S.getNotes().length) + ' یادداشت ذخیره‌شده</small></div><a class="btn ghost sm" href="#/notes">باز کردن</a></div>' +
        '<div class="set-row"><span class="ico">' + icon('star') + '</span><div class="txt"><b>درس‌های نشان‌شده</b><small>' + fa(S.getBookmarks().length) + ' درس</small></div><a class="btn ghost sm" href="#/courses">درس‌ها</a></div>' +
        '<div class="set-row"><span class="ico">' + icon('gear') + '</span><div class="txt"><b>تنظیمات</b><small>تم، اندازه متن، هدف روزانه</small></div><a class="btn ghost sm" href="#/settings">باز کردن</a></div>' +
      '</div>';

    const actions = signed ?
      '<button class="btn danger block" data-act="signOut" style="margin-top:10px">خروج از حساب</button>' :
      '<a class="btn secondary block" href="#/auth" style="margin-top:10px">ورود به حساب</a>';

    PA.render(head + accountCard + extras + actions +
      '<p class="auth-note muted">بدون اینترنت هم می‌توانی درس بخوانی. پیشرفت روی گوشی می‌ماند و در اولین اتصال با حساب همگام می‌شود.</p>', 'پروفایل');

    document.querySelectorAll('[data-act]').forEach(b => b.onclick = async () => {
      const act = b.getAttribute('data-act');
      if (!AUTH || !AUTH.enabled) return;
      if (act === 'syncNow') {
        b.disabled = true;
        try { await AUTH.push(S.state); PA.toast('پیشرفت روی حساب ذخیره شد', 'ok'); }
        catch (e) { PA.toast(e.message || 'ذخیره نشد', 'bad'); }
        b.disabled = false;
      }
      if (act === 'pullCloud') {
        try {
          const cloud = await AUTH.pull();
          if (!cloud || !cloud.state) return PA.toast('روی حساب چیزی ذخیره نشده است', 'bad');
          if (!confirm('پیشرفت ذخیره‌شده روی حساب روی این گوشی بارگیری شود؟')) return;
          S.restore(JSON.stringify({ data: cloud.state }));
          location.reload();
        } catch (e) { PA.toast(e.message || 'بارگیری نشد', 'bad'); }
      }
      if (act === 'saveName') {
        const v = (document.getElementById('acName').value || '').trim();
        if (!v) return PA.toast('نام خالی است', 'bad');
        try { await AUTH.rename(v); PA.toast('نام ذخیره شد', 'ok'); PA.views.profile(); }
        catch (e) { PA.toast(e.message || 'ذخیره نشد', 'bad'); }
      }
      if (act === 'signOut') {
        if (!confirm('از حساب خارج شوی؟ پیشرفت روی گوشی می‌ماند.')) return;
        await AUTH.signOut();
        AUTH.setGuest(false);
        PA.toast('از حساب خارج شدی', 'ok');
        PA.views.auth();
        PA.updateNav();
      }
    });
  };

  PA.views.account = function () { return PA.views.profile(); };

  /* ---------------- settings ---------------- */
  PA.views.settings = function () {
    const theme = S.getTheme();
    const anim = S.getAnim();
    const fs = S.getFontSize();
    const goal = S.getGoal();
    const free = S.getFreeMode();
    const ov = PA.overall();
    PA.render(
      '<div class="card"><div class="row" style="gap:14px"><span class="logo-mark" style="width:48px;height:48px">PY</span>' +
        '<div><b style="font-size:15px">تنظیمات</b><br><small class="muted">ظاهر، مطالعه و داده‌های تو</small></div>' +
        '<span class="chip brand" style="margin-right:auto">سطح ' + fa(S.level()) + '</span></div></div>' +

      '<div class="group-title">حساب من</div>' +
      '<div class="card">' + (function () {
        if (!AUTH || !AUTH.enabled) return '<div class="setting-row"><div class="txt"><b>حساب</b><small>در این نسخه تنظیم نشده است</small></div></div>';
        if (!AUTH.signedIn()) return '<div class="setting-row"><div class="txt"><b>وارد نشده‌ای</b><small>با ایمیل یا گوگل وارد شو تا پیشرفت روی حساب ذخیره شود</small></div>' +
          '<a class="btn sm" href="#/auth">ورود</a></div>';
        const u = AUTH.user || {};
        const meta = u.user_metadata || {};
        const name = meta.full_name || meta.name || (u.email || '').split('@')[0];
        return '<div class="setting-row"><div class="txt"><b>' + esc(name) + '</b><small>' + esc(u.email || '') + '</small></div>' +
          '<a class="btn secondary sm" href="#/account">مدیریت</a></div>';
      })() + '</div>' +

      '<div class="group-title">ظاهر</div>' +
      '<div class="card">' +
        '<div class="setting-row"><div class="txt"><b>تم</b><small>تیره، روشن یا هماهنگ با سیستم</small></div>' +
          '<div class="seg">' +
            '<button class="' + (theme === 'dark' ? 'on' : '') + '" data-theme-mode="dark">تیره</button>' +
            '<button class="' + (theme === 'light' ? 'on' : '') + '" data-theme-mode="light">روشن</button>' +
            '<button class="' + (theme === 'system' ? 'on' : '') + '" data-theme-mode="system">سیستم</button>' +
          '</div></div>' +
        '<div class="setting-row"><div class="txt"><b>اندازه متن</b><small>' + fa(fs) + ' پیکسل</small></div>' +
          '<div class="stepper"><button data-font="-1">−</button><span>' + fa(fs) + '</span><button data-font="1">+</button></div></div>' +
        '<div class="preview-box" style="font-size:' + fs + 'px">print("سلام دنیا") — نمونه متن درس</div>' +
        '<div class="setting-row"><div class="txt"><b>انیمیشن</b><small>ورود صفحه، کارت‌ها و بازخوردها</small></div>' +
          '<button class="switch ' + (anim ? 'on' : '') + '" data-act="toggleAnim"><span></span></button></div>' +
      '</div>' +

      '<div class="group-title">مطالعه</div>' +
      '<div class="card">' +
        '<div class="setting-row"><div class="txt"><b>هدف روزانه</b><small>' + fa(goal) + ' دقیقه در روز</small></div>' +
          '<div class="stepper"><button data-goal="-10">−</button><span>' + fa(goal) + '</span><button data-goal="10">+</button></div></div>' +
        '<div class="setting-row"><div class="txt"><b>حالت آزاد</b><small>باز کردن همه درس‌ها بدون نیاز به پروژه درس قبل</small></div>' +
          '<button class="switch ' + (free ? 'on' : '') + '" data-act="toggleFree"><span></span></button></div>' +
        '<div class="callout tip">' + (free ? 'حالت آزاد روشن است. ترتیب پیشنهادی مسیر را از نقشه راه ببین.' : 'حالت پیش‌فرض: هر درس بعد از تأیید پروژه درس قبل باز می‌شود.') + '</div>' +
      '</div>' +

      '<div class="group-title">داده‌ها</div>' +
      '<div class="card">' +
        '<div class="setting-row"><div class="txt"><b>پیشرفت</b><small>' + fa(ov.done) + ' از ' + fa(ov.total) + ' درس · ' + fa(PA.projectsPassed()) + ' پروژه</small></div>' +
          '<button class="btn danger sm" data-act="resetProgress">صفر کردن</button></div>' +
        '<div class="setting-row"><div class="txt"><b>یادداشت و نشان</b><small>' + fa(S.getNotes().length) + ' یادداشت · ' + fa(S.getBookmarks().length) + ' نشان</small></div>' +
          '<button class="btn danger sm" data-act="resetNotes">پاک کردن</button></div>' +
        '<div class="setting-row"><div class="txt"><b>همه داده‌ها</b><small>تنظیمات، پیشرفت، یادداشت‌ها</small></div>' +
          '<button class="btn secondary sm" data-act="resetAll">بازنشانی کامل</button></div>' +
      '</div>' +

      '<div class="group-title">پشتیبان‌گیری</div>' +
      '<div class="card"><div class="setting-row"><div class="txt"><b>دریافت پشتیبان</b><small>فایل متنی JSON از همه داده‌ها</small></div>' +
          '<button class="btn sm" data-act="backup">ساخت</button></div>' +
        '<textarea class="input" id="backupBox" rows="4" placeholder="فایل پشتیبان یا متن JSON را اینجا بگذار و «بازیابی» را بزن."></textarea>' +
        '<div class="row" style="margin-top:8px"><button class="btn secondary sm" data-act="restore">بازیابی</button>' +
        '<button class="btn ghost sm" data-act="download">ذخیره فایل</button></div></div>' +

      '<div class="group-title">درباره اپ</div>' +
      '<div class="card"><div class="setting-row"><div class="txt"><b>PYTHON ACADEMY</b><small>نسخه ۲.۰ · ' +
        fa(PA.data.COURSES.length) + ' دوره · ' + fa(PA.data.flat.length) + ' درس · ' + fa(PA.data.ROADMAP.length) + ' مرحله</small></div>' +
        '<a class="btn ghost sm" href="#/about">جزئیات</a></div></div>', 'تنظیمات');

    document.querySelectorAll('[data-theme-mode]').forEach(b => b.onclick = () => {
      S.setTheme(b.getAttribute('data-theme-mode'));
      PA.applyTheme();
      PA.views.settings();
    });
    document.querySelectorAll('[data-font]').forEach(b => b.onclick = () => {
      const v = Math.max(13, Math.min(22, S.getFontSize() + Number(b.getAttribute('data-font'))));
      S.setFontSize(v);
      PA.applyFont();
      PA.views.settings();
    });
    document.querySelectorAll('[data-goal]').forEach(b => b.onclick = () => {
      const v = Math.max(10, Math.min(120, S.getGoal() + Number(b.getAttribute('data-goal'))));
      S.setGoal(v);
      PA.views.settings();
    });
    document.querySelectorAll('[data-act]').forEach(b => b.onclick = () => {
      const act = b.getAttribute('data-act');
      if (act === 'toggleAnim') { S.setAnim(!S.getAnim()); PA.applyAnim(); PA.views.settings(); }
      if (act === 'toggleFree') { S.setFreeMode(!S.getFreeMode()); PA.views.settings(); }
      if (act === 'resetProgress') {
        if (confirm('پیشرفت همه درس‌ها و پروژه‌ها صفر شود؟')) { S.clearProgress(); PA.toast('پیشرفت صفر شد', 'ok'); PA.views.settings(); }
      }
      if (act === 'resetNotes') {
        if (confirm('یادداشت‌ها و نشان‌ها پاک شوند؟')) { S.clearNotes(); PA.toast('یادداشت‌ها پاک شدند', 'ok'); PA.views.settings(); }
      }
      if (act === 'resetAll') {
        if (confirm('همه داده‌ها و تنظیمات پاک شوند؟ این کار برگشت‌پذیر نیست.')) { S.clearAll(); location.reload(); }
      }
      if (act === 'backup') {
        const text = S.backup();
        document.getElementById('backupBox').value = text;
        PA.toast('پشتیبان ساخته شد؛ می‌توانی کپی یا ذخیره کنی', 'ok');
      }
      if (act === 'restore') {
        const text = document.getElementById('backupBox').value.trim();
        if (!text) return PA.toast('متن پشتیبان خالی است', 'bad');
        const res = S.restore(text);
        if (res.ok) { PA.toast('بازیابی انجام شد', 'ok'); location.reload(); }
        else PA.toast(res.error, 'bad');
      }
      if (act === 'download') {
        const text = document.getElementById('backupBox').value || S.backup();
        if (window.Native && window.Native.saveFile) {
          const r = window.Native.saveFile('python-academy-backup.json', text);
          PA.toast(String(r).indexOf('failed') === 0 ? 'ذخیره فایل انجام نشد' : 'فایل در Download ذخیره شد', String(r).indexOf('failed') === 0 ? 'bad' : 'ok');
        } else {
          const blob = new Blob([text], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'python-academy-backup.json';
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 3000);
          PA.toast('فایل پشتیبان دانلود شد', 'ok');
        }
      }
    });
  };

  /* ---------------- about ---------------- */
  PA.views.about = function () {
    PA.render(
      '<div class="card"><div class="row" style="gap:14px"><span class="logo-mark" style="width:52px;height:52px">PY</span>' +
        '<div><h1 style="font-size:17px">PYTHON ACADEMY</h1><small class="muted">نسخه ۲.۰ · کاملاً آفلاین</small></div></div>' +
        '<p style="margin-top:10px;font-size:13.5px">آکادمی آموزش پایتون از صفر مطلق تا پروژه واقعی. هر درس: هدف، توضیح ساده، توضیح عمیق، مثال کد، خروجی، اشتباهات رایج، نکات، تمرین، آزمون و پروژه عملی.</p></div>' +
      '<div class="card"><div class="card-title"><span class="dot"></span>محتوای اپ</div>' +
        '<div class="kv"><span>دوره‌ها</span><b>' + fa(PA.data.COURSES.length) + '</b></div>' +
        '<div class="kv"><span>درس‌ها</span><b>' + fa(PA.data.flat.length) + '</b></div>' +
        '<div class="kv"><span>مرحله نقشه راه</span><b>' + fa(PA.data.ROADMAP.length) + '</b></div>' +
        '<div class="kv"><span>اصطلاح واژه‌نامه</span><b>' + fa(PA.data.GLOSSARY.length) + '</b></div>' +
        '<div class="kv"><span>مسیر تخصصی</span><b>' + fa(PA.data.TRACKS.length) + '</b></div></div>' +
      '<div class="card"><div class="card-title"><span class="dot" style="background:var(--amber)"></span>محدودیت‌های ویرایشگر</div>' +
        '<p style="font-size:13px">ویرایشگر کد داخل اپ از یک موتور Python داخلی استفاده می‌کند. این موتور متغیر، شرط، حلقه، تابع، لیست، دیکشنری، print و input را واقعاً اجرا می‌کند. موارد زیر اجرا نمی‌شوند: کلاس، import کتابخانه خارجی، فایل، شبکه و کتابخانه‌هایی مثل requests و pandas.</p>' +
        '<div class="callout warn">خروجی هیچ اجرایی ساختگی نیست. اگر موتور نتواند کد را اجرا کند، پیام خطا یا «بررسی ساختاری» را صادقانه نشان می‌دهد.</div></div>' +
      '<div class="card"><div class="card-title"><span class="dot" style="background:var(--teal)"></span>ذخیره‌سازی</div>' +
        '<p style="font-size:13px">همه داده‌ها روی خود گوشی در حافظه محلی برنامه ذخیره می‌شوند و اپ بدون اینترنت کامل کار می‌کند. حساب اختیاری است: اگر با ایمیل یا گوگل وارد شوی، پیشرفت در دیتابیس Supabase هم پشتیبان می‌شود. بدون تبلیغ و بدون پرداخت.</p></div>' +
      '<a class="btn ghost block" href="#/">بازگشت به داشبورد</a>', 'درباره');
  };

  /* ---------------- lesson slides ---------------- */
  function deck(lesson) {
    return [
      { t: 'عنوان', h: lesson.title, b: lesson.courseTitle + ' · سطح ' + lesson.level, kind: 'title' },
      { t: 'اهداف یادگیری', h: lesson.goal, b: 'در پایان این درس این کار را می‌توانی انجام بدهی.' },
      { t: 'معرفی مفهوم', h: lesson.explain },
      { t: 'توضیح عمیق', h: 'چرا و چه مشکلی', list: [lesson.why, lesson.problem, lesson.parts] },
      { t: 'مثال از زندگی واقعی', h: lesson.realworld },
      { t: 'مثال کدنویسی', code: lesson.code },
      { t: 'بررسی خط‌به‌خط', h: lesson.codelines },
      { t: 'خروجی اجرا', code: lesson.output, out: true },
      { t: 'اشتباهات رایج', h: lesson.mistakes, kind: 'warn' },
      { t: 'نکات مهم', h: lesson.pro, b: 'مقایسه: ' + lesson.compare, kind: 'tip' },
      { t: 'تمرین', h: lesson.exercise, code: lesson.exerciseAnswer, sub: 'پاسخ پیشنهادی' },
      { t: 'جمع‌بندی', h: lesson.summary, b: 'پروژه درس: ' + lesson.project, kind: 'end' }
    ];
  }

  PA.views.slides = function (cid, lid) {
    const m = PA.meta(lid);
    if (!m) return PA.views.courses();
    const lesson = Object.assign({ courseTitle: m.course.title }, m.lesson);
    const slides = deck(lesson);
    if (PA._slidePos == null || PA._slideFor !== lid) { PA._slidePos = 0; PA._slideFor = lid; }
    const i = Math.min(PA._slidePos, slides.length - 1);
    const s = slides[i];
    let body = '';
    if (s.kind === 'title') {
      body = '<div class="slide-body"><h2 style="font-size:26px">' + esc(s.h) + '</h2><p class="muted">' + esc(s.b) + '</p></div>';
    } else if (s.code != null) {
      body = '<div class="slide-body">' + (s.h ? '<p>' + br2(s.h) + '</p>' : '') +
        (s.sub ? '<small class="muted">' + esc(s.sub) + '</small>' : '') +
        PA.codeBlock(s.code || '', { run: false }) + '</div>';
    } else if (s.list) {
      body = '<div class="slide-body"><ul class="check-list">' + s.list.map(x => '<li>' + br2(x) + '</li>').join('') + '</ul></div>';
    } else {
      body = '<div class="slide-body"><p>' + br2(s.h) + '</p>' + (s.b ? '<p class="muted" style="font-size:13px">' + br2(s.b) + '</p>' : '') + '</div>';
    }
    const tone = s.kind === 'warn' ? 'var(--rose)' : s.kind === 'tip' ? 'var(--teal)' : 'var(--brand)';
    PA.render(
      '<div class="card flat"><div class="row between"><span class="chip">اسلاید ' + fa(i + 1) + ' از ' + fa(slides.length) + '</span>' +
        '<span class="chip brand">' + esc(s.t) + '</span></div></div>' +
      '<div class="card" id="slideCard" style="border-color:' + tone + '55;min-height:320px">' +
        '<h2 style="font-size:17px;color:' + tone + ';margin-bottom:10px">' + esc(s.t) + '</h2>' + body +
        '<div class="row between" style="margin-top:16px;border-top:1px solid var(--line);padding-top:10px">' +
          '<small class="muted">PYTHON ACADEMY · ' + esc(lesson.title) + '</small><small class="muted">' + fa(i + 1) + '/' + fa(slides.length) + '</small></div></div>' +
      '<div class="row between"><button class="btn secondary" id="sPrev" ' + (i === 0 ? 'disabled' : '') + '>قبلی</button>' +
        '<button class="btn" id="sNext" ' + (i === slides.length - 1 ? 'disabled' : '') + '>بعدی</button></div>' +
      '<div class="row" style="justify-content:center;margin-top:10px">' +
        slides.map((_, k) => '<span style="width:7px;height:7px;border-radius:50%;background:' + (k === i ? 'var(--brand)' : 'var(--surface-3)') + '"></span>').join('') + '</div>' +
      '<div class="card" style="margin-top:14px"><div class="card-title"><span class="dot" style="background:var(--amber)"></span>فایل PowerPoint</div>' +
        '<p class="muted" style="font-size:12.5px">نسخه PPTX همین درس با طراحی هماهنگ اپ ساخته شده است: <code class="mono">slides/' + esc(lid) + '.pptx</code> — ۱۲ اسلاید فارسی و راست‌چین.</p>' +
        '<a class="btn ghost sm" href="#/lesson/' + cid + '/' + lid + '">بازگشت به درس</a></div>',
      'اسلایدهای درس');

    document.getElementById('sPrev').onclick = () => { PA._slidePos = i - 1; PA.views.slides(cid, lid); };
    document.getElementById('sNext').onclick = () => { PA._slidePos = i + 1; PA.views.slides(cid, lid); };
    let x0 = null;
    const card = document.getElementById('slideCard');
    card.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    card.addEventListener('touchend', e => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) { PA._slidePos = Math.max(0, Math.min(slides.length - 1, i + (dx > 0 ? -1 : 1))); PA.views.slides(cid, lid); }
      x0 = null;
    }, { passive: true });
  };
  const br2 = s => esc(s).replace(/\n/g, '<br>');

  /* ---------------- theme + motion ---------------- */
  PA.applyTheme = function () {
    const t = S.getTheme();
    const dark = t === 'system' ? !window.matchMedia('(prefers-color-scheme: light)').matches : t !== 'light';
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#080D19' : '#F1F4FB');
  };
  PA.applyAnim = function () {
    document.documentElement.setAttribute('data-motion', S.getAnim() ? 'on' : 'off');
  };
  PA.applyFont = function () {
    document.documentElement.style.fontSize = S.getFontSize() + 'px';
  };

  /* ---------------- router ---------------- */
  const routes = [
    [/^$/, () => PA.views.dashboard()],
    [/^roadmap$/, () => PA.views.roadmap()],
    [/^stage\/(\d+)$/, m => PA.views.stage(Number(m[1]))],
    [/^track\/([\w-]+)$/, m => PA.views.track(m[1])],
    [/^courses$/, () => PA.views.courses()],
    [/^course\/([\w-]+)$/, m => PA.views.course(m[1])],
    [/^lesson\/([\w-]+)\/([\w-]+)$/, m => PA.views.lesson(m[1], m[2])],
    [/^project\/([\w-]+)\/([\w-]+)$/, m => PA.views.project(m[1], m[2])],
    [/^slides\/([\w-]+)\/([\w-]+)$/, m => PA.views.slides(m[1], m[2])],
    [/^code$/, () => PA.views.code()],
    [/^search$/, () => PA.views.search('')],
    [/^search\/(.*)$/, m => PA.views.search(decodeURIComponent(m[1]))],
    [/^progress$/, () => PA.views.progress()],
    [/^achievements$/, () => PA.views.achievements()],
    [/^notes$/, () => PA.views.notes()],
    [/^glossary$/, () => PA.views.glossary()],
    [/^flashcards$/, () => PA.views.flashcards()],
    [/^auth$/, () => PA.views.auth()],
    [/^account$/, () => PA.views.profile()],
    [/^profile$/, () => PA.views.profile()],
    [/^settings$/, () => PA.views.settings()],
    [/^about$/, () => PA.views.about()]
  ];

  let currentRoute = null;
  function route() {
    if (currentRoute && currentRoute.indexOf('/lesson/') === 0) PA.flushReadingTime();
    const hash = (location.hash || '#/').replace(/^#/, '') || '/';
    const path = hash.replace(/^\//, '');
    currentRoute = hash.slice(0, 1) === '/' ? hash : '/';
    document.getElementById('drawer').classList.remove('open');
    document.getElementById('drawerBackdrop').classList.remove('open');
    if (window.PA_AUTH && window.PA_AUTH.needsGate()) {
      PA.views.auth();
      PA.updateNav();
      return;
    }
    for (const [re, fn] of routes) {
      const m = path.match(re);
      if (m) { fn(m); PA.updateNav(); return; }
    }
    PA.views.dashboard();
    PA.updateNav();
  }
  window.addEventListener('hashchange', route);

  /* ---------------- global interactions ---------------- */
  document.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (go) { location.hash = go.getAttribute('data-go'); return; }
    const cp = e.target.closest('[data-copy]');
    if (cp) {
      const host = document.getElementById(cp.getAttribute('data-copy'));
      const src = document.getElementById('src-' + cp.getAttribute('data-copy'));
      const text = src ? src.value : (host ? host.textContent : '');
      if (window.Native && window.Native.copyText) window.Native.copyText(text);
      else { try { navigator.clipboard.writeText(text); } catch (err) {} }
      PA.toast('کد کپی شد', 'ok');
      return;
    }
    const rn = e.target.closest('[data-run]');
    if (rn) {
      const id = rn.getAttribute('data-run');
      const src = document.getElementById('src-' + id);
      if (!src) return;
      const res = window.PyMini.run(src.value, []);
      const prev = document.getElementById('run-' + id);
      if (prev) prev.remove();
      const box = document.createElement('div');
      box.id = 'run-' + id;
      box.className = 'out' + (res.ok ? '' : ' err');
      box.style.marginTop = '6px';
      box.textContent = res.ok
        ? (res.output || '(بدون خروجی)')
        : 'خطا: ' + res.error + (res.line ? ' (خط ' + res.line + ')' : '');
      const wrap = src.previousElementSibling;
      wrap.parentNode.insertBefore(box, wrap.nextSibling);
      return;
    }
  });

  /* ---------------- boot ---------------- */
  PA.init = function () {
    PA.buildNav();
    PA.applyTheme();
    PA.applyAnim();
    PA.applyFont();
    const drawer = document.getElementById('drawer');
    document.getElementById('btnMenu').onclick = () => {
      drawer.classList.toggle('open');
      document.getElementById('drawerBackdrop').classList.toggle('open');
    };
    document.getElementById('drawerBackdrop').onclick = () => {
      drawer.classList.remove('open');
      document.getElementById('drawerBackdrop').classList.remove('open');
    };
    document.getElementById('btnTheme').onclick = () => {
      S.setTheme(S.getTheme() === 'dark' ? 'light' : S.getTheme() === 'light' ? 'system' : 'dark');
      PA.applyTheme();
      PA.toast(S.getTheme() === 'dark' ? 'تم تیره' : S.getTheme() === 'light' ? 'تم روشن' : 'هماهنگ با سیستم', 'ok');
    };
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
      if (S.getTheme() === 'system') PA.applyTheme();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        document.getElementById('drawer').classList.remove('open');
        document.getElementById('drawerBackdrop').classList.remove('open');
      }
    });
    window.addEventListener('beforeunload', () => { PA.flushReadingTime(); S.flush(); });
    if (!location.hash) location.hash = '#/';
    route();
    PA.updateNav();
    if (AUTH && AUTH.enabled) {
      AUTH.onChange(() => { PA.updateNav(); });
      setInterval(() => {
        if (AUTH.signedIn() && navigator.onLine !== false) AUTH.push(S.state).catch(() => {});
      }, 180000);
      window.addEventListener('online', () => { if (AUTH.signedIn()) AUTH.push(S.state).catch(() => {}); });
    }
  };

  PA.init();
})();
