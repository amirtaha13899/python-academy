/* PYTHON ACADEMY — گرافیک هر درس.
 * تصویرهای SVG درون‌برنامه‌ای: کاملاً آفلاین، سبک، رنگی و فارسی.
 * هر درس بر اساس موضوعش یکی از این صحنه‌ها را می‌گیرد. */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  let uid = 0;

  /* ---------- palette ---------- */
  const P = {
    hello:     { a: '#5468F5', b: '#22D3B8', w: '#EEF1FF', word: 'اولین کد' },
    language:  { a: '#7C5CFF', b: '#22B8D3', w: '#F1EDFF', word: 'زبان برنامه‌نویسی' },
    python:    { a: '#3B82F6', b: '#F5C542', w: '#EAF2FF', word: 'پایتون' },
    install:   { a: '#22A06B', b: '#2F6FED', w: '#E9F7F0', word: 'محیط توسعه' },
    variable:  { a: '#E9A23B', b: '#5468F5', w: '#FFF5E6', word: 'متغیر' },
    number:    { a: '#EF6C9B', b: '#7C5CFF', w: '#FFEDF3', word: 'عدد' },
    string:    { a: '#0EA5A5', b: '#7C5CFF', w: '#E8F7F7', word: 'رشته' },
    bool:      { a: '#22C55E', b: '#EF4444', w: '#EBFAF0', word: 'درست و نادرست' },
    operator:  { a: '#8B5CF6', b: '#F59E0B', w: '#F3ECFF', word: 'عملگرها' },
    io:        { a: '#06B6D4', b: '#8B5CF6', w: '#E6F8FC', word: 'ورودی و خروجی' },
    condition: { a: '#F59E0B', b: '#22C55E', w: '#FFF5E3', word: 'شرط' },
    loop:      { a: '#5468F5', b: '#F5C542', w: '#EDF0FF', word: 'حلقه' },
    list:      { a: '#22D3B8', b: '#5468F5', w: '#E8FAF7', word: 'لیست' },
    dict:      { a: '#7C5CFF', b: '#22D3B8', w: '#F1EDFF', word: 'دیکشنری' },
    fn:        { a: '#2F6FED', b: '#22C55E', w: '#EAF1FE', word: 'تابع' },
    module:    { a: '#8B5CF6', b: '#22C55E', w: '#F2EDFF', word: 'ماژول' },
    error:     { a: '#F59E0B', b: '#EF4444', w: '#FFF4E5', word: 'مدیریت خطا' },
    file:      { a: '#0EA5E9', b: '#22D3B8', w: '#E8F6FD', word: 'فایل' },
    oop:       { a: '#6366F1', b: '#F59E0B', w: '#EDEEFF', word: 'شی‌گرا' },
    algorithm: { a: '#5468F5', b: '#EC4899', w: '#EDF0FF', word: 'الگوریتم' },
    data:      { a: '#0EA5A5', b: '#6366F1', w: '#E7F7F5', word: 'ساختمان داده' },
    test:      { a: '#22C55E', b: '#5468F5', w: '#EAFBF0', word: 'تست' },
    git:       { a: '#EF6C4B', b: '#5468F5', w: '#FDEEE9', word: 'Git' },
    api:       { a: '#0EA5E9', b: '#8B5CF6', w: '#E8F6FD', word: 'API' },
    sql:       { a: '#3B82F6', b: '#22D3B8', w: '#EAF2FF', word: 'پایگاه داده' },
    async:     { a: '#8B5CF6', b: '#22D3B8', w: '#F2EDFF', word: 'هم‌زمانی' },
    project:   { a: '#EC4899', b: '#F59E0B', w: '#FDECF4', word: 'پروژه' },
    career:    { a: '#5468F5', b: '#22C55E', w: '#EEF1FF', word: 'انتخاب مسیر' },
    generator: { a: '#22D3B8', b: '#8B5CF6', w: '#E8FAF7', word: 'ژنراتور' },
    decorator: { a: '#A855F7', b: '#22D3B8', w: '#F6ECFF', word: 'دکوراتور' }
  };

  /* ---------- small helpers ---------- */
  const T = (x, y, txt, size, color, weight, anchor) =>
    '<text x="' + x + '" y="' + y + '" font-size="' + (size || 13) + '" font-weight="' + (weight || 700) +
    '" fill="' + color + '" text-anchor="' + (anchor || 'middle') + '" class="t">' + esc(txt) + '</text>';

  const card = (x, y, w, h, r) =>
    '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 14) +
    '" fill="#FFFFFF" stroke="rgba(16,26,52,.10)" stroke-width="1.5"/>';

  const shadow = (cx, cy, rx) =>
    '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="6" fill="rgba(16,26,52,.10)"/>';

  const dots = (x, y, n, gap, color) => {
    let s = '';
    for (let i = 0; i < n; i++) s += '<circle cx="' + (x + i * gap) + '" cy="' + y + '" r="2.4" fill="' + color + '" opacity=".22"/>';
    return s;
  };

  /* ---------- art scenes ---------- */
  const ART = {
    hello: p =>
      shadow(200, 150, 92) +
      card(104, 34, 192, 106, 14) +
      '<rect x="104" y="34" width="192" height="20" rx="14" fill="' + p.a + '" opacity=".12"/>' +
      '<circle cx="118" cy="44" r="3.4" fill="#EF6C9B"/><circle cx="129" cy="44" r="3.4" fill="#F5C542"/><circle cx="140" cy="44" r="3.4" fill="#22C55E"/>' +
      T(128, 78, 'print("سلام")', 12, p.a, 700, 'start') +
      '<rect x="128" y="88" width="104" height="7" rx="3.5" fill="' + p.b + '" opacity=".55"/>' +
      '<rect x="128" y="101" width="72" height="7" rx="3.5" fill="' + p.a + '" opacity=".28"/>' +
      '<rect x="128" y="114" width="86" height="7" rx="3.5" fill="' + p.a + '" opacity=".18"/>' +
      '<rect x="256" y="92" width="66" height="34" rx="12" fill="' + p.a + '"/>' +
      '<path d="M256 106 l-9 8 9 8z" fill="' + p.a + '"/>' +
      T(289, 114, 'سلام!', 14, '#fff'),

    language: p =>
      shadow(200, 152, 96) +
      card(78, 44, 90, 82, 14) + '<rect x="92" y="58" width="46" height="7" rx="3.5" fill="' + p.a + '" opacity=".5"/>' +
      '<rect x="92" y="72" width="60" height="7" rx="3.5" fill="' + p.a + '" opacity=".25"/>' +
      '<rect x="92" y="86" width="34" height="7" rx="3.5" fill="' + p.b + '" opacity=".6"/>' +
      card(232, 44, 90, 82, 14) + T(277, 96, '{ }', 26, p.b) +
      card(155, 28, 90, 50, 12) + T(200, 60, 'def', 17, p.a) +
      '<path d="M120 132 h160" stroke="' + p.b + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="7 8"/>' +
      '<circle cx="120" cy="132" r="5" fill="' + p.a + '"/><circle cx="280" cy="132" r="5" fill="' + p.a + '"/>' +
      T(200, 158, 'fa  ·  en', 11, p.a, 700),

    python: p =>
      shadow(200, 152, 90) +
      '<path d="M150 46c26-14 58-4 56 22-1 16-16 22-30 22h-14c-12 0-22 8-22 20" fill="none" stroke="' + p.a + '" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M250 154c-26 14-58 4-56-22 1-16 16-22 30-22h14c12 0 22-8 22-20" fill="none" stroke="' + p.b + '" stroke-width="9" stroke-linecap="round"/>' +
      '<circle cx="196" cy="62" r="4.5" fill="#fff"/><circle cx="204" cy="126" r="4.5" fill="#fff"/>' +
      card(96, 74, 74, 34, 12) + T(133, 96, 'py', 15, p.a) +
      card(230, 92, 74, 34, 12) + T(267, 114, '.py', 15, p.b),

    install: p =>
      shadow(200, 152, 96) +
      card(84, 30, 232, 112, 16) +
      '<rect x="84" y="30" width="232" height="24" rx="16" fill="' + p.a + '" opacity=".12"/>' +
      '<circle cx="100" cy="42" r="3.6" fill="' + p.a + '"/><circle cx="112" cy="42" r="3.6" fill="' + p.b + '"/><circle cx="124" cy="42" r="3.6" fill="' + p.a + '" opacity=".4"/>' +
      T(102, 76, '> python --version', 12, p.a, 700, 'start') +
      T(102, 96, 'Python 3.12', 12, '#22304C', 600, 'start') +
      '<rect x="102" y="108" width="86" height="7" rx="3.5" fill="' + p.b + '" opacity=".55"/>' +
      '<circle cx="270" cy="102" r="22" fill="' + p.b + '" opacity=".16"/>' +
      '<path d="M270 92v22m-8-8 8 8 8-8" stroke="' + p.b + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',

    variable: p =>
      shadow(200, 150, 88) +
      '<path d="M124 62 200 34l76 28-76 28z" fill="' + p.a + '" opacity=".22"/>' +
      '<path d="M124 62v52l76 30V90z" fill="' + p.b + '" opacity=".30"/>' +
      '<path d="M276 62v52l-76 30V90z" fill="' + p.a + '" opacity=".16"/>' +
      '<path d="M124 62 200 90l76-28" fill="none" stroke="' + p.a + '" stroke-width="2.5" opacity=".55"/>' +
      '<rect x="158" y="96" width="84" height="26" rx="8" fill="#FFE9A8"/>' +
      T(200, 115, 'age', 16, '#3B2F00', 800) +
      '<rect x="168" y="24" width="64" height="34" rx="10" fill="#fff" stroke="' + p.a + '" stroke-width="2"/>' +
      T(200, 48, '15', 17, p.a, 800),

    number: p =>
      shadow(200, 150, 88) +
      card(126, 30, 148, 112, 16) +
      '<rect x="140" y="44" width="120" height="30" rx="8" fill="' + p.w + '"/>' +
      T(200, 65, '3.14', 17, p.a, 800) +
      [['7', '#F1F4FB', p.a], ['8', '#F1F4FB', p.a], ['9', '#F1F4FB', p.a], ['+', p.a + '22', p.a], ['=', p.b + '22', p.b]]
        .map((b, i) => {
          const x = 142 + (i % 3) * 40, y = 86 + Math.floor(i / 3) * 24;
          return '<rect x="' + x + '" y="' + y + '" width="32" height="20" rx="7" fill="' + b[1] + '"/>' + T(x + 16, y + 15, b[0], 12, b[2], 800);
        }).join(''),

    string: p =>
      shadow(200, 152, 92) +
      '<rect x="120" y="60" width="160" height="52" rx="14" fill="#fff" stroke="' + p.a + '" stroke-width="2" stroke-dasharray="6 6"/>' +
      T(140, 94, '"', 30, p.a, 800) + T(258, 94, '"', 30, p.a, 800) +
      ['ح', 'e', 'ل', 'l', 'o'].map((ch, i) =>
        '<rect x="' + (154 + i * 22) + '" y="74" width="18" height="22" rx="6" fill="' + (i % 2 ? p.b : p.a) + '" opacity="' + (i % 2 ? .35 : .8) + '"/>' +
        T(163 + i * 22, 90, ch, 12, i % 2 ? '#1B2A45' : '#fff', 800)).join('') +
      T(200, 136, 'len = ۵', 11, p.a, 700),

    bool: p =>
      shadow(200, 150, 92) +
      card(88, 48, 104, 76, 14) +
      '<circle cx="140" cy="76" r="18" fill="' + p.a + '" opacity=".16"/>' +
      '<path d="m132 76 6 7 12-14" fill="none" stroke="' + p.a + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      T(140, 112, 'True', 12, p.a) +
      card(208, 48, 104, 76, 14) +
      '<circle cx="260" cy="76" r="18" fill="' + p.b + '" opacity=".14"/>' +
      '<path d="m253 69 14 14m0-14-14 14" stroke="' + p.b + '" stroke-width="3.4" stroke-linecap="round"/>' +
      T(260, 112, 'False', 12, p.b) +
      '<path d="M196 86h8" stroke="' + p.a + '" stroke-width="3" stroke-linecap="round" opacity=".4"/>',

    operator: p =>
      shadow(200, 148, 96) +
      ['+', '−', '×', '÷'].map((s, i) => {
        const x = 108 + i * 48;
        return '<rect x="' + x + '" y="52" width="40" height="40" rx="13" fill="' + (i % 2 ? p.b : p.a) + '" opacity=".16"/>' +
          T(x + 20, 80, s, 20, i % 2 ? p.b : p.a, 800);
      }).join('') +
      '<rect x="104" y="104" width="192" height="10" rx="5" fill="' + p.a + '" opacity=".14"/>' +
      '<rect x="104" y="104" width="112" height="10" rx="5" fill="' + p.a + '"/>' +
      '<circle cx="216" cy="109" r="10" fill="#fff" stroke="' + p.a + '" stroke-width="3"/>' +
      T(200, 140, '2 + 3 × 4 = 14', 12, '#22304C', 700),

    io: p =>
      shadow(200, 152, 92) +
      card(148, 40, 152, 92, 16) +
      '<rect x="164" y="58" width="60" height="8" rx="4" fill="' + p.a + '" opacity=".5"/>' +
      '<rect x="164" y="74" width="96" height="8" rx="4" fill="' + p.a + '" opacity=".22"/>' +
      '<rect x="164" y="90" width="76" height="8" rx="4" fill="' + p.b + '" opacity=".45"/>' +
      '<circle cx="106" cy="86" r="20" fill="' + p.b + '" opacity=".2"/>' +
      '<path d="M98 86h20m-8-8 8 8-8 8" stroke="' + p.b + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      T(106, 128, 'input', 10, p.b, 700) + T(320, 66, 'print', 10, p.a, 700),

    condition: p =>
      shadow(200, 152, 96) +
      '<path d="M200 142V84" stroke="' + p.a + '" stroke-width="5" stroke-linecap="round" opacity=".35"/>' +
      '<path d="M200 84 140 46M200 84l60-38" stroke="' + p.a + '" stroke-width="5" stroke-linecap="round" opacity=".35"/>' +
      '<rect x="112" y="30" width="72" height="34" rx="12" fill="#fff" stroke="' + p.a + '" stroke-width="2"/>' + T(148, 52, 'if', 13, p.a) +
      '<rect x="216" y="30" width="80" height="34" rx="12" fill="#fff" stroke="' + p.b + '" stroke-width="2"/>' + T(256, 52, 'else', 13, p.b) +
      '<circle cx="200" cy="86" r="15" fill="' + p.a + '"/>' +
      '<path d="m194 86 4 4 8-9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      T(148, 78, 'درست', 10, '#3B4A66') + T(256, 78, 'نادرست', 10, '#3B4A66'),

    loop: p =>
      shadow(200, 150, 92) +
      '<circle cx="200" cy="88" r="52" fill="none" stroke="' + p.a + '" stroke-width="3" stroke-dasharray="10 12" opacity=".45"/>' +
      '<path d="M200 36v-8m0 8 6-6m-6 6-6-6" stroke="' + p.a + '" stroke-width="3" stroke-linecap="round" fill="none"/>' +
      '<rect x="164" y="72" width="72" height="32" rx="11" fill="' + p.a + '"/>' + T(200, 94, 'for i in', 12, '#fff') +
      [0, 1, 2, 3].map(i => '<circle cx="' + (152 + i * 32) + '" cy="140" r="6" fill="' + p.b + '" opacity="' + (.35 + i * .2) + '"/>').join(''),

    list: p =>
      shadow(200, 150, 98) +
      ['۱۰', '۲۰', '۳۰', '۴۰'].map((v, i) =>
        '<rect x="' + (96 + i * 54) + '" y="' + (66 + (i % 2 ? 8 : 0)) + '" width="44" height="52" rx="12" fill="' + (i % 2 ? p.b : p.a) + '" opacity="' + (i % 2 ? .32 : .85) + '"/>' +
        T(118 + i * 54, 98, v, 14, i % 2 ? '#1B2A45' : '#fff', 800) +
        T(118 + i * 54, 140, '[' + i + ']', 10, p.a)).join('') +
      '<rect x="84" y="52" width="16" height="80" rx="8" fill="' + p.a + '" opacity=".12"/>',

    dict: p =>
      shadow(200, 150, 94) +
      [['name', 'سارا'], ['age', '۱۸']].map((row, i) =>
        '<rect x="' + (104 + i * 4) + '" y="' + (52 + i * 40) + '" width="' + (188 - i * 8) + '" height="32" rx="11" fill="#fff" stroke="' + p.a + '" stroke-width="2" opacity="' + (1 - i * .2) + '"/>' +
        '<rect x="' + (116 + i * 4) + '" y="' + (60 + i * 40) + '" width="52" height="16" rx="8" fill="' + p.a + '" opacity=".16"/>' +
        T(142 + i * 4, 72 + i * 40, row[0], 10, p.a) +
        T(224, 72 + i * 40, row[1], 11, '#22304C')).join('') +
      '<circle cx="292" cy="60" r="11" fill="' + p.b + '" opacity=".2"/>' +
      '<path d="M287 60h10m-4-4 4 4-4 4" stroke="' + p.b + '" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',

    fn: p =>
      shadow(200, 152, 96) +
      '<rect x="96" y="46" width="208" height="72" rx="16" fill="#fff" stroke="' + p.a + '" stroke-width="2"/>' +
      T(200, 76, 'def greet(name):', 12, p.a, 700) +
      T(200, 98, 'return "سلام " + name', 11, p.b, 700) +
      '<path d="M132 118v14h136v-14" fill="none" stroke="' + p.a + '" stroke-width="3" stroke-linecap="round" opacity=".35"/>' +
      '<circle cx="200" cy="140" r="10" fill="' + p.b + '"/>' +
      '<path d="m196 140 3 3 6-7" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',

    module: p =>
      shadow(200, 150, 90) +
      '<rect x="96" y="58" width="80" height="70" rx="14" fill="' + p.a + '" opacity=".18"/>' +
      '<rect x="184" y="46" width="80" height="70" rx="14" fill="' + p.b + '" opacity=".18"/>' +
      '<rect x="142" y="104" width="80" height="58" rx="14" fill="' + p.a + '" opacity=".12"/>' +
      '<circle cx="126" cy="78" r="9" fill="' + p.a + '" opacity=".55"/>' +
      '<circle cx="230" cy="66" r="9" fill="' + p.b + '" opacity=".55"/>' +
      '<circle cx="184" cy="128" r="9" fill="' + p.a + '" opacity=".35"/>' +
      T(126, 118, 'a.py', 10, p.a) + T(230, 100, 'b.py', 10, p.b) + T(184, 154, 'main', 10, p.a),

    error: p =>
      shadow(200, 150, 88) +
      '<rect x="112" y="40" width="176" height="94" rx="16" fill="#fff" stroke="' + p.a + '" stroke-width="2"/>' +
      '<rect x="126" y="54" width="72" height="34" rx="9" fill="' + p.b + '" opacity=".14"/>' +
      T(162, 76, 'try', 13, p.b) +
      '<rect x="206" y="54" width="72" height="34" rx="9" fill="' + p.a + '" opacity=".16"/>' +
      T(242, 76, 'except', 12, '#A96800') +
      '<rect x="126" y="96" width="150" height="9" rx="4.5" fill="' + p.a + '" opacity=".2"/>' +
      '<rect x="126" y="112" width="96" height="9" rx="4.5" fill="' + p.a + '" opacity=".12"/>' +
      '<circle cx="288" cy="132" r="18" fill="' + p.b + '" opacity=".18"/>' +
      '<path d="M288 122v10m0 6v.5" stroke="' + p.b + '" stroke-width="3.6" stroke-linecap="round"/>',

    file: p =>
      shadow(200, 152, 90) +
      '<path d="M120 62h52l12 14h96a8 8 0 0 1 8 8v44a8 8 0 0 1-8 8H120a8 8 0 0 1-8-8V70a8 8 0 0 1 8-8z" fill="' + p.a + '" opacity=".2"/>' +
      card(150, 40, 100, 88, 12) +
      '<rect x="164" y="54" width="52" height="7" rx="3.5" fill="' + p.a + '" opacity=".5"/>' +
      '<rect x="164" y="68" width="72" height="7" rx="3.5" fill="' + p.a + '" opacity=".22"/>' +
      '<rect x="164" y="82" width="44" height="7" rx="3.5" fill="' + p.b + '" opacity=".5"/>' +
      T(278, 84, '{ }', 20, p.b) + T(278, 108, 'JSON', 10, p.b),

    oop: p =>
      shadow(200, 152, 94) +
      '<rect x="118" y="42" width="164" height="34" rx="11" fill="#fff" stroke="' + p.a + '" stroke-width="2"/>' +
      T(200, 64, 'class Book', 13, p.a) +
      '<path d="M200 76v14M150 90h100" stroke="' + p.a + '" stroke-width="2.4" opacity=".35"/>' +
      '<path d="M150 90v12M250 90v12" stroke="' + p.a + '" stroke-width="2.4" opacity=".35"/>' +
      '<rect x="104" y="102" width="92" height="40" rx="11" fill="' + p.a + '" opacity=".16"/>' + T(150, 127, 'title', 11, p.a) +
      '<rect x="204" y="102" width="92" height="40" rx="11" fill="' + p.b + '" opacity=".2"/>' + T(250, 127, 'pages', 11, '#A96800'),

    algorithm: p =>
      shadow(200, 152, 92) +
      [[0, '#E9EEFB'], [1, 'rgba(84,104,245,.18)'], [2, 'rgba(84,104,245,.34)'], [3, p.a]].map((s, i) =>
        '<rect x="' + (110 + i * 46) + '" y="' + (122 - i * 22) + '" width="46" height="26" rx="9" fill="' + s[1] + '"/>' +
        T(133 + i * 46, 140 - i * 22, 'n=' + i, 10, i === 3 ? '#fff' : p.a, 800)).join('') +
      '<path d="M96 148h208" stroke="' + p.b + '" stroke-width="3" stroke-linecap="round" opacity=".25"/>' +
      T(200, 30, 'O(n log n)', 12, p.b),

    data: p =>
      shadow(200, 152, 88) +
      '<ellipse cx="152" cy="56" rx="38" ry="12" fill="' + p.a + '" opacity=".35"/>' +
      '<path d="M114 56v30c0 7 17 12 38 12s38-5 38-12V56" fill="' + p.a + '" opacity=".2"/>' +
      '<path d="M114 86v22c0 7 17 12 38 12s38-5 38-12V86" fill="' + p.a + '" opacity=".3"/>' +
      '<rect x="216" y="60" width="84" height="58" rx="12" fill="#fff" stroke="' + p.b + '" stroke-width="2"/>' +
      '<path d="M230 78h56M230 92h40M230 106h48" stroke="' + p.b + '" stroke-width="4" stroke-linecap="round" opacity=".4"/>' +
      T(258, 132, 'stack / queue', 9, p.b),

    test: p =>
      shadow(200, 150, 88) +
      card(126, 36, 126, 100, 14) +
      '<rect x="140" y="48" width="42" height="8" rx="4" fill="' + p.a + '" opacity=".45"/>' +
      ['assert', 'ok', 'ok'].map((t, i) =>
        '<circle cx="148" cy="' + (72 + i * 20) + '" r="7" fill="' + p.a + '" opacity=".18"/>' +
        '<path d="m144 ' + (72 + i * 20) + ' 3 3 5-6" stroke="' + p.a + '" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
        T(176, 76 + i * 20, t, 10, '#22304C', 700)).join('') +
      '<circle cx="286" cy="112" r="20" fill="none" stroke="' + p.b + '" stroke-width="4"/>' +
      '<path d="m301 127 10 10" stroke="' + p.b + '" stroke-width="5" stroke-linecap="round"/>',

    git: p =>
      shadow(200, 150, 88) +
      '<path d="M150 140V54" stroke="' + p.a + '" stroke-width="4" stroke-linecap="round" opacity=".4"/>' +
      '<path d="M150 100c30 0 30-30 58-30" stroke="' + p.b + '" stroke-width="4" stroke-linecap="round" fill="none" opacity=".5" stroke-dasharray="8 8"/>' +
      '<circle cx="150" cy="140" r="10" fill="' + p.a + '"/><circle cx="150" cy="92" r="10" fill="' + p.a + '"/><circle cx="150" cy="54" r="10" fill="' + p.a + '"/>' +
      '<circle cx="208" cy="70" r="10" fill="' + p.b + '"/>' +
      '<rect x="226" y="52" width="66" height="34" rx="11" fill="#fff" stroke="' + p.b + '" stroke-width="2"/>' + T(259, 74, 'PR', 12, p.b),

    api: p =>
      shadow(200, 152, 92) +
      '<path d="M148 78a30 30 0 0 1 30-30 32 32 0 0 1 62 6 26 26 0 0 1 12 50H160a28 28 0 0 1-12-26z" fill="' + p.a + '" opacity=".2"/>' +
      '<path d="M160 104v18m0 0h-8m8 0h8" stroke="' + p.a + '" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<rect x="196" y="106" width="96" height="46" rx="12" fill="#fff" stroke="' + p.b + '" stroke-width="2"/>' +
      T(244, 136, '{ "ok": true }', 11, p.b) +
      '<path d="M88 128h70" stroke="' + p.b + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="7 8" opacity=".6"/>' +
      T(78, 132, 'GET', 10, p.b),

    sql: p =>
      shadow(200, 152, 92) +
      [0, 1, 2].map(i =>
        '<ellipse cx="150" cy="' + (56 + i * 26) + '" rx="42" ry="12" fill="' + (i ? p.a : p.a) + '" opacity="' + (i ? .2 : .38) + '"/>' +
        (i < 2 ? '<path d="M108 ' + (56 + i * 26) + 'v26c0 7 19 12 42 12s42-5 42-12V' + (56 + i * 26) + '" fill="' + p.a + '" opacity=".16"/>' : '')).join('') +
      '<rect x="212" y="56" width="100" height="68" rx="12" fill="#fff" stroke="' + p.b + '" stroke-width="2"/>' +
      ['id | name', '1 | سارا', '2 | علي'].map((row, i) =>
        '<rect x="' + (222 + (i === 0 ? 0 : 0)) + '" y="' + (60 + i * 18) + '" width="80" height="14" rx="5" fill="' + p.b + '" opacity="' + (i === 0 ? .18 : .08) + '"/>' +
        T(262, 71 + i * 18, row, 9, i === 0 ? p.b : '#33415C', 700)).join(''),

    async: p =>
      shadow(200, 152, 92) +
      '<path d="M96 70h208" stroke="' + p.a + '" stroke-width="6" stroke-linecap="round" opacity=".25"/>' +
      '<path d="M96 96h208" stroke="' + p.b + '" stroke-width="6" stroke-linecap="round" opacity=".25"/>' +
      '<rect x="112" y="58" width="54" height="24" rx="8" fill="' + p.a + '"/><rect x="206" y="84" width="54" height="24" rx="8" fill="' + p.b + '"/>' +
      '<circle cx="300" cy="124" r="18" fill="#fff" stroke="' + p.a + '" stroke-width="3"/>' +
      '<path d="M300 114v10l7 5" stroke="' + p.a + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      T(150, 122, 'await', 10, p.b) + T(240, 74, 'async', 10, p.a),

    project: p =>
      shadow(200, 156, 78) +
      '<path d="M200 30c26 18 32 52 22 82h-44c-10-30-4-64 22-82z" fill="#fff" stroke="' + p.a + '" stroke-width="2.5"/>' +
      '<circle cx="200" cy="66" r="10" fill="' + p.a + '" opacity=".25"/>' +
      '<circle cx="200" cy="66" r="6" fill="' + p.a + '"/>' +
      '<path d="M178 96l-22 26 8-36M222 96l22 26-8-36" fill="' + p.b + '" opacity=".3"/>' +
      '<path d="M198 118c-6 8-8 14-8 22 6-4 10-8 12-14M202 118c6 8 8 14 8 22-6-4-10-8-12-14" fill="' + p.b + '"/>' +
      '<path d="M200 112v34" stroke="' + p.a + '" stroke-width="3" stroke-dasharray="5 7" opacity=".4"/>',

    career: p =>
      shadow(200, 152, 100) +
      '<path d="M96 148c40 0 40-34 80-34s40 34 80 34h44" fill="none" stroke="' + p.a + '" stroke-width="6" stroke-linecap="round" opacity=".25"/>' +
      '<path d="M150 118V70" stroke="' + p.a + '" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="102" y="46" width="86" height="26" rx="8" fill="' + p.a + '"/>' + T(145, 64, 'مسیر من', 11, '#fff') +
      '<path d="M240 118V86" stroke="' + p.b + '" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="204" y="62" width="80" height="26" rx="8" fill="' + p.b + '" opacity=".25"/>' + T(244, 80, 'هدف', 11, '#1B2A45') +
      '<circle cx="150" cy="132" r="7" fill="' + p.a + '"/><circle cx="240" cy="132" r="7" fill="' + p.b + '"/>',

    generator: p =>
      shadow(200, 152, 94) +
      '<path d="M104 88h56" stroke="' + p.a + '" stroke-width="8" stroke-linecap="round" opacity=".25"/>' +
      '<path d="M192 88h96" stroke="' + p.a + '" stroke-width="8" stroke-linecap="round" opacity=".25"/>' +
      '<circle cx="176" cy="88" r="32" fill="#fff" stroke="' + p.a + '" stroke-width="3"/>' +
      '<path d="M168 78c10 0 10 10 0 20M186 78c-10 0-10 10 0 20" stroke="' + p.b + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      [0, 1, 2].map(i => '<circle cx="' + (232 + i * 24) + '" cy="' + (88 + (i % 2 ? -14 : 14)) + '" r="6" fill="' + p.b + '" opacity="' + (.4 + i * .2) + '"/>').join(''),

    decorator: p =>
      shadow(200, 152, 90) +
      '<rect x="132" y="56" width="136" height="80" rx="14" fill="#fff" stroke="' + p.a + '" stroke-width="2.4"/>' +
      '<path d="M132 84h136" stroke="' + p.a + '" stroke-width="2" stroke-dasharray="6 6" opacity=".45"/>' +
      T(200, 76, '@timer', 12, p.a) +
      T(200, 110, 'def work():', 11, '#22304C', 700) +
      '<path d="M168 48c8-12 24-12 32 0M232 48c-8-12-24-12-32 0" fill="' + p.b + '" opacity=".3"/>' +
      '<rect x="170" y="126" width="60" height="12" rx="6" fill="' + p.b + '" opacity=".3"/>'
  };

  /* ---------- frame ---------- */
  function frame(key, p, art) {
    const id = 'il' + (++uid);
    return '<svg class="illus" viewBox="0 0 400 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(p.word) + '">' +
      '<defs>' +
      '<linearGradient id="' + id + 'bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBFCFE"/><stop offset="1" stop-color="' + p.w + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".9"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      '<rect width="400" height="200" rx="20" fill="url(#' + id + 'bg)"/>' +
      '<path d="M0 150c70-34 120 24 200 6s130-42 200-6v50H0z" fill="' + p.a + '" opacity=".07"/>' +
      '<circle cx="352" cy="26" r="46" fill="' + p.a + '" opacity=".12"/>' +
      '<circle cx="40" cy="176" r="38" fill="' + p.b + '" opacity=".12"/>' +
      dots(300, 172, 5, 9, p.a) + dots(28, 34, 4, 9, p.b) +
      art +
      '<rect x="146" y="166" width="108" height="24" rx="12" fill="' + p.a + '" opacity=".14"/>' +
      T(200, 183, p.word, 11, p.a, 800) +
      '</svg>';
  }

  /* ---------- topic detection ---------- */
  const MAP = [
    [/متغیر|variable/i, 'variable'],
    [/رشته|string|متن/i, 'string'],
    [/بولین|bool|درست و نادرست|true|false/i, 'bool'],
    [/عملگر|محاسبه|ریاضی|operator|حساب/i, 'operator'],
    [/کاربر|input|print|ورودی|خروجی|چاپ/i, 'io'],
    [/شرط|if|elif|else|منطق|تصمیم/i, 'condition'],
    [/حلقه|for|while|تکرار|loop/i, 'loop'],
    [/لیست|list|تاپل|tuple|مجموعه|set/i, 'list'],
    [/دیکشنری|dict|کلید|key/i, 'dict'],
    [/تابع|function|return|پارامتر|lambda|scope|محدوده/i, 'fn'],
    [/ماژول|import|پکیج|package|pip|محیط مجازی/i, 'module'],
    [/خطا|error|except|try|raise/i, 'error'],
    [/فایل|file|json|csv|open|with/i, 'file'],
    [/شی|class|oop|وراثت|متد|پلی/i, 'oop'],
    [/ژنراتور|generator|yield|context|کتابخانه(?!.{0,6}فایل)/i, 'generator'],
    [/دکوراتور|decorator|match|پیشرفته/i, 'decorator'],
    [/الگوریتم|پیچیدگی|مرتب|جستجو|big ?o|حل مسئله/i, 'algorithm'],
    [/stack|queue|پشته|صف|ساختمان داده/i, 'data'],
    [/تست|test|debug|logging|assert|باگ/i, 'test'],
    [/git|github|کامیت|commit|نسخه|branch|pr\b/i, 'git'],
    [/api|http|rest|requests|شبکه|وب ?سرویس/i, 'api'],
    [/پایگاه|sql|sqlite|جدول|کوئری|crud/i, 'sql'],
    [/async|هم‌زمان|هم\s?زمان|thread|asyncio/i, 'async'],
    [/پروژه|اتوماسیون|fastapi|ابزار|اتومات/i, 'project'],
    [/مسیر|تخصص|هوش مصنوعی|یادگیری ماشین|حوزه|آینده/i, 'career'],
    [/نصب|محیط توسعه|اجرا|interpreter|ویرایشگر|نسخه پایتون/i, 'install'],
    [/زبان برنامه‌نویسی|زبان برنامه/i, 'language'],
    [/python|پایتون/i, 'python'],
    [/عدد|int|float|نوع داده|نوع/i, 'number'],
    [/برنامه‌نویسی|کامپیوتر|برنامه/i, 'hello']
  ];

  function keyFor(text) {
    const t = String(text || '');
    for (let i = 0; i < MAP.length; i++) if (MAP[i][0].test(t)) return MAP[i][1];
    return 'hello';
  }

  window.PA_ILLUS = {
    keyFor: keyFor,
    render: function (key) {
      const k = ART[key] ? key : 'hello';
      return frame(k, P[k], ART[k](P[k]));
    },
    forLesson: function (lesson, stage) {
      const text = [lesson && lesson.title, stage && stage.title, lesson && lesson.goal].filter(Boolean).join(' ');
      return window.PA_ILLUS.render(keyFor(text));
    },
    forTitle: function (title) {
      return window.PA_ILLUS.render(keyFor(title));
    },
    word: function (key) { return (P[key] || P.hello).word; }
  };
})();
