/* PYTHON ACADEMY — Mini Python engine
 * A small, honest Python subset interpreter that runs offline inside the app.
 * Supported: numbers, strings, f-strings, lists/dicts/tuples, arithmetic,
 * comparison, and/or/not, if/elif/else, for/range, while, break/continue,
 * def/return, common builtins and methods, print/input.
 * Not supported: import of real modules, classes, files, network, generators.
 */
(function () {
  'use strict';

  class PyError extends Error {
    constructor(msg, line) { super(msg); this.name = 'PyError'; this.line = line || 0; }
  }

  const KEYWORDS = new Set(['if','elif','else','for','while','def','return','break','continue','pass','in','not','and','or','True','False','None','import','from','as','global']);

  function tokenizeLine(text, lineNo) {
    const toks = [];
    let i = 0;
    const n = text.length;
    while (i < n) {
      const ch = text[i];
      if (ch === ' ' || ch === '\t') { i++; continue; }
      if (ch === '#') break;
      // string, with optional f/r prefix
      let pref = '';
      if ((ch === 'f' || ch === 'F' || ch === 'r' || ch === 'R') && (text[i+1] === '"' || text[i+1] === "'")) {
        pref = ch.toLowerCase(); i++;
      }
      const q = text[i];
      if (q === '"' || q === "'") {
        const triple = text.slice(i, i + 3) === q + q + q;
        const close = triple ? q + q + q : q;
        let j = i + (triple ? 3 : 1), buf = '';
        while (j < n && text.slice(j, j + close.length) !== close) {
          if (text[j] === '\\' && j + 1 < n) {
            const nx = text[j + 1];
            buf += nx === 'n' ? '\n' : nx === 't' ? '\t' : nx === '\\' ? '\\' : nx === q ? q : '\\' + nx;
            j += 2; continue;
          }
          buf += text[j++];
        }
        if (j >= n) throw new PyError('رشته بسته نشده است', lineNo);
        toks.push({ t: 'str', v: buf, f: pref === 'f' });
        i = j + close.length; continue;
      }
      if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(text[i + 1] || ''))) {
        let j = i;
        while (j < n && /[0-9._]/.test(text[j])) j++;
        if (text[j] === 'e' || text[j] === 'E') { j++; if (text[j] === '+' || text[j] === '-') j++; while (j < n && /[0-9]/.test(text[j])) j++; }
        toks.push({ t: 'num', v: Number(text.slice(i, j).replace(/_/g, '')) });
        i = j; continue;
      }
      if (/[A-Za-z_\u0600-\u06FF]/.test(ch)) {
        let j = i;
        while (j < n && /[A-Za-z0-9_\u0600-\u06FF]/.test(text[j])) j++;
        const w = text.slice(i, j);
        toks.push({ t: KEYWORDS.has(w) ? 'kw' : 'name', v: w });
        i = j; continue;
      }
      const three = text.slice(i, i + 3), two = text.slice(i, i + 2);
      if (three === '**=') { toks.push({ t: 'op', v: '**=' }); i += 3; continue; }
      if (['**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '//=', '->'].includes(two)) {
        toks.push({ t: 'op', v: two }); i += 2; continue;
      }
      if ('+-*/%=<>()[]{},:.'.includes(ch)) { toks.push({ t: 'op', v: ch }); i++; continue; }
      throw new PyError('نویسه ناشناخته: ' + ch, lineNo);
    }
    return toks;
  }

  // ---------- expression parser ----------
  class ExprParser {
    constructor(toks, lineNo) { this.toks = toks; this.i = 0; this.line = lineNo; }
    peek(o) { return this.toks[this.i + (o || 0)]; }
    next() { return this.toks[this.i++]; }
    done() { return this.i >= this.toks.length; }
    eat(v) {
      const t = this.peek();
      if (t && t.v === v && (t.t === 'op' || t.t === 'kw')) { this.i++; return true; }
      return false;
    }
    expect(v) {
      if (!this.eat(v)) throw new PyError('انتظار «' + v + '» بود', this.line);
    }
    parseTuple() {
      const first = this.parseExpr();
      if (this.peek() && this.peek().v === ',' && this.peek().t === 'op') {
        const items = [first];
        while (this.eat(',')) { if (this.done()) break; items.push(this.parseExpr()); }
        return { k: 'tuple', items };
      }
      return first;
    }
    parseExpr() { return this.parseOr(); }
    parseOr() {
      let l = this.parseAnd();
      while (this.peek() && this.peek().v === 'or' && this.peek().t === 'kw') { this.i++; l = { k: 'or', a: l, b: this.parseAnd() }; }
      return l;
    }
    parseAnd() {
      let l = this.parseNot();
      while (this.peek() && this.peek().v === 'and' && this.peek().t === 'kw') { this.i++; l = { k: 'and', a: l, b: this.parseNot() }; }
      return l;
    }
    parseNot() {
      if (this.peek() && this.peek().v === 'not' && this.peek().t === 'kw') { this.i++; return { k: 'not', a: this.parseNot() }; }
      return this.parseCompare();
    }
    parseCompare() {
      let l = this.parseAdd();
      for (;;) {
        const t = this.peek();
        if (!t) break;
        if (t.t === 'op' && ['==', '!=', '<', '>', '<=', '>='].includes(t.v)) {
          this.i++; l = { k: 'cmp', op: t.v, a: l, b: this.parseAdd() };
        } else if ((t.t === 'kw' && (t.v === 'in' || t.v === 'not')) || (t.t === 'op' && t.v === 'in')) {
          if (t.v === 'not') { this.i++; if (!this.eat('in')) throw new PyError('انتظار in بود', this.line); l = { k: 'cmp', op: 'notin', a: l, b: this.parseAdd() }; }
          else { this.i++; l = { k: 'cmp', op: 'in', a: l, b: this.parseAdd() }; }
        } else break;
      }
      return l;
    }
    parseAdd() {
      let l = this.parseMul();
      for (;;) {
        const t = this.peek();
        if (t && t.t === 'op' && (t.v === '+' || t.v === '-')) { this.i++; l = { k: 'bin', op: t.v, a: l, b: this.parseMul() }; }
        else break;
      }
      return l;
    }
    parseMul() {
      let l = this.parseUnary();
      for (;;) {
        const t = this.peek();
        if (t && t.t === 'op' && ['*', '/', '//', '%'].includes(t.v)) { this.i++; l = { k: 'bin', op: t.v, a: l, b: this.parseUnary() }; }
        else break;
      }
      return l;
    }
    parseUnary() {
      const t = this.peek();
      if (t && t.t === 'op' && (t.v === '-' || t.v === '+')) { this.i++; return { k: 'un', op: t.v, a: this.parseUnary() }; }
      return this.parsePower();
    }
    parsePower() {
      const base = this.parsePostfix();
      if (this.peek() && this.peek().v === '**' && this.peek().t === 'op') { this.i++; return { k: 'bin', op: '**', a: base, b: this.parseUnary() }; }
      return base;
    }
    parsePostfix() {
      let node = this.parseAtom();
      for (;;) {
        if (this.eat('(')) {
          const args = []; const kwargs = {};
          while (!this.eat(')')) {
            const t = this.peek();
            if (t && t.t === 'name' && this.toks[this.i + 1] && this.toks[this.i + 1].v === '=' ) {
              this.i += 2; kwargs[t.v] = this.parseExpr();
            } else args.push(this.parseExpr());
            if (!this.eat(',')) { this.expect(')'); break; }
          }
          node = { k: 'call', fn: node, args, kwargs };
        } else if (this.eat('[')) {
          const idx = this.parseExpr();
          this.expect(']');
          node = { k: 'index', obj: node, idx };
        } else if (this.eat('.')) {
          const nm = this.next();
          if (!nm || nm.t !== 'name') throw new PyError('نام متد نامعتبر است', this.line);
          node = { k: 'attr', obj: node, name: nm.v };
        } else break;
      }
      return node;
    }
    parseAtom() {
      const t = this.next();
      if (!t) throw new PyError('عبارت ناقص است', this.line);
      if (t.t === 'num') return { k: 'num', v: t.v };
      if (t.t === 'str') return { k: 'str', v: t.v, f: t.f };
      if (t.t === 'name') {
        if (t.v === 'True') return { k: 'bool', v: true };
        if (t.v === 'False') return { k: 'bool', v: false };
        if (t.v === 'None') return { k: 'none' };
        return { k: 'name', v: t.v };
      }
      if (t.t === 'kw' && (t.v === 'True' || t.v === 'False' || t.v === 'None')) {
        return t.v === 'None' ? { k: 'none' } : { k: 'bool', v: t.v === 'True' };
      }
      if (t.t === 'op' && t.v === '(') {
        const items = [];
        if (this.eat(')')) return { k: 'tuple', items: [] };
        items.push(this.parseExpr());
        if (this.peek() && this.peek().v === ',' && this.peek().t === 'op') {
          while (this.eat(',')) { if (this.peek() && this.peek().v === ')') break; items.push(this.parseExpr()); }
          this.expect(')'); return { k: 'tuple', items };
        }
        this.expect(')');
        return items[0];
      }
      if (t.t === 'op' && t.v === '[') {
        const items = [];
        while (!this.eat(']')) { items.push(this.parseExpr()); if (!this.eat(',')) { this.expect(']'); break; } }
        return { k: 'list', items };
      }
      if (t.t === 'op' && t.v === '{') {
        const pairs = [];
        while (!this.eat('}')) {
          const key = this.parseExpr();
          if (this.eat(':')) pairs.push([key, this.parseExpr()]);
          else throw new PyError('دیکشنری باید کلید: مقدار داشته باشد', this.line);
          if (!this.eat(',')) { this.expect('}'); break; }
        }
        return { k: 'dict', pairs };
      }
      throw new PyError('عبارت نامعتبر است', this.line);
    }
  }

  // ---------- statement parser ----------
  function prepare(src) {
    const raw = String(src).replace(/\r\n?/g, '\n').split('\n');
    const lines = [];
    raw.forEach((ln, i) => {
      const expanded = ln.replace(/\t/g, '    ');
      if (!expanded.trim()) return;
      if (/^\s*#/.test(expanded)) return;
      const indent = expanded.match(/^ */)[0].length;
      lines.push({ indent, text: expanded.trim(), no: i + 1 });
    });
    return lines;
  }

  function parseBlock(lines, start, indent) {
    const stmts = [];
    let i = start;
    while (i < lines.length && lines[i].indent >= indent) {
      if (lines[i].indent > indent) throw new PyError('تو رفتگی نامعتبر است', lines[i].no);
      const line = lines[i];
      const toks = tokenizeLine(line.text, line.no);
      if (!toks.length) { i++; continue; }
      const head = toks[0];
      const keyword = head.t === 'kw' ? head.v : null;

      if (keyword === 'import' || keyword === 'from') { i++; continue; }

      if (keyword === 'if' || keyword === 'for' || keyword === 'while' || keyword === 'def') {
        let depth0 = 0, colonIdx = -1;
        for (let k = 0; k < toks.length; k++) {
          const t = toks[k];
          if (t.t === 'op' && (t.v === '(' || t.v === '[' || t.v === '{')) depth0++;
          else if (t.t === 'op' && (t.v === ')' || t.v === ']' || t.v === '}')) depth0--;
          else if (depth0 === 0 && t.t === 'op' && t.v === ':') { colonIdx = k; break; }
        }
        if (colonIdx < 0) throw new PyError('در انتهای خط «:» لازم است', line.no);
        const condToks = toks.slice(1, colonIdx);
        const inlineToks = toks.slice(colonIdx + 1);
        let node;
        if (keyword === 'if') {
          node = { k: 'if', branches: [{ cond: new ExprParser(condToks, line.no).parseExpr(), body: null }], orelse: null, line: line.no };
        } else if (keyword === 'for') {
          const inIdx = condToks.findIndex(t => t.t === 'kw' && t.v === 'in');
          if (inIdx < 0) throw new PyError('حلقه for باید «in» داشته باشد', line.no);
          const names = condToks.slice(0, inIdx).filter(t => t.t === 'name').map(t => t.v);
          if (!names.length) throw new PyError('نام متغیر حلقه نامعتبر است', line.no);
          node = { k: 'for', target: names[0], targets: names, iter: new ExprParser(condToks.slice(inIdx + 1), line.no).parseExpr(), body: null, line: line.no };
        } else if (keyword === 'while') {
          node = { k: 'while', cond: new ExprParser(condToks, line.no).parseExpr(), body: null, line: line.no };
        } else {
          const nm = condToks[0];
          if (!nm || nm.t !== 'name') throw new PyError('نام تابع نامعتبر است', line.no);
          const params = condToks.slice(1).filter(t => t.t === 'name').map(t => t.v);
          node = { k: 'def', name: nm.v, params, body: null, line: line.no };
        }
        let parsed;
        if (inlineToks.length) {
          parsed = { stmts: [inlineStmt(inlineToks, line.no)], next: i + 1 };
        } else {
          const bodyIndent = nextIndent(lines, i + 1, indent, line.no);
          parsed = parseBlock(lines, i + 1, bodyIndent);
        }
        if (keyword === 'if') node.branches[0].body = parsed.stmts;
        else node.body = parsed.stmts;
        i = parsed.next;

        if (keyword === 'if') {
          while (i < lines.length && lines[i].indent === indent) {
            const t2 = tokenizeLine(lines[i].text, lines[i].no);
            if (!t2.length) { i++; continue; }
            const kw2 = t2[0].t === 'kw' ? t2[0].v : null;
            if (kw2 !== 'elif' && kw2 !== 'else') break;
            if (t2[t2.length - 1].v !== ':') throw new PyError('در انتهای خط «:» لازم است', lines[i].no);
            const bIndent = nextIndent(lines, i + 1, indent, lines[i].no);
            const pr = parseBlock(lines, i + 1, bIndent);
            if (kw2 === 'elif') node.branches.push({ cond: new ExprParser(t2.slice(1, t2.length - 1), lines[i].no).parseExpr(), body: pr.stmts });
            else { node.orelse = pr.stmts; i = pr.next; break; }
            i = pr.next;
          }
        } else if (keyword === 'for' || keyword === 'while') {
          // for/while ... else is rare; ignore safely
        }
        stmts.push(node);
        continue;
      }

      if (keyword === 'else' || keyword === 'elif') throw new PyError('«' + keyword + '» بدون if قبلی', line.no);

      if (keyword === 'return') {
        stmts.push({ k: 'return', value: toks.length > 1 ? new ExprParser(toks.slice(1), line.no).parseExpr() : null, line: line.no });
        i++; continue;
      }
      if (keyword === 'break') { stmts.push({ k: 'break', line: line.no }); i++; continue; }
      if (keyword === 'continue') { stmts.push({ k: 'continue', line: line.no }); i++; continue; }
      if (keyword === 'pass') { i++; continue; }

      // assignment?
      let depth = 0, eqIdx = -1, aug = null;
      for (let k = 0; k < toks.length; k++) {
        const t = toks[k];
        if (t.t === 'op' && (t.v === '(' || t.v === '[' || t.v === '{')) depth++;
        else if (t.t === 'op' && (t.v === ')' || t.v === ']' || t.v === '}')) depth--;
        else if (depth === 0 && t.t === 'op' && (t.v === '=' || ['+=','-=','*=','/=','//=','%=','**='].includes(t.v))) { eqIdx = k; aug = t.v; break; }
      }
      if (eqIdx > 0) {
        const targets = [];
        let cur = [];
        for (let k = 0; k < eqIdx; k++) {
          const t = toks[k];
          if (t.t === 'op' && t.v === ',') { if (cur.length) { targets.push(cur); cur = []; } continue; }
          cur.push(t);
        }
        if (cur.length) targets.push(cur);
        const valueToks = toks.slice(eqIdx + 1);
        if (!valueToks.length) throw new PyError('مقدار سمت راست خالی است', line.no);
        stmts.push({
          k: 'assign',
          targets: targets.map(ts => new ExprParser(ts, line.no).parseTuple()),
          op: aug === '=' ? null : aug.slice(0, -1),
          value: new ExprParser(valueToks, line.no).parseTuple(),
          line: line.no
        });
        i++; continue;
      }
      stmts.push({ k: 'expr', expr: new ExprParser(toks, line.no).parseTuple(), line: line.no });
      i++;
    }
    return { stmts, next: i };
  }

  function inlineStmt(toks, lineNo) {
    if (toks.length && toks[0].t === 'kw') {
      const w = toks[0].v;
      if (w === 'return') return { k: 'return', value: toks.length > 1 ? new ExprParser(toks.slice(1), lineNo).parseExpr() : null, line: lineNo };
      if (w === 'break') return { k: 'break', line: lineNo };
      if (w === 'continue') return { k: 'continue', line: lineNo };
      if (w === 'pass') return { k: 'expr', expr: { k: 'none' }, line: lineNo };
    }
    let d = 0, eq = -1, aug = null;
    for (let k = 0; k < toks.length; k++) {
      const t = toks[k];
      if (t.t === 'op' && (t.v === '(' || t.v === '[' || t.v === '{')) d++;
      else if (t.t === 'op' && (t.v === ')' || t.v === ']' || t.v === '}')) d--;
      else if (d === 0 && t.t === 'op' && (t.v === '=' || ['+=', '-=', '*=', '/=', '//=', '%=', '**='].includes(t.v))) { eq = k; aug = t.v; break; }
    }
    if (eq > 0) {
      const target = new ExprParser(toks.slice(0, eq), lineNo).parseTuple();
      return { k: 'assign', targets: [target], op: aug === '=' ? null : aug.slice(0, -1), value: new ExprParser(toks.slice(eq + 1), lineNo).parseTuple(), line: lineNo };
    }
    return { k: 'expr', expr: new ExprParser(toks, lineNo).parseTuple(), line: lineNo };
  }

  function nextIndent(lines, from, parentIndent, lineNo) {
    if (from >= lines.length) throw new PyError('بلوک کد خالی است', lineNo);
    if (lines[from].indent <= parentIndent) throw new PyError('بلوک کد باید تو رفته باشد', lineNo);
    return lines[from].indent;
  }

  // ---------- runtime ----------
  class BreakSig { constructor() {} }
  class ContinueSig {}
  class ReturnSig { constructor(v) { this.v = v; } }

  function typeName(v) {
    if (v === null || v === undefined) return 'NoneType';
    if (typeof v === 'boolean') return 'bool';
    if (typeof v === 'number') return Number.isInteger(v) ? 'int' : 'float';
    if (typeof v === 'string') return 'str';
    if (Array.isArray(v)) return 'list';
    if (v instanceof Set) return 'set';
    if (v instanceof PyFunc) return 'function';
    if (typeof v === 'object') return 'dict';
    return 'object';
  }

  function pyRepr(v) {
    if (typeof v === 'string') return "'" + v.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
    return pyStr(v);
  }

  function pyStr(v) {
    if (v === null || v === undefined) return 'None';
    if (v === true) return 'True';
    if (v === false) return 'False';
    if (typeof v === 'number') {
      if (Number.isInteger(v)) return String(v);
      return String(Math.round(v * 1e12) / 1e12);
    }
    if (typeof v === 'string') return v;
    if (Array.isArray(v)) return '[' + v.map(pyRepr).join(', ') + ']';
    if (v instanceof Set) return v.size ? '{' + [...v].map(pyRepr).join(', ') + '}' : 'set()';
    if (v instanceof PyFunc) return '<function ' + v.name + '>';
    if (typeof v === 'object') return '{' + Object.keys(v).map(k => pyRepr(k) + ': ' + pyRepr(v[k])).join(', ') + '}';
    return String(v);
  }

  function truthy(v) {
    if (v === null || v === undefined || v === false) return false;
    if (v === 0 || v === '') return false;
    if (Array.isArray(v)) return v.length > 0;
    if (v instanceof Set) return v.size > 0;
    if (typeof v === 'object') return Object.keys(v).length > 0;
    return true;
  }

  class PyFunc {
    constructor(name, params, body, closure) { this.name = name; this.params = params; this.body = body; this.closure = closure; }
  }

  class Interpreter {
    constructor(inputs) {
      this.out = [];
      this.inputs = (inputs || []).slice();
      this.inputPos = 0;
      this.steps = 0;
      this.maxSteps = 200000;
      this.globals = Object.create(null);
    }
    tick(line) {
      if (++this.steps > this.maxSteps) throw new PyError('اجرای برنامه بیش از حد طول کشید (حلقه بی‌پایان؟)', line);
    }
    run(tree) {
      try { this.execBlock(tree, this.globals); }
      catch (e) {
        if (e instanceof ReturnSig) return { ok: true, output: this.out.join('\n'), error: null };
        if (e instanceof PyError) return { ok: false, output: this.out.join('\n'), error: e.message, line: e.line };
        if (e instanceof BreakSig || e instanceof ContinueSig) return { ok: false, output: this.out.join('\n'), error: 'break/continue بیرون از حلقه', line: 0 };
        return { ok: false, output: this.out.join('\n'), error: (e && e.message) || String(e), line: 0 };
      }
      return { ok: true, output: this.out.join('\n'), error: null };
    }
    execBlock(stmts, scope) {
      for (const s of stmts) this.execStmt(s, scope);
    }
    execStmt(s, scope) {
      this.tick(s.line);
      switch (s.k) {
        case 'expr': { this.eval(s.expr, scope); return; }
        case 'assign': {
          const val = this.eval(s.value, scope);
          if (s.op) {
            const t = s.targets[0];
            const cur = this.eval(t, scope);
            const nv = this.binop(s.op, cur, val, s.line);
            this.assignTo(t, nv, scope, s.line);
            return;
          }
          if (s.targets.length === 1) this.assignTo(s.targets[0], val, scope, s.line);
          else {
            const seq = Array.isArray(val) ? val : null;
            if (!seq) throw new PyError('مقدار برای باز کردن به چند متغیر مناسب نیست', s.line);
            if (seq.length !== s.targets.length) throw new PyError('تعداد مقادیر با متغیرها برابر نیست', s.line);
            s.targets.forEach((t, i) => this.assignTo(t, seq[i], scope, s.line));
          }
          return;
        }
        case 'if': {
          for (const b of s.branches) {
            if (truthy(this.eval(b.cond, scope))) { this.execBlock(b.body, scope); return; }
          }
          if (s.orelse) this.execBlock(s.orelse, scope);
          return;
        }
        case 'for': {
          const iter = this.iterate(this.eval(s.iter, scope), s.line);
          for (const item of iter) {
            this.tick(s.line);
            if (s.targets && s.targets.length > 1) {
              const seq = Array.isArray(item) ? item : null;
              if (!seq || seq.length !== s.targets.length) throw new PyError('تعداد مقادیر حلقه با متغیرها برابر نیست', s.line);
              s.targets.forEach((nm, ix) => { scope[nm] = seq[ix]; });
            } else scope[s.target] = item;
            try { this.execBlock(s.body, scope); }
            catch (e) { if (e instanceof BreakSig) break; if (e instanceof ContinueSig) continue; throw e; }
          }
          return;
        }
        case 'while': {
          while (truthy(this.eval(s.cond, scope))) {
            this.tick(s.line);
            try { this.execBlock(s.body, scope); }
            catch (e) { if (e instanceof BreakSig) break; if (e instanceof ContinueSig) continue; throw e; }
          }
          return;
        }
        case 'def': { scope[s.name] = new PyFunc(s.name, s.params, s.body, scope); return; }
        case 'return': throw new ReturnSig(s.value ? this.eval(s.value, scope) : null);
        case 'break': throw new BreakSig();
        case 'continue': throw new ContinueSig();
        default: throw new PyError('دستور پشتیبانی نمی‌شود', s.line);
      }
    }
    assignTo(target, val, scope, line) {
      if (target.k === 'name') { scope[target.v] = val; return; }
      if (target.k === 'index') {
        const obj = this.eval(target.obj, scope);
        const idx = this.eval(target.idx, scope);
        if (Array.isArray(obj)) { obj[this.listIndex(obj, idx, line)] = val; return; }
        if (typeof obj === 'object' && obj !== null) { obj[String(pyStr(idx))] = val; return; }
        throw new PyError('این مقدار قابل تغییر نیست', line);
      }
      if (target.k === 'attr') throw new PyError('تغییر صفت پشتیبانی نمی‌شود', line);
      throw new PyError('هدف انتساب نامعتبر است', line);
    }
    listIndex(arr, idx, line) {
      let i = idx;
      if (typeof i !== 'number') throw new PyError('اندیس لیست باید عدد باشد', line);
      if (i < 0) i += arr.length;
      if (i < 0 || i >= arr.length) throw new PyError('اندیس بیرون از محدوده لیست است (IndexError)', line);
      return i;
    }
    iterate(v, line) {
      if (v && v.__range__) { const out = []; for (let i = v.start; i < v.end; i += (v.step || 1)) out.push(i); return out; }
      if (Array.isArray(v)) return v.slice();
      if (typeof v === 'string') return [...v];
      if (v instanceof Set) return [...v];
      if (typeof v === 'object' && v !== null) return Object.keys(v);
      throw new PyError('این مقدار قابل پیمایش نیست', line);
    }
    binop(op, a, b, line) {
      if (op === '+') {
        if (typeof a === 'string' || typeof b === 'string') {
          if (typeof a !== 'string' || typeof b !== 'string') throw new PyError('جمع رشته با عدد مجاز نیست؛ از str() استفاده کن', line);
          return a + b;
        }
        if (Array.isArray(a) && Array.isArray(b)) return a.concat(b);
        return this.num(a, line) + this.num(b, line);
      }
      if (op === '-') { if (Array.isArray(a) || Array.isArray(b)) throw new PyError('تفریق لیست‌ها مجاز نیست', line); return this.num(a, line) - this.num(b, line); }
      if (op === '*') {
        if (typeof a === 'string' && typeof b === 'number') return a.repeat(Math.max(0, Math.floor(b)));
        if (typeof b === 'string' && typeof a === 'number') return b.repeat(Math.max(0, Math.floor(a)));
        if (Array.isArray(a) && typeof b === 'number') { const out = []; for (let i = 0; i < b; i++) out.push(...a); return out; }
        return this.num(a, line) * this.num(b, line);
      }
      if (op === '/') {
        if (b === 0) throw new PyError('تقسیم بر صفر (ZeroDivisionError)', line);
        return this.num(a, line) / this.num(b, line);
      }
      if (op === '//') {
        if (b === 0) throw new PyError('تقسیم بر صفر (ZeroDivisionError)', line);
        return Math.floor(this.num(a, line) / this.num(b, line));
      }
      if (op === '%') {
        if (b === 0) throw new PyError('تقسیم بر صفر (ZeroDivisionError)', line);
        if (typeof a === 'string') { /* printf style not supported */ }
        return ((this.num(a, line) % this.num(b, line)) + this.num(b, line)) % this.num(b, line);
      }
      if (op === '**') return Math.pow(this.num(a, line), this.num(b, line));
      throw new PyError('عملگر پشتیبانی نمی‌شود: ' + op, line);
    }
    num(v, line) {
      if (typeof v === 'boolean') return v ? 1 : 0;
      if (typeof v !== 'number') throw new PyError('این عملگر فقط با عدد کار می‌کند (TypeError)', line);
      return v;
    }
    eval(node, scope) {
      this.tick();
      switch (node.k) {
        case 'num': return node.v;
        case 'str': return node.f ? this.formatF(node.v, scope) : node.v;
        case 'bool': return node.v;
        case 'none': return null;
        case 'list': return node.items.map(x => this.eval(x, scope));
        case 'tuple': return node.items.map(x => this.eval(x, scope));
        case 'dict': { const o = {}; node.pairs.forEach(([k, v]) => { o[String(pyStr(this.eval(k, scope)))] = this.eval(v, scope); }); return o; }
        case 'name': {
          if (node.v in scope) return scope[node.v];
          if (node.v in this.globals) return this.globals[node.v];
          if (this.builtins()[node.v] !== undefined) return this.builtins()[node.v];
          throw new PyError('نام «' + node.v + '» تعریف نشده است (NameError)', 0);
        }
        case 'index': {
          const obj = this.eval(node.obj, scope);
          const idx = this.eval(node.idx, scope);
          if (Array.isArray(obj)) return obj[this.listIndex(obj, idx, 0)];
          if (typeof obj === 'string') {
            let i = idx; if (i < 0) i += obj.length;
            if (i < 0 || i >= obj.length) throw new PyError('اندیس رشته بیرون از محدوده است', 0);
            return obj[i];
          }
          if (typeof obj === 'object' && obj !== null) {
            const k = String(pyStr(idx));
            if (!(k in obj)) throw new PyError('کلید «' + k + '» در دیکشنری نیست (KeyError)', 0);
            return obj[k];
          }
          throw new PyError('این مقدار قابل اندیس‌گذاری نیست', 0);
        }
        case 'attr': {
          const obj = this.eval(node.obj, scope);
          const name = node.name;
          const self = this;
          return function () { return self.method(obj, name, Array.from(arguments)); };
        }
        case 'un': { const v = this.eval(node.a, scope); return node.op === '-' ? -this.num(v, 0) : this.num(v, 0); }
        case 'not': return !truthy(this.eval(node.a, scope));
        case 'and': { const a = this.eval(node.a, scope); return truthy(a) ? this.eval(node.b, scope) : a; }
        case 'or': { const a = this.eval(node.a, scope); return truthy(a) ? a : this.eval(node.b, scope); }
        case 'bin': return this.binop(node.op, this.eval(node.a, scope), this.eval(node.b, scope), 0);
        case 'cmp': {
          const a = this.eval(node.a, scope), b = this.eval(node.b, scope);
          switch (node.op) {
            case '==': return this.eq(a, b);
            case '!=': return !this.eq(a, b);
            case '<': return a < b;
            case '>': return a > b;
            case '<=': return a <= b;
            case '>=': return a >= b;
            case 'in': return this.contains(b, a);
            case 'notin': return !this.contains(b, a);
          }
          break;
        }
        case 'call': return this.call(node, scope);
      }
      throw new PyError('عبارت پشتیبانی نمی‌شود', 0);
    }
    eq(a, b) {
      if (typeof a === 'object' && a !== null) return JSON.stringify(a) === JSON.stringify(b);
      return a === b;
    }
    contains(container, item) {
      if (typeof container === 'string') return container.includes(String(item));
      if (Array.isArray(container)) return container.some(x => this.eq(x, item));
      if (container instanceof Set) return container.has(item);
      if (typeof container === 'object' && container) return String(pyStr(item)) in container;
      throw new PyError('این مقدار قابل جستجو نیست', 0);
    }
    formatF(text, scope) {
      return text.replace(/\{\{/g, '\u0001').replace(/\}\}/g, '\u0002').replace(/\{([^{}]*)\}/g, (m, inner) => {
        const src = inner.split('!')[0].split(':')[0].trim();
        if (!src) return '';
        try {
          const toks = tokenizeLine(src, 0);
          const val = this.eval(new ExprParser(toks, 0).parseExpr(), scope);
          return pyStr(val);
        } catch (e) { return m; }
      }).replace(/\u0001/g, '{').replace(/\u0002/g, '}');
    }
    call(node, scope) {
      const args = node.args.map(a => this.eval(a, scope));
      const kwargs = {};
      Object.keys(node.kwargs || {}).forEach(k => { kwargs[k] = this.eval(node.kwargs[k], scope); });
      if (node.fn.k === 'name') {
        const name = node.fn.v;
        if (name in scope && scope[name] instanceof PyFunc) return this.callFunc(scope[name], args, kwargs);
        if (name in this.globals && this.globals[name] instanceof PyFunc) return this.callFunc(this.globals[name], args, kwargs);
        const b = this.builtins()[name];
        if (typeof b === 'function') return b.apply(null, args);
        if (b !== undefined && typeof b !== 'function') throw new PyError('«' + name + '» تابع نیست', 0);
        throw new PyError('تابع «' + name + '» تعریف نشده است (NameError)', 0);
      }
      if (node.fn.k === 'attr') {
        const obj = this.eval(node.fn.obj, scope);
        return this.method(obj, node.fn.name, args);
      }
      const fn = this.eval(node.fn, scope);
      if (fn instanceof PyFunc) return this.callFunc(fn, args, kwargs);
      throw new PyError('این مقدار قابل فراخوانی نیست', 0);
    }
    callFunc(fn, args, kwargs) {
      const local = Object.create(null);
      fn.params.forEach((p, i) => { local[p] = i < args.length ? args[i] : (kwargs[p] !== undefined ? kwargs[p] : null); });
      try { this.execBlock(fn.body, local); }
      catch (e) { if (e instanceof ReturnSig) return e.v; throw e; }
      return null;
    }
    method(obj, name, args) {
      const line = 0;
      const need = (n) => { if (args.length < n) throw new PyError('تعداد آرگومان‌های ' + name + ' کم است', line); };
      if (typeof obj === 'string') {
        switch (name) {
          case 'upper': need(0); return obj.toUpperCase();
          case 'lower': need(0); return obj.toLowerCase();
          case 'title': return obj.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
          case 'capitalize': return obj.charAt(0).toUpperCase() + obj.slice(1).toLowerCase();
          case 'strip': return obj.trim();
          case 'lstrip': return obj.replace(/^\s+/, '');
          case 'rstrip': return obj.replace(/\s+$/, '');
          case 'split': need(0); return args[0] === undefined ? obj.split(/\s+/) : String(obj).split(String(args[0]));
          case 'join': need(1); return (args[0] || []).map(x => String(x)).join(obj);
          case 'replace': need(2); return obj.split(String(args[0])).join(String(args[1]));
          case 'startswith': need(1); return obj.startsWith(String(args[0]));
          case 'endswith': need(1); return obj.endsWith(String(args[0]));
          case 'find': need(1); return obj.indexOf(String(args[0]));
          case 'count': need(1); return obj.split(String(args[0])).length - 1;
          case 'isdigit': return /^[0-9]+$/.test(obj);
          case 'isalpha': return /^[A-Za-z\u0600-\u06FF]+$/.test(obj);
          case 'format': {
            let i = 0;
            return obj.replace(/\{(\d*)\}/g, (m, d) => d === '' ? pyStr(args[i++]) : pyStr(args[Number(d)]));
          }
          case 'zfill': need(1); return obj.padStart(Number(args[0]), '0');
          case 'center': need(1); return obj.padStart(Math.floor((Number(args[0]) + obj.length) / 2)).padEnd(Number(args[0]));
        }
        throw new PyError('متد «' + name + '» برای رشته پشتیبانی نمی‌شود', line);
      }
      if (Array.isArray(obj)) {
        switch (name) {
          case 'append': need(1); obj.push(args[0]); return null;
          case 'extend': need(1); args[0].forEach(x => obj.push(x)); return null;
          case 'insert': need(2); obj.splice(Number(args[0]), 0, args[1]); return null;
          case 'pop': { if (!obj.length) throw new PyError('pop از لیست خالی (IndexError)', line); return args.length ? obj.splice(Number(args[0]), 1)[0] : obj.pop(); }
          case 'remove': need(1); { const i = obj.findIndex(x => this.eq(x, args[0])); if (i < 0) throw new PyError('مقدار در لیست نیست (ValueError)', line); obj.splice(i, 1); return null; }
          case 'index': need(1); return obj.findIndex(x => this.eq(x, args[0]));
          case 'count': need(1); return obj.filter(x => this.eq(x, args[0])).length;
          case 'sort': obj.sort((a, b) => (a > b ? 1 : a < b ? -1 : 0)); return null;
          case 'reverse': obj.reverse(); return null;
          case 'clear': obj.length = 0; return null;
          case 'copy': return obj.slice();
          case 'join': need(1); return obj.map(x => String(x)).join(String(args[0]));
        }
        throw new PyError('متد «' + name + '» برای لیست پشتیبانی نمی‌شود', line);
      }
      if (obj instanceof Set) {
        if (name === 'add') { obj.add(args[0]); return null; }
        if (name === 'remove') { obj.delete(args[0]); return null; }
      }
      if (obj && typeof obj === 'object') {
        switch (name) {
          case 'keys': return Object.keys(obj);
          case 'values': return Object.keys(obj).map(k => obj[k]);
          case 'items': return Object.keys(obj).map(k => [k, obj[k]]);
          case 'get': return (String(pyStr(args[0])) in obj) ? obj[String(pyStr(args[0]))] : (args.length > 1 ? args[1] : null);
          case 'pop': { const k = String(pyStr(args[0])); const v = obj[k]; delete obj[k]; return v === undefined ? (args.length > 1 ? args[1] : null) : v; }
          case 'update': Object.assign(obj, args[0] || {}); return null;
          case 'setdefault': { const k = String(pyStr(args[0])); if (!(k in obj)) obj[k] = args.length > 1 ? args[1] : null; return obj[k]; }
          case 'clear': Object.keys(obj).forEach(k => delete obj[k]); return null;
          case 'copy': return Object.assign({}, obj);
        }
        throw new PyError('متد «' + name + '» برای دیکشنری پشتیبانی نمی‌شود', line);
      }
      throw new PyError('این مقدار متد ندارد', line);
    }
    builtins() {
      if (this._b) return this._b;
      const self = this;
      const out = this.out;
      this._b = {
        print: function () {
          const parts = Array.from(arguments).map(pyStr);
          out.push(parts.join(' '));
          return null;
        },
        input: function (prompt) {
          if (prompt !== undefined) out.push(pyStr(prompt));
          if (self.inputPos >= self.inputs.length) throw new PyError('برنامه ورودی می‌خواهد؛ در بخش «ورودی برنامه» مقداری وارد کن', 0);
          return String(self.inputs[self.inputPos++]);
        },
        len: v => { if (typeof v === 'string' || Array.isArray(v)) return v.length; if (v instanceof Set) return v.size; if (v && typeof v === 'object') return Object.keys(v).length; throw new PyError('len برای این مقدار تعریف نشده', 0); },
        range: function () {
          const a = Array.from(arguments).map(Number);
          if (a.length === 1) return { __range__: true, start: 0, end: a[0], step: 1 };
          if (a.length === 2) return { __range__: true, start: a[0], end: a[1], step: 1 };
          return { __range__: true, start: a[0], end: a[1], step: a[2] || 1 };
        },
        int: v => { const n = parseInt(String(v), 10); if (isNaN(n)) throw new PyError('int() نمی‌تواند این مقدار را به عدد تبدیل کند', 0); return n; },
        float: v => { const n = parseFloat(String(v)); if (isNaN(n)) throw new PyError('float() نمی‌تواند این مقدار را به عدد تبدیل کند', 0); return n; },
        str: v => pyStr(v),
        bool: v => truthy(v),
        abs: v => Math.abs(Number(v)),
        round: (v, d) => { const p = Math.pow(10, d || 0); return Math.round(Number(v) * p) / p; },
        min: function () { const a = arguments.length === 1 && Array.isArray(arguments[0]) ? arguments[0] : Array.from(arguments); return a.reduce((m, x) => x < m ? x : m); },
        max: function () { const a = arguments.length === 1 && Array.isArray(arguments[0]) ? arguments[0] : Array.from(arguments); return a.reduce((m, x) => x > m ? x : m); },
        sum: a => (a || []).reduce((s, x) => s + Number(x), 0),
        sorted: (a, key) => (a || []).slice().sort((x, y) => (x > y ? 1 : x < y ? -1 : 0)),
        reversed: a => (a || []).slice().reverse(),
        list: v => v === undefined ? [] : (Array.isArray(v) ? v.slice() : (v.__range__ ? self.iterate(v, 0) : (typeof v === 'string' ? [...v] : Object.keys(v)))),
        dict: v => Object.assign({}, v || {}),
        set: v => new Set(Array.isArray(v) ? v : []),
        tuple: v => (v || []).slice(),
        enumerate: a => (a || []).map((x, i) => [i, x]),
        zip: function () { const arrs = Array.from(arguments); const n = Math.min.apply(null, arrs.map(a => a.length)); const out2 = []; for (let i = 0; i < n; i++) out2.push(arrs.map(a => a[i])); return out2; },
        type: v => typeName(v),
        chr: n => String.fromCharCode(n),
        ord: c => String(c).charCodeAt(0),
        any: a => (a || []).some(truthy),
        all: a => (a || []).every(truthy),
        pow: (a, b) => Math.pow(a, b),
        divmod: (a, b) => [Math.floor(a / b), a % b],
        isinstance: (v, t) => typeName(v) === String(t)
      };
      return this._b;
    }
  }

  function run(src, inputs) {
    let tree;
    try {
      tree = parseBlock(prepare(src), 0, 0);
    } catch (e) {
      if (e instanceof PyError) return { ok: false, output: '', error: e.message, line: e.line };
      return { ok: false, output: '', error: (e && e.message) || String(e), line: 0 };
    }
    return new Interpreter(inputs).run(tree.stmts);
  }

  window.PyMini = { run, pyStr, version: '1.0' };
})();
