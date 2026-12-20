/* PYTHON ACADEMY — account (Supabase Auth) + cloud backup of progress.
 * Login is optional: the whole academy keeps working offline as a guest. */
(function () {
  'use strict';
  const CFG = window.PA_CONFIG || {};
  const BASE = String(CFG.supabaseUrl || '').replace(/\/+$/, '');
  const KEY = CFG.supabaseKey || '';
  const enabled = !!(BASE && KEY && BASE.indexOf('http') === 0);
  const SK = 'pa_auth_v1';
  const GUEST = 'pa_guest_v1';

  function human(msg) {
    msg = String(msg || '');
    const m = msg.toLowerCase();
    if (m.indexOf('invalid login credentials') >= 0) return 'ایمیل یا رمز عبور اشتباه است.';
    if (m.indexOf('email not confirmed') >= 0) return 'ایمیل هنوز تأیید نشده است. لینک تأیید را در ایمیلت باز کن.';
    if (m.indexOf('already registered') >= 0 || m.indexOf('already been registered') >= 0) return 'این ایمیل قبلاً ثبت شده است. وارد شو.';
    if (m.indexOf('password should be') >= 0) return 'رمز عبور باید حداقل ۶ کاراکتر باشد.';
    if (m.indexOf('unable to validate email') >= 0 || m.indexOf('invalid email') >= 0) return 'ایمیل معتبر نیست.';
    if (m.indexOf('provider is not enabled') >= 0) return 'ورود با گوگل هنوز در Supabase فعال نشده است.';
    if (m.indexOf('rate limit') >= 0 || m.indexOf('too many') >= 0) return 'درخواست‌ها زیاد بود. کمی بعد دوباره تلاش کن.';
    if (m.indexOf('failed to fetch') >= 0 || m.indexOf('networkerror') >= 0) return 'اینترنت وصل نیست. اتصال را بررسی کن.';
    return msg || 'خطای ناشناخته رخ داد.';
  }

  function readSession() {
    try { return JSON.parse(localStorage.getItem(SK) || 'null'); } catch (e) { return null; }
  }
  function writeSession(s) {
    try {
      if (s) localStorage.setItem(SK, JSON.stringify(s));
      else localStorage.removeItem(SK);
    } catch (e) {}
  }
  let session = enabled ? readSession() : null;
  let listener = null;

  function setSession(tok) {
    if (!tok || !tok.access_token) { session = null; writeSession(null); return; }
    const prev = session || {};
    session = {
      access_token: tok.access_token,
      refresh_token: tok.refresh_token || prev.refresh_token || null,
      expires_at: Date.now() + (Number(tok.expires_in || 3600) * 1000),
      user: tok.user || prev.user || null
    };
    writeSession(session);
  }

  async function raw(path, opts) {
    opts = opts || {};
    const headers = Object.assign({ 'apikey': KEY, 'Content-Type': 'application/json' }, opts.headers || {});
    const token = opts.token || (session && session.access_token) || '';
    if (token) headers['Authorization'] = 'Bearer ' + token;
    let res;
    try {
      res = await fetch(BASE + path, { method: opts.method || 'GET', headers: headers, body: opts.body });
    } catch (e) {
      throw new Error('اینترنت وصل نیست. اتصال را بررسی کن.');
    }
    const txt = await res.text();
    let data = null;
    try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = null; }
    if (!res.ok) {
      const m = (data && (data.error_description || data.msg || data.message || data.error)) || ('خطای سرور (' + res.status + ')');
      throw new Error(human(m));
    }
    return data;
  }

  async function refresh() {
    if (!session || !session.refresh_token) throw new Error('نشست منقضی شده است. دوباره وارد شو.');
    const data = await raw('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', token: KEY, body: JSON.stringify({ refresh_token: session.refresh_token })
    });
    setSession(data);
    return data;
  }

  async function api(path, opts) {
    opts = opts || {};
    if (session && session.access_token && Date.now() > (session.expires_at || 0) - 30000) {
      try { await refresh(); } catch (e) { /* keep trying with current token */ }
    }
    return raw(path, opts);
  }

  function emit() { if (listener) try { listener(); } catch (e) {} }

  async function fetchUser() {
    if (!session) return null;
    try {
      const u = await api('/auth/v1/user');
      if (u && u.id) { session.user = u; writeSession(session); }
      return session.user;
    } catch (e) {
      if (String(e.message).indexOf('منقضی') >= 0) { setSession(null); emit(); }
      return session ? session.user : null;
    }
  }

  /* ---- OAuth redirect back (hash tokens are parsed once and removed) ---- */
  function handleRedirect() {
    if (!enabled) return false;
    const h = location.hash || '';
    if (h.indexOf('access_token=') < 0 && h.indexOf('error_description=') < 0) return false;
    const q = {};
    h.replace(/^#/, '').split('&').forEach(kv => {
      const i = kv.indexOf('=');
      if (i > 0) q[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' '));
    });
    if (q.access_token) {
      setSession({ access_token: q.access_token, refresh_token: q.refresh_token, expires_in: q.expires_in });
      fetchUser().then(emit);
    }
    if (q.error_description) {
      setTimeout(() => { if (window.PA) PA.toast(human(q.error_description), 'bad'); }, 400);
    }
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = '#/'; }
    return true;
  }

  /* ---- Google OAuth through Supabase ----
   * prompt=select_account را Supabase مستقیم به گوگل می‌فرستند، پس صفحه «انتخاب حساب»
   * باز می‌شود و کاربر باید حسابش را از لیست انتخاب کند. */
  function googleUrl() {
    const redirect = location.origin + location.pathname;
    return BASE + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(redirect) +
      '&scopes=' + encodeURIComponent('email profile') + '&prompt=select_account';
  }

  const A = {
    enabled: enabled,
    get session() { return session; },
    get user() { return session ? session.user : null; },
    signedIn() { return !!(session && session.access_token); },
    isGuest() { try { return localStorage.getItem(GUEST) === '1'; } catch (e) { return false; } },
    setGuest(v) { try { if (v) localStorage.setItem(GUEST, '1'); else localStorage.removeItem(GUEST); } catch (e) {} },
    needsGate() { return enabled && !A.signedIn() && !A.isGuest(); },
    onChange(fn) { listener = fn; },
    human: human,
    googleUrl: googleUrl,
    async googleReady() {
      try {
        const res = await fetch(BASE + '/auth/v1/settings', { headers: { 'apikey': KEY } });
        const data = await res.json();
        return !!(data && data.external && data.external.google);
      } catch (e) {
        return true; /* offline: let the redirect show its own error */
      }
    },
    signInWithGoogle() { location.href = googleUrl(); },

    async signUp(email, password, name) {
      const data = await raw('/auth/v1/signup', {
        method: 'POST', token: KEY,
        body: JSON.stringify({ email: email, password: password, data: { full_name: name || '' } })
      });
      if (data && data.access_token) { setSession(data); await fetchUser(); emit(); return { ok: true, session: true }; }
      return { ok: true, session: false };
    },

    async signIn(email, password) {
      const data = await raw('/auth/v1/token?grant_type=password', {
        method: 'POST', token: KEY,
        body: JSON.stringify({ email: email, password: password })
      });
      setSession(data);
      await fetchUser();
      A.setGuest(false);
      emit();
      return { ok: true };
    },

    async signOut() {
      if (session && session.access_token) {
        try { await api('/auth/v1/logout', { method: 'POST' }); } catch (e) {}
      }
      setSession(null);
      emit();
    },

    afterLogin() { return handleRedirect(); },

    async profile() {
      const u = session && session.user;
      if (!u || !u.id) return null;
      try {
        const rows = await api('/rest/v1/profiles?select=*&id=eq.' + encodeURIComponent(u.id));
        return (rows && rows[0]) || null;
      } catch (e) { return null; }
    },

    async rename(name) {
      const u = session && session.user;
      if (!u || !u.id) throw new Error('وارد حساب نشده‌ای.');
      await api('/rest/v1/profiles?id=eq.' + encodeURIComponent(u.id), {
        method: 'PATCH', headers: { 'Prefer': 'return=minimal' }, body: JSON.stringify({ name: name })
      });
      u.user_metadata = u.user_metadata || {};
      u.user_metadata.full_name = name;
      writeSession(session);
    },

    /* ---- cloud backup of the local progress ---- */
    async push(state) {
      const u = session && session.user;
      if (!u || !u.id) return false;
      await api('/rest/v1/user_state?on_conflict=user_id', {
        method: 'POST',
        headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ user_id: u.id, state: state, updated_at: new Date().toISOString() })
      });
      return true;
    },

    async pull() {
      const u = session && session.user;
      if (!u || !u.id) return null;
      const rows = await api('/rest/v1/user_state?select=state,updated_at&user_id=eq.' + encodeURIComponent(u.id) + '&limit=1');
      return (rows && rows[0]) || null;
    }
  };

  window.PA_AUTH = A;
  handleRedirect();
})();
