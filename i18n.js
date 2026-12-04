/*!
 * i18n.js — Boundless Black 2 Wiki translator (isomorphic: browser + Node).
 * Uses ONE dictionary file (data/i18n/<lang>.json) to turn the English
 * datasets (data/en/*.json) into any other language at load time.
 *
 * Dictionary format (see meta/i18n_it.json):
 *   { "types":[18], "cats":[3],
 *     "<section>": { "English": "Traduzione", ... },      sections: moves, abilities,
 *                                                          pokemon, locations, methods, classes,
 *                                                          names, items, natures, ui, text, urls
 *     "abilities": { "Stench": ["Tanfo","descrizione IT"] },
 *     "patterns": { "<section>": [["^regex$", "template"], ...] } }
 *   template: $1..$9 = captured text as-is, {sec:$1} = captured text translated with <sec>.
 *   A value equal to its key means "verified: same in this language".
 */
(function (root) {
  'use strict';
  var SPLIT = {               // fallback splitting for compound strings
    locations: [' · ', ': ', ', '],
    methods: [' · ', ', '],
    abilities: [' / '],
    ui: [' · ', ' / ', ', '],
    pokemon: [' / '],
    names: [' / ', ' & '],
    classes: [' / ', ' & '],
    items: [' + '],
    text: [', ']
  };

  function make(dict, opts) {
    dict = dict || {};
    opts = opts || {};
    var missing = {};
    var rec = opts.record || null;              // record mode (used to harvest translations)
    var lc = {};                                 // lower-case indexes
    var baseSp = {};
    var spArr = opts.species || dict._baseSpecies || [];
    if (spArr && typeof spArr.forEach === 'function') {
      spArr.forEach(function (n) { if (n) baseSp[String(n).toLowerCase()] = String(n); });
    }
    function sec(name) {
      var s = dict[name];
      if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
      if (!lc[name]) { lc[name] = {}; for (var k in s) lc[name][k.toLowerCase()] = s[k]; }
      return s;
    }
    function lookEntry(name, s) {
      var d = sec(name); if (!d) return undefined;
      return Object.prototype.hasOwnProperty.call(d, s) ? d[s] : lc[name][s.toLowerCase()];
    }
    function look(name, s) {
      var v = lookEntry(name, s);
      if (Array.isArray(v)) v = v[0];
      if (v === undefined && name === 'pokemon') {
        var bs = baseSp[s.toLowerCase()];
        if (bs !== undefined) return bs;
      }
      return v;
    }
    var pcache = {};
    function pats(name) {
      if (pcache[name]) return pcache[name];
      var list = ((dict.patterns || {})[name] || []).map(function (p) { return [new RegExp(p[0], 'i'), p[1]]; });
      return (pcache[name] = list);
    }
    function miss(name, s) { (missing[name] = missing[name] || {})[s] = 1; }

    // core: translate string s using section `name`; silent=true → return undefined if not found
    function T(name, s, silent) {
      if (s == null) return s;
      s = String(s);
      var t = s.trim();
      if (!t || !/[A-Za-z]/.test(t)) return s;
      if (rec) return rec(name, t);
      var r = tryT(name, t, 0);
      if (r !== undefined) return r;
      if (silent) return undefined;
      miss(name, t);
      return t;
    }
    function tryT(name, t, depth) {
      if (depth > 4) return undefined;
      var hit = look(name, t);
      if (hit !== undefined) return hit;
      var ps = pats(name);
      for (var i = 0; i < ps.length; i++) {
        var m = t.match(ps[i][0]);
        if (!m) continue;
        var ok = true;
        var out = ps[i][1].replace(/\{(\w+):\$(\d)\}|\$(\d)/g, function (_, sn, g1, g2) {
          if (g2) return m[+g2] || '';
          var v = m[+g1] || '';
          var tr = v ? tryT(sn, v, depth + 1) : '';
          if (tr === undefined) { ok = false; return v; }
          return tr;
        });
        if (ok) return out;
      }
      var seps = SPLIT[name] || [];
      for (var j = 0; j < seps.length; j++) {
        if (t.indexOf(seps[j]) < 0) continue;
        var parts = t.split(seps[j]), all = true;
        var res = parts.map(function (p) {
          var x = tryT(name, p.trim(), depth + 1);
          if (x === undefined) x = tryT('ui', p.trim(), depth + 1);
          if (x === undefined) { all = false; return p; }
          return x;
        });
        if (all) return res.join(seps[j]);
      }
      return undefined;
    }
    // multi-section: first section that knows the string wins; missing goes to the first one
    function TM(names, s) {
      if (s == null || s === '') return s;
      if (rec) return rec(names[0], String(s).trim());
      for (var i = 0; i < names.length; i++) { var r = T(names[i], s, true); if (r !== undefined) return r; }
      return T(names[0], s);
    }
    function url(u, enName, itName) {
      if (!u) return u;
      if (rec) return u;
      var hit = look('urls', u); if (hit) return hit;
      // Pokémon Central link for translated place names; composed descriptions keep the English wiki link
      var exact = enName ? look('locations', String(enName).trim()) : undefined;
      if (itName && itName !== enName && opts.wikiBase && (exact === itName || !/,|\(/.test(itName)))
        return opts.wikiBase + encodeURIComponent(itName.replace(/ /g, '_'));
      return u;
    }
    return { T: T, TM: TM, url: url, lookEntry: lookEntry, miss: miss, missing: missing, dict: dict };
  }

  // ───────────────────────── page translators ─────────────────────────
  function map(a, f) { return Array.isArray(a) ? a.map(f) : a; }
  function own(o, k) { return o && Object.prototype.hasOwnProperty.call(o, k); }
  function pick(o, k, fallback) { return own(o, k + 'It') && o[k + 'It'] ? o[k + 'It'] : fallback(); }

  function translatePage(page, en, dict, opts) {
    opts = Object.assign({}, opts || {});
    if (!opts.wikiBase && dict && dict._wikiBase) opts.wikiBase = dict._wikiBase;
    if (!opts.species && page === 'dex' && en && Array.isArray(en.mons)) {
      opts.species = en.mons.filter(function (m) { return /-0$/.test(m.k); }).map(function (m) { return m.n; });
    }
    var X = make(dict, opts), T = X.T, TM = X.TM;
    var types = function (arr) { return Array.isArray(dict.types) && arr ? arr.map(function (t, i) { return dict.types[i] || t; }) : arr; };
    var LOC = function (s) { return T('locations', s); };
    var POKE = function (s) { return T('pokemon', s); };
    var ITEM = function (s) { return T('items', s); };
    var UI = function (s) { return T('ui', s); };
    var TXT = function (s) { return T('text', s); };
    var region = function (r) {
      var n = pick(r, 'name', function () { return TM(['locations', 'ui'], r.name); });
      return Object.assign({}, r, { name: n, nameEn: r.nameEn || r.name, nameIt: n,
        chapters: map(r.chapters, function (c) {
          var cn = pick(c, 'name', function () { return UI(c.name); });
          return Object.assign({}, c, { name: cn, nameEn: c.nameEn || c.name, nameIt: cn });
        }) });
    };
    var mon = function (p) {
      var o = Object.assign({}, p);
      if (p.name) o.name = POKE(p.name);
      if (p.abil) o.abil = T('abilities', p.abil);
      if (p.nat) o.nat = T('natures', p.nat);
      if (p.item) o.item = ITEM(p.item);
      if (p.mv) o.mv = p.mv.map(function (m) { return [T('moves', m[0])].concat(m.slice(1)); });
      return o;
    };
    var card = function (t) {
      var o = Object.assign({}, t, { class: T('classes', t.class), name: T('names', t.name) });
      if (t.cap) o.cap = UI(t.cap);
      if (t.btWith) o.btWith = T('names', t.btWith);
      if (t.bt) o.bt = UI(t.bt);
      if (t.tag) o.tag = TXT(t.tag);
      if (t.vchips) o.vchips = t.vchips.map(function (v) { return Object.assign({}, v, { label: TM(['ui', 'pokemon'], v.label) }); });
      if (t.grids) o.grids = t.grids.map(function (g) { return Object.assign({}, g, { party: map(g.party, mon) }); });
      return o;
    };
    var wildRows = function (rows) { return map(rows, function (r) { return Object.assign({}, r, { n: POKE(r.n) }); }); };
    var methods = function (ms) { return map(ms, function (m) { return Object.assign({}, m, { t: T('methods', m.t), rows: wildRows(m.rows) }); }); };
    var legend = function (x) {
      var o = Object.assign({}, x, { n: POKE(x.n) });
      if (x.where) o.where = LOC(x.where);
      if (x.needs) o.needs = UI(x.needs);
      if (x.trig) o.trig = TXT(x.trig);
      return o;
    };
    var trade = function (x) {
      var o = Object.assign({}, x);
      if (x.n) o.n = POKE(x.n);
      if (x.give) o.give = TM(['pokemon', 'ui'], x.give);
      if (x.recv) o.recv = TM(['pokemon', 'text'], x.recv);
      if (x.item) o.item = TM(['items', 'ui'], x.item);
      if (x.note) o.note = TXT(x.note);
      if (x.ot) o.ot = T('names', x.ot);
      if (x.where) o.where = LOC(x.where);
      if (x.trig) o.trig = TXT(x.trig);
      return o;
    };
    var cost = function (c) { return typeof c === 'string' ? TM(['locations', 'ui'], c) : c; };
    var tutorGroups = function (gs) {
      return map(gs, function (g) {
        return Object.assign({}, g, {
          name: pick(g, 'name', function () { return UI(g.name); }),
          loc: own(g, 'locationIt') && g.locationIt ? g.locationIt : LOC(g.loc),
          currency: own(g, 'shardColorIt') && g.shardColorIt ? g.shardColorIt : TM(['ui', 'items'], g.currency)
        });
      });
    };
    var tutorsArr = function (a) { return map(a, function (t) { var o = t.slice(); o[1] = cost(t[1]); if (o.length > 3) o[3] = LOC(t[3]); return o; }); };
    var moves = function (mv) {
      var o = {}; for (var id in mv) { var a = mv[id]; o[id] = [T('moves', a[0])].concat(a.slice(1, 6), [a[0]]); } return o;
    };
    var shopItem = function (it) {
      var o = Object.assign({}, it, { n: ITEM(it.n) });
      if (it.w) o.w = TXT(it.w);
      if (it.b) o.b = UI(it.b);
      if (it.cat) o.cat = UI(it.cat);
      return o;
    };
    var D = en, out;

    switch (page) {
      case 'dex': {
        var ab = {};
        for (var id in D.abilities) {
          var a = D.abilities[id], v = X.lookEntry('abilities', a[0]);
          var nm = T('abilities', a[0]);
          var hasDesc = Array.isArray(v) && v[1];
          if (!hasDesc && a[1]) X.miss('ability_descriptions', a[0]);
          ab[id] = [nm, hasDesc ? v[1] : a[1], a[0]];
        }
        out = Object.assign({}, D, {
          types: types(D.types), typesEn: D.types, cats: Array.isArray(dict.cats) ? D.cats.map(function (c, i) { return dict.cats[i] || c; }) : D.cats,
          tutorGroups: tutorGroups(D.tutorGroups), moves: moves(D.moves), abilities: ab,
          edges: map(D.edges, function (e) { return [e[0], e[1], TM(['methods', 'items'], e[2])].concat(e.slice(3)); }),
          tutors: tutorsArr(D.tutors),
          mons: map(D.mons, function (m) {
            return Object.assign({}, m, {
              n: POKE(m.n),
              tut: map(m.tut, function (t) { var o = t.slice(); o[1] = cost(t[1]); return o; }),
              w: map(m.w, function (z) { return [LOC(z[0]), map(z[1], function (r) { return [T('methods', r[0])].concat(r.slice(1)); })]; })
            });
          })
        });
        break;
      }
      case 'tutors':
        out = Object.assign({}, D, {
          types: types(D.types), typesEn: D.types,
          cats: Array.isArray(dict.cats) ? D.cats.map(function (c, i) { return dict.cats[i] || c; }) : D.cats,
          tutorGroups: tutorGroups(D.tutorGroups), moves: moves(D.moves), tutors: tutorsArr(D.tutors),
          tms: map(D.tms, function (t) { return Object.assign({}, t, { w: LOC(t.w) }); }),
          mons: (function () { var o = {}; for (var k in D.mons) { var a = D.mons[k]; o[k] = Array.isArray(a) ? [POKE(a[0])].concat(a.slice(1)) : a; } return o; })()
        });
        break;
      case 'wild':
        out = Object.assign({}, D, {
          regions: map(D.regions, region),
          zones: map(D.zones, function (z) {
            var zi = LOC(z.zone);
            return Object.assign({}, z, { zone: zi, map: X.url(z.map, z.zone, zi), methods: methods(z.methods),
              legends: map(z.legends, legend), secrets: map(z.secrets, legend), trades: map(z.trades, trade) });
          })
        });
        break;
      case 'trainers':
        out = Object.assign({}, D, {
          types: types(D.types), typesEn: D.types, regions: map(D.regions, region),
          zones: map(D.zones, function (z) { return Object.assign({}, z, { zone: LOC(z.zone), trainers: map(z.trainers, card) }); })
        });
        break;
      case 'locations':
        out = Object.assign({}, D, {
          types: types(D.types), typesEn: D.types, regions: map(D.regions, region),
          locs: map(D.locs, function (l) {
            var ni = LOC(l.name);
            return Object.assign({}, l, {
              name: ni, map: X.url(l.map, l.name, ni),
              wild: map(l.wild, function (w) { return Object.assign({}, w, { sub: w.sub ? LOC(w.sub) : w.sub, methods: methods(w.methods) }); }),
              secrets: map(l.secrets, legend), trades: map(l.trades, trade), legends: map(l.legends, legend),
              trainers: map(l.trainers, function (g) { return Object.assign({}, g, { sub: g.sub ? LOC(g.sub) : g.sub, cards: map(g.cards, card) }); }),
              tms: map(l.tms, function (t) { return Object.assign({}, t, { n: T('moves', t.n), w: LOC(t.w) }); }),
              tutors: map(l.tutors, function (t) { var o = t.slice(); o[1] = cost(t[1]); o[2] = T('moves', t[2]); return o; }),
              items: map(l.items, shopItem)
            });
          })
        });
        break;
      case 'venues':
        out = Object.assign({}, D, {
          types: types(D.types), typesEn: D.types,
          venues: map(D.venues, function (v) {
            return Object.assign({}, v, {
              name: TM(['locations', 'ui'], v.name), tierLbl: UI(v.tierLbl),
              week: map(v.week, function (p) { return Array.isArray(p) ? p.map(UI) : p; }),
              tiers: map(v.tiers, function (t) { var o = Object.assign({}, t, { label: UI(t.label) }); if (t.note) o.note = TM(['ui', 'text'], t.note); return o; }),
              items: map(v.items, function (it) {
                if (it.kind === 'table') {
                  return Object.assign({}, it, { sport: it.sport ? UI(it.sport) : it.sport,
                    rows: map(it.rows, function (r) { return map(r, function (c) { return typeof c === 'string' ? UI(c) : c; }); }) });
                }
                var o = card(it);
                if (it.sport) o.sport = UI(it.sport);
                if (it.caps) o.caps = it.caps.map(UI);
                if (it.who) o.who = TM(['text', 'ui'], it.who);
                if (Array.isArray(it.pool)) o.pool = it.pool.map(mon);
                return o;
              })
            });
          })
        });
        break;
      case 'items':
        out = Object.assign({}, D, { sections: map(D.sections, function (s) { return Object.assign({}, s, { title: UI(s.title), items: map(s.items, shopItem) }); }) });
        break;
      case 'caps':
        out = Object.assign({}, D, {
          regions: map(D.regions, region),
          caps: map(D.caps, function (c) {
            return Object.assign({}, c, {
              stage: pick(c, 'stage', function () { return UI(c.stage); }),
              lv: pick(c, 'lv', function () { return UI(c.lv); }),
              until: (function () {
                if (!c.untilIt || c.untilIt === c.until) return TM(['text', 'ui'], c.until);
                var r = T('ui', c.untilIt, true);
                return r !== undefined ? r : c.untilIt;
              })()
            });
          })
        });
        break;
      default:
        out = D;
    }
    return { data: out, missing: X.missing };
  }

  var api = { translatePage: translatePage, version: 1 };
  root.BB2I18N = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
