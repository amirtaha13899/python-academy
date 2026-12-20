(function () {
  'use strict';
  const PREFIX = 'pa_';
  const KEY = PREFIX + 'state_v2';

  const defaults = () => ({
    theme: 'dark',
    anim: true,
    fontSize: 16,
    lineHeight: 1.9,
    last: null,
    progress: {},        // lessonId -> 'learning' | 'project' | 'done'
    projects: {},        // lessonId -> { passed:bool, ts, code, out }
    notes: [],           // {id, text, lessonId, ts}
    bookmarks: [],
    quiz: {},            // lessonId -> score 0..100
    xp: 0,
    streak: { count: 0, lastDay: null },
    activity: {},        // 'YYYY-MM-DD' -> minutes
    goalMinutes: 20,
    seen: {},            // lessonId -> ts (for history)
    freeMode: false,
    lastBackup: null
  });

  function read() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) {}
    let s;
    try { s = raw ? JSON.parse(raw) : null; } catch (e) { s = null; }
    if (!s || typeof s !== 'object') {
      // migrate v1 keys if present
      s = defaults();
      try {
        const old = k => localStorage.getItem(PREFIX + k);
        if (old('theme')) s.theme = JSON.parse(old('theme'));
        if (old('fontsize')) s.fontSize = JSON.parse(old('fontsize'));
        if (old('anim') !== null) s.anim = JSON.parse(old('anim'));
        if (old('progress')) s.progress = JSON.parse(old('progress')) || {};
        if (old('notes')) s.notes = JSON.parse(old('notes')) || [];
        if (old('bookmarks')) s.bookmarks = JSON.parse(old('bookmarks')) || [];
        if (old('quizscores')) s.quiz = JSON.parse(old('quizscores')) || {};
      } catch (e) {}
    }
    const d = defaults();
    Object.keys(d).forEach(k => { if (s[k] === undefined) s[k] = d[k]; });
    Object.keys(s.progress || {}).forEach(k => {
      if (s.progress[k] === 'inprogress' || s.progress[k] === 'notstarted') s.progress[k] = 'learning';
    });
    return s;
  }

  let state = read();
  let saveTimer = null;

  function flush() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function save() {
    if (saveTimer) return;
    saveTimer = setTimeout(() => { saveTimer = null; flush(); }, 60);
  }
  function today() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function yesterday() {
    const d = new Date(Date.now() - 864e5);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  const S = {
    get state() { return state; },
    flush,
    getTheme() { return state.theme; },
    setTheme(t) { state.theme = t; save(); },
    getAnim() { return state.anim; },
    setAnim(v) { state.anim = v; save(); },
    getFontSize() { return state.fontSize; },
    setFontSize(n) { state.fontSize = n; save(); },
    getLineHeight() { return state.lineHeight; },
    setLineHeight(n) { state.lineHeight = n; save(); },
    getFreeMode() { return !!state.freeMode; },
    setFreeMode(v) { state.freeMode = !!v; save(); },
    getGoal() { return state.goalMinutes; },
    setGoal(n) { state.goalMinutes = n; save(); },

    getProgress() { return state.progress; },
    lessonStatus(id) { return state.progress[id] || 'notstarted'; },
    setLessonStatus(id, st) { state.progress[id] = st; save(); },
    seen(id) { state.seen[id] = Date.now(); save(); },
    getSeen() { return state.seen; },

    getLastLesson() { return state.last; },
    setLastLesson(v) { state.last = v; save(); },

    getBookmarks() { return state.bookmarks; },
    isBookmarked(id) { return state.bookmarks.indexOf(id) >= 0; },
    toggleBookmark(id) {
      const i = state.bookmarks.indexOf(id);
      if (i >= 0) state.bookmarks.splice(i, 1); else state.bookmarks.push(id);
      save(); return i < 0;
    },

    getNotes() { return state.notes; },
    addNote(n) { state.notes.unshift(n); save(); },
    deleteNote(id) { state.notes = state.notes.filter(x => x.id !== id); save(); },

    getQuiz() { return state.quiz; },
    setQuizScore(id, v) { state.quiz[id] = Math.max(state.quiz[id] || 0, v); save(); },

    getProject(id) { return state.projects[id] || null; },
    setProject(id, data) { state.projects[id] = data; save(); },
    passedProject(id) { const p = state.projects[id]; return !!(p && p.passed); },
    getProjects() { return state.projects; },

    getXP() { return state.xp; },
    addXP(n) { state.xp = Math.max(0, state.xp + n); save(); },
    level() { return Math.floor(state.xp / 250) + 1; },
    levelProgress() { return Math.round((state.xp % 250) / 250 * 100); },

    getStreak() { return state.streak; },
    touchDay() {
      const t = today();
      if (state.streak.lastDay === t) return state.streak;
      if (state.streak.lastDay === yesterday()) state.streak.count += 1;
      else state.streak.count = 1;
      state.streak.lastDay = t;
      save(); return state.streak;
    },
    addMinutes(min) {
      const t = today();
      state.activity[t] = (state.activity[t] || 0) + min;
      save();
    },
    getActivity() { return state.activity; },
    todayMinutes() { return state.activity[today()] || 0; },

    clearProgress() {
      state.progress = {}; state.quiz = {}; state.projects = {}; state.xp = 0; state.seen = {};
      state.streak = { count: 0, lastDay: null };
      save();
    },
    clearNotes() { state.notes = []; state.bookmarks = []; save(); },
    clearAll() { state = defaults(); flush(); },

    backup() {
      state.lastBackup = Date.now(); save();
      return JSON.stringify({ app: 'python-academy', version: 2, at: Date.now(), data: state });
    },
    restore(text) {
      let obj;
      try { obj = JSON.parse(text); } catch (e) { return { ok: false, error: 'فایل پشتیبان معتبر نیست (JSON ناخوانا).' }; }
      const data = obj && obj.data ? obj.data : obj;
      if (!data || typeof data !== 'object' || !data.progress) return { ok: false, error: 'ساختار فایل پشتیبان با این نسخه نمی‌خواند.' };
      const d = defaults();
      Object.keys(d).forEach(k => { if (data[k] !== undefined) d[k] = data[k]; });
      state = d; flush();
      return { ok: true };
    },
    today
  };

  window.Storage = S;
})();
