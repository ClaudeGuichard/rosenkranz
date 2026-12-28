window.RK_HD = (function () {
  try { return window.matchMedia('(min-width: 1024px)').matches && !(navigator.connection && navigator.connection.saveData); } catch (e) { return false; }
})();
window.RK_HDSET = {"freud-1-a": "jpg", "freud-1-b": "jpg", "freud-1-c": "jpg", "freud-2-a": "jpg", "freud-2-b": "jpg", "freud-2-c": "jpg", "freud-3-a": "jpg", "freud-3-b": "jpg", "freud-3-c": "jpg", "freud-4-a": "jpg", "freud-4-b2": "jpg", "freud-4-c": "jpg", "freud-5-b": "jpg", "freud-5-c": "jpg", "glor-1-a": "webp", "glor-1-b": "jpg", "glor-1-c": "webp", "glor-2-b": "webp", "glor-2-c": "jpg", "glor-3-b": "jpg", "glor-3-c": "jpg", "glor-4-a": "jpg", "glor-4-b": "jpg", "glor-4-c": "jpg", "glor-5-a": "jpg", "glor-5-b": "jpg", "glor-5-c": "jpg", "licht-1-a": "webp", "licht-1-b": "jpg", "licht-2-a": "jpg", "licht-2-c": "jpg", "licht-3-a": "jpg", "licht-3-b": "webp", "licht-3-c": "jpg", "licht-4-a": "jpg", "licht-4-b": "jpg", "licht-4-c": "webp", "licht-5-a": "jpg", "licht-5-b": "jpg", "licht-5-c": "jpg", "schmerz-1-a": "jpg", "schmerz-1-b": "jpg", "schmerz-1-c": "jpg", "schmerz-2-a": "jpg", "schmerz-2-b": "jpg", "schmerz-2-c": "jpg", "schmerz-3-a": "jpg", "schmerz-3-b": "jpg", "schmerz-3-c": "jpg", "schmerz-4-a": "jpg", "schmerz-4-b": "webp", "schmerz-4-c": "jpg", "schmerz-5-a": "jpg", "schmerz-5-b": "jpg", "schmerz-5-c": "webp"};
window.RK_EXT = {"freud-1-a": "webp", "freud-1-b": "webp", "freud-1-c": "webp", "freud-2-a": "webp", "freud-2-b": "webp", "freud-2-c": "webp", "freud-3-a": "webp", "freud-3-b": "webp", "freud-3-c": "webp", "freud-4-a": "webp", "freud-4-b2": "webp", "freud-4-c": "webp", "freud-5-a": "webp", "freud-5-b": "webp", "freud-5-c": "webp", "glor-1-a": "webp", "glor-1-b": "webp", "glor-1-c": "webp", "glor-2-a": "webp", "glor-2-b": "webp", "glor-2-c": "webp", "glor-3-a": "webp", "glor-3-b": "webp", "glor-3-c": "webp", "glor-4-a": "webp", "glor-4-b": "webp", "glor-4-c": "webp", "glor-5-a": "webp", "glor-5-b": "webp", "glor-5-c": "webp", "licht-1-a": "webp", "licht-1-b": "webp", "licht-1-c": "webp", "licht-2-a": "webp", "licht-2-b": "webp", "licht-2-c": "webp", "licht-3-a": "webp", "licht-3-b": "webp", "licht-3-c": "webp", "licht-4-a": "webp", "licht-4-b": "webp", "licht-4-c": "webp", "licht-5-a": "webp", "licht-5-b": "webp", "licht-5-c": "webp", "schmerz-1-a": "webp", "schmerz-1-b": "webp", "schmerz-1-c": "webp", "schmerz-2-a": "webp", "schmerz-2-b": "webp", "schmerz-2-c": "webp", "schmerz-3-a": "webp", "schmerz-3-b": "webp", "schmerz-3-c": "webp", "schmerz-4-a": "webp", "schmerz-4-b": "webp", "schmerz-4-c": "webp", "schmerz-5-a": "webp", "schmerz-5-b": "webp", "schmerz-5-c": "webp"};
window.RK_IMG = function (n, klein) {
  return RK_HD && RK_HDSET[n] && !klein ? 'img/hd/' + n + '.' + RK_HDSET[n] : 'img/' + n + '.' + (RK_EXT[n] || 'jpg');
};
// Große Fassung nicht erreichbar (offline, noch nicht gespeichert): kleine nehmen
document.addEventListener('error', function (e) {
  var t = e.target;
  var i = t && t.tagName === 'IMG' ? t.src.indexOf('/img/hd/') : -1;
  if (i >= 0) t.src = RK_IMG(t.src.slice(i + 8).split('.')[0], true);
}, true);
// Kleine Laufzeit, die die Entwurfsdateien (.dc.html) ohne Editor darstellt
(function () {
  var REG = {};          // name -> { tpl: DocumentFragment, cls: Component }
  var INST = {};         // key -> component instance
  var rootHost = null;
  var scheduled = false;

  window.DCLogic = function DCLogic() {};
  // Einstellungen dauerhaft merken (nur die freigegebenen Schlüssel)
  function storeKey(name) { return 'rosenkranz.v1.' + name; }
  function loadSaved(name, keys) {
    var out = {};
    if (!keys || !keys.length) return out;
    try {
      var raw = window.localStorage.getItem(storeKey(name));
      var obj = raw ? JSON.parse(raw) : {};
      keys.forEach(function (k) { if (obj && Object.prototype.hasOwnProperty.call(obj, k)) out[k] = obj[k]; });
    } catch (e) {}
    return out;
  }
  function save(inst) {
    var keys = inst.__persist;
    if (!keys || !keys.length) return;
    var obj = {};
    keys.forEach(function (k) { if (inst.state && inst.state[k] !== undefined) obj[k] = inst.state[k]; });
    try { window.localStorage.setItem(storeKey(inst.__name), JSON.stringify(obj)); } catch (e) {}
  }
  window.DCLogic.prototype.setState = function (u) {
    this.state = Object.assign({}, this.state || {}, u);
    save(this);
    schedule();
  };
  window.DCLogic.prototype.forceUpdate = function () { schedule(); };

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    Promise.resolve().then(function () { scheduled = false; renderRoot(); });
  }

  function lookup(path, scopes) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    var parts = path.split('.');
    var head = parts[0], val;
    for (var i = scopes.length - 1; i >= 0; i--) {
      if (scopes[i] && Object.prototype.hasOwnProperty.call(scopes[i], head)) { val = scopes[i][head]; break; }
    }
    for (var j = 1; j < parts.length && val != null; j++) val = val[parts[j]];
    return val;
  }
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var WHOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
  function interp(str, scopes) {
    return str.replace(HOLE, function (_, p) { var v = lookup(p, scopes); return v == null ? '' : String(v); });
  }
  function camel(s) { return s.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); }); }

  function renderNodes(nodes, scopes, out, keyBase, used) {
    for (var i = 0; i < nodes.length; i++) renderNode(nodes[i], scopes, out, keyBase + '.' + i, used);
  }

  function renderNode(node, scopes, out, key, used) {
    if (node.nodeType === 3) { out.appendChild(document.createTextNode(interp(node.nodeValue, scopes))); return; }
    if (node.nodeType !== 1) return;
    var tag = node.localName;
    if (tag === 'helmet') return;
    if (tag === 'sc-if') {
      var m = WHOLE.exec(node.getAttribute('value') || '');
      var cond = m ? lookup(m[1], scopes) : false;
      if (cond) renderNodes(node.childNodes, scopes, out, key, used);
      return;
    }
    if (tag === 'sc-for') {
      var lm = WHOLE.exec(node.getAttribute('list') || '');
      var list = lm ? lookup(lm[1], scopes) : [];
      var as = node.getAttribute('as') || 'item';
      (list || []).forEach(function (item, idx) {
        var sc = {}; sc[as] = item; sc.$index = idx;
        renderNodes(node.childNodes, scopes.concat([sc]), out, key + '[' + idx + ']', used);
      });
      return;
    }
    if (tag === 'dc-import') {
      var name = node.getAttribute('name');
      var props = {};
      for (var a = 0; a < node.attributes.length; a++) {
        var at = node.attributes[a];
        if (at.name === 'name' || at.name.indexOf('hint-') === 0) continue;
        var wm = WHOLE.exec(at.value);
        props[camel(at.name)] = wm ? lookup(wm[1], scopes) : interp(at.value, scopes);
      }
      var ik = name + '@' + key;
      used[ik] = true;
      var inst = INST[ik];
      if (!inst) { inst = create(name); INST[ik] = inst; }
      inst.props = props;
      renderComponent(REG[name], inst, out, ik, used);
      return;
    }
    var el = node.namespaceURI && node.namespaceURI !== 'http://www.w3.org/1999/xhtml'
      ? document.createElementNS(node.namespaceURI, tag) : document.createElement(tag);
    for (var b = 0; b < node.attributes.length; b++) {
      var att = node.attributes[b];
      var nm = att.name;
      if (nm.indexOf('on') === 0 && nm.length > 2) {
        var em = WHOLE.exec(att.value);
        var fn = em ? lookup(em[1], scopes) : null;
        if (typeof fn === 'function') el.addEventListener(nm.slice(2).toLowerCase(), (function (f) { return function (e) { f(e); }; })(fn));
        continue;
      }
      var whole = WHOLE.exec(att.value);
      var v = whole ? lookup(whole[1], scopes) : interp(att.value, scopes);
      if (v === false || v == null) continue;
      el.setAttribute(nm, v === true ? '' : String(v));
    }
    if (tag === 'a') {
      var href = el.getAttribute('href') || '';
      if (/\.dc\.html$/.test(href)) { el.setAttribute('href', '#'); el.addEventListener('click', function (e) { e.preventDefault(); }); }
    }
    renderNodes(node.childNodes, scopes, el, key, used);
    out.appendChild(el);
  }

  function create(name) {
    var def = REG[name];
    var inst = new def.cls();
    inst.__name = name; inst.__persist = def.persist;
    inst.state = loadSaved(name, def.persist);
    return inst;
  }

  function renderComponent(def, inst, out, key, used) {
    var vals = inst.renderVals();
    renderNodes(def.tpl.childNodes, [vals], out, key, used);
  }

  // ---- Tastaturfokus ----
  // Jedes Zeichnen ersetzt die Seite. Wer mit Tab oder Vorlesehilfe bedient, soll danach auf demselben
  // Element bleiben; wer tippt oder klickt, soll keinen Fokusrahmen bekommen.
  var tasten = false, ebenen = [];
  document.addEventListener('keydown', function (e) { if (e.key === 'Tab') tasten = true; }, true);
  document.addEventListener('pointerdown', function () { tasten = false; }, true);
  document.addEventListener('click', function (e) { if (e.isTrusted && e.detail === 0) tasten = true; }, true);
  function wegZu(el) {
    var w = [];
    while (el && el !== rootHost) { var p = el.parentElement; if (!p) return null; w.unshift(Array.prototype.indexOf.call(p.children, el) + el.localName); el = p; }
    return el ? w : null;
  }
  function amWeg(w) {
    var el = rootHost;
    for (var i = 0; w && i < w.length && el; i++) { el = el.children[parseInt(w[i], 10)]; if (el && el.localName !== w[i].replace(/^\d+/, '')) el = null; }
    return w ? el : null;
  }
  function fokus(el) { if (el) { try { el.focus({ preventScroll: true }); } catch (e) {} } }
  // Oberste offene Ebene (Fenster, Gebet, zweisprachige Seite); alles dahinter ist für Tab und Vorlesen gesperrt
  function ebenenPflegen(vorher) {
    var alle = rootHost.querySelectorAll('[role="dialog"][aria-modal="true"], .rk-gb, .rk-zw'), oben = alle[alle.length - 1] || null;
    for (var el = oben; el && el !== rootHost; el = el.parentElement) {
      var g = el.parentElement.children;
      for (var i = 0; i < g.length; i++) if (g[i] !== el && g[i].localName !== 'style') g[i].inert = true;
    }
    var name = oben ? (oben.getAttribute('aria-labelledby') || oben.className.split(' ')[0]) : '';
    var jetzt = ebenen.length ? ebenen[ebenen.length - 1].name : '';
    if (name === jetzt) return false;
    for (var k = ebenen.length - 1; k >= 0; k--) if (ebenen[k].name === name) break;
    if (name && k < 0) {
      ebenen.push({ name: name, zurueck: vorher });
      if (!oben.hasAttribute('tabindex')) oben.setAttribute('tabindex', '-1');
      oben.style.outline = 'none';
      fokus(oben);
    } else {
      var zu = ebenen[k + 1]; ebenen.length = k + 1;
      if (tasten && zu) fokus(amWeg(zu.zurueck));
    }
    return true;
  }

  function renderRoot() {
    var used = {};
    var aktiv = document.activeElement, vorher = aktiv && aktiv !== document.body && rootHost.contains(aktiv) ? wegZu(aktiv) : null;
    var frag = document.createDocumentFragment();
    var root = INST.__root;
    renderComponent(REG[root.__name], root, frag, '__root', used);
    for (var k in INST) if (k !== '__root' && !used[k]) delete INST[k];
    // Scrollstände eigener Scrollbereiche merken (z. B. Hinweisfenster, Einstellungen),
    // damit ein Neuzeichnen sie nicht auf null zurücksetzt
    var kept = [];
    (function walk(el, path) {
      for (var i = 0; i < el.children.length; i++) {
        var ch = el.children[i], pth = path + '/' + i + ch.localName;
        if (ch.scrollTop > 0 || ch.scrollLeft > 0) kept.push([pth, ch.scrollTop, ch.scrollLeft]);
        walk(ch, pth);
      }
    })(rootHost, '');
    rootHost.replaceChildren(frag);
    kept.forEach(function (k) {
      var parts = k[0].split('/').slice(1), el = rootHost;
      for (var i = 0; i < parts.length && el; i++) {
        var idx = parseInt(parts[i], 10), tag = parts[i].replace(/^\d+/, '');
        el = el.children[idx];
        if (el && el.localName !== tag) el = null;
      }
      if (el) { el.scrollTop = k[1]; el.scrollLeft = k[2]; }
    });
    if (!ebenenPflegen(vorher) && tasten && vorher) fokus(amWeg(vorher));
  }

  window.DC = {
    refresh: function () { if (INST.__root) schedule(); },
    register: function (name, tplId, cls, persist) {
      var t = document.getElementById(tplId);
      REG[name] = { tpl: t.content, cls: cls, persist: persist || [] };
    },
    mount: function (name, host) {
      rootHost = host;
      var inst = create(name);
      inst.props = {};
      INST.__root = inst;
      renderRoot();
    }
  };
})();

DC.register('Gebet', 'tpl-Gebet', (function () {

function pron(src, style) {
  var ACC = '́';
  var s = src.normalize('NFD');
  // tokens: letters with accent flag
  var out = '';
  var words = s.split(/(\s+|[,.:;!?„“"]+)/);
  for (var wi = 0; wi < words.length; wi++) {
    var w = words[wi];
    if (!/[A-Za-z]/.test(w)) { out += w; continue; }
    var L = [];
    for (var i = 0; i < w.length; i++) {
      var ch = w[i];
      if (ch === ACC) { if (L.length) L[L.length - 1].acc = true; continue; }
      if (ch === '\u0308') { if (L.length) L[L.length - 1].hi = true; continue; }
      L.push({ c: ch.toLowerCase(), up: ch !== ch.toLowerCase(), acc: false });
    }
    var cap = L.length && L[0].up;
    var r = '';
    var isV = function (x) { return x && 'aeiouy'.indexOf(x.c) >= 0; };
    var front = function (k) { var x = L[k], y = L[k + 1]; if (!x) return false; if ('eiy'.indexOf(x.c) >= 0) return true; if ((x.c === 'a' || x.c === 'o') && y && y.c === 'e') return true; return false; };
    var a = function (txt, acc) { if (!acc) return txt; var m = txt.match(/[aeiouyäöü](?!.*[aeiouyäöü])/); if (!m) return txt + ACC; var p = txt.lastIndexOf(m[0]); return txt.slice(0, p + 1) + ACC + txt.slice(p + 1); };
    for (var k = 0; k < L.length; k++) {
      var x = L[k], n = L[k + 1], p = L[k - 1], c = x.c;
      if (c === 'c' && n && n.c === 'h') { r += 'k'; k++; continue; }
      if (c === 'p' && n && n.c === 'h') { r += 'f'; k++; continue; }
      if (c === 't' && n && n.c === 'h') { r += 't'; k++; continue; }
      if (c === 'h') { if (style === 'de') r += 'h'; continue; }
      if (c === 'q' && n && n.c === 'u') { r += 'kw'; k++; continue; }
      if (c === 'g' && n && n.c === 'n' && style === 'ro') { r += 'nj'; k++; continue; }
      if (c === 's' && n && n.c === 'c' && front(k + 2)) { r += (style === 'ro' ? 'sch' : 'sz'); k++; continue; }
      if (c === 'c' && n && n.c === 'c' && front(k + 2)) { r += (style === 'ro' ? 'ttsch' : 'kz'); k++; continue; }
      if (c === 'c') { r += front(k + 1) ? (style === 'ro' ? 'tsch' : 'z') : 'k'; continue; }
      if (c === 'g' && style === 'ro' && front(k + 1)) { r += (p && p.c === 'g') ? 'dsch' : 'dsch'; if (p && p.c === 'g') r = r.slice(0, -5) + 'ddsch'; continue; }
      if (c === 't' && n && n.c === 'i' && isV(L[k + 2]) && !(p && 'stx'.indexOf(p.c) >= 0)) { r += (style === 'ro' ? 'ts' : 'z'); continue; }
      if ((c === 'a' || c === 'o') && n && n.c === 'e' && !n.hi) { r += a(style === 'ro' ? 'e' : (c === 'a' ? 'ä' : 'ö'), x.acc || n.acc); k++; continue; }
      if (c === 'e' && k === 0 && n && n.c === 'u') { r += a('e', x.acc) + '·' + a('u', n.acc); k++; continue; }
      if ((c === 'i' || c === 'j') && ((k === 0 && isV(n)) || (isV(p) && isV(n)))) { r += 'j'; continue; }
      if (c === 'j') { r += 'j'; continue; }
      if (c === 'v') { r += 'w'; continue; }
      if (c === 'x') { r += (style === 'ro' ? 'ks' : 'x'); continue; }
      if (c === 'z') { r += (style === 'ro' ? 'ds' : 'z'); continue; }
      if (c === 'y') { r += a(style === 'ro' ? 'i' : 'ü', x.acc); continue; }
      r += a(c, x.acc);
    }
    r = r.normalize('NFC');
    if (cap) r = r.charAt(0).toUpperCase() + r.slice(1);
    out += r;
  }
  return out;
}
function plain(src) { return src.normalize('NFD').replace(/[́̈]/g, '').normalize('NFC'); }
// Gebetstexte. Latein mit Betonungszeichen (werden zur Anzeige entfernt, für die Aussprachehilfe genutzt).
var TX = {
  kreuz: {
    de: ['Im Namen des Vaters', 'und des Sohnes', 'und des Heiligen Geistes.', 'Amen.'],
    la: ['In nómine Pátris', 'et Fílii', 'et Spíritus Sáncti.', 'Ámen.']
  },
  credo: {
    de: ['Ich glaube an Gott den Vater, den Allmächtigen,', 'den Schöpfer des Himmels und der Erde,', 'und an Jesus Christus, seinen eingeborenen Sohn, unseren Herrn,',
      'empfangen durch den Heiligen Geist,', 'geboren von der Jungfrau Maria,', 'gelitten unter Pontius Pilatus,', 'gekreuzigt, gestorben und begraben,',
      'hinabgestiegen in das Reich des Todes,', 'am dritten Tage auferstanden von den Toten,', 'aufgefahren in den Himmel;', 'er sitzt zur Rechten Gottes, des allmächtigen Vaters;',
      'von dort wird er kommen, zu richten die Lebenden und die Toten.', 'Ich glaube an den Heiligen Geist,', 'die heilige katholische Kirche,', 'Gemeinschaft der Heiligen,',
      'Vergebung der Sünden,', 'Auferstehung der Toten', 'und das ewige Leben.', 'Amen.'],
    la: ['Crédo in Déum Pátrem omnipoténtem,', 'Creatórem caéli et térrae.', 'Et in Iésum Chrístum, Fílium éius únicum,', 'Dóminum nóstrum,',
      'qui concéptus est de Spíritu Sáncto,', 'nátus ex María Vírgine,', 'pássus sub Póntio Piláto,', 'crucifíxus, mórtuus, et sepúltus,',
      'descéndit ad ínferos,', 'tértia díe resurréxit a mórtuis,', 'ascéndit ad caélos,', 'sédet ad déxteram Déi Pátris omnipoténtis,',
      'índe ventúrus est iudicáre vívos et mórtuos.', 'Crédo in Spíritum Sánctum,', 'sánctam Ecclésiam cathólicam,', 'sanctórum communiónem,',
      'remissiónem peccatórum,', 'cárnis resurrectiónem,', 'vítam aetérnam.', 'Ámen.']
  },
  pater: {
    de: ['Vater unser im Himmel,', 'geheiligt werde dein Name.', 'Dein Reich komme.', 'Dein Wille geschehe,', 'wie im Himmel so auf Erden.', 'Unser tägliches Brot gib uns heute.',
      'Und vergib uns unsere Schuld,', 'wie auch wir vergeben unsern Schuldigern.', 'Und führe uns nicht in Versuchung,', 'sondern erlöse uns von dem Bösen.', 'Amen.'],
    la: ['Páter Nóster,', 'qui es in caélis,', 'sanctificétur nómen túum.', 'Advéniat régnum túum.', 'Fíat volúntas túa, sícut in caélo, et in térra.',
      'Pánem nóstrum cotidiánum da nóbis hódie.', 'Et dimítte nóbis débita nóstra,', 'sícut et nos dimíttimus debitóribus nóstris.',
      'Et ne nos indúcas in tentatiónem: sed líbera nos a málo.', 'Ámen.']
  },
  aveA: {
    de: ['Gegrüßet seist du, Maria, voll der Gnade,', 'der Herr ist mit dir.', 'Du bist gebenedeit unter den Frauen', 'und gebenedeit ist die Frucht deines Leibes,'],
    la: ['Áve María, grátia pléna,', 'Dóminus técum.', 'Benedícta tu in muliéribus,', 'et benedíctus frúctus véntris túi, Iésus.']
  },
  aveB: {
    de: ['Heilige Maria, Mutter Gottes,', 'bitte für uns Sünder', 'jetzt und in der Stunde unseres Todes.', 'Amen.'],
    la: ['Sáncta María, Máter Déi,', 'óra pro nóbis peccatóribus,', 'nunc et in hóra mórtis nóstrae.', 'Ámen.']
  },
  gloria: {
    de: ['Ehre sei dem Vater', 'und dem Sohn', 'und dem Heiligen Geist,', 'wie im Anfang, so auch jetzt', 'und alle Zeit', 'und in Ewigkeit.', 'Amen.'],
    la: ['Glória Pátri,', 'et Fílio,', 'et Spirítui Sáncto.', 'Sícut érat in princípio,', 'et nunc,', 'et sémper,', 'et in saécula saeculórum.', 'Ámen.']
  },
  fatima: {
    de: ['O mein Jesus,', 'verzeih uns unsere Sünden,', 'bewahre uns vor dem Feuer der Hölle,', 'führe alle Seelen in den Himmel,', 'besonders jene,', 'die deiner Barmherzigkeit am meisten bedürfen.'],
    la: ['Dómine Iésu,', 'dimítte nóbis débita nóstra,', 'sálva nos ab ígne inférni,', 'perdúc in caélum ómnes ánimas,', 'praesértim éas,',
      'quae misericórdiae túae máxime índigent.', 'Ámen.']
  },
  salve: {
    de: ['Sei gegrüßt, o Königin,', 'Mutter der Barmherzigkeit,', 'unser Leben, unsre Wonne und unsere Hoffnung, sei gegrüßt.', 'Zu dir rufen wir verbannte Kinder Evas;',
      'zu dir seufzen wir trauernd und weinend in diesem Tal der Tränen.', 'Wohlan denn, unsere Fürsprecherin,', 'wende deine barmherzigen Augen uns zu,',
      'und nach diesem Elend zeige uns Jesus,', 'die gebenedeite Frucht deines Leibes.', 'O gütige, o milde, o süße Jungfrau Maria.'],
    la: ['Sálve, Regína, máter misericórdiae;', 'víta, dulcédo et spes nóstra, sálve.', 'Ad te clamámus, éxsules fílii Hévae.',
      'Ad te suspirámus, geméntes et fléntes in hac lacrimárum válle.', 'Éia, érgo, advocáta nóstra,', 'íllos túos misericórdes óculos ad nos convérte.',
      'Et Iésum, benedíctum frúctum véntris túi,', 'nóbis post hoc exsílium osténde.', 'O clémens, o pía, o dúlcis Vírgo María.']
  },
  michael: {
    // Deutsche Fassung nach Vatican News (vaticannews.va/de/gebete/heiliger-erzengel-michael.html)
    de: ['Heiliger Erzengel Michael,', 'beschirme uns im Kampfe gegen die Bosheiten', 'und Nachstellungen des Teufels.', 'Sei du unsere Schutzwehr;',
      'Gott gebiete ihm mit Macht,', 'wir bitten demütig darum.', 'Und du, Fürst der himmlischen Heerscharen,', 'stürze den Satan und die anderen bösen Geister,',
      'die zum Verderben der Seelen in der Welt umherwandern,', 'mit göttlicher Kraft in die Hölle hinab.', 'Amen.'],
    la: ['Sáncte Míchaël Archángele,', 'defénde nos in proélio,', 'cóntra nequítiam et insídias diáboli ésto praesídium.',
      'Ímperet ílli Déus, súpplices deprecámur:', 'túque, prínceps milítiae caeléstis,', 'Sátanam aliósque spíritus malígnos,',
      'qui ad perditiónem animárum pervagántur in múndo,', 'divína virtúte, in inférnum detrúde.', 'Ámen.']
  }
};
var OPEN_INS = {
  de: ['Jesus, der in uns den Glauben vermehre.', 'Jesus, der in uns die Hoffnung stärke.', 'Jesus, der in uns die Liebe entzünde.'],
  laIntro: 'Ad augméntum fídei, spéi et caritátis.',
  // Einschübe auf Latein (Schalter „Einschübe auf Latein“); keine amtliche Fassung, zur Prüfung vorgelegt
  la: ['qui adáugeat nóbis fídem.', 'qui corróboret nóbis spem.', 'qui accéndat nóbis caritátem.']
};
var DEC_LA = {
  gaudiosa: ['quem, Vírgo, de Spíritu Sáncto concepísti', 'quem, Vírgo, Elísabeth visitándo portásti', 'quem, Vírgo, genuísti',
    'quem, Vírgo, in témplo praesentásti', 'quem, Vírgo, in témplo invenísti'],
  luminosa: ['qui a Ioánne baptizátus est', 'qui se in núptiis Cánae revelávit', 'qui nóbis Régnum Déi annuntiávit',
    'qui in mónte transfigurátus est', 'qui Eucharístiam instítuit'],
  dolorosa: ['qui pro nóbis sánguinem sudávit', 'qui pro nóbis flagellátus est', 'qui pro nóbis spínis coronátus est',
    'qui pro nóbis crúcem baiulávit', 'qui pro nóbis crucifíxus est'],
  gloriosa: ['qui a mórtuis resurréxit', 'qui in caélum ascéndit', 'qui nóbis Spíritum Sánctum mísit',
    'qui te, Vírgo, in caélum assúmpsit', 'qui te, Vírgo, in caélo coronávit']
};
var OPEN_VIRT = ['Glaube', 'Hoffnung', 'Liebe'];
var DEC_DE = {
  gaudiosa: ['den du, o Jungfrau, vom Heiligen Geist empfangen hast', 'den du, o Jungfrau, zu Elisabeth getragen hast', 'den du, o Jungfrau, geboren hast',
    'den du, o Jungfrau, im Tempel aufgeopfert hast', 'den du, o Jungfrau, im Tempel wiedergefunden hast'],
  luminosa: ['der von Johannes getauft worden ist', 'der sich bei der Hochzeit in Kana offenbart hat', 'der uns das Reich Gottes verkündet hat',
    'der auf dem Berg verklärt worden ist', 'der uns die Eucharistie geschenkt hat'],
  dolorosa: ['der für uns Blut geschwitzt hat', 'der für uns gegeißelt worden ist', 'der für uns mit Dornen gekrönt worden ist',
    'der für uns das schwere Kreuz getragen hat', 'der für uns gekreuzigt worden ist'],
  gloriosa: ['der von den Toten auferstanden ist', 'der in den Himmel aufgefahren ist', 'der uns den Heiligen Geist gesandt hat',
    'der dich, o Jungfrau, in den Himmel aufgenommen hat', 'der dich, o Jungfrau, im Himmel gekrönt hat']
};
var NAME_DE = {
  gaudiosa: ['Verkündigung', 'Heimsuchung', 'Geburt Jesu', 'Darstellung im Tempel', 'Wiederfindung im Tempel'],
  luminosa: ['Taufe im Jordan', 'Hochzeit zu Kana', 'Verkündigung des Reiches Gottes', 'Verklärung', 'Einsetzung der Eucharistie'],
  dolorosa: ['Ölberg', 'Geißelung', 'Dornenkrönung', 'Kreuztragung', 'Kreuzigung'],
  gloriosa: ['Auferstehung', 'Himmelfahrt', 'Sendung des Heiligen Geistes', 'Aufnahme Mariens in den Himmel', 'Krönung Mariens']
};
var ADJ = { gaudiosa: ['freudenreiche', 'gaudiósum'], luminosa: ['lichtreiche', 'luminósum'], dolorosa: ['schmerzhafte', 'dolorósum'], gloriosa: ['glorreiche', 'gloriósum'] };
var ORD = { de: ['erste', 'zweite', 'dritte', 'vierte', 'fünfte'], la: ['Prímum', 'Secúndum', 'Tértium', 'Quártum', 'Quíntum'] };
var MYST_LA = {
  gaudiosa: ['Annuntiátio', 'Visitátio', 'Natívitas', 'Praesentátio', 'Invéntio in Témplo'],
  luminosa: ['Baptísma ápud Iordánem', 'Autorevelátio ápud Canénse Matrimónium', 'Régni Déi Proclamátio', 'Transfigurátio', 'Eucharístiae Institútio'],
  dolorosa: ['Cruciátus in Hórto', 'Flagellátio', 'Coronátio cum Spínis', 'Baiulátio Crúcis', 'Crucifíxio'],
  gloriosa: ['Resurréctio', 'Ascénsio', 'Descénsus Spíritus Sáncti', 'Assúmptio', 'Coronátio']
};
var REF = {
  gaudiosa: ['Lk 1,26-38', 'Lk 1,39-56', 'Lk 2,1-20', 'Lk 2,21-40', 'Lk 2,41-52'],
  luminosa: ['Mt 3,13-17', 'Joh 2,1-11', 'Mk 1,14-15', 'Mt 17,1-9', 'Mt 26,26-29'],
  dolorosa: ['Mt 26,36-46', 'Mk 15,6-15', 'Mt 27,27-31', 'Lk 23,26-32', 'Lk 23,33-49'],
  gloriosa: ['Lk 24,1-12', 'Apg 1,6-11', 'Apg 2,1-13', 'Lk 1,46-55 · 1 Kor 15,20-26', 'Offb 12,1-6']
};
var GRP = { gaudiosa: 'freud', luminosa: 'licht', dolorosa: 'schmerz', gloriosa: 'glor' };

// Baut die Schrittfolge des ganzen Rosenkranzes
function buildSteps(myst, mode, opt) {
  opt = opt || { fatima: true, salve: true, michael: false };
  var S = [];
  if (mode === 'betr') {
    // Betrachtung: Eröffnung mit dem Glaubensbekenntnis im Wortlaut, fünf Geheimnisse, Abschluss mit Salve Regina und Michaelsgebet
    S.push({ part: 'open', key: 'betr-open', de: 'Gebete zur Eröffnung', la: 'Initium', hint: '' });
    for (var bd = 0; bd < 5; bd++) S.push({ part: 'dec', dec: bd, key: 'betr', de: 'Geheimnis', la: 'Mysterium', hint: '', beads: 10 });
    if (opt.salve || opt.michael) S.push({ part: 'close', key: 'betr-close', de: 'Gebete zum Abschluss', la: 'Conclusio', hint: '' });
    return S;
  }
  S.push({ part: 'open', key: 'kreuz', de: 'Kreuzzeichen', la: 'Signum Crucis', hint: 'Nimm das Kreuz in die Hand und bekreuzige dich.' });
  S.push({ part: 'open', key: 'credo', de: 'Glaubensbekenntnis', la: 'Credo', hint: 'Am Kreuz betest du das Glaubensbekenntnis.' });
  S.push({ part: 'open', key: 'pater', de: 'Vaterunser', la: 'Pater Noster', hint: 'An der ersten großen Perle.' });
  for (var o = 0; o < 3; o++) S.push({ part: 'open', key: 'ave', open: o, de: 'Ave Maria', la: 'Ave Maria', hint: 'An der ' + ['ersten', 'zweiten', 'dritten'][o] + ' der drei kleinen Perlen bittest du um ' + ['den Glauben', 'die Hoffnung', 'die Liebe'][o] + '.' });
  S.push({ part: 'open', key: 'gloria', de: 'Ehre sei dem Vater', la: 'Gloria Patri', hint: 'Vor der nächsten großen Perle.' });
  S.push({ part: 'open', key: 'fatima', de: 'Fatima-Gebet', la: 'Domine Iesu', hint: 'Das Gebet, um das Maria in Fatima gebeten hat. Danach beginnt das erste Gesätz.' });
  for (var d = 0; d < 5; d++) {
    S.push({ part: 'dec', dec: d, key: 'ansage', de: 'Geheimnis', la: 'Mysterium', hint: 'Bevor du betest: Lies die Bibelstelle oder betrachte das Bild in Ruhe. Beim Beten der Ave gehst du dann mit diesem Geheimnis im Herzen weiter.' });
    S.push({ part: 'dec', dec: d, key: 'pater', de: 'Vaterunser', la: 'Pater Noster', hint: 'An der großen Perle.' });
    S.push({ part: 'dec', dec: d, key: 'ave', de: 'Ave Maria', la: 'Ave Maria', hint: 'Zehnmal an den kleinen Perlen. Nach „Jesus“ fügst du das Geheimnis ein.\nTippe nach jedem Ave auf den Zähler.', beads: 10 });
    S.push({ part: 'dec', dec: d, key: 'gloria', de: 'Ehre sei dem Vater', la: 'Gloria Patri', hint: 'Nach dem zehnten Ave.' });
    S.push({ part: 'dec', dec: d, key: 'fatima', de: 'Fatima-Gebet', la: 'Domine Iesu', hint: 'Das Gebet, um das Maria in Fatima gebeten hat.' });
  }
  S.push({ part: 'close', key: 'salve', de: 'Salve Regina', la: 'Salve Regina', hint: 'Zum Abschluss grüßt du Maria als Königin.' });
  S.push({ part: 'close', key: 'michael', de: 'Gebet zum Hl. Michael', la: 'Sancte Michael', hint: 'Mit dem Gebet zum Erzengel Michael endet der Rosenkranz.' });
  // Fatima-Gebet, Salve Regina und Michaelsgebet sind Brauch, nicht Pflicht: in den Einstellungen abwählbar
  return S.filter(function (s) { return !(s.key === 'fatima' && !opt.fatima) && !(s.key === 'salve' && !opt.salve) && !(s.key === 'michael' && !opt.michael); });
}
var IMG = {
"freud-1-a":RK_IMG('freud-1-a'),"freud-1-b":RK_IMG('freud-1-b'),"freud-1-c":RK_IMG('freud-1-c'),
"freud-2-a":RK_IMG('freud-2-a'),"freud-2-b":RK_IMG('freud-2-b'),"freud-2-c":RK_IMG('freud-2-c'),
"freud-3-a":RK_IMG('freud-3-a'),"freud-3-b":RK_IMG('freud-3-b'),"freud-3-c":RK_IMG('freud-3-c'),
"freud-4-a":RK_IMG('freud-4-a'),"freud-4-b":RK_IMG('freud-4-b2'),"freud-4-c":RK_IMG('freud-4-c'),
"freud-5-a":RK_IMG('freud-5-a'),"freud-5-b":RK_IMG('freud-5-b'),"freud-5-c":RK_IMG('freud-5-c'),
"licht-1-a":RK_IMG('licht-1-a'),"licht-1-b":RK_IMG('licht-1-b'),"licht-1-c":RK_IMG('licht-1-c'),
"licht-2-a":RK_IMG('licht-2-a'),"licht-2-b":RK_IMG('licht-2-b'),"licht-2-c":RK_IMG('licht-2-c'),
"licht-3-a":RK_IMG('licht-3-a'),"licht-3-b":RK_IMG('licht-3-b'),"licht-3-c":RK_IMG('licht-3-c'),
"licht-4-a":RK_IMG('licht-4-a'),"licht-4-b":RK_IMG('licht-4-b'),"licht-4-c":RK_IMG('licht-4-c'),
"licht-5-a":RK_IMG('licht-5-a'),"licht-5-b":RK_IMG('licht-5-b'),"licht-5-c":RK_IMG('licht-5-c'),
"schmerz-1-a":RK_IMG('schmerz-1-a'),"schmerz-1-b":RK_IMG('schmerz-1-b'),"schmerz-1-c":RK_IMG('schmerz-1-c'),
"schmerz-2-a":RK_IMG('schmerz-2-a'),"schmerz-2-b":RK_IMG('schmerz-2-b'),"schmerz-2-c":RK_IMG('schmerz-2-c'),
"schmerz-3-a":RK_IMG('schmerz-3-a'),"schmerz-3-b":RK_IMG('schmerz-3-b'),"schmerz-3-c":RK_IMG('schmerz-3-c'),
"schmerz-4-a":RK_IMG('schmerz-4-a'),"schmerz-4-b":RK_IMG('schmerz-4-b'),"schmerz-4-c":RK_IMG('schmerz-4-c'),
"schmerz-5-a":RK_IMG('schmerz-5-a'),"schmerz-5-b":RK_IMG('schmerz-5-b'),"schmerz-5-c":RK_IMG('schmerz-5-c'),
"glor-1-a":RK_IMG('glor-1-a'),"glor-1-b":RK_IMG('glor-1-b'),"glor-1-c":RK_IMG('glor-1-c'),
"glor-2-a":RK_IMG('glor-2-a'),"glor-2-b":RK_IMG('glor-2-b'),"glor-2-c":RK_IMG('glor-2-c'),
"glor-3-a":RK_IMG('glor-3-a'),"glor-3-b":RK_IMG('glor-3-b'),"glor-3-c":RK_IMG('glor-3-c'),
"glor-4-a":RK_IMG('glor-4-a'),"glor-4-b":RK_IMG('glor-4-b'),"glor-4-c":RK_IMG('glor-4-c'),
"glor-5-a":RK_IMG('glor-5-a'),"glor-5-b":RK_IMG('glor-5-b'),"glor-5-c":RK_IMG('glor-5-c')
};
var CREDIT = {
"freud-1-a":["Fra Angelico","Verkündigung, Prado, Madrid"],"freud-1-b":["Leonardo da Vinci","Verkündigung, Uffizien, Florenz"],"freud-1-c":["Henry Ossawa Tanner","Die Verkündigung, Philadelphia Museum of Art"],
"freud-2-a":["Domenico Ghirlandaio","Heimsuchung, Louvre, Paris"],"freud-2-b":["Jacopo Pontormo","Heimsuchung, Carmignano"],"freud-2-c":["Rogier van der Weyden","Heimsuchung"],
"freud-3-a":["Sandro Botticelli","Mystische Geburt, National Gallery, London"],"freud-3-b":["Geertgen tot Sint Jans","Geburt Christi bei Nacht"],"freud-3-c":["Gerard van Honthorst","Anbetung der Hirten (1622)"],
"freud-4-a":["Andrea Mantegna","Darstellung im Tempel, Gemäldegalerie, Berlin"],"freud-4-b":["Ambrogio Lorenzetti","Darstellung im Tempel (1342), Uffizien, Florenz"],"freud-4-c":["Stefan Lochner","Darbringung im Tempel (1447)"],
"freud-5-a":["Duccio di Buoninsegna","Jesus unter den Schriftgelehrten"],"freud-5-b":["Albrecht Dürer","Der zwölfjährige Jesus unter den Schriftgelehrten"],"freud-5-c":["William Holman Hunt","Die Auffindung des Erlösers im Tempel"],
"licht-1-a":["Piero della Francesca","Taufe Christi, National Gallery, London"],"licht-1-b":["Verrocchio und Leonardo","Taufe Christi, Uffizien, Florenz"],"licht-1-c":["Gerard David","Taufe Christi (Triptychon des Jan des Trompes)"],
"licht-2-a":["Paolo Veronese","Die Hochzeit zu Kana, Louvre, Paris"],"licht-2-b":["Giotto","Hochzeit zu Kana, Cappella degli Scrovegni, Padua"],"licht-2-c":["Gerard David","Die Hochzeit zu Kana"],
"licht-3-a":["Carl Heinrich Bloch","Die Bergpredigt"],"licht-3-b":["Fra Angelico","Die Bergpredigt, San Marco, Florenz"],"licht-3-c":["Claude Lorrain","Die Bergpredigt, Frick Collection, New York"],
"licht-4-a":["Raffael","Die Verklärung Christi"],"licht-4-b":["Giovanni Bellini","Verklärung Christi"],"licht-4-c":["Fra Angelico","Verklärung, San Marco, Florenz"],
"licht-5-a":["Leonardo da Vinci","Das Abendmahl, Santa Maria delle Grazie, Mailand"],"licht-5-b":["Juan de Juanes","Das letzte Abendmahl"],"licht-5-c":["Dieric Bouts","Abendmahlsaltar, Löwen"],
"schmerz-1-a":["Andrea Mantegna","Christus am Ölberg, National Gallery, London"],"schmerz-1-b":["Giovanni Bellini","Christus am Ölberg, National Gallery, London"],"schmerz-1-c":["El Greco","Christus am Ölberg"],
"schmerz-2-a":["Piero della Francesca","Geißelung Christi"],"schmerz-2-b":["Caravaggio","Geißelung Christi"],"schmerz-2-c":["Peter Paul Rubens","Geißelung Christi, Sint-Pauluskerk, Antwerpen"],
"schmerz-3-a":["Caravaggio","Dornenkrönung"],"schmerz-3-b":["Tizian","Dornenkrönung, Louvre, Paris"],"schmerz-3-c":["Hieronymus Bosch","Die Verspottung Christi"],
"schmerz-4-a":["El Greco","Christus trägt das Kreuz"],"schmerz-4-b":["Raffael","Lo Spasimo"],"schmerz-4-c":["Tizian","Christus trägt das Kreuz, Prado, Madrid"],
"schmerz-5-a":["Andrea Mantegna","Kreuzigung, Louvre, Paris"],"schmerz-5-b":["Diego Velázquez","Der gekreuzigte Christus"],"schmerz-5-c":["Rogier van der Weyden","Kreuzigungsdiptychon"],
"glor-1-a":["Piero della Francesca","Auferstehung"],"glor-1-b":["Matthias Grünewald","Auferstehung (Isenheimer Altar)"],"glor-1-c":["Fra Angelico","Noli me tangere, San Marco, Florenz"],
"glor-2-a":["Giotto","Himmelfahrt Christi, Cappella degli Scrovegni, Padua"],"glor-2-b":["Rembrandt","Himmelfahrt Christi, Alte Pinakothek, München"],"glor-2-c":["Andrea Mantegna","Himmelfahrt Christi"],
"glor-3-a":["Giotto","Pfingsten, Cappella degli Scrovegni, Padua"],"glor-3-b":["El Greco","Pfingsten, Prado, Madrid"],"glor-3-c":["Tizian","Pfingsten, Santa Maria della Salute, Venedig"],
"glor-4-a":["Tizian","Assunta"],"glor-4-b":["Peter Paul Rubens","Mariä Himmelfahrt"],"glor-4-c":["El Greco","Mariä Himmelfahrt, Art Institute of Chicago"],
"glor-5-a":["Fra Angelico","Krönung Mariens, Louvre, Paris"],"glor-5-b":["Diego Velázquez","Krönung Mariens, Prado, Madrid"],"glor-5-c":["Enguerrand Quarton","Marienkrönung (1454)"]
};

// BIBELTEXT:start (Einheitsübersetzung 2016, erzeugt mit make_bibeltexte.py)
var BIBELTEXT = {"gaudiosa":[{"t":"Verkündigung","kr":"Lk 1,38","k":"Da sagte Maria: Siehe, ich bin die Magd des Herrn; mir geschehe, wie du es gesagt hast. Danach verließ sie der Engel.","bl":[{"b":"Lukas","r":"Lk 1,26-38","v":[[26,"Im sechsten Monat wurde der Engel Gabriel von Gott in eine Stadt in Galiläa namens Nazaret",0],[27,"zu einer Jungfrau gesandt. Sie war mit einem Mann namens Josef verlobt, der aus dem Haus David stammte. Der Name der Jungfrau war Maria.",0],[28,"Der Engel trat bei ihr ein und sagte: Sei gegrüßt, du Begnadete, der Herr ist mit dir.",0],[29,"Sie erschrak über die Anrede und überlegte, was dieser Gruß zu bedeuten habe.",0],[30,"Da sagte der Engel zu ihr: Fürchte dich nicht, Maria; denn du hast bei Gott Gnade gefunden.",0],[31,"Siehe, du wirst schwanger werden und einen Sohn wirst du gebären; dem sollst du den Namen Jesus geben.",0],[32,"Er wird groß sein und Sohn des Höchsten genannt werden. Gott, der Herr, wird ihm den Thron seines Vaters David geben.",0],[33,"Er wird über das Haus Jakob in Ewigkeit herrschen und seine Herrschaft wird kein Ende haben.",0],[34,"Maria sagte zu dem Engel: Wie soll das geschehen, da ich keinen Mann erkenne?",0],[35,"Der Engel antwortete ihr: Heiliger Geist wird über dich kommen und Kraft des Höchsten wird dich überschatten. Deshalb wird auch das Kind heilig und Sohn Gottes genannt werden.",0],[36,"Siehe, auch Elisabet, deine Verwandte, hat noch in ihrem Alter einen Sohn empfangen; obwohl sie als unfruchtbar gilt, ist sie schon im sechsten Monat.",0],[37,"Denn für Gott ist nichts unmöglich.",0],[38,"Da sagte Maria: Siehe, ich bin die Magd des Herrn; mir geschehe, wie du es gesagt hast. Danach verließ sie der Engel.",1]]},{"b":"Matthäus","r":"Mt 1,18-25","v":[[18,"Mit der Geburt Jesu Christi war es so: Maria, seine Mutter, war mit Josef verlobt; noch bevor sie zusammengekommen waren, zeigte sich, dass sie ein Kind erwartete - durch das Wirken des Heiligen Geistes.",0],[19,"Josef, ihr Mann, der gerecht war und sie nicht bloßstellen wollte, beschloss, sich in aller Stille von ihr zu trennen.",0],[20,"Während er noch darüber nachdachte, siehe, da erschien ihm ein Engel des Herrn im Traum und sagte: Josef, Sohn Davids, fürchte dich nicht, Maria als deine Frau zu dir zu nehmen; denn das Kind, das sie erwartet, ist vom Heiligen Geist.",0],[21,"Sie wird einen Sohn gebären; ihm sollst du den Namen Jesus geben; denn er wird sein Volk von seinen Sünden erlösen.",0],[22,"Dies alles ist geschehen, damit sich erfüllte, was der Herr durch den Propheten gesagt hat:",0],[23,"Siehe: Die Jungfrau wird empfangen\nund einen Sohn gebären\nund sie werden ihm den Namen Immanuel geben,\ndas heißt übersetzt: Gott mit uns.",0],[24,"Als Josef erwachte, tat er, was der Engel des Herrn ihm befohlen hatte, und nahm seine Frau zu sich.",0],[25,"Er erkannte sie aber nicht, bis sie ihren Sohn gebar. Und er gab ihm den Namen Jesus.",0]]}]},{"t":"Heimsuchung","kr":"Lk 1,42","k":"und rief mit lauter Stimme: Gesegnet bist du unter den Frauen und gesegnet ist die Frucht deines Leibes.","bl":[{"b":"Lukas","r":"Lk 1,39-56","v":[[39,"In diesen Tagen machte sich Maria auf den Weg und eilte in eine Stadt im Bergland von Judäa.",0],[40,"Sie ging in das Haus des Zacharias und begrüßte Elisabet.",0],[41,"Und es geschah, als Elisabet den Gruß Marias hörte, hüpfte das Kind in ihrem Leib. Da wurde Elisabet vom Heiligen Geist erfüllt",0],[42,"und rief mit lauter Stimme: Gesegnet bist du unter den Frauen und gesegnet ist die Frucht deines Leibes.",1],[43,"Wer bin ich, dass die Mutter meines Herrn zu mir kommt?",0],[44,"Denn siehe, in dem Augenblick, als ich deinen Gruß hörte, hüpfte das Kind vor Freude in meinem Leib.",0],[45,"Und selig, die geglaubt hat, dass sich erfüllt, was der Herr ihr sagen ließ.",0],[46,"Da sagte Maria: Meine Seele preist die Größe des Herrn",0],[47,"und mein Geist jubelt über Gott, meinen Retter.",0],[48,"Denn auf die Niedrigkeit seiner Magd hat er geschaut.\nSiehe, von nun an preisen mich selig alle Geschlechter.",0],[49,"Denn der Mächtige hat Großes an mir getan\nund sein Name ist heilig.",0],[50,"Er erbarmt sich von Geschlecht zu Geschlecht\nüber alle, die ihn fürchten.",0],[51,"Er vollbringt mit seinem Arm machtvolle Taten:\nEr zerstreut, die im Herzen voll Hochmut sind;",0],[52,"er stürzt die Mächtigen vom Thron\nund erhöht die Niedrigen.",0],[53,"Die Hungernden beschenkt er mit seinen Gaben\nund lässt die Reichen leer ausgehen.",0],[54,"Er nimmt sich seines Knechtes Israel an\nund denkt an sein Erbarmen,",0],[55,"das er unsern Vätern verheißen hat,\nAbraham und seinen Nachkommen auf ewig.",0],[56,"Und Maria blieb etwa drei Monate bei ihr; dann kehrte sie nach Hause zurück.",0]]}]},{"t":"Geburt Jesu","kr":"Lk 2,7","k":"und sie gebar ihren Sohn, den Erstgeborenen. Sie wickelte ihn in Windeln und legte ihn in eine Krippe, weil in der Herberge kein Platz für sie war.","bl":[{"b":"Lukas","r":"Lk 2,1-20","v":[[1,"Es geschah aber in jenen Tagen, dass Kaiser Augustus den Befehl erließ, den ganzen Erdkreis in Steuerlisten einzutragen.",0],[2,"Diese Aufzeichnung war die erste; damals war Quirinius Statthalter von Syrien.",0],[3,"Da ging jeder in seine Stadt, um sich eintragen zu lassen.",0],[4,"So zog auch Josef von der Stadt Nazaret in Galiläa hinauf nach Judäa in die Stadt Davids, die Betlehem heißt; denn er war aus dem Haus und Geschlecht Davids.",0],[5,"Er wollte sich eintragen lassen mit Maria, seiner Verlobten, die ein Kind erwartete.",0],[6,"Es geschah, als sie dort waren, da erfüllten sich die Tage, dass sie gebären sollte,",0],[7,"und sie gebar ihren Sohn, den Erstgeborenen. Sie wickelte ihn in Windeln und legte ihn in eine Krippe, weil in der Herberge kein Platz für sie war.",1],[8,"In dieser Gegend lagerten Hirten auf freiem Feld und hielten Nachtwache bei ihrer Herde.",0],[9,"Da trat ein Engel des Herrn zu ihnen und die Herrlichkeit des Herrn umstrahlte sie und sie fürchteten sich sehr.",0],[10,"Der Engel sagte zu ihnen: Fürchtet euch nicht, denn siehe, ich verkünde euch eine große Freude, die dem ganzen Volk zuteilwerden soll:",0],[11,"Heute ist euch in der Stadt Davids der Retter geboren; er ist der Christus, der Herr.",0],[12,"Und das soll euch als Zeichen dienen: Ihr werdet ein Kind finden, das, in Windeln gewickelt, in einer Krippe liegt.",0],[13,"Und plötzlich war bei dem Engel ein großes himmlisches Heer, das Gott lobte und sprach:",0],[14,"Ehre sei Gott in der Höhe\nund Friede auf Erden\nden Menschen seines Wohlgefallens.",0],[15,"Und es geschah, als die Engel von ihnen in den Himmel zurückgekehrt waren, sagten die Hirten zueinander: Lasst uns nach Betlehem gehen, um das Ereignis zu sehen, das uns der Herr kundgetan hat!",0],[16,"So eilten sie hin und fanden Maria und Josef und das Kind, das in der Krippe lag.",0],[17,"Als sie es sahen, erzählten sie von dem Wort, das ihnen über dieses Kind gesagt worden war.",0],[18,"Und alle, die es hörten, staunten über das, was ihnen von den Hirten erzählt wurde.",0],[19,"Maria aber bewahrte alle diese Worte und erwog sie in ihrem Herzen.",0],[20,"Die Hirten kehrten zurück, rühmten Gott und priesen ihn für alles, was sie gehört und gesehen hatten, so wie es ihnen gesagt worden war.",0]]},{"b":"Matthäus","r":"Mt 2,1-12","v":[[1,"Als Jesus zur Zeit des Königs Herodes in Betlehem in Judäa geboren worden war, siehe, da kamen Sterndeuter aus dem Osten nach Jerusalem",0],[2,"und fragten: Wo ist der neugeborene König der Juden? Wir haben seinen Stern aufgehen sehen und sind gekommen, um ihm zu huldigen.",0],[3,"Als König Herodes das hörte, erschrak er und mit ihm ganz Jerusalem.",0],[4,"Er ließ alle Hohepriester und Schriftgelehrten des Volkes zusammenkommen und erkundigte sich bei ihnen, wo der Christus geboren werden solle.",0],[5,"Sie antworteten ihm: in Betlehem in Judäa; denn so steht es geschrieben bei dem Propheten:",0],[6,"Du, Betlehem im Gebiet von Juda,\nbist keineswegs die unbedeutendste\nunter den führenden Städten von Juda;\ndenn aus dir wird ein Fürst hervorgehen,\nder Hirt meines Volkes Israel.",0],[7,"Danach rief Herodes die Sterndeuter heimlich zu sich und ließ sich von ihnen genau sagen, wann der Stern erschienen war.",0],[8,"Dann schickte er sie nach Betlehem und sagte: Geht und forscht sorgfältig nach dem Kind; und wenn ihr es gefunden habt, berichtet mir, damit auch ich hingehe und ihm huldige!",0],[9,"Nach diesen Worten des Königs machten sie sich auf den Weg. Und siehe, der Stern, den sie hatten aufgehen sehen, zog vor ihnen her bis zu dem Ort, wo das Kind war; dort blieb er stehen.",0],[10,"Als sie den Stern sahen, wurden sie von sehr großer Freude erfüllt.",0],[11,"Sie gingen in das Haus und sahen das Kind und Maria, seine Mutter; da fielen sie nieder und huldigten ihm. Dann holten sie ihre Schätze hervor und brachten ihm Gold, Weihrauch und Myrrhe als Gaben dar.",0],[12,"Weil ihnen aber im Traum geboten wurde, nicht zu Herodes zurückzukehren, zogen sie auf einem anderen Weg heim in ihr Land.",0]]},{"b":"Johannes","r":"Joh 1,1-14","v":[[1,"Im Anfang war das Wort und das Wort war bei Gott und das Wort war Gott.",0],[2,"Dieses war im Anfang bei Gott.",0],[3,"Alles ist durch das Wort geworden und ohne es wurde nichts, was geworden ist.",0],[4,"In ihm war Leben und das Leben war das Licht der Menschen.",0],[5,"Und das Licht leuchtet in der Finsternis und die Finsternis hat es nicht erfasst.",0],[6,"Ein Mensch trat auf, von Gott gesandt; sein Name war Johannes.",0],[7,"Er kam als Zeuge, um Zeugnis abzulegen für das Licht, damit alle durch ihn zum Glauben kommen.",0],[8,"Er war nicht selbst das Licht, er sollte nur Zeugnis ablegen für das Licht.",0],[9,"Das wahre Licht, das jeden Menschen erleuchtet, kam in die Welt.",0],[10,"Er war in der Welt und die Welt ist durch ihn geworden, aber die Welt erkannte ihn nicht.",0],[11,"Er kam in sein Eigentum, aber die Seinen nahmen ihn nicht auf.",0],[12,"Allen aber, die ihn aufnahmen, gab er Macht, Kinder Gottes zu werden, allen, die an seinen Namen glauben,",0],[13,"die nicht aus dem Blut, nicht aus dem Willen des Fleisches, nicht aus dem Willen des Mannes, sondern aus Gott geboren sind.",0],[14,"Und das Wort ist Fleisch geworden und hat unter uns gewohnt und wir haben seine Herrlichkeit geschaut, die Herrlichkeit des einzigen Sohnes vom Vater, voll Gnade und Wahrheit.",0]]}]},{"t":"Darstellung im Tempel","kr":"Lk 2,30-32","k":"Denn meine Augen haben das Heil gesehen,\ndas du vor allen Völkern bereitet hast,\nein Licht, das die Heiden erleuchtet,\nund Herrlichkeit für dein Volk Israel.","bl":[{"b":"Lukas","r":"Lk 2,21-40","v":[[21,"Als acht Tage vorüber waren und das Kind beschnitten werden sollte, gab man ihm den Namen Jesus, den der Engel genannt hatte, bevor das Kind im Mutterleib empfangen war.",0],[22,"Als sich für sie die Tage der vom Gesetz des Mose vorgeschriebenen Reinigung erfüllt hatten, brachten sie das Kind nach Jerusalem hinauf, um es dem Herrn darzustellen,",0],[23,"wie im Gesetz des Herrn geschrieben ist: Jede männliche Erstgeburt soll dem Herrn heilig genannt werden.",0],[24,"Auch wollten sie ihr Opfer darbringen, wie es das Gesetz des Herrn vorschreibt: ein Paar Turteltauben oder zwei junge Tauben.",0],[25,"Und siehe, in Jerusalem lebte ein Mann namens Simeon. Dieser Mann war gerecht und fromm und wartete auf den Trost Israels und der Heilige Geist ruhte auf ihm.",0],[26,"Vom Heiligen Geist war ihm offenbart worden, er werde den Tod nicht schauen, ehe er den Christus des Herrn gesehen habe.",0],[27,"Er wurde vom Geist in den Tempel geführt; und als die Eltern das Kind Jesus hereinbrachten, um mit ihm zu tun, was nach dem Gesetz üblich war,",0],[28,"nahm Simeon das Kind in seine Arme und pries Gott mit den Worten:",0],[29,"Nun lässt du, Herr, deinen Knecht,\nwie du gesagt hast, in Frieden scheiden.",0],[30,"Denn meine Augen haben das Heil gesehen,",1],[31,"das du vor allen Völkern bereitet hast,",1],[32,"ein Licht, das die Heiden erleuchtet,\nund Herrlichkeit für dein Volk Israel.",1],[33,"Sein Vater und seine Mutter staunten über die Worte, die über Jesus gesagt wurden.",0],[34,"Und Simeon segnete sie und sagte zu Maria, der Mutter Jesu: Siehe, dieser ist dazu bestimmt, dass in Israel viele zu Fall kommen und aufgerichtet werden, und er wird ein Zeichen sein, dem widersprochen wird, -",0],[35,"und deine Seele wird ein Schwert durchdringen. So sollen die Gedanken vieler Herzen offenbar werden.",0],[36,"Damals lebte auch Hanna, eine Prophetin, eine Tochter Penuëls, aus dem Stamm Ascher. Sie war schon hochbetagt. Als junges Mädchen hatte sie geheiratet und sieben Jahre mit ihrem Mann gelebt;",0],[37,"nun war sie eine Witwe von vierundachtzig Jahren. Sie hielt sich ständig im Tempel auf und diente Gott Tag und Nacht mit Fasten und Beten.",0],[38,"Zu derselben Stunde trat sie hinzu, pries Gott und sprach über das Kind zu allen, die auf die Erlösung Jerusalems warteten.",0],[39,"Als seine Eltern alles getan hatten, was das Gesetz des Herrn vorschreibt, kehrten sie nach Galiläa in ihre Stadt Nazaret zurück.",0],[40,"Das Kind wuchs heran und wurde stark, erfüllt mit Weisheit, und Gottes Gnade ruhte auf ihm.",0]]}]},{"t":"Wiederfinden im Tempel","kr":"Lk 2,49","k":"Da sagte er zu ihnen: Warum habt ihr mich gesucht? Wusstet ihr nicht, dass ich in dem sein muss, was meinem Vater gehört?","bl":[{"b":"Lukas","r":"Lk 2,41-52","v":[[41,"Die Eltern Jesu gingen jedes Jahr zum Paschafest nach Jerusalem.",0],[42,"Als er zwölf Jahre alt geworden war, zogen sie wieder hinauf, wie es dem Festbrauch entsprach.",0],[43,"Nachdem die Festtage zu Ende waren, machten sie sich auf den Heimweg. Der Knabe Jesus aber blieb in Jerusalem, ohne dass seine Eltern es merkten.",0],[44,"Sie meinten, er sei in der Pilgergruppe, und reisten eine Tagesstrecke weit; dann suchten sie ihn bei den Verwandten und Bekannten.",0],[45,"Als sie ihn nicht fanden, kehrten sie nach Jerusalem zurück und suchten nach ihm.",0],[46,"Da geschah es, nach drei Tagen fanden sie ihn im Tempel; er saß mitten unter den Lehrern, hörte ihnen zu und stellte Fragen.",0],[47,"Alle, die ihn hörten, waren erstaunt über sein Verständnis und über seine Antworten.",0],[48,"Als seine Eltern ihn sahen, waren sie voll Staunen und seine Mutter sagte zu ihm: Kind, warum hast du uns das angetan? Siehe, dein Vater und ich haben dich mit Schmerzen gesucht.",0],[49,"Da sagte er zu ihnen: Warum habt ihr mich gesucht? Wusstet ihr nicht, dass ich in dem sein muss, was meinem Vater gehört?",1],[50,"Doch sie verstanden das Wort nicht, das er zu ihnen gesagt hatte.",0],[51,"Dann kehrte er mit ihnen nach Nazaret zurück und war ihnen gehorsam. Seine Mutter bewahrte all die Worte in ihrem Herzen.",0],[52,"Jesus aber wuchs heran und seine Weisheit nahm zu und er fand Gefallen bei Gott und den Menschen.",0]]}]}],"luminosa":[{"t":"Taufe im Jordan","kr":"Mt 3,17","k":"Und siehe, eine Stimme aus dem Himmel sprach: Dieser ist mein geliebter Sohn, an dem ich Wohlgefallen gefunden habe.","bl":[{"b":"Matthäus","r":"Mt 3,13-17","v":[[13,"Zu dieser Zeit kam Jesus von Galiläa an den Jordan zu Johannes, um sich von ihm taufen zu lassen.",0],[14,"Johannes aber wollte es nicht zulassen und sagte zu ihm: Ich müsste von dir getauft werden und du kommst zu mir?",0],[15,"Jesus antwortete ihm: Lass es nur zu! Denn so können wir die Gerechtigkeit ganz erfüllen. Da gab Johannes nach.",0],[16,"Als Jesus getauft war, stieg er sogleich aus dem Wasser herauf. Und siehe, da öffnete sich der Himmel und er sah den Geist Gottes wie eine Taube auf sich herabkommen.",0],[17,"Und siehe, eine Stimme aus dem Himmel sprach: Dieser ist mein geliebter Sohn, an dem ich Wohlgefallen gefunden habe.",1]]},{"b":"Markus","r":"Mk 1,9-11","v":[[9,"Und es geschah in jenen Tagen, da kam Jesus aus Nazaret in Galiläa und ließ sich von Johannes im Jordan taufen.",0],[10,"Und sogleich, als er aus dem Wasser stieg, sah er, dass der Himmel aufriss und der Geist wie eine Taube auf ihn herabkam.",0],[11,"Und eine Stimme aus dem Himmel sprach: Du bist mein geliebter Sohn, an dir habe ich Wohlgefallen gefunden.",0]]},{"b":"Lukas","r":"Lk 3,21-22","v":[[21,"Es geschah aber, dass sich zusammen mit dem ganzen Volk auch Jesus taufen ließ. Und während er betete, öffnete sich der Himmel",0],[22,"und der Heilige Geist kam sichtbar in Gestalt einer Taube auf ihn herab und eine Stimme aus dem Himmel sprach: Du bist mein geliebter Sohn, an dir habe ich Wohlgefallen gefunden.",0]]},{"b":"Johannes","r":"Joh 1,29-34","v":[[29,"Am Tag darauf sah er Jesus auf sich zukommen und sagte: Seht, das Lamm Gottes, das die Sünde der Welt hinwegnimmt!",0],[30,"Er ist es, von dem ich gesagt habe: Nach mir kommt ein Mann, der mir voraus ist, weil er vor mir war.",0],[31,"Auch ich kannte ihn nicht; aber ich bin gekommen und taufe mit Wasser, damit er Israel offenbart wird.",0],[32,"Und Johannes bezeugte: Ich sah, dass der Geist vom Himmel herabkam wie eine Taube und auf ihm blieb.",0],[33,"Auch ich kannte ihn nicht; aber er, der mich gesandt hat, mit Wasser zu taufen, er hat mir gesagt: Auf wen du den Geist herabkommen und auf ihm bleiben siehst, der ist es, der mit dem Heiligen Geist tauft.",0],[34,"Und ich habe es gesehen und bezeugt: Dieser ist der Sohn Gottes.",0]]}]},{"t":"Hochzeit zu Kana","kr":"Joh 2,5","k":"Seine Mutter sagte zu den Dienern: Was er euch sagt, das tut!","bl":[{"b":"Johannes","r":"Joh 2,1-11","v":[[1,"Am dritten Tag fand in Kana in Galiläa eine Hochzeit statt und die Mutter Jesu war dabei.",0],[2,"Auch Jesus und seine Jünger waren zur Hochzeit eingeladen.",0],[3,"Als der Wein ausging, sagte die Mutter Jesu zu ihm: Sie haben keinen Wein mehr.",0],[4,"Jesus erwiderte ihr: Was willst du von mir, Frau? Meine Stunde ist noch nicht gekommen.",0],[5,"Seine Mutter sagte zu den Dienern: Was er euch sagt, das tut!",1],[6,"Es standen dort sechs steinerne Wasserkrüge, wie es der Reinigungssitte der Juden entsprach; jeder fasste ungefähr hundert Liter.",0],[7,"Jesus sagte zu den Dienern: Füllt die Krüge mit Wasser! Und sie füllten sie bis zum Rand.",0],[8,"Er sagte zu ihnen: Schöpft jetzt und bringt es dem, der für das Festmahl verantwortlich ist! Sie brachten es ihm.",0],[9,"Dieser kostete das Wasser, das zu Wein geworden war. Er wusste nicht, woher der Wein kam; die Diener aber, die das Wasser geschöpft hatten, wussten es. Da ließ er den Bräutigam rufen",0],[10,"und sagte zu ihm: Jeder setzt zuerst den guten Wein vor und erst, wenn die Gäste zu viel getrunken haben, den weniger guten. Du jedoch hast den guten Wein bis jetzt aufbewahrt.",0],[11,"So tat Jesus sein erstes Zeichen, in Kana in Galiläa, und offenbarte seine Herrlichkeit und seine Jünger glaubten an ihn.",0]]}]},{"t":"Verkündigung des Reiches Gottes","kr":"Mk 1,15","k":"und sprach: Die Zeit ist erfüllt, das Reich Gottes ist nahe. Kehrt um und glaubt an das Evangelium!","bl":[{"b":"Markus","r":"Mk 1,14-15","v":[[14,"Nachdem Johannes ausgeliefert worden war, ging Jesus nach Galiläa; er verkündete das Evangelium Gottes",0],[15,"und sprach: Die Zeit ist erfüllt, das Reich Gottes ist nahe. Kehrt um und glaubt an das Evangelium!",1]]},{"b":"Matthäus","r":"Mt 4,12-17","v":[[12,"Als Jesus hörte, dass Johannes ausgeliefert worden war, kehrte er nach Galiläa zurück.",0],[13,"Er verließ Nazaret, um in Kafarnaum zu wohnen, das am See liegt, im Gebiet von Sebulon und Naftali.",0],[14,"Denn es sollte sich erfüllen, was durch den Propheten Jesaja gesagt worden ist:",0],[15,"Das Land Sebulon und das Land Naftali,\ndie Straße am Meer, das Gebiet jenseits des Jordan,\ndas heidnische Galiläa:",0],[16,"Das Volk, das im Dunkel saß,\nhat ein helles Licht gesehen;\ndenen, die im Schattenreich des Todes wohnten,\nist ein Licht erschienen.",0],[17,"Von da an begann Jesus zu verkünden: Kehrt um! Denn das Himmelreich ist nahe.",0]]},{"b":"Lukas","r":"Lk 4,14-21","v":[[14,"Jesus kehrte, erfüllt von der Kraft des Geistes, nach Galiläa zurück. Und die Kunde von ihm verbreitete sich in der ganzen Gegend.",0],[15,"Er lehrte in den Synagogen und wurde von allen gepriesen.",0],[16,"So kam er auch nach Nazaret, wo er aufgewachsen war, und ging, wie gewohnt, am Sabbat in die Synagoge. Als er aufstand, um vorzulesen,",0],[17,"reichte man ihm die Buchrolle des Propheten Jesaja. Er öffnete sie und fand die Stelle, wo geschrieben steht:",0],[18,"Der Geist des Herrn ruht auf mir;\ndenn er hat mich gesalbt. Er hat mich gesandt,\ndamit ich den Armen eine frohe Botschaft bringe; damit ich den Gefangenen die Entlassung verkünde\nund den Blinden das Augenlicht; damit ich die Zerschlagenen in Freiheit setze",0],[19,"und ein Gnadenjahr des Herrn ausrufe.",0],[20,"Dann schloss er die Buchrolle, gab sie dem Synagogendiener und setzte sich. Die Augen aller in der Synagoge waren auf ihn gerichtet.",0],[21,"Da begann er, ihnen darzulegen: Heute hat sich das Schriftwort, das ihr eben gehört habt, erfüllt.",0]]}]},{"t":"Verklärung","kr":"Mt 17,5","k":"Noch während er redete, siehe, eine leuchtende Wolke überschattete sie und siehe, eine Stimme erscholl aus der Wolke: Dieser ist mein geliebter Sohn, an dem ich Wohlgefallen gefunden habe; auf ihn sollt ihr hören.","bl":[{"b":"Matthäus","r":"Mt 17,1-9","v":[[1,"Sechs Tage danach nahm Jesus Petrus, Jakobus und dessen Bruder Johannes zu sich und führte sie auf einen hohen Berg.",0],[2,"Und er wurde vor ihnen verwandelt; sein Gesicht leuchtete wie die Sonne und seine Kleider wurden weiß wie das Licht.",0],[3,"Und siehe, es erschienen ihnen Mose und Elija und redeten mit Jesus.",0],[4,"Und Petrus antwortete und sagte zu Jesus: Herr, es ist gut, dass wir hier sind. Wenn du willst, werde ich hier drei Hütten bauen, eine für dich, eine für Mose und eine für Elija.",0],[5,"Noch während er redete, siehe, eine leuchtende Wolke überschattete sie und siehe, eine Stimme erscholl aus der Wolke: Dieser ist mein geliebter Sohn, an dem ich Wohlgefallen gefunden habe; auf ihn sollt ihr hören.",1],[6,"Als die Jünger das hörten, warfen sie sich mit dem Gesicht zu Boden und fürchteten sich sehr.",0],[7,"Da trat Jesus zu ihnen, fasste sie an und sagte: Steht auf und fürchtet euch nicht!",0],[8,"Und als sie aufblickten, sahen sie niemanden außer Jesus allein.",0],[9,"Während sie den Berg hinabstiegen, gebot ihnen Jesus: Erzählt niemandem von dem, was ihr gesehen habt, bis der Menschensohn von den Toten auferweckt ist!",0]]},{"b":"Markus","r":"Mk 9,2-10","v":[[2,"Sechs Tage danach nahm Jesus Petrus, Jakobus und Johannes zu sich und führte sie auf einen hohen Berg, aber nur sie allein. Und er wurde vor ihnen verwandelt;",0],[3,"seine Kleider wurden strahlend weiß, so weiß, wie sie auf Erden kein Bleicher machen kann.",0],[4,"Da erschien ihnen Elija und mit ihm Mose und sie redeten mit Jesus.",0],[5,"Petrus sagte zu Jesus: Rabbi, es ist gut, dass wir hier sind. Wir wollen drei Hütten bauen, eine für dich, eine für Mose und eine für Elija.",0],[6,"Er wusste nämlich nicht, was er sagen sollte; denn sie waren vor Furcht ganz benommen.",0],[7,"Da kam eine Wolke und überschattete sie und es erscholl eine Stimme aus der Wolke: Dieser ist mein geliebter Sohn; auf ihn sollt ihr hören.",0],[8,"Als sie dann um sich blickten, sahen sie auf einmal niemanden mehr bei sich außer Jesus.",0],[9,"Während sie den Berg hinabstiegen, gebot er ihnen, niemandem zu erzählen, was sie gesehen hatten, bis der Menschensohn von den Toten auferstanden sei.",0],[10,"Dieses Wort beschäftigte sie und sie fragten einander, was das sei: von den Toten auferstehen.",0]]},{"b":"Lukas","r":"Lk 9,28-36","v":[[28,"Es geschah aber: Etwa acht Tage nach diesen Worten nahm Jesus Petrus, Johannes und Jakobus zu sich und stieg auf einen Berg, um zu beten.",0],[29,"Und während er betete, veränderte sich das Aussehen seines Gesichtes und sein Gewand wurde leuchtend weiß.",0],[30,"Und siehe, es redeten zwei Männer mit ihm. Es waren Mose und Elija;",0],[31,"sie erschienen in Herrlichkeit und sprachen von seinem Ende, das er in Jerusalem erfüllen sollte.",0],[32,"Petrus und seine Begleiter aber waren eingeschlafen, wurden jedoch wach und sahen Jesus in strahlendem Licht und die zwei Männer, die bei ihm standen.",0],[33,"Und es geschah, als diese sich von ihm trennen wollten, sagte Petrus zu Jesus: Meister, es ist gut, dass wir hier sind. Wir wollen drei Hütten bauen, eine für dich, eine für Mose und eine für Elija. Er wusste aber nicht, was er sagte.",0],[34,"Während er noch redete, kam eine Wolke und überschattete sie. Sie aber fürchteten sich, als sie in die Wolke hineingerieten.",0],[35,"Da erscholl eine Stimme aus der Wolke: Dieser ist mein auserwählter Sohn, auf ihn sollt ihr hören.",0],[36,"Während die Stimme erscholl, fanden sie Jesus allein. Und sie schwiegen und erzählten in jenen Tagen niemandem von dem, was sie gesehen hatten.",0]]}]},{"t":"Einsetzung der Eucharistie","kr":"Mt 26,26","k":"Während des Mahls nahm Jesus das Brot und sprach den Lobpreis; dann brach er das Brot, reichte es den Jüngern und sagte: Nehmt und esst; das ist mein Leib.","bl":[{"b":"Matthäus","r":"Mt 26,26-29","v":[[26,"Während des Mahls nahm Jesus das Brot und sprach den Lobpreis; dann brach er das Brot, reichte es den Jüngern und sagte: Nehmt und esst; das ist mein Leib.",1],[27,"Dann nahm er den Kelch, sprach das Dankgebet, gab ihn den Jüngern und sagte: Trinkt alle daraus;",0],[28,"das ist mein Blut des Bundes, das für viele vergossen wird zur Vergebung der Sünden.",0],[29,"Ich sage euch: Von jetzt an werde ich nicht mehr von dieser Frucht des Weinstocks trinken, bis zu dem Tag, an dem ich mit euch von Neuem davon trinke im Reich meines Vaters.",0]]},{"b":"Markus","r":"Mk 14,22-25","v":[[22,"Während des Mahls nahm er das Brot und sprach den Lobpreis; dann brach er das Brot, reichte es ihnen und sagte: Nehmt, das ist mein Leib.",0],[23,"Dann nahm er den Kelch, sprach das Dankgebet, gab ihn den Jüngern und sie tranken alle daraus.",0],[24,"Und er sagte zu ihnen: Das ist mein Blut des Bundes, das für viele vergossen wird.",0],[25,"Amen, ich sage euch: Ich werde nicht mehr von der Frucht des Weinstocks trinken bis zu dem Tag, an dem ich von Neuem davon trinke im Reich Gottes.",0]]},{"b":"Lukas","r":"Lk 22,14-20","v":[[14,"Als die Stunde gekommen war, legte er sich mit den Aposteln zu Tisch.",0],[15,"Und er sagte zu ihnen: Mit großer Sehnsucht habe ich danach verlangt, vor meinem Leiden dieses Paschamahl mit euch zu essen.",0],[16,"Denn ich sage euch: Ich werde es nicht mehr essen, bis es seine Erfüllung findet im Reich Gottes.",0],[17,"Und er nahm einen Kelch, sprach das Dankgebet und sagte: Nehmt diesen und teilt ihn untereinander!",0],[18,"Denn ich sage euch: Von nun an werde ich nicht mehr von der Frucht des Weinstocks trinken, bis das Reich Gottes kommt.",0],[19,"Und er nahm Brot, sprach das Dankgebet, brach es und reichte es ihnen mit den Worten: Das ist mein Leib, der für euch hingegeben wird. Tut dies zu meinem Gedächtnis!",0],[20,"Ebenso nahm er nach dem Mahl den Kelch und sagte: Dieser Kelch ist der neue Bund in meinem Blut, das für euch vergossen wird.",0]]},{"b":"Johannes","r":"Joh 13,1-15","v":[[1,"Es war vor dem Paschafest. Jesus wusste, dass seine Stunde gekommen war, um aus dieser Welt zum Vater hinüberzugehen. Da er die Seinen liebte, die in der Welt waren, liebte er sie bis zur Vollendung.",0],[2,"Es fand ein Mahl statt und der Teufel hatte Judas, dem Sohn des Simon Iskariot, schon ins Herz gegeben, ihn auszuliefern.",0],[3,"Jesus, der wusste, dass ihm der Vater alles in die Hand gegeben hatte und dass er von Gott gekommen war und zu Gott zurückkehrte,",0],[4,"stand vom Mahl auf, legte sein Gewand ab und umgürtete sich mit einem Leinentuch.",0],[5,"Dann goss er Wasser in eine Schüssel und begann, den Jüngern die Füße zu waschen und mit dem Leinentuch abzutrocknen, mit dem er umgürtet war.",0],[6,"Als er zu Simon Petrus kam, sagte dieser zu ihm: Du, Herr, willst mir die Füße waschen?",0],[7,"Jesus sagte zu ihm: Was ich tue, verstehst du jetzt noch nicht; doch später wirst du es begreifen.",0],[8,"Petrus entgegnete ihm: Niemals sollst du mir die Füße waschen! Jesus erwiderte ihm: Wenn ich dich nicht wasche, hast du keinen Anteil an mir.",0],[9,"Da sagte Simon Petrus zu ihm: Herr, dann nicht nur meine Füße, sondern auch die Hände und das Haupt.",0],[10,"Jesus sagte zu ihm: Wer vom Bad kommt, ist ganz rein und braucht sich nur noch die Füße zu waschen. Auch ihr seid rein, aber nicht alle.",0],[11,"Er wusste nämlich, wer ihn ausliefern würde; darum sagte er: Ihr seid nicht alle rein.",0],[12,"Als er ihnen die Füße gewaschen, sein Gewand wieder angelegt und Platz genommen hatte, sagte er zu ihnen: Begreift ihr, was ich an euch getan habe?",0],[13,"Ihr sagt zu mir Meister und Herr und ihr nennt mich mit Recht so; denn ich bin es.",0],[14,"Wenn nun ich, der Herr und Meister, euch die Füße gewaschen habe, dann müsst auch ihr einander die Füße waschen.",0],[15,"Ich habe euch ein Beispiel gegeben, damit auch ihr so handelt, wie ich an euch gehandelt habe.",0]]}]}],"dolorosa":[{"t":"Jesus betet am Ölberg","kr":"Mt 26,39","k":"Und er ging ein Stück weiter, warf sich auf sein Gesicht und betete: Mein Vater, wenn es möglich ist, gehe dieser Kelch an mir vorüber. Aber nicht wie ich will, sondern wie du willst.","bl":[{"b":"Matthäus","r":"Mt 26,36-46","v":[[36,"Darauf kam Jesus mit ihnen zu einem Grundstück, das man Getsemani nennt, und sagte zu den Jüngern: Setzt euch hier, während ich dorthin gehe und bete!",0],[37,"Und er nahm Petrus und die beiden Söhne des Zebedäus mit sich. Da ergriff ihn Traurigkeit und Angst",0],[38,"und er sagte zu ihnen: Meine Seele ist zu Tode betrübt. Bleibt hier und wacht mit mir!",0],[39,"Und er ging ein Stück weiter, warf sich auf sein Gesicht und betete: Mein Vater, wenn es möglich ist, gehe dieser Kelch an mir vorüber. Aber nicht wie ich will, sondern wie du willst.",1],[40,"Und er ging zu den Jüngern zurück und fand sie schlafend. Da sagte er zu Petrus: Konntet ihr nicht einmal eine Stunde mit mir wachen?",0],[41,"Wacht und betet, damit ihr nicht in Versuchung geratet! Der Geist ist willig, aber das Fleisch ist schwach.",0],[42,"Wieder ging er weg, zum zweiten Mal, und betete: Mein Vater, wenn dieser Kelch an mir nicht vorübergehen kann, ohne dass ich ihn trinke, geschehe dein Wille.",0],[43,"Als er zurückkam, fand er sie wieder schlafend, denn die Augen waren ihnen zugefallen.",0],[44,"Und er ließ sie, ging wieder weg und betete zum dritten Mal mit den gleichen Worten.",0],[45,"Danach kehrte er zu den Jüngern zurück und sagte zu ihnen: Schlaft ihr immer noch und ruht euch aus? Siehe, die Stunde ist gekommen und der Menschensohn wird in die Hände von Sündern ausgeliefert.",0],[46,"Steht auf, wir wollen gehen! Siehe, der mich ausliefert, ist da.",0]]},{"b":"Markus","r":"Mk 14,32-42","v":[[32,"Sie kamen zu einem Grundstück, das Getsemani heißt, und er sagte zu seinen Jüngern: Setzt euch hier, während ich bete!",0],[33,"Und er nahm Petrus, Jakobus und Johannes mit sich. Da ergriff ihn Furcht und Angst",0],[34,"und er sagte zu ihnen: Meine Seele ist zu Tode betrübt. Bleibt hier und wacht!",0],[35,"Und er ging ein Stück weiter, warf sich auf die Erde nieder und betete, dass die Stunde, wenn möglich, an ihm vorübergehe.",0],[36,"Er sprach: Abba, Vater, alles ist dir möglich. Nimm diesen Kelch von mir! Aber nicht, was ich will, sondern was du willst.",0],[37,"Und er ging zurück und fand sie schlafend. Da sagte er zu Petrus: Simon, du schläfst? Konntest du nicht einmal eine Stunde wach bleiben?",0],[38,"Wacht und betet, damit ihr nicht in Versuchung geratet! Der Geist ist willig, aber das Fleisch ist schwach.",0],[39,"Und er ging wieder weg und betete mit den gleichen Worten.",0],[40,"Als er zurückkam, fand er sie wieder schlafend, denn die Augen waren ihnen zugefallen; und sie wussten nicht, was sie ihm antworten sollten.",0],[41,"Und er kam zum dritten Mal und sagte zu ihnen: Schlaft ihr immer noch und ruht euch aus? Es ist genug. Die Stunde ist gekommen; siehe, jetzt wird der Menschensohn in die Hände der Sünder ausgeliefert.",0],[42,"Steht auf, wir wollen gehen! Siehe, der mich ausliefert, ist da.",0]]},{"b":"Lukas","r":"Lk 22,39-46","v":[[39,"Dann verließ Jesus die Stadt und ging, wie er es gewohnt war, zum Ölberg; seine Jünger folgten ihm.",0],[40,"Als er dort war, sagte er zu ihnen: Betet, dass ihr nicht in Versuchung geratet!",0],[41,"Dann entfernte er sich von ihnen ungefähr einen Steinwurf weit, kniete nieder und betete:",0],[42,"Vater, wenn du willst, nimm diesen Kelch von mir! Aber nicht mein, sondern dein Wille soll geschehen.",0],[43,"Da erschien ihm ein Engel vom Himmel und stärkte ihn.",0],[44,"Und er betete in seiner Angst noch inständiger und sein Schweiß war wie Blut, das auf die Erde tropfte.",0],[45,"Nach dem Gebet stand er auf, ging zu den Jüngern zurück und fand sie schlafend; denn sie waren vor Kummer erschöpft.",0],[46,"Da sagte er zu ihnen: Wie könnt ihr schlafen? Steht auf und betet, damit ihr nicht in Versuchung geratet!",0]]}]},{"t":"Jesus wird gegeißelt","kr":"Mk 15,15","k":"Darauf ließ Pilatus, um die Menge zufriedenzustellen, Barabbas frei. Jesus lieferte er, nachdem er ihn hatte geißeln lassen, zur Kreuzigung aus.","bl":[{"b":"Markus","r":"Mk 15,6-15","v":[[6,"Jeweils zum Fest ließ Pilatus einen Gefangenen frei, den sie sich ausbitten durften.",0],[7,"Damals saß gerade ein Mann namens Barabbas im Gefängnis, zusammen mit anderen Aufrührern, die bei einem Aufstand einen Mord begangen hatten.",0],[8,"Die Volksmenge zog zu Pilatus hinauf und verlangte, ihnen die gleiche Gunst zu gewähren wie sonst.",0],[9,"Pilatus fragte sie: Wollt ihr, dass ich euch den König der Juden freilasse?",0],[10,"Er merkte nämlich, dass die Hohepriester Jesus aus Neid an ihn ausgeliefert hatten.",0],[11,"Die Hohepriester aber wiegelten die Menge auf, lieber die Freilassung des Barabbas zu fordern.",0],[12,"Pilatus wandte sich von Neuem an sie und fragte: Was soll ich dann mit dem tun, den ihr den König der Juden nennt?",0],[13,"Da schrien sie: Kreuzige ihn!",0],[14,"Pilatus entgegnete: Was hat er denn für ein Verbrechen begangen? Sie aber schrien noch lauter: Kreuzige ihn!",0],[15,"Darauf ließ Pilatus, um die Menge zufriedenzustellen, Barabbas frei. Jesus lieferte er, nachdem er ihn hatte geißeln lassen, zur Kreuzigung aus.",1]]},{"b":"Matthäus","r":"Mt 27,15-26","v":[[15,"Jeweils zum Fest pflegte der Statthalter einen Gefangenen freizulassen, den das Volk verlangte.",0],[16,"Damals war gerade ein berüchtigter Mann namens Jesus Barabbas im Gefängnis.",0],[17,"Pilatus fragte nun die Menge, die zusammengekommen war: Was wollt ihr? Wen soll ich freilassen, Jesus Barabbas oder Jesus, den man den Christus nennt?",0],[18,"Er wusste nämlich, dass man Jesus nur aus Neid an ihn ausgeliefert hatte.",0],[19,"Während Pilatus auf dem Richterstuhl saß, sandte seine Frau zu ihm und ließ ihm sagen: Habe du nichts zu schaffen mit jenem Gerechten! Ich habe heute seinetwegen im Traum viel gelitten.",0],[20,"Inzwischen überredeten die Hohepriester und die Ältesten die Menge, die Freilassung des Barabbas zu fordern, Jesus aber hinrichten zu lassen.",0],[21,"Der Statthalter fragte sie: Wen von beiden soll ich freilassen? Sie riefen: Barabbas!",0],[22,"Pilatus sagte zu ihnen: Was soll ich dann mit Jesus tun, den man den Christus nennt? Da antworteten sie alle: Ans Kreuz mit ihm!",0],[23,"Er erwiderte: Was für ein Verbrechen hat er denn begangen? Sie aber schrien noch lauter: Ans Kreuz mit ihm!",0],[24,"Als Pilatus sah, dass er nichts erreichte, sondern dass der Tumult immer größer wurde, ließ er Wasser bringen, wusch sich vor allen Leuten die Hände und sagte: Ich bin unschuldig am Blut dieses Menschen. Das ist eure Sache!",0],[25,"Da rief das ganze Volk: Sein Blut - über uns und unsere Kinder!",0],[26,"Darauf ließ er Barabbas frei, Jesus aber ließ er geißeln und lieferte ihn aus zur Kreuzigung.",0]]},{"b":"Lukas","r":"Lk 23,13-25","v":[[13,"Pilatus rief die Hohepriester und die anderen führenden Männer und das Volk zusammen",0],[14,"und sagte zu ihnen: Ihr habt mir diesen Menschen hergebracht und behauptet, er wiegle das Volk auf. Und siehe, ich selbst habe ihn in eurer Gegenwart verhört und habe an diesem Menschen die Schuld, wegen der ihr ihn anklagt, nicht gefunden,",0],[15,"auch Herodes nicht, denn er hat ihn zu uns zurückgeschickt. Ihr seht also: Er hat nichts getan, worauf die Todesstrafe steht.",0],["16-17","Daher will ich ihn auspeitschen lassen und dann freilassen.",0],[18,"Da schrien sie alle miteinander: Weg mit ihm; lass den Barabbas frei!",0],[19,"Dieser Mann war wegen eines Aufruhrs in der Stadt und wegen Mordes ins Gefängnis geworfen worden.",0],[20,"Pilatus aber redete wieder auf sie ein, denn er wollte Jesus freilassen.",0],[21,"Doch sie schrien: Kreuzige ihn, kreuzige ihn!",0],[22,"Zum dritten Mal sagte er zu ihnen: Was für ein Verbrechen hat er denn begangen? Ich habe nichts feststellen können, wofür er den Tod verdient. Daher will ich ihn auspeitschen lassen und dann werde ich ihn freilassen.",0],[23,"Sie aber schrien und forderten immer lauter, er solle Jesus kreuzigen lassen, und mit ihrem Geschrei setzten sie sich durch:",0],[24,"Da entschied Pilatus, dass ihre Forderung erfüllt werden solle.",0],[25,"Er ließ den Mann frei, der wegen Aufruhrs und Mordes im Gefängnis saß und den sie gefordert hatten. Jesus aber lieferte er ihrem Willen aus.",0]]},{"b":"Johannes","r":"Joh 18,39-19,1","v":[["18,39","Ihr seid aber gewohnt, dass ich euch zum Paschafest einen freilasse. Wollt ihr also, dass ich euch den König der Juden freilasse?",0],["18,40","Da schrien sie wieder: Nicht diesen, sondern Barabbas! Barabbas aber war ein Räuber.",0],["19,1","Darauf nahm Pilatus Jesus und ließ ihn geißeln.",0]]}]},{"t":"Jesus wird mit Dornen gekrönt","kr":"Mt 27,29","k":"Dann flochten sie einen Kranz aus Dornen; den setzten sie ihm auf das Haupt und gaben ihm einen Stock in die rechte Hand. Sie fielen vor ihm auf die Knie und verhöhnten ihn, indem sie riefen: Sei gegrüßt, König der Juden!","bl":[{"b":"Matthäus","r":"Mt 27,27-31","v":[[27,"Da nahmen die Soldaten des Statthalters Jesus, führten ihn in das Prätorium und versammelten die ganze Kohorte um ihn.",0],[28,"Sie zogen ihn aus und legten ihm einen purpurroten Mantel um.",0],[29,"Dann flochten sie einen Kranz aus Dornen; den setzten sie ihm auf das Haupt und gaben ihm einen Stock in die rechte Hand. Sie fielen vor ihm auf die Knie und verhöhnten ihn, indem sie riefen: Sei gegrüßt, König der Juden!",1],[30,"Und sie spuckten ihn an, nahmen ihm den Stock wieder weg und schlugen damit auf seinen Kopf.",0],[31,"Nachdem sie so ihren Spott mit ihm getrieben hatten, nahmen sie ihm den Mantel ab und zogen ihm seine eigenen Kleider wieder an. Dann führten sie Jesus hinaus, um ihn zu kreuzigen.",0]]},{"b":"Markus","r":"Mk 15,16-20","v":[[16,"Die Soldaten führten ihn ab, in den Hof hinein, der Prätorium heißt, und riefen die ganze Kohorte zusammen.",0],[17,"Dann legten sie ihm einen Purpurmantel um und flochten einen Dornenkranz; den setzten sie ihm auf",0],[18,"und grüßten ihn: Sei gegrüßt, König der Juden!",0],[19,"Sie schlugen ihm mit einem Stock auf den Kopf und spuckten ihn an, beugten die Knie und huldigten ihm.",0],[20,"Nachdem sie so ihren Spott mit ihm getrieben hatten, nahmen sie ihm den Purpurmantel ab und zogen ihm seine eigenen Kleider wieder an. Dann führten sie Jesus hinaus, um ihn zu kreuzigen.",0]]},{"b":"Johannes","r":"Joh 19,2-5","v":[[2,"Die Soldaten flochten einen Kranz aus Dornen; den setzten sie ihm auf das Haupt und legten ihm einen purpurroten Mantel um.",0],[3,"Sie traten an ihn heran und sagten: Sei gegrüßt, König der Juden! Und sie schlugen ihm ins Gesicht.",0],[4,"Pilatus ging wieder hinaus und sagte zu ihnen: Seht, ich bringe ihn zu euch heraus; ihr sollt wissen, dass ich keine Schuld an ihm finde.",0],[5,"Jesus kam heraus; er trug die Dornenkrone und den purpurroten Mantel. Pilatus sagte zu ihnen: Seht, der Mensch!",0]]}]},{"t":"Jesus trägt das Kreuz","kr":"Lk 23,26","k":"Als sie Jesus hinausführten, ergriffen sie Simon, einen Mann aus Kyrene, der gerade vom Feld kam. Ihm luden sie das Kreuz auf, damit er es hinter Jesus hertrage.","bl":[{"b":"Lukas","r":"Lk 23,26-32","v":[[26,"Als sie Jesus hinausführten, ergriffen sie Simon, einen Mann aus Kyrene, der gerade vom Feld kam. Ihm luden sie das Kreuz auf, damit er es hinter Jesus hertrage.",1],[27,"Es folgte ihm eine große Menge des Volkes, darunter auch Frauen, die um ihn klagten und weinten.",0],[28,"Jesus wandte sich zu ihnen um und sagte: Töchter Jerusalems, weint nicht über mich; weint vielmehr über euch und eure Kinder!",0],[29,"Denn siehe, es kommen Tage, da wird man sagen: Selig die Frauen, die unfruchtbar sind, die nicht geboren und nicht gestillt haben.",0],[30,"Dann wird man zu den Bergen sagen: Fallt auf uns! und zu den Hügeln: Deckt uns zu!",0],[31,"Denn wenn das mit dem grünen Holz geschieht, was wird dann erst mit dem dürren werden?",0],[32,"Zusammen mit Jesus wurden auch zwei Verbrecher zur Hinrichtung geführt.",0]]},{"b":"Matthäus","r":"Mt 27,32","v":[[32,"Auf dem Weg trafen sie einen Mann aus Kyrene namens Simon; ihn zwangen sie, sein Kreuz zu tragen.",0]]},{"b":"Markus","r":"Mk 15,21","v":[[21,"Einen Mann, der gerade vom Feld kam, Simon von Kyrene, den Vater des Alexander und des Rufus, zwangen sie, sein Kreuz zu tragen.",0]]},{"b":"Johannes","r":"Joh 19,16-17","v":[[16,"Da lieferte er ihnen Jesus aus, damit er gekreuzigt würde. Sie übernahmen Jesus.",0],[17,"Und er selbst trug das Kreuz und ging hinaus zur sogenannten Schädelstätte, die auf Hebräisch Golgota heißt.",0]]}]},{"t":"Jesus stirbt am Kreuz","kr":"Lk 23,46","k":"Und Jesus rief mit lauter Stimme: Vater, in deine Hände lege ich meinen Geist. Mit diesen Worten hauchte er den Geist aus.","bl":[{"b":"Lukas","r":"Lk 23,33-49","v":[[33,"Sie kamen an den Ort, der Schädelhöhe heißt; dort kreuzigten sie ihn und die Verbrecher, den einen rechts von ihm, den andern links.",0],[34,"Jesus aber betete: Vater, vergib ihnen, denn sie wissen nicht, was sie tun! Um seine Kleider zu verteilen, warfen sie das Los.",0],[35,"Das Volk stand dabei und schaute zu; auch die führenden Männer verlachten ihn und sagten: Andere hat er gerettet, nun soll er sich selbst retten, wenn er der Christus Gottes ist, der Erwählte.",0],[36,"Auch die Soldaten verspotteten ihn; sie traten vor ihn hin, reichten ihm Essig",0],[37,"und sagten: Wenn du der König der Juden bist, dann rette dich selbst!",0],[38,"Über ihm war eine Aufschrift angebracht: Das ist der König der Juden.",0],[39,"Einer der Verbrecher, die neben ihm hingen, verhöhnte ihn: Bist du denn nicht der Christus? Dann rette dich selbst und auch uns!",0],[40,"Der andere aber wies ihn zurecht und sagte: Nicht einmal du fürchtest Gott? Dich hat doch das gleiche Urteil getroffen.",0],[41,"Uns geschieht recht, wir erhalten den Lohn für unsere Taten; dieser aber hat nichts Unrechtes getan.",0],[42,"Dann sagte er: Jesus, denk an mich, wenn du in dein Reich kommst!",0],[43,"Jesus antwortete ihm: Amen, ich sage dir: Heute noch wirst du mit mir im Paradies sein.",0],[44,"Es war schon um die sechste Stunde, als eine Finsternis über das ganze Land hereinbrach - bis zur neunten Stunde.",0],[45,"Die Sonne verdunkelte sich. Der Vorhang im Tempel riss mitten entzwei.",0],[46,"Und Jesus rief mit lauter Stimme: Vater, in deine Hände lege ich meinen Geist. Mit diesen Worten hauchte er den Geist aus.",1],[47,"Als der Hauptmann sah, was geschehen war, pries er Gott und sagte: Wirklich, dieser Mensch war ein Gerechter.",0],[48,"Und alle, die zu diesem Schauspiel herbeigeströmt waren und sahen, was sich ereignet hatte, schlugen sich an die Brust und gingen weg.",0],[49,"Alle seine Bekannten aber standen in einiger Entfernung, auch die Frauen, die ihm von Galiläa aus nachgefolgt waren und die dies mit ansahen.",0]]},{"b":"Matthäus","r":"Mt 27,33-56","v":[[33,"So kamen sie an den Ort, der Golgota genannt wird, das heißt Schädelhöhe.",0],[34,"Und sie gaben ihm Wein zu trinken, der mit Galle vermischt war; als er aber davon gekostet hatte, wollte er ihn nicht trinken.",0],[35,"Nachdem sie ihn gekreuzigt hatten, verteilten sie seine Kleider, indem sie das Los über sie warfen.",0],[36,"Dann setzten sie sich nieder und bewachten ihn dort.",0],[37,"Über seinem Kopf hatten sie eine Aufschrift angebracht, die seine Schuld angab: Das ist Jesus, der König der Juden.",0],[38,"Zusammen mit ihm wurden zwei Räuber gekreuzigt, der eine rechts von ihm, der andere links.",0],[39,"Die Leute, die vorbeikamen, verhöhnten ihn, schüttelten den Kopf",0],[40,"und riefen: Du willst den Tempel niederreißen und in drei Tagen wieder aufbauen? Wenn du Gottes Sohn bist, rette dich selbst und steig herab vom Kreuz!",0],[41,"Ebenso verhöhnten ihn auch die Hohepriester, die Schriftgelehrten und die Ältesten und sagten:",0],[42,"Andere hat er gerettet, sich selbst kann er nicht retten. Er ist doch der König von Israel! Er soll jetzt vom Kreuz herabsteigen, dann werden wir an ihn glauben.",0],[43,"Er hat auf Gott vertraut, der soll ihn jetzt retten, wenn er an ihm Gefallen hat; er hat doch gesagt: Ich bin Gottes Sohn.",0],[44,"Ebenso beschimpften ihn die beiden Räuber, die mit ihm zusammen gekreuzigt wurden.",0],[45,"Von der sechsten Stunde an war Finsternis über dem ganzen Land bis zur neunten Stunde.",0],[46,"Um die neunte Stunde schrie Jesus mit lauter Stimme: Eli, Eli, lema sabachtani?, das heißt: Mein Gott, mein Gott, warum hast du mich verlassen?",0],[47,"Einige von denen, die dabeistanden und es hörten, sagten: Er ruft nach Elija.",0],[48,"Sogleich lief einer von ihnen hin, tauchte einen Schwamm in Essig, steckte ihn auf ein Rohr und gab Jesus zu trinken.",0],[49,"Die anderen aber sagten: Lass, wir wollen sehen, ob Elija kommt und ihm hilft.",0],[50,"Jesus aber schrie noch einmal mit lauter Stimme. Dann hauchte er den Geist aus.",0],[51,"Und siehe, der Vorhang riss im Tempel von oben bis unten entzwei. Die Erde bebte und die Felsen spalteten sich.",0],[52,"Die Gräber öffneten sich und die Leiber vieler Heiligen, die entschlafen waren, wurden auferweckt.",0],[53,"Nach der Auferstehung Jesu verließen sie ihre Gräber, kamen in die Heilige Stadt und erschienen vielen.",0],[54,"Als der Hauptmann und die Männer, die mit ihm zusammen Jesus bewachten, das Erdbeben bemerkten und sahen, was geschah, erschraken sie sehr und sagten: Wahrhaftig, Gottes Sohn war dieser!",0],[55,"Auch viele Frauen waren dort und sahen von Weitem zu; sie waren Jesus von Galiläa aus nachgefolgt und hatten ihm gedient.",0],[56,"Zu ihnen gehörten Maria aus Magdala, Maria, die Mutter des Jakobus und des Josef, und die Mutter der Söhne des Zebedäus.",0]]},{"b":"Markus","r":"Mk 15,22-41","v":[[22,"Und sie brachten Jesus an einen Ort namens Golgota, das heißt übersetzt: Schädelhöhe.",0],[23,"Dort reichten sie ihm Wein, der mit Myrrhe gewürzt war; er aber nahm ihn nicht.",0],[24,"Dann kreuzigten sie ihn. Sie verteilten seine Kleider, indem sie das Los über sie warfen, wer was bekommen sollte.",0],[25,"Es war die dritte Stunde, als sie ihn kreuzigten.",0],[26,"Und eine Aufschrift gab seine Schuld an: Der König der Juden.",0],["27-28","Zusammen mit ihm kreuzigten sie zwei Räuber, den einen rechts von ihm, den andern links.",0],[29,"Die Leute, die vorbeikamen, verhöhnten ihn, schüttelten den Kopf und riefen: Ach, du willst den Tempel niederreißen und in drei Tagen wieder aufbauen?",0],[30,"Rette dich selbst und steig herab vom Kreuz!",0],[31,"Ebenso verhöhnten ihn auch die Hohepriester und die Schriftgelehrten und sagten untereinander: Andere hat er gerettet, sich selbst kann er nicht retten.",0],[32,"Der Christus, der König von Israel! Er soll jetzt vom Kreuz herabsteigen, damit wir sehen und glauben. Auch die beiden Männer, die mit ihm zusammen gekreuzigt wurden, beschimpften ihn.",0],[33,"Als die sechste Stunde kam, brach eine Finsternis über das ganze Land herein - bis zur neunten Stunde.",0],[34,"Und in der neunten Stunde schrie Jesus mit lauter Stimme: Eloï, Eloï, lema sabachtani?, das heißt übersetzt: Mein Gott, mein Gott, warum hast du mich verlassen?",0],[35,"Einige von denen, die dabeistanden und es hörten, sagten: Hört, er ruft nach Elija!",0],[36,"Einer lief hin, tauchte einen Schwamm in Essig, steckte ihn auf ein Rohr und gab Jesus zu trinken. Dabei sagte er: Lasst, wir wollen sehen, ob Elija kommt und ihn herabnimmt.",0],[37,"Jesus aber schrie mit lauter Stimme. Dann hauchte er den Geist aus.",0],[38,"Da riss der Vorhang im Tempel in zwei Teile von oben bis unten.",0],[39,"Als der Hauptmann, der Jesus gegenüberstand, ihn auf diese Weise sterben sah, sagte er: Wahrhaftig, dieser Mensch war Gottes Sohn.",0],[40,"Auch einige Frauen sahen von Weitem zu, darunter Maria aus Magdala, Maria, die Mutter von Jakobus dem Kleinen und Joses, sowie Salome;",0],[41,"sie waren Jesus schon in Galiläa nachgefolgt und hatten ihm gedient. Noch viele andere Frauen waren dabei, die mit ihm nach Jerusalem hinaufgezogen waren.",0]]},{"b":"Johannes","r":"Joh 19,18-37","v":[[18,"Dort kreuzigten sie ihn und mit ihm zwei andere, auf jeder Seite einen, in der Mitte aber Jesus.",0],[19,"Pilatus ließ auch eine Tafel anfertigen und oben am Kreuz befestigen; die Inschrift lautete: Jesus von Nazaret, der König der Juden.",0],[20,"Diese Tafel lasen viele Juden, weil der Platz, wo Jesus gekreuzigt wurde, nahe bei der Stadt lag. Die Inschrift war hebräisch, lateinisch und griechisch abgefasst.",0],[21,"Da sagten die Hohepriester der Juden zu Pilatus: Schreib nicht: Der König der Juden, sondern dass er gesagt hat: Ich bin der König der Juden.",0],[22,"Pilatus antwortete: Was ich geschrieben habe, habe ich geschrieben.",0],[23,"Nachdem die Soldaten Jesus gekreuzigt hatten, nahmen sie seine Kleider und machten vier Teile daraus, für jeden Soldaten einen Teil, und dazu das Untergewand. Das Untergewand war aber ohne Naht von oben ganz durchgewoben.",0],[24,"Da sagten sie zueinander: Wir wollen es nicht zerteilen, sondern darum losen, wem es gehören soll. So sollte sich das Schriftwort erfüllen: Sie verteilten meine Kleider unter sich und warfen das Los um mein Gewand. Dies taten die Soldaten.",0],[25,"Bei dem Kreuz Jesu standen seine Mutter und die Schwester seiner Mutter, Maria, die Frau des Klopas, und Maria von Magdala.",0],[26,"Als Jesus die Mutter sah und bei ihr den Jünger, den er liebte, sagte er zur Mutter: Frau, siehe, dein Sohn!",0],[27,"Dann sagte er zu dem Jünger: Siehe, deine Mutter! Und von jener Stunde an nahm sie der Jünger zu sich.",0],[28,"Danach, da Jesus wusste, dass nun alles vollbracht war, sagte er, damit sich die Schrift erfüllte: Mich dürstet.",0],[29,"Ein Gefäß voll Essig stand da. Sie steckten einen Schwamm voll Essig auf einen Ysopzweig und hielten ihn an seinen Mund.",0],[30,"Als Jesus von dem Essig genommen hatte, sprach er: Es ist vollbracht! Und er neigte das Haupt und übergab den Geist.",0],[31,"Weil Rüsttag war und die Körper während des Sabbats nicht am Kreuz bleiben sollten - dieser Sabbat war nämlich ein großer Feiertag -, baten die Juden Pilatus, man möge ihnen die Beine zerschlagen und sie dann abnehmen.",0],[32,"Also kamen die Soldaten und zerschlugen dem ersten die Beine, dann dem andern, der mit ihm gekreuzigt worden war.",0],[33,"Als sie aber zu Jesus kamen und sahen, dass er schon tot war, zerschlugen sie ihm die Beine nicht,",0],[34,"sondern einer der Soldaten stieß mit der Lanze in seine Seite und sogleich floss Blut und Wasser heraus.",0],[35,"Und der es gesehen hat, hat es bezeugt und sein Zeugnis ist wahr. Und er weiß, dass er Wahres sagt, damit auch ihr glaubt.",0],[36,"Denn das ist geschehen, damit sich das Schriftwort erfüllte: Man soll an ihm kein Gebein zerbrechen.",0],[37,"Und ein anderes Schriftwort sagt: Sie werden auf den blicken, den sie durchbohrt haben.",0]]}]}],"gloriosa":[{"t":"Auferstehung","kr":"Lk 24,5-6","k":"Die Frauen erschraken und blickten zu Boden. Die Männer aber sagten zu ihnen: Was sucht ihr den Lebenden bei den Toten? Er ist nicht hier, sondern er ist auferstanden. Erinnert euch an das, was er euch gesagt hat, als er noch in Galiläa war:","bl":[{"b":"Lukas","r":"Lk 24,1-12","v":[[1,"Am ersten Tag der Woche gingen die Frauen mit den wohlriechenden Salben, die sie zubereitet hatten, in aller Frühe zum Grab.",0],[2,"Da sahen sie, dass der Stein vom Grab weggewälzt war;",0],[3,"sie gingen hinein, aber den Leichnam Jesu, des Herrn, fanden sie nicht.",0],[4,"Und es geschah, während sie darüber ratlos waren, siehe, da traten zwei Männer in leuchtenden Gewändern zu ihnen.",0],[5,"Die Frauen erschraken und blickten zu Boden. Die Männer aber sagten zu ihnen: Was sucht ihr den Lebenden bei den Toten?",1],[6,"Er ist nicht hier, sondern er ist auferstanden. Erinnert euch an das, was er euch gesagt hat, als er noch in Galiläa war:",1],[7,"Der Menschensohn muss in die Hände sündiger Menschen ausgeliefert und gekreuzigt werden und am dritten Tag auferstehen.",0],[8,"Da erinnerten sie sich an seine Worte.",0],[9,"Und sie kehrten vom Grab zurück und berichteten das alles den Elf und allen Übrigen.",0],[10,"Es waren Maria von Magdala, Johanna und Maria, die Mutter des Jakobus, und die übrigen Frauen mit ihnen. Sie erzählten es den Aposteln.",0],[11,"Doch die Apostel hielten diese Reden für Geschwätz und glaubten ihnen nicht.",0],[12,"Petrus aber stand auf und lief zum Grab. Er beugte sich vor, sah aber nur die Leinenbinden. Dann ging er nach Hause, voll Verwunderung über das, was geschehen war.",0]]},{"b":"Matthäus","r":"Mt 28,1-10","v":[[1,"Nach dem Sabbat, beim Anbruch des ersten Tages der Woche, kamen Maria aus Magdala und die andere Maria, um nach dem Grab zu sehen.",0],[2,"Und siehe, es geschah ein gewaltiges Erdbeben; denn ein Engel des Herrn kam vom Himmel herab, trat an das Grab, wälzte den Stein weg und setzte sich darauf.",0],[3,"Sein Aussehen war wie ein Blitz und sein Gewand weiß wie Schnee.",0],[4,"Aus Furcht vor ihm erbebten die Wächter und waren wie tot.",0],[5,"Der Engel aber sagte zu den Frauen: Fürchtet euch nicht! Ich weiß, ihr sucht Jesus, den Gekreuzigten.",0],[6,"Er ist nicht hier; denn er ist auferstanden, wie er gesagt hat. Kommt her und seht euch den Ort an, wo er lag!",0],[7,"Dann geht schnell zu seinen Jüngern und sagt ihnen: Er ist von den Toten auferstanden und siehe, er geht euch voraus nach Galiläa, dort werdet ihr ihn sehen. Siehe, ich habe es euch gesagt.",0],[8,"Sogleich verließen sie das Grab voll Furcht und großer Freude und sie eilten zu seinen Jüngern, um ihnen die Botschaft zu verkünden.",0],[9,"Und siehe, Jesus kam ihnen entgegen und sagte: Seid gegrüßt! Sie gingen auf ihn zu, warfen sich vor ihm nieder und umfassten seine Füße.",0],[10,"Da sagte Jesus zu ihnen: Fürchtet euch nicht! Geht und sagt meinen Brüdern, sie sollen nach Galiläa gehen und dort werden sie mich sehen.",0]]},{"b":"Markus","r":"Mk 16,1-8","v":[[1,"Als der Sabbat vorüber war, kauften Maria aus Magdala, Maria, die Mutter des Jakobus, und Salome wohlriechende Öle, um damit zum Grab zu gehen und Jesus zu salben.",0],[2,"Am ersten Tag der Woche kamen sie in aller Frühe zum Grab, als eben die Sonne aufging.",0],[3,"Sie sagten zueinander: Wer könnte uns den Stein vom Eingang des Grabes wegwälzen?",0],[4,"Doch als sie hinblickten, sahen sie, dass der Stein schon weggewälzt war; er war sehr groß.",0],[5,"Sie gingen in das Grab hinein und sahen auf der rechten Seite einen jungen Mann sitzen, der mit einem weißen Gewand bekleidet war; da erschraken sie sehr.",0],[6,"Er aber sagte zu ihnen: Erschreckt nicht! Ihr sucht Jesus von Nazaret, den Gekreuzigten. Er ist auferstanden; er ist nicht hier. Seht, da ist die Stelle, wohin man ihn gelegt hat.",0],[7,"Nun aber geht und sagt seinen Jüngern und dem Petrus: Er geht euch voraus nach Galiläa; dort werdet ihr ihn sehen, wie er es euch gesagt hat.",0],[8,"Da verließen sie das Grab und flohen; denn Schrecken und Entsetzen hatte sie gepackt. Und sie sagten niemandem etwas davon; denn sie fürchteten sich.",0]]},{"b":"Johannes","r":"Joh 20,1-18","v":[[1,"Am ersten Tag der Woche kam Maria von Magdala frühmorgens, als es noch dunkel war, zum Grab und sah, dass der Stein vom Grab weggenommen war.",0],[2,"Da lief sie schnell zu Simon Petrus und dem anderen Jünger, den Jesus liebte, und sagte zu ihnen: Sie haben den Herrn aus dem Grab weggenommen und wir wissen nicht, wohin sie ihn gelegt haben.",0],[3,"Da gingen Petrus und der andere Jünger hinaus und kamen zum Grab;",0],[4,"sie liefen beide zusammen, aber weil der andere Jünger schneller war als Petrus, kam er als Erster ans Grab.",0],[5,"Er beugte sich vor und sah die Leinenbinden liegen, ging jedoch nicht hinein.",0],[6,"Da kam auch Simon Petrus, der ihm gefolgt war, und ging in das Grab hinein. Er sah die Leinenbinden liegen",0],[7,"und das Schweißtuch, das auf dem Haupt Jesu gelegen hatte; es lag aber nicht bei den Leinenbinden, sondern zusammengebunden daneben an einer besonderen Stelle.",0],[8,"Da ging auch der andere Jünger, der als Erster an das Grab gekommen war, hinein; er sah und glaubte.",0],[9,"Denn sie hatten noch nicht die Schrift verstanden, dass er von den Toten auferstehen müsse.",0],[10,"Dann kehrten die Jünger wieder nach Hause zurück.",0],[11,"Maria aber stand draußen vor dem Grab und weinte. Während sie weinte, beugte sie sich in die Grabkammer hinein.",0],[12,"Da sah sie zwei Engel in weißen Gewändern sitzen, den einen dort, wo der Kopf, den anderen dort, wo die Füße des Leichnams Jesu gelegen hatten.",0],[13,"Diese sagten zu ihr: Frau, warum weinst du? Sie antwortete ihnen: Sie haben meinen Herrn weggenommen und ich weiß nicht, wohin sie ihn gelegt haben.",0],[14,"Als sie das gesagt hatte, wandte sie sich um und sah Jesus dastehen, wusste aber nicht, dass es Jesus war.",0],[15,"Jesus sagte zu ihr: Frau, warum weinst du? Wen suchst du? Sie meinte, es sei der Gärtner, und sagte zu ihm: Herr, wenn du ihn weggebracht hast, sag mir, wohin du ihn gelegt hast! Dann will ich ihn holen.",0],[16,"Jesus sagte zu ihr: Maria! Da wandte sie sich um und sagte auf Hebräisch zu ihm: Rabbuni!, das heißt: Meister.",0],[17,"Jesus sagte zu ihr: Halte mich nicht fest; denn ich bin noch nicht zum Vater hinaufgegangen. Geh aber zu meinen Brüdern und sag ihnen: Ich gehe hinauf zu meinem Vater und eurem Vater, zu meinem Gott und eurem Gott.",0],[18,"Maria von Magdala kam zu den Jüngern und verkündete ihnen: Ich habe den Herrn gesehen. Und sie berichtete, was er ihr gesagt hatte.",0]]}]},{"t":"Himmelfahrt","kr":"Apg 1,9","k":"Als er das gesagt hatte, wurde er vor ihren Augen emporgehoben und eine Wolke nahm ihn auf und entzog ihn ihren Blicken.","bl":[{"b":"Apostelgeschichte","r":"Apg 1,6-11","v":[[6,"Als sie nun beisammen waren, fragten sie ihn: Herr, stellst du in dieser Zeit das Reich für Israel wieder her?",0],[7,"Er sagte zu ihnen: Euch steht es nicht zu, Zeiten und Fristen zu erfahren, die der Vater in seiner Macht festgesetzt hat.",0],[8,"Aber ihr werdet Kraft empfangen, wenn der Heilige Geist auf euch herabkommen wird; und ihr werdet meine Zeugen sein in Jerusalem und in ganz Judäa und Samarien und bis an die Grenzen der Erde.",0],[9,"Als er das gesagt hatte, wurde er vor ihren Augen emporgehoben und eine Wolke nahm ihn auf und entzog ihn ihren Blicken.",1],[10,"Während sie unverwandt ihm nach zum Himmel emporschauten, siehe, da standen zwei Männer in weißen Gewändern bei ihnen",0],[11,"und sagten: Ihr Männer von Galiläa, was steht ihr da und schaut zum Himmel empor? Dieser Jesus, der von euch fort in den Himmel aufgenommen wurde, wird ebenso wiederkommen, wie ihr ihn habt zum Himmel hingehen sehen.",0]]},{"b":"Markus","r":"Mk 16,19-20","v":[[19,"Nachdem Jesus, der Herr, dies zu ihnen gesagt hatte, wurde er in den Himmel aufgenommen und setzte sich zur Rechten Gottes.",0],[20,"Sie aber zogen aus und verkündeten überall. Der Herr stand ihnen bei und bekräftigte das Wort durch die Zeichen, die es begleiteten.",0]]},{"b":"Lukas","r":"Lk 24,50-53","v":[[50,"Dann führte er sie hinaus in die Nähe von Betanien. Dort erhob er seine Hände und segnete sie.",0],[51,"Und es geschah, während er sie segnete, verließ er sie und wurde zum Himmel emporgehoben.",0],[52,"Sie aber fielen vor ihm nieder. Dann kehrten sie in großer Freude nach Jerusalem zurück.",0],[53,"Und sie waren immer im Tempel und priesen Gott.",0]]}]},{"t":"Sendung des Heiligen Geistes","kr":"Apg 2,4","k":"Und alle wurden vom Heiligen Geist erfüllt und begannen, in anderen Sprachen zu reden, wie es der Geist ihnen eingab.","bl":[{"b":"Apostelgeschichte","r":"Apg 2,1-13","v":[[1,"Als der Tag des Pfingstfestes gekommen war, waren alle zusammen am selben Ort.",0],[2,"Da kam plötzlich vom Himmel her ein Brausen, wie wenn ein heftiger Sturm daherfährt, und erfüllte das ganze Haus, in dem sie saßen.",0],[3,"Und es erschienen ihnen Zungen wie von Feuer, die sich verteilten; auf jeden von ihnen ließ sich eine nieder.",0],[4,"Und alle wurden vom Heiligen Geist erfüllt und begannen, in anderen Sprachen zu reden, wie es der Geist ihnen eingab.",1],[5,"In Jerusalem aber wohnten Juden, fromme Männer aus allen Völkern unter dem Himmel.",0],[6,"Als sich das Getöse erhob, strömte die Menge zusammen und war ganz bestürzt; denn jeder hörte sie in seiner Sprache reden.",0],[7,"Sie waren fassungslos vor Staunen und sagten: Seht! Sind das nicht alles Galiläer, die hier reden?",0],[8,"Wieso kann sie jeder von uns in seiner Muttersprache hören:",0],[9,"Parther, Meder und Elamiter, Bewohner von Mesopotamien, Judäa und Kappadokien, von Pontus und der Provinz Asien,",0],[10,"von Phrygien und Pamphylien, von Ägypten und dem Gebiet Libyens nach Kyrene hin, auch die Römer, die sich hier aufhalten,",0],[11,"Juden und Proselyten, Kreter und Araber - wir hören sie in unseren Sprachen Gottes große Taten verkünden.",0],[12,"Alle gerieten außer sich und waren ratlos. Die einen sagten zueinander: Was hat das zu bedeuten?",0],[13,"Andere aber spotteten: Sie sind vom süßen Wein betrunken.",0]]},{"b":"Johannes","r":"Joh 20,19-23","v":[[19,"Am Abend dieses ersten Tages der Woche, als die Jünger aus Furcht vor den Juden bei verschlossenen Türen beisammen waren, kam Jesus, trat in ihre Mitte und sagte zu ihnen: Friede sei mit euch!",0],[20,"Nach diesen Worten zeigte er ihnen seine Hände und seine Seite. Da freuten sich die Jünger, als sie den Herrn sahen.",0],[21,"Jesus sagte noch einmal zu ihnen: Friede sei mit euch! Wie mich der Vater gesandt hat, so sende ich euch.",0],[22,"Nachdem er das gesagt hatte, hauchte er sie an und sagte zu ihnen: Empfangt den Heiligen Geist!",0],[23,"Denen ihr die Sünden erlasst, denen sind sie erlassen; denen ihr sie behaltet, sind sie behalten.",0]]}]},{"t":"Aufnahme Mariens in den Himmel","kr":"Lk 1,48","k":"Denn auf die Niedrigkeit seiner Magd hat er geschaut.\nSiehe, von nun an preisen mich selig alle Geschlechter.","bl":[{"b":"Lukas","r":"Lk 1,46-55","v":[[46,"Da sagte Maria: Meine Seele preist die Größe des Herrn",0],[47,"und mein Geist jubelt über Gott, meinen Retter.",0],[48,"Denn auf die Niedrigkeit seiner Magd hat er geschaut.\nSiehe, von nun an preisen mich selig alle Geschlechter.",1],[49,"Denn der Mächtige hat Großes an mir getan\nund sein Name ist heilig.",0],[50,"Er erbarmt sich von Geschlecht zu Geschlecht\nüber alle, die ihn fürchten.",0],[51,"Er vollbringt mit seinem Arm machtvolle Taten:\nEr zerstreut, die im Herzen voll Hochmut sind;",0],[52,"er stürzt die Mächtigen vom Thron\nund erhöht die Niedrigen.",0],[53,"Die Hungernden beschenkt er mit seinen Gaben\nund lässt die Reichen leer ausgehen.",0],[54,"Er nimmt sich seines Knechtes Israel an\nund denkt an sein Erbarmen,",0],[55,"das er unsern Vätern verheißen hat,\nAbraham und seinen Nachkommen auf ewig.",0]]},{"b":"1. Korintherbrief","r":"1 Kor 15,20-26","v":[[20,"Nun aber ist Christus von den Toten auferweckt worden als der Erste der Entschlafenen.",0],[21,"Da nämlich durch einen Menschen der Tod gekommen ist, kommt durch einen Menschen auch die Auferstehung der Toten.",0],[22,"Denn wie in Adam alle sterben, so werden in Christus alle lebendig gemacht werden.",0],[23,"Es gibt aber eine bestimmte Reihenfolge: Erster ist Christus; dann folgen, wenn Christus kommt, alle, die zu ihm gehören.",0],[24,"Danach kommt das Ende, wenn er jede Macht, Gewalt und Kraft entmachtet hat und seine Herrschaft Gott, dem Vater, übergibt.",0],[25,"Denn er muss herrschen, bis Gott ihm alle Feinde unter seine Füße gelegt hat.",0],[26,"Der letzte Feind, der entmachtet wird, ist der Tod.",0]]}]},{"t":"Krönung Mariens","kr":"Offb 12,1","k":"Dann erschien ein großes Zeichen am Himmel: eine Frau, mit der Sonne bekleidet; der Mond war unter ihren Füßen und ein Kranz von zwölf Sternen auf ihrem Haupt.","bl":[{"b":"Offenbarung","r":"Offb 12,1-6","v":[[1,"Dann erschien ein großes Zeichen am Himmel: eine Frau, mit der Sonne bekleidet; der Mond war unter ihren Füßen und ein Kranz von zwölf Sternen auf ihrem Haupt.",1],[2,"Sie war schwanger und schrie vor Schmerz in ihren Geburtswehen.",0],[3,"Ein anderes Zeichen erschien am Himmel und siehe, ein Drache, groß und feuerrot, mit sieben Köpfen und zehn Hörnern und mit sieben Diademen auf seinen Köpfen.",0],[4,"Sein Schwanz fegte ein Drittel der Sterne vom Himmel und warf sie auf die Erde herab. Der Drache stand vor der Frau, die gebären sollte; er wollte ihr Kind verschlingen, sobald es geboren war.",0],[5,"Und sie gebar ein Kind, einen Sohn, der alle Völker mit eisernem Zepter weiden wird. Und ihr Kind wurde zu Gott und zu seinem Thron entrückt.",0],[6,"Die Frau aber floh in die Wüste, wo Gott ihr einen Zufluchtsort geschaffen hatte; dort wird man sie mit Nahrung versorgen, zwölfhundertsechzig Tage lang.",0]]}]}]};
// Blatt mit dem ganzen Bibelabschnitt und den Parallelen (Gebet und Startseite)
function bibelBlatt(self, S, c) {
  var bs = S.bibel;
  if (!bs || !BIBELTEXT[bs.set] || !BIBELTEXT[bs.set][bs.dec]) return { open: false };
  var item = BIBELTEXT[bs.set][bs.dec], tab = Math.min(bs.tab || 0, item.bl.length - 1), bl = item.bl[tab];
  return {
    open: true, title: item.t, ref: bl.r, book: bl.b,
    hasTabs: item.bl.length > 1,
    tabs: item.bl.map(function (b, i) {
      var on = i === tab;
      return { label: b.b, pressed: on ? 'true' : 'false', bg: on ? c.ink : c.card, fg: on ? c.paper : c.ink, border: on ? c.ink : c.rule,
        pick: function () { self.setState({ bibel: { set: bs.set, dec: bs.dec, tab: i } }); try { var el = document.querySelector('[data-bibel-text]'); if (el) el.scrollTop = 0; } catch (e) {} } };
    }),
    verses: bl.v.map(function (v) { return { n: v[0], t: v[1], bg: v[2] ? c.rule2 : 'transparent' }; }),
    close: function () { RK_NAV.closeOverlay(); self.setState({ bibel: null }); }
  };
}

// BIBELTEXT:end

class Component extends DCLogic {
  renderVals() {
    var S = this.state || {};
    var P = this.props;
    // Perlenzähler: Standard an, über die Einstellungen der Startseite abschaltbar
    var perlenOn = !(P.perlen === false || P.perlen === 'false');
    var self = this;
    // Sprache: DE, LA oder LA+ (Latein mit Aussprachehilfe); Startwert von der Startseite
    var initSel = (P.sprache === 'la') ? ((P.aussprache && P.aussprache !== 'aus') ? 'la+' : 'la') : 'de';
    var langSel = S.lang || initSel;
    var lang = langSel === 'de' ? 'de' : 'la';
    var pronStyleP = (P.aussprache && P.aussprache !== 'aus') ? P.aussprache : (P.ausspracheStil ?? 'ro');
    var mode = P.modus ?? 'anf';
    var pronMode = langSel === 'la+' ? pronStyleP : 'aus';
    // Erscheinungsbild wie auf der Startseite (wird von dort übergeben)
    var themePref = P.erscheinungsbild ?? 'hell';
    var sysDark = false;
    try { sysDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) {}
    var dark = themePref === 'dunkel' || (themePref === 'system' && sysDark);
    var litOn = P.liturgischeFarbe === true || P.liturgischeFarbe === 'true';
    var LIT = { jahreskreis: 'gruen', weihnachtszeit: 'weiss', osterzeit: 'weiss', advent: 'violett', fastenzeit: 'violett', triduum: 'rot' };
    var ACCENTS = { rot: ['#9E2A20', '#9E2A20', '#E8907F', '#A8352A'], gruen: ['#2E6B3C', '#2E6B3C', '#86C495', '#2F6D3D'], weiss: ['#85631A', '#85631A', '#D9B866', '#7A5B16'], violett: ['#5E3A78', '#5E3A78', '#C2A5DB', '#6A4386'] };
    var AC = ACCENTS[litOn ? (LIT[P.season ?? 'jahreskreis'] || 'gruen') : 'rot'];
    var c = dark
      ? { paper: '#171512', card: '#221F1B', ink: '#EDE7DC', muted: '#A9A194', rule: '#3B362F', rule2: '#2E2A25', accentText: AC[2], accentFill: AC[3] }
      : { paper: '#F8F6F1', card: '#FFFFFF', ink: '#1D1B18', muted: '#5E5850', rule: '#DDD6CA', rule2: '#EAE4DA', accentText: AC[0], accentFill: AC[1] };
    var hasClose = typeof P.onClose === 'function';
    // Beim Blättern den Textbereich wieder nach oben setzen
    var toTop = function () { try { var el = document.querySelector('[data-gebet-main]'); if (el) el.scrollTop = 0; var eb = document.querySelector('[data-gebet-body]'); if (eb) eb.scrollTop = 0; } catch (e) {} };

    var now = new Date();
    var todayKey = ['gloriosa', 'gaudiosa', 'dolorosa', 'gloriosa', 'luminosa', 'dolorosa', 'gaudiosa'][now.getDay()];
    var m = (P.geheimnis && P.geheimnis !== 'heute') ? P.geheimnis : todayKey;
    var doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var today = now.getFullYear() + '-' + p2(now.getMonth() + 1) + '-' + p2(now.getDate());
    // Gebetsstand: wird beim Schließen bis Mitternacht gemerkt (nur im echten Gebet, nicht auf den Beispielseiten)
    var STORE = 'rosenkranz.v1.Gebetsstand';
    var keep = hasClose && P.startSchritt === undefined;
    var saved = null;
    if (keep && !this.__checked) {
      this.__checked = true;
      try { saved = JSON.parse(window.localStorage.getItem(STORE) || 'null'); } catch (e) {}
      if (!(saved && saved.datum === today && saved.m === m && !saved.last)) saved = null;
      if (saved) { this.__m = saved.m; this.__doy = saved.doy; }
    }
    // Solange das Gebet offen ist, bleibt alles fest: um Mitternacht wechseln sonst Geheimnis und Bilder mitten im Rosenkranz
    if (!this.__m) { this.__m = m; this.__doy = doy; }
    m = this.__m; doy = this.__doy;

    var onOff = function (v, d) { return v === undefined || v === null || v === '' ? d : !(v === false || v === 'false'); };
    var steps = buildSteps(m, mode, { fatima: onOff(P.fatima, true), salve: onOff(P.salve, true), michael: onOff(P.michael, false) });
    var betr = mode === 'betr';
    var N = steps.length;
    var startIdx = Math.min(Math.max(+(P.startSchritt ?? 0), 0), N - 1);
    if (saved) {
      // Gespeicherten Schritt wiederfinden, auch wenn der Modus inzwischen ein anderer ist
      var sg = saved.sig || {}, found = -1;
      for (var q = 0; q < N && found < 0; q++) if (steps[q].part === sg.part && steps[q].dec === sg.dec && steps[q].key === sg.key && steps[q].open === sg.open) found = q;
      if (found < 0 && sg.part === 'dec') for (var q2 = 0; q2 < N && found < 0; q2++) if (steps[q2].dec === sg.dec) found = q2;
      if (found < 0) found = sg.part === 'close' ? N - 1 : 0;
      var restore = { step: found };
      if (saved.counts && (saved.mode === mode || (saved.mode !== 'betr' && mode !== 'betr'))) restore.counts = saved.counts;
      if (saved.vars) restore.vars = saved.vars;
      S = this.state = Object.assign({}, S, restore);
    }
    var i = S.step !== undefined ? S.step : startIdx;
    var s = steps[i];
    var la = lang === 'la';
    // Einschübe im lateinischen Ave (Schalter in den Einstellungen, Standard aus)
    var laIns = la && (P.einschubLatein === true || P.einschubLatein === 'true');

    // Zähler für die Ave Maria eines Schritts
    var counts = S.counts || {};
    var cnt = counts[i] !== undefined ? counts[i] : ((i === startIdx && P.startZahl) ? Math.min(+P.startZahl, s.beads || 0) : 0);
    var setCount = function (v) { var u = {}; for (var k in counts) u[k] = counts[k]; u[i] = v; self.setState({ counts: u }); };

    // Bildauswahl je Gesätz (Standard wechselt täglich)
    var vars = S.vars || {};
    var vIdx = (s.part === 'dec' && vars[s.dec] !== undefined) ? vars[s.dec] : doy % 3;
    var variant = ['a', 'b', 'c'][vIdx];

    var mk = function (raw, em) {
      var showP = la && pronMode !== 'aus';
      return { text: la ? plain(raw) : raw, hasPron: showP, pron: showP ? pron(raw, pronMode) : '', color: em ? c.accentText : c.ink, weight: em ? '500' : '400', isLabel: false, isText: true, label: '' };
    };
    var lines = [];
    var mystLine = '', refLine = '';
    if (s.part === 'dec') {
      mystLine = la ? plain(laIns ? 'Iésus, ' + DEC_LA[m][s.dec] : MYST_LA[m][s.dec]) : 'Jesus, ' + DEC_DE[m][s.dec];
      refLine = NAME_DE[m][s.dec] + ' · ' + REF[m][s.dec];
    }
    if (s.key === 'ansage') {
      lines = la
        ? [mk(ORD.la[s.dec] + ' mystérium ' + ADJ[m][1] + ':', false), mk(MYST_LA[m][s.dec], true)]
        : [mk('Das ' + ORD.de[s.dec] + ' ' + ADJ[m][0] + ' Geheimnis:', false), mk('Jesus, ' + DEC_DE[m][s.dec] + '.', true)];
    } else if (s.key === 'ave') {
      var aveA = TX.aveA[lang].slice();
      if (laIns) aveA[aveA.length - 1] = aveA[aveA.length - 1].replace(/\.$/, ',');
      var A = aveA.map(function (l) { return mk(l, false); });
      var B = TX.aveB[lang].map(function (l) { return mk(l, false); });
      if (s.part === 'open') {
        var oi = s.open;
        // Latein: schlichtes Ave; vor dem ersten steht die Meinung (nach prayinglatin.com)
        if (!la) A.push(mk(OPEN_INS.de[oi], true));
        else if (laIns) A.push(mk(OPEN_INS.la[oi], true));
        else if (oi === 0) A.unshift(mk(OPEN_INS.laIntro, true));
      } else if (!la) {
        A.push(mk('Jesus, ' + DEC_DE[m][s.dec] + '.', true));
      } else if (laIns) {
        A.push(mk(DEC_LA[m][s.dec] + '.', true));
      }
      lines = A.concat(B);
      var aveSplit = A.length;
    } else if (s.key === 'betr-open') {
      mystLine = la ? 'Signum Crucis, Credo, Pater Noster, tria Ave Maria, Gloria Patri' : 'Kreuzzeichen, Glaubensbekenntnis, Vaterunser, drei Ave Maria für Glaube, Hoffnung und Liebe, Ehre sei dem Vater';
      lines = [mk(la ? 'Credo' : 'Glaubensbekenntnis', true)].concat(TX.credo[lang].map(function (l) { return mk(l, false); }));
    } else if (s.key === 'betr-close') {
      mystLine = la ? 'Post quintum mysterium' : 'Nach dem fünften Geheimnis';
      lines = [];
      if (onOff(P.salve, true)) lines = lines.concat([mk('Salve Regina', true)], TX.salve[lang].map(function (l) { return mk(l, false); }));
      if (onOff(P.michael, false)) lines = lines.concat([mk(la ? 'Sancte Michael' : 'Gebet zum Hl. Michael', true)], TX.michael[lang].map(function (l) { return mk(l, false); }));
    } else if (TX[s.key]) {
      lines = TX[s.key][lang].map(function (l) { return mk(l, false); });
    }

    // Vorbeten: Gebete in Vorbeter und Antwort aller teilen (nicht in der Betrachtung)
    var vorbeten = (P.vorbeten === true || P.vorbeten === 'true') && !betr && lines.length > 0;
    if (vorbeten) {
      var cut = -1;
      if (s.key === 'ave') cut = aveSplit;
      else if (s.key === 'pater') cut = 5;
      else if (s.key === 'gloria') cut = 3;
      var lab = function (t) { return { text: t, label: t, isLabel: true, isText: false, hasPron: false, pron: '', color: c.muted, weight: '600' }; };
      if (s.key === 'ansage') lines = [lab('Vorbeter')].concat(lines);
      else if (cut > 0) lines = [lab('Vorbeter')].concat(lines.slice(0, cut), [lab('Alle')], lines.slice(cut));
      else lines = [lab('Alle')].concat(lines);
    }
    var firstLab = true;
    lines.forEach(function (l) { if (l.isLabel) { l.labelMargin = firstLab ? '0 0 2px' : '12px 0 2px'; firstLab = false; } });

    // Lange Gebete (Credo, Salve Regina, Michaelsgebet) als Fließtext, damit man sie auf einen Blick lesen kann.
    // Mit Aussprachehilfe bleiben sie zeilenweise, weil die Umschrift unter jeder Zeile steht.
    var totalChars = lines.reduce(function (n, l) { return n + l.text.length; }, 0);
    var longText = totalChars > 320;
    var flow = longText && !(la && pronMode !== 'aus') && !betr;
    var beginner = mode === 'anf';
    // Gebetstext immer sichtbar; wer ohne Text beten will, nimmt den Modus Betrachtung
    var showText = true;
    // Fortgeschritten: beim Ave nur Gebetsname und Einschub, der Wortlaut ist bekannt
    var aveShort = mode === 'fort' && s.key === 'ave';
    if (aveShort && s.part === 'open') mystLine = la ? (laIns ? plain('Iésus, ' + OPEN_INS.la[s.open]) : (s.open === 0 ? plain(OPEN_INS.laIntro) : '')) : OPEN_INS.de[s.open];
    if (aveShort) showText = false;
    var mystRaw = '';
    if (la && s.part === 'dec') mystRaw = laIns ? 'Iésus, ' + DEC_LA[m][s.dec] : MYST_LA[m][s.dec];
    if (la && aveShort && s.part === 'open') mystRaw = laIns ? 'Iésus, ' + OPEN_INS.la[s.open] : (s.open === 0 ? OPEN_INS.laIntro : '');
    var mystPron = (mystRaw && pronMode !== 'aus') ? pron(mystRaw, pronMode) : '';
    var section = s.part === 'open' ? 'Eröffnung' : (s.part === 'close' ? 'Abschluss' : (s.dec + 1) + '. Gesätz · ' + NAME_DE[m][s.dec]);
    var setTitle = { gaudiosa: 'Die freudenreichen Geheimnisse', luminosa: 'Die lichtreichen Geheimnisse', dolorosa: 'Die schmerzhaften Geheimnisse', gloriosa: 'Die glorreichen Geheimnisse' }[m];
    var key = s.part === 'dec' ? GRP[m] + '-' + (s.dec + 1) + '-' + variant : '';
    var kicker = la ? s.la : s.de;
    if (betr && s.key === 'betr') kicker = (s.dec + 1) + '. ' + kicker;
    if (s.key === 'ave' && s.part === 'open') kicker += ' · ' + OPEN_VIRT[s.open];

    // Rosenkranzkette: Kreuz, große Perle, drei kleine, Medaille, fünf Gesätze, Abschluss
    var chainEls = [];
    var pushEl = function (kind, tag) { chainEls.push({ kind: kind, tag: tag }); };
    pushEl('cross', 'kreuz'); pushEl('big', 'o-pater');
    for (var co = 0; co < 3; co++) pushEl('small', 'o-ave-' + co);
    pushEl('medal', 'o-end');
    for (var cd = 0; cd < 5; cd++) {
      pushEl('big', 'd' + cd + '-pater');
      for (var cb = 0; cb < 10; cb++) pushEl('small', 'd' + cd + '-ave-' + cb);
      pushEl('link', 'd' + cd + '-end');
    }
    pushEl('medal', 'close');
    var tagIdx = function (t) { for (var q = 0; q < chainEls.length; q++) if (chainEls[q].tag === t) return q; return 0; };
    var curK, groupFrom = -1, groupTo = -1;
    if (s.key === 'betr-open') {
      curK = tagIdx('kreuz'); groupFrom = 0; groupTo = tagIdx('o-end');
    } else if (s.part === 'open') {
      curK = tagIdx(s.key === 'kreuz' || s.key === 'credo' ? 'kreuz' : s.key === 'pater' ? 'o-pater' : s.key === 'ave' ? 'o-ave-' + s.open : 'o-end');
    } else if (s.part === 'close') {
      curK = tagIdx('close');
    } else if (s.key === 'ave' || s.key === 'betr') {
      var first = tagIdx('d' + s.dec + '-ave-0');
      if (perlenOn) curK = first + Math.min(cnt, 9);
      else { curK = first; groupFrom = first; groupTo = first + 9; }
      if (s.key === 'betr' && !perlenOn) { curK = tagIdx('d' + s.dec + '-pater'); groupFrom = curK; groupTo = curK + 10; }
    } else {
      curK = tagIdx(s.key === 'gloria' || s.key === 'fatima' ? 'd' + s.dec + '-end' : 'd' + s.dec + '-pater');
    }
    var chain = chainEls.map(function (el, q) {
      var inGroup = q >= groupFrom && q <= groupTo && groupFrom >= 0;
      var isCur = q === curK && groupFrom < 0;
      var counted = (s.key === 'ave' || s.key === 'betr') && perlenOn && q >= tagIdx('d' + s.dec + '-ave-0') && q < tagIdx('d' + s.dec + '-ave-0') + cnt;
      var done = q < curK || counted || (inGroup && q - groupFrom < cnt);
      var col = isCur || done || inGroup ? c.accentFill : c.rule;
      el.st = isCur ? 'cur' : (done ? 'done' : (inGroup ? 'group' : 'todo'));
      var dims = { cross: ['min(8px, 2.2vw)', '10px'], big: ['min(7px, 1.9vw)', 'min(7px, 1.9vw)'], small: ['min(4px, 1.1vw)', 'min(4px, 1.1vw)'],
        medal: ['min(6px, 1.6vw)', 'min(6px, 1.6vw)'], link: ['min(5px, 1.3vw)', '2px'] }[el.kind];
      var extra = '';
      if (el.kind === 'cross') extra = 'background: linear-gradient(' + col + ', ' + col + ') center / 2px 100% no-repeat, linear-gradient(' + col + ', ' + col + ') center 30% / 100% 2px no-repeat;';
      if (el.kind === 'medal') extra = 'transform: rotate(45deg);';
      if (!done && !isCur && !inGroup && el.kind !== 'cross') extra += ' box-shadow: inset 0 0 0 1px ' + c.rule + '; background: ' + c.paper + ';';
      if (isCur && el.kind !== 'cross') extra += ' z-index: 1;';
      return { w: dims[0], h: dims[1], r: el.kind === 'small' || el.kind === 'big' ? '50%' : (el.kind === 'link' ? '1px' : '1px'),
        bg: el.kind === 'cross' ? 'transparent' : col, ring: c.accentFill + '4D', cls: isCur ? (el.kind === 'cross' ? 'rk-x' : 'rk-cur') : '', extra: extra };
    });

    // Rosenkranz als Bild oben: zeigt, an welcher Perle man gerade ist
    var kb = P.kranzbild ?? 'auto';
    var showKranz = !betr && s.key !== 'ansage' && (kb === 'rosenkranz' || (kb === 'auto' && mode === 'anf'));
    var kranz = [], kranzCross = c.ink;
    if (showKranz) {
      var KP = { kreuz: [50, 132, 'cross'], 'o-pater': [50, 121.5, 'big'], 'o-end': [50, 103.8, 'mark'], 'd0-pater': [50, 99, 'big'], close: [50, 92.4, 'medal'] };
      for (var ko = 0; ko < 3; ko++) KP['o-ave-' + ko] = [50, 116 - ko * 4.4, 'small'];
      var seq = [];
      for (var kd = 0; kd < 5; kd++) { if (kd > 0) seq.push('d' + kd + '-pater'); for (var ka = 0; ka < 10; ka++) seq.push('d' + kd + '-ave-' + ka); }
      var tOf = function (j) { return (j + 1.5) / (seq.length - 1 + 3); };
      var onRing = function (t) { var th = (90 - 360 * t) * Math.PI / 180; return [50 + 40 * Math.cos(th), 50 + 40 * Math.sin(th)]; };
      seq.forEach(function (t, j) { var pt = onRing(tOf(j)); KP[t] = [pt[0], pt[1], t.indexOf('pater') > 0 ? 'big' : 'small']; });
      for (var ke = 0; ke < 5; ke++) { var lj = seq.indexOf('d' + ke + '-ave-9'); var pe = onRing(ke < 4 ? (tOf(lj) + tOf(lj + 1)) / 2 : (tOf(lj) + 1) / 2); KP['d' + ke + '-end'] = [pe[0], pe[1], 'mark']; }
      var SZ = { small: 3.8, big: 5.8, medal: 5.8, mark: 3.2 };
      chainEls.forEach(function (el) {
        var pos = KP[el.tag]; if (!pos) return;
        var kind = pos[2], st = el.st;
        if (kind === 'cross') { kranzCross = st === 'cur' ? c.accentFill : c.ink; return; }
        if (kind === 'mark' && st !== 'cur') return;
        var d = SZ[kind], big = kind === 'big' || kind === 'medal';
        var bg = st === 'cur' || st === 'group' ? c.accentFill : (big ? c.accentFill : c.ink);
        var op = st === 'cur' || st === 'done' ? '1' : (st === 'group' ? '0.75' : (big ? '0.4' : '0.28'));
        kranz.push({ l: (pos[0] - d / 2) + '%', t: ((pos[1] - d / 2) / 140 * 100) + '%', w: d + '%',
          r: kind === 'medal' ? '30%' : '50%', bg: kind === 'mark' ? 'transparent' : bg, op: op,
          extra: kind === 'mark' ? 'border: 2px solid ' + c.accentFill + ';' : '',
          cls: st === 'cur' ? 'rk-cur' : '', ring: c.accentFill + '55' });
      });
    }
    var kranzCaption = s.part === 'open' ? 'Eröffnung · ' + s.de : s.part === 'close' ? 'Abschluss · ' + s.de
      : (s.dec + 1) + '. Gesätz · ' + (s.key === 'ave' && perlenOn ? Math.min(cnt + 1, 10) + '. ' : '') + s.de;

    var beadsArr = [];
    if (s.beads) for (var b = 0; b < s.beads; b++) beadsArr.push({ fill: b < cnt ? c.accentText : 'transparent' });
    var full = !!s.beads && cnt >= s.beads;

    // Stand merken (Datum des letzten Schritts, damit er bis Mitternacht gilt)
    if (keep) {
      var where = s.part === 'open' ? 'Eröffnung · ' + s.de : s.part === 'close' ? 'Abschluss · ' + s.de
        : (s.dec + 1) + '. Gesätz' + (betr ? '' : ' · ' + s.de + (s.beads && cnt ? ' (' + cnt + ' von ' + s.beads + ')' : ''));
      try {
        window.localStorage.setItem(STORE, JSON.stringify({ datum: today, m: m, doy: doy, mode: mode, step: i, last: i === N - 1,
          sig: { part: s.part, dec: s.dec, key: s.key, open: s.open }, counts: S.counts || {}, vars: S.vars || {}, where: where }));
      } catch (e) {}
    }
    return {
      c: c,
      section: section,
      langLabel: langSel === 'la+' ? 'LA+' : (la ? 'LA' : 'DE'),
      toggleLang: function () { self.setState({ lang: { de: 'la', la: 'la+', 'la+': 'de' }[langSel] }); },
      progress: Math.round((i + 1) / N * 100) + '%',
      chain: chain,
      hasImage: !!key && !showKranz, noImage: !key && !showKranz,
      hasKranz: showKranz, kranz: kranz, kranzCross: kranzCross, kranzString: c.muted, kranzCaption: kranzCaption,
      img: key ? { src: IMG[key], alt: CREDIT[key][0] + ', ' + CREDIT[key][1], count: 'Bild ' + (vIdx + 1) + ' von 3' } : { src: '', alt: '', count: '' },
      nextImage: function () { var u = {}; for (var k in vars) u[k] = vars[k]; u[s.dec] = (vIdx + 1) % 3; self.setState({ vars: u }); },
      hasRef: s.key === 'ansage',
      betrBibel: s.key === 'betr' && !!(BIBELTEXT[m] && BIBELTEXT[m][s.dec]),
      hasKeyVerse: s.key === 'ansage' && !!(BIBELTEXT[m] && BIBELTEXT[m][s.dec] && BIBELTEXT[m][s.dec].k),
      noKeyVerse: s.key === 'ansage' && !(BIBELTEXT[m] && BIBELTEXT[m][s.dec] && BIBELTEXT[m][s.dec].k),
      keyVerse: (s.part === 'dec' && BIBELTEXT[m] && BIBELTEXT[m][s.dec]) ? BIBELTEXT[m][s.dec].k : '',
      keyVerseRef: (s.part === 'dec' && BIBELTEXT[m] && BIBELTEXT[m][s.dec]) ? BIBELTEXT[m][s.dec].kr : '',
      openBibel: function () { RK_NAV.openOverlay(function () { self.setState({ bibel: null }); }); self.setState({ bibel: { set: m, dec: s.dec, tab: 0 } }); },
      bb: bibelBlatt(self, S, c),
      refName: s.part === 'dec' ? NAME_DE[m][s.dec] : '',
      refText: s.part === 'dec' ? REF[m][s.dec] : '',
      isCounter: !!s.beads && perlenOn,
      counterLabel: full ? 'Alle zehn Ave gebetet' : 'Ave gebetet',
      counterBg: full ? c.rule2 : c.card,
      inc: function () { if (cnt < s.beads) setCount(cnt + 1); },
      dec: function () { if (cnt > 0) setCount(cnt - 1); },
      countText: cnt + ' von ' + (s.beads || 0),
      partLabel: s.part === 'open' ? 'Eröffnung' : 'Abschluss',
      setTitle: setTitle,
      kicker: kicker,
      hasMystLine: (s.part === 'dec' && s.key !== 'ansage') || (aveShort && !!mystLine) || ((s.key === 'betr-open' || s.key === 'betr-close') && !!mystLine),
      mystLine: mystLine, refLine: refLine,
      hasMystPron: !!mystPron && ((s.part === 'dec' && s.key !== 'ansage') || (aveShort && !!mystLine)), mystPron: mystPron,
      showLines: !(betr && s.key === 'betr') && showText,
      showFlow: flow && !(betr && s.key === 'betr') && showText,
      lineSize: longText ? '19px' : '22px',
      showLineList: !flow && !(betr && s.key === 'betr') && showText,
      // Betrachtung: Geheimnis über dem Bild, damit beides ohne Scrollen sichtbar ist
      imgOrder: betr ? 2 : 0,
      bodyPad: betr ? '22px 20px 16px' : '18px 20px 24px',
      // Betrachtung: Bild nimmt den ganzen freien Platz zwischen Geheimnis und Zähler ein
      imgHeight: betr ? '0; flex: 1 1 0; min-height: 160px' : 'clamp(230px, 38vh, 380px)',
      figFlex: betr ? '1 1 auto; min-height: 0' : 'none',
      imgBg: betr ? 'transparent' : c.rule2,
      mystSize: ((betr && s.key === 'betr') || aveShort) ? '26px' : '18px',
      lines: lines,
      lineGap: (la && pronMode !== 'aus') ? '8px' : '0px',
      canToggleText: false,
      toggleText: function () { self.setState({ hideText: !S.hideText }); },
      textChecked: S.hideText ? 'false' : 'true',
      textTrack: S.hideText ? (dark ? '#7A7266' : '#8C8478') : c.accentFill,
      textJustify: S.hideText ? 'flex-start' : 'flex-end',
      hasHint: beginner && !!s.hint,
      hint: (function () {
        var h = perlenOn ? s.hint : s.hint.replace('\nTippe nach jedem Ave auf den Zähler.', '');
        if (window.RK_ENV && RK_ENV.desktop) h = h.replace('Tippe nach jedem Ave auf den Zähler.', 'Klicke nach jedem Ave auf den Zähler oder drücke die Leertaste.');
        if (la && !laIns) h = h.replace(' Nach „Jesus“ fügst du das Geheimnis ein.', ' Auf Latein wird das Geheimnis meist vor dem Gesätz angesagt. Manche fügen es auch nach „Iesus“ ein, das lässt sich in den Einstellungen einschalten.');
        else if (laIns) h = h.replace(' Nach „Jesus“ fügst du das Geheimnis ein.', ' Nach „Iesus“ fügst du das Geheimnis ein.');
        return h;
      })(),
      beads: beadsArr,
      beadLabel: s.beads ? 'Ave gebetet, ' + cnt + ' von ' + s.beads + ' gezählt' : '',
      prev: function () { toTop(); self.setState({ step: Math.max(0, i - 1) }); },
      prevOpacity: i === 0 ? '0.4' : '1',
      next: function () { toTop(); self.setState({ step: Math.min(N - 1, i + 1) }); },
      nextLabel: betr ? (s.key === 'betr-open' ? 'Zum ersten Geheimnis' : (steps[i + 1] && steps[i + 1].key === 'betr-close' ? 'Zum Abschluss' : 'Nächstes Geheimnis')) : ((s.key === 'ave' && s.beads && N > i + 1) ? 'Weiter zu ' + (la ? steps[i + 1].la : steps[i + 1].de) : 'Weiter'),
      rootW: P.vollbild ? 'min(100vw, 480px)' : '390px',
      layoutCls: P.vollbild ? ((key || showKranz) ? 'rk-gb rk-gb-img' : 'rk-gb') : '',
      rootH: P.vollbild ? '100%' : '844px',
      notLast: i < N - 1, isLast: i === N - 1,
      hasClose: hasClose, noClose: !hasClose,
      close: function () { if (keep && i === N - 1) { try { window.localStorage.removeItem(STORE); } catch (e) {} } if (hasClose) P.onClose(); },
      lastClose: i === N - 1 && hasClose, lastLink: i === N - 1 && !hasClose
    };
  }
}

return Component;
})(), []);
DC.register('Zweisprachig', 'tpl-Zweisprachig', (function () {

function pron(src, style) {
  var ACC = '́';
  var s = src.normalize('NFD');
  // tokens: letters with accent flag
  var out = '';
  var words = s.split(/(\s+|[,.:;!?„“"]+)/);
  for (var wi = 0; wi < words.length; wi++) {
    var w = words[wi];
    if (!/[A-Za-z]/.test(w)) { out += w; continue; }
    var L = [];
    for (var i = 0; i < w.length; i++) {
      var ch = w[i];
      if (ch === ACC) { if (L.length) L[L.length - 1].acc = true; continue; }
      if (ch === '\u0308') { if (L.length) L[L.length - 1].hi = true; continue; }
      L.push({ c: ch.toLowerCase(), up: ch !== ch.toLowerCase(), acc: false });
    }
    var cap = L.length && L[0].up;
    var r = '';
    var isV = function (x) { return x && 'aeiouy'.indexOf(x.c) >= 0; };
    var front = function (k) { var x = L[k], y = L[k + 1]; if (!x) return false; if ('eiy'.indexOf(x.c) >= 0) return true; if ((x.c === 'a' || x.c === 'o') && y && y.c === 'e') return true; return false; };
    var a = function (txt, acc) { if (!acc) return txt; var m = txt.match(/[aeiouyäöü](?!.*[aeiouyäöü])/); if (!m) return txt + ACC; var p = txt.lastIndexOf(m[0]); return txt.slice(0, p + 1) + ACC + txt.slice(p + 1); };
    for (var k = 0; k < L.length; k++) {
      var x = L[k], n = L[k + 1], p = L[k - 1], c = x.c;
      if (c === 'c' && n && n.c === 'h') { r += 'k'; k++; continue; }
      if (c === 'p' && n && n.c === 'h') { r += 'f'; k++; continue; }
      if (c === 't' && n && n.c === 'h') { r += 't'; k++; continue; }
      if (c === 'h') { if (style === 'de') r += 'h'; continue; }
      if (c === 'q' && n && n.c === 'u') { r += 'kw'; k++; continue; }
      if (c === 'g' && n && n.c === 'n' && style === 'ro') { r += 'nj'; k++; continue; }
      if (c === 's' && n && n.c === 'c' && front(k + 2)) { r += (style === 'ro' ? 'sch' : 'sz'); k++; continue; }
      if (c === 'c' && n && n.c === 'c' && front(k + 2)) { r += (style === 'ro' ? 'ttsch' : 'kz'); k++; continue; }
      if (c === 'c') { r += front(k + 1) ? (style === 'ro' ? 'tsch' : 'z') : 'k'; continue; }
      if (c === 'g' && style === 'ro' && front(k + 1)) { r += (p && p.c === 'g') ? 'dsch' : 'dsch'; if (p && p.c === 'g') r = r.slice(0, -5) + 'ddsch'; continue; }
      if (c === 't' && n && n.c === 'i' && isV(L[k + 2]) && !(p && 'stx'.indexOf(p.c) >= 0)) { r += (style === 'ro' ? 'ts' : 'z'); continue; }
      if ((c === 'a' || c === 'o') && n && n.c === 'e' && !n.hi) { r += a(style === 'ro' ? 'e' : (c === 'a' ? 'ä' : 'ö'), x.acc || n.acc); k++; continue; }
      if (c === 'e' && k === 0 && n && n.c === 'u') { r += a('e', x.acc) + '·' + a('u', n.acc); k++; continue; }
      if ((c === 'i' || c === 'j') && ((k === 0 && isV(n)) || (isV(p) && isV(n)))) { r += 'j'; continue; }
      if (c === 'j') { r += 'j'; continue; }
      if (c === 'v') { r += 'w'; continue; }
      if (c === 'x') { r += (style === 'ro' ? 'ks' : 'x'); continue; }
      if (c === 'z') { r += (style === 'ro' ? 'ds' : 'z'); continue; }
      if (c === 'y') { r += a(style === 'ro' ? 'i' : 'ü', x.acc); continue; }
      r += a(c, x.acc);
    }
    r = r.normalize('NFC');
    if (cap) r = r.charAt(0).toUpperCase() + r.slice(1);
    out += r;
  }
  return out;
}
function plain(src) { return src.normalize('NFD').replace(/[́̈]/g, '').normalize('NFC'); }
// Gebetstexte. Latein mit Betonungszeichen (werden zur Anzeige entfernt, für die Aussprachehilfe genutzt).

// Gebete zweisprachig: jedes Paar ist eine Sinneinheit [Deutsch, Latein].
// Latein mit Betonungszeichen (für die Aussprachehilfe); angezeigt wird ohne Zeichen.
// GEBETBIBEL:start (Einheitsübersetzung 2016, erzeugt mit make_gebetbibel.py)
var BIBEL_GEBET = {"kreuz": {"note": "Die Worte nehmen den Auftrag Jesu auf, alle Völker auf den Namen des Vaters und des Sohnes und des Heiligen Geistes zu taufen.", "t": "Kreuzzeichen", "bl": [{"b": "Matthäus", "r": "Mt 28,19", "v": [[19, "Darum geht und macht alle Völker zu meinen Jüngern; tauft sie auf den Namen des Vaters und des Sohnes und des Heiligen Geistes", 1]]}]}, "credo": {"note": "Das Glaubensbekenntnis fasst die Botschaft der ganzen Heiligen Schrift zusammen. Eine einzelne Bibelstelle als Vorlage gibt es nicht."}, "pater": {"note": "Das Gebet, das Jesus selbst seine Jünger gelehrt hat. Matthäus und Lukas überliefern es in zwei Fassungen.", "t": "Vaterunser", "bl": [{"b": "Matthäus", "r": "Mt 6,9-13", "v": [[9, "So sollt ihr beten: Unser Vater im Himmel,\ngeheiligt werde dein Name,", 1], [10, "dein Reich komme,\ndein Wille geschehe\nwie im Himmel, so auf der Erde.", 1], [11, "Gib uns heute das Brot, das wir brauchen!", 1], [12, "Und erlass uns unsere Schulden,\nwie auch wir sie unseren Schuldnern erlassen haben!", 1], [13, "Und führe uns nicht in Versuchung,\nsondern rette uns vor dem Bösen!", 1]]}, {"b": "Lukas", "r": "Lk 11,2-4", "v": [[2, "Da sagte er zu ihnen: Wenn ihr betet, so sprecht: Vater, geheiligt werde dein Name.\nDein Reich komme.", 1], [3, "Gib uns täglich das Brot, das wir brauchen!", 1], [4, "Und erlass uns unsere Sünden;\ndenn auch wir erlassen jedem, was er uns schuldig ist.\nUnd führe uns nicht in Versuchung!", 1]]}]}, "ave": {"note": "Der erste Teil verbindet den Gruß des Engels Gabriel mit dem Gruß Elisabets. Der zweite Teil, „Heilige Maria, Mutter Gottes“, ist ein Bittgebet der Kirche.", "t": "Ave Maria", "bl": [{"b": "Gruß des Engels", "r": "Lk 1,26-38", "v": [[26, "Im sechsten Monat wurde der Engel Gabriel von Gott in eine Stadt in Galiläa namens Nazaret", 0], [27, "zu einer Jungfrau gesandt. Sie war mit einem Mann namens Josef verlobt, der aus dem Haus David stammte. Der Name der Jungfrau war Maria.", 0], [28, "Der Engel trat bei ihr ein und sagte: Sei gegrüßt, du Begnadete, der Herr ist mit dir.", 1], [29, "Sie erschrak über die Anrede und überlegte, was dieser Gruß zu bedeuten habe.", 0], [30, "Da sagte der Engel zu ihr: Fürchte dich nicht, Maria; denn du hast bei Gott Gnade gefunden.", 0], [31, "Siehe, du wirst schwanger werden und einen Sohn wirst du gebären; dem sollst du den Namen Jesus geben.", 0], [32, "Er wird groß sein und Sohn des Höchsten genannt werden. Gott, der Herr, wird ihm den Thron seines Vaters David geben.", 0], [33, "Er wird über das Haus Jakob in Ewigkeit herrschen und seine Herrschaft wird kein Ende haben.", 0], [34, "Maria sagte zu dem Engel: Wie soll das geschehen, da ich keinen Mann erkenne?", 0], [35, "Der Engel antwortete ihr: Heiliger Geist wird über dich kommen und Kraft des Höchsten wird dich überschatten. Deshalb wird auch das Kind heilig und Sohn Gottes genannt werden.", 0], [36, "Siehe, auch Elisabet, deine Verwandte, hat noch in ihrem Alter einen Sohn empfangen; obwohl sie als unfruchtbar gilt, ist sie schon im sechsten Monat.", 0], [37, "Denn für Gott ist nichts unmöglich.", 0], [38, "Da sagte Maria: Siehe, ich bin die Magd des Herrn; mir geschehe, wie du es gesagt hast. Danach verließ sie der Engel.", 0]]}, {"b": "Gruß Elisabets", "r": "Lk 1,39-45", "v": [[39, "In diesen Tagen machte sich Maria auf den Weg und eilte in eine Stadt im Bergland von Judäa.", 0], [40, "Sie ging in das Haus des Zacharias und begrüßte Elisabet.", 0], [41, "Und es geschah, als Elisabet den Gruß Marias hörte, hüpfte das Kind in ihrem Leib. Da wurde Elisabet vom Heiligen Geist erfüllt", 0], [42, "und rief mit lauter Stimme: Gesegnet bist du unter den Frauen und gesegnet ist die Frucht deines Leibes.", 1], [43, "Wer bin ich, dass die Mutter meines Herrn zu mir kommt?", 0], [44, "Denn siehe, in dem Augenblick, als ich deinen Gruß hörte, hüpfte das Kind vor Freude in meinem Leib.", 0], [45, "Und selig, die geglaubt hat, dass sich erfüllt, was der Herr ihr sagen ließ.", 0]]}]}, "gloria": {"note": "Der Lobpreis des dreifaltigen Gottes greift den Taufauftrag Jesu auf. Er ist selbst kein Bibeltext, sondern ein alter Lobpreis der Kirche.", "t": "Ehre sei dem Vater", "bl": [{"b": "Matthäus", "r": "Mt 28,19", "v": [[19, "Darum geht und macht alle Völker zu meinen Jüngern; tauft sie auf den Namen des Vaters und des Sohnes und des Heiligen Geistes", 1]]}]}, "fatima": {"note": "Das Gebet stammt aus der Überlieferung der Erscheinungen von Fatima (1917). Eine biblische Vorlage hat es nicht."}, "salve": {"note": "Ein Hymnus an Maria aus dem Mittelalter. Eine direkte biblische Vorlage hat er nicht."}, "michael": {"note": "In der Offenbarung kämpft Michael mit seinen Engeln gegen den Drachen. Der Judasbrief nennt ihn Erzengel.", "t": "Erzengel Michael", "bl": [{"b": "Offenbarung", "r": "Offb 12,7-9", "v": [[7, "Da entbrannte im Himmel ein Kampf; Michael und seine Engel erhoben sich, um mit dem Drachen zu kämpfen. Der Drache und seine Engel kämpften,", 1], [8, "aber sie hielten nicht stand und sie verloren ihren Platz im Himmel.", 1], [9, "Er wurde gestürzt, der große Drache, die alte Schlange, die Teufel oder Satan heißt und die ganze Welt verführt; der Drache wurde auf die Erde gestürzt und mit ihm wurden seine Engel hinabgeworfen.", 1]]}, {"b": "Judasbrief", "r": "Jud 9", "v": [[9, "Als der Erzengel Michael mit dem Teufel rechtete und über den Leichnam des Mose stritt, wagte er es nicht, ein lästerndes Urteil zu fällen, sondern sagte: Der Herr weise dich in die Schranken.", 1]]}]}};
// GEBETBIBEL:end
var PRAYERS = [
  { id: 'kreuz', de: 'Kreuzzeichen', la: 'Signum Crucis', where: 'Am Anfang, mit dem Kreuz in der Hand',
    pairs: [
      ['Im Namen des Vaters', 'In nómine Pátris'],
      ['und des Sohnes', 'et Fílii'],
      ['und des Heiligen Geistes.', 'et Spíritus Sáncti.'],
      ['Amen.', 'Ámen.']
    ] },
  { id: 'credo', de: 'Glaubensbekenntnis', la: 'Symbolum Apostolorum', where: 'Am Kreuz',
    pairs: [
      ['Ich glaube an Gott den Vater, den Allmächtigen,', 'Crédo in Déum Pátrem omnipoténtem,'],
      ['den Schöpfer des Himmels und der Erde,', 'Creatórem caéli et térrae.'],
      ['und an Jesus Christus, seinen eingeborenen Sohn, unseren Herrn,', 'Et in Iésum Chrístum, Fílium éius únicum, Dóminum nóstrum,'],
      ['empfangen durch den Heiligen Geist,', 'qui concéptus est de Spíritu Sáncto,'],
      ['geboren von der Jungfrau Maria,', 'nátus ex María Vírgine,'],
      ['gelitten unter Pontius Pilatus,', 'pássus sub Póntio Piláto,'],
      ['gekreuzigt, gestorben und begraben,', 'crucifíxus, mórtuus, et sepúltus,'],
      ['hinabgestiegen in das Reich des Todes,', 'descéndit ad ínferos,'],
      ['am dritten Tage auferstanden von den Toten,', 'tértia díe resurréxit a mórtuis,'],
      ['aufgefahren in den Himmel;', 'ascéndit ad caélos,'],
      ['er sitzt zur Rechten Gottes, des allmächtigen Vaters;', 'sédet ad déxteram Déi Pátris omnipoténtis,'],
      ['von dort wird er kommen, zu richten die Lebenden und die Toten.', 'índe ventúrus est iudicáre vívos et mórtuos.'],
      ['Ich glaube an den Heiligen Geist,', 'Crédo in Spíritum Sánctum,'],
      ['die heilige katholische Kirche,', 'sánctam Ecclésiam cathólicam,'],
      ['Gemeinschaft der Heiligen,', 'sanctórum communiónem,'],
      ['Vergebung der Sünden,', 'remissiónem peccatórum,'],
      ['Auferstehung der Toten', 'cárnis resurrectiónem,'],
      ['und das ewige Leben.', 'vítam aetérnam.'],
      ['Amen.', 'Ámen.']
    ] },
  { id: 'pater', de: 'Vaterunser', la: 'Pater Noster', where: 'An jeder großen Perle',
    pairs: [
      ['Vater unser im Himmel,', 'Páter Nóster, qui es in caélis,'],
      ['geheiligt werde dein Name.', 'sanctificétur nómen túum.'],
      ['Dein Reich komme.', 'Advéniat régnum túum.'],
      ['Dein Wille geschehe,', 'Fíat volúntas túa,'],
      ['wie im Himmel so auf Erden.', 'sícut in caélo, et in térra.'],
      ['Unser tägliches Brot gib uns heute.', 'Pánem nóstrum cotidiánum da nóbis hódie.'],
      ['Und vergib uns unsere Schuld,', 'Et dimítte nóbis débita nóstra,'],
      ['wie auch wir vergeben unsern Schuldigern.', 'sícut et nos dimíttimus debitóribus nóstris.'],
      ['Und führe uns nicht in Versuchung,', 'Et ne nos indúcas in tentatiónem:'],
      ['sondern erlöse uns von dem Bösen.', 'sed líbera nos a málo.'],
      ['Amen.', 'Ámen.']
    ] },
  { id: 'ave', de: 'Ave Maria', la: 'Ave Maria', where: 'An jeder kleinen Perle',
    pairs: [
      ['Gegrüßet seist du, Maria, voll der Gnade,', 'Áve María, grátia pléna,'],
      ['der Herr ist mit dir.', 'Dóminus técum.'],
      ['Du bist gebenedeit unter den Frauen', 'Benedícta tu in muliéribus,'],
      ['und gebenedeit ist die Frucht deines Leibes, Jesus.', 'et benedíctus frúctus véntris túi, Iésus.'],
      ['Heilige Maria, Mutter Gottes,', 'Sáncta María, Máter Déi,'],
      ['bitte für uns Sünder', 'óra pro nóbis peccatóribus,'],
      ['jetzt und in der Stunde unseres Todes.', 'nunc et in hóra mórtis nóstrae.'],
      ['Amen.', 'Ámen.']
    ],
    note: [
      'Eröffnung: Auf Deutsch folgt nach „Jesus“ je eine Bitte: „der in uns den Glauben vermehre“, „der in uns die Hoffnung stärke“, „der in uns die Liebe entzünde“. Auf Latein wird stattdessen vor den drei Ave die Meinung gesprochen:',
      'Gesätze: Auf Deutsch wird das Geheimnis in jedes Ave nach „Jesus“ eingefügt. Auf Latein wird es einmal vor dem Gesätz angesagt.'
    ],
    noteLa: ['Ad augméntum fídei, spéi et caritátis.', 'Zur Mehrung von Glaube, Hoffnung und Liebe.'] },
  { id: 'gloria', de: 'Ehre sei dem Vater', la: 'Gloria Patri', where: 'Nach dem zehnten Ave',
    pairs: [
      ['Ehre sei dem Vater', 'Glória Pátri,'],
      ['und dem Sohn', 'et Fílio,'],
      ['und dem Heiligen Geist,', 'et Spirítui Sáncto.'],
      ['wie im Anfang,', 'Sícut érat in princípio,'],
      ['so auch jetzt', 'et nunc,'],
      ['und alle Zeit', 'et sémper,'],
      ['und in Ewigkeit.', 'et in saécula saeculórum.'],
      ['Amen.', 'Ámen.']
    ] },
  { id: 'fatima', de: 'Fatima-Gebet', la: 'Domine Iesu', where: 'Nach dem Ehre sei dem Vater',
    pairs: [
      ['O mein Jesus,', 'Dómine Iésu,'],
      ['verzeih uns unsere Sünden,', 'dimítte nóbis débita nóstra,'],
      ['bewahre uns vor dem Feuer der Hölle,', 'sálva nos ab ígne inférni,'],
      ['führe alle Seelen in den Himmel,', 'perdúc in caélum ómnes ánimas,'],
      ['besonders jene,', 'praesértim éas,'],
      ['die deiner Barmherzigkeit am meisten bedürfen.', 'quae misericórdiae túae máxime índigent.'],
      ['', 'Ámen.']
    ] },
  { id: 'salve', de: 'Salve Regina', la: 'Salve Regina', where: 'Zum Abschluss',
    pairs: [
      ['Sei gegrüßt, o Königin, Mutter der Barmherzigkeit,', 'Sálve, Regína, máter misericórdiae;'],
      ['unser Leben, unsre Wonne und unsere Hoffnung, sei gegrüßt.', 'víta, dulcédo et spes nóstra, sálve.'],
      ['Zu dir rufen wir verbannte Kinder Evas;', 'Ad te clamámus, éxsules fílii Hévae.'],
      ['zu dir seufzen wir trauernd und weinend in diesem Tal der Tränen.', 'Ad te suspirámus, geméntes et fléntes in hac lacrimárum válle.'],
      ['Wohlan denn, unsere Fürsprecherin,', 'Éia, érgo, advocáta nóstra,'],
      ['wende deine barmherzigen Augen uns zu,', 'íllos túos misericórdes óculos ad nos convérte.'],
      ['und nach diesem Elend zeige uns Jesus, die gebenedeite Frucht deines Leibes.', 'Et Iésum, benedíctum frúctum véntris túi, nóbis post hoc exsílium osténde.'],
      ['O gütige, o milde, o süße Jungfrau Maria.', 'O clémens, o pía, o dúlcis Vírgo María.']
    ] },
  { id: 'michael', de: 'Gebet zum Hl. Michael', la: 'Sancte Michael', where: 'Zum Abschluss',
    pairs: [
      ['Heiliger Erzengel Michael, beschirme uns im Kampfe', 'Sáncte Míchaël Archángele, defénde nos in proélio,'],
      ['gegen die Bosheiten und Nachstellungen des Teufels. Sei du unsere Schutzwehr;', 'cóntra nequítiam et insídias diáboli ésto praesídium.'],
      ['Gott gebiete ihm mit Macht, wir bitten demütig darum.', 'Ímperet ílli Déus, súpplices deprecámur:'],
      ['Und du, Fürst der himmlischen Heerscharen,', 'túque, prínceps milítiae caeléstis,'],
      ['stürze den Satan und die anderen bösen Geister,', 'Sátanam aliósque spíritus malígnos,'],
      ['die zum Verderben der Seelen in der Welt umherwandern,', 'qui ad perditiónem animárum pervagántur in múndo,'],
      ['mit göttlicher Kraft in die Hölle hinab.', 'divína virtúte, in inférnum detrúde.'],
      ['Amen.', 'Ámen.']
    ] }
];

// Geheimnisse: deutscher Einschub nach „Jesus“ und lateinische Ansage
var MYST = [
  { de: 'Die freudenreichen Geheimnisse', la: 'Mystéria gaudiósa', items: [
    ['den du, o Jungfrau, vom Heiligen Geist empfangen hast', 'Annuntiátio'],
    ['den du, o Jungfrau, zu Elisabeth getragen hast', 'Visitátio'],
    ['den du, o Jungfrau, geboren hast', 'Natívitas'],
    ['den du, o Jungfrau, im Tempel aufgeopfert hast', 'Praesentátio'],
    ['den du, o Jungfrau, im Tempel wiedergefunden hast', 'Invéntio in Témplo']] },
  { de: 'Die lichtreichen Geheimnisse', la: 'Mystéria luminósa', items: [
    ['der von Johannes getauft worden ist', 'Baptísma ápud Iordánem'],
    ['der sich bei der Hochzeit in Kana offenbart hat', 'Autorevelátio ápud Canénse Matrimónium'],
    ['der uns das Reich Gottes verkündet hat', 'Régni Déi Proclamátio'],
    ['der auf dem Berg verklärt worden ist', 'Transfigurátio'],
    ['der uns die Eucharistie geschenkt hat', 'Eucharístiae Institútio']] },
  { de: 'Die schmerzhaften Geheimnisse', la: 'Mystéria dolorósa', items: [
    ['der für uns Blut geschwitzt hat', 'Cruciátus in Hórto'],
    ['der für uns gegeißelt worden ist', 'Flagellátio'],
    ['der für uns mit Dornen gekrönt worden ist', 'Coronátio cum Spínis'],
    ['der für uns das schwere Kreuz getragen hat', 'Baiulátio Crúcis'],
    ['der für uns gekreuzigt worden ist', 'Crucifíxio']] },
  { de: 'Die glorreichen Geheimnisse', la: 'Mystéria gloriósa', items: [
    ['der von den Toten auferstanden ist', 'Resurréctio'],
    ['der in den Himmel aufgefahren ist', 'Ascénsio'],
    ['der uns den Heiligen Geist gesandt hat', 'Descénsus Spíritus Sáncti'],
    ['der dich, o Jungfrau, in den Himmel aufgenommen hat', 'Assúmptio'],
    ['der dich, o Jungfrau, im Himmel gekrönt hat', 'Coronátio']] }
];
var NUM = ['I', 'II', 'III', 'IV', 'V'];

class Component extends DCLogic {
  renderVals() {
    var S = this.state || {};
    var P = this.props;
    var self = this;
    var view = S.view || (P.ansicht ?? ((window.matchMedia && matchMedia('(min-width: 900px)').matches) ? 'spalten' : 'zeilen'));
    var pronOn = S.pron !== undefined ? S.pron : (P.aussprache === true || P.aussprache === 'true');
    var pronStyle = S.pronStyle || (P.ausspracheStil ?? 'ro');
    var themePref = P.erscheinungsbild ?? 'hell';
    var sysDark = false;
    try { sysDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) {}
    var dark = themePref === 'dunkel' || (themePref === 'system' && sysDark);
    // Farbe der Zeit im Kirchenjahr wie im Gebet
    var litOn = P.liturgischeFarbe === true || P.liturgischeFarbe === 'true';
    var LIT = { jahreskreis: 'gruen', weihnachtszeit: 'weiss', osterzeit: 'weiss', advent: 'violett', fastenzeit: 'violett', triduum: 'rot' };
    var ACCENTS = { rot: ['#9E2A20', '#9E2A20', '#E8907F', '#A8352A'], gruen: ['#2E6B3C', '#2E6B3C', '#86C495', '#2F6D3D'], weiss: ['#85631A', '#85631A', '#D9B866', '#7A5B16'], violett: ['#5E3A78', '#5E3A78', '#C2A5DB', '#6A4386'] };
    var AC = ACCENTS[litOn ? (LIT[P.season ?? 'jahreskreis'] || 'gruen') : 'rot'];
    var c = dark
      ? { paper: '#171512', card: '#221F1B', ink: '#EDE7DC', muted: '#A9A194', rule: '#3B362F', rule2: '#2E2A25', trackOff: '#7A7266', accentText: AC[2], accentFill: AC[3] }
      : { paper: '#F8F6F1', card: '#FFFFFF', ink: '#1D1B18', muted: '#5E5850', rule: '#DDD6CA', rule2: '#EAE4DA', trackOff: '#8C8478', accentText: AC[0], accentFill: AC[1] };
    var seg = function (opts, cur, key) {
      return opts.map(function (o) {
        var on = o[0] === cur;
        return { label: o[1], pressed: on ? 'true' : 'false', bg: on ? c.ink : c.card, fg: on ? c.paper : c.ink, pick: function () { var u = {}; u[key] = o[0]; self.setState(u); } };
      });
    };
    var laLine = function (raw) { return { la: plain(raw), hasPron: pronOn && !!raw, pron: pronOn && raw ? pron(raw, pronStyle) : '' }; };

    var prayers = PRAYERS.map(function (p) {
      var pairs = p.pairs.map(function (pr) {
        var l = laLine(pr[1]);
        return { de: pr[0], hasDe: !!pr[0], la: l.la, hasPron: l.hasPron, pron: l.pron };
      });
      var n = p.noteLa ? laLine(p.noteLa[0]) : null;
      var gb = BIBEL_GEBET[p.id] || {};
      return {
        bibNote: gb.note || '', hasBib: !!gb.bl, bibRef: gb.bl ? gb.bl.map(function (b) { return b.r; }).join(' · ') : '',
        openBib: function () { RK_NAV.openOverlay(function () { self.setState({ bibel: null }); }); self.setState({ bibel: { id: p.id, tab: 0 } }); },
        anchor: 'zs-' + p.id, de: p.de, la: p.la, where: p.where, pairs: pairs,
        hasNote: !!p.note, note1: p.note ? p.note[0] : '', note2: p.note ? p.note[1] : '',
        noteLa: n ? n.la : '', noteHasPron: n ? n.hasPron : false, notePron: n ? n.pron : '', noteDe: p.noteLa ? p.noteLa[1] : ''
      };
    });
    var myst = MYST.map(function (g) {
      return { de: g.de, la: plain(g.la), items: g.items.map(function (it, i) {
        var l = laLine(it[1]);
        return { num: NUM[i], de: 'Jesus, ' + it[0], la: l.la, hasPron: l.hasPron, pron: l.pron };
      }) };
    });
    // Sprungmarken scrollen nur, statt die Adresse zu ändern (die Web-App nutzt #… für ihre Seiten)
    var jump = function (id) { return function () { try { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }; };
    var chips = PRAYERS.map(function (p) { return { go: jump('zs-' + p.id), label: p.de }; });
    chips.push({ go: jump('zs-geheimnisse'), label: 'Geheimnisse' });
    var hasClose = typeof P.onClose === 'function';

    return {
      c: c,
      rootW: P.vollbild ? '100%' : '390px',
      rootMinH: P.vollbild ? '100%' : '844px',
      hasClose: hasClose, noClose: !hasClose,
      close: function () { if (hasClose) P.onClose(); },
      views: seg([['zeilen', 'Zeile für Zeile'], ['spalten', 'Nebeneinander']], view, 'view'),
      zeilen: view === 'zeilen', spalten: view === 'spalten', zsView: view,
      pronOn: pronOn,
      pronChecked: pronOn ? 'true' : 'false',
      pronTrack: pronOn ? c.accentFill : c.trackOff,
      pronJustify: pronOn ? 'flex-end' : 'flex-start',
      togglePron: function () { self.setState({ pron: !pronOn }); },
      styles: seg([['ro', 'Römisch'], ['de', 'Deutsch']], pronStyle, 'pronStyle'),
      chips: chips,
      prayers: prayers,
      myst: myst,
      bb: (function () {
        var bs = S.bibel, item = bs && BIBEL_GEBET[bs.id];
        if (!item || !item.bl) return { open: false };
        var tab = Math.min(bs.tab || 0, item.bl.length - 1), bl = item.bl[tab];
        return {
          open: true, title: item.t, ref: bl.r,
          hasTabs: item.bl.length > 1,
          tabs: item.bl.map(function (b, i) {
            var on = i === tab;
            return { label: b.b, pressed: on ? 'true' : 'false', bg: on ? c.ink : c.card, fg: on ? c.paper : c.ink, border: on ? c.ink : c.rule,
              pick: function () { self.setState({ bibel: { id: bs.id, tab: i } }); try { var el = document.querySelector('[data-bibel-text]'); if (el) el.scrollTop = 0; } catch (e) {} } };
          }),
          verses: bl.v.map(function (v) { return { n: v[0], t: v[1], bg: v[2] ? c.rule2 : 'transparent' }; }),
          close: function () { RK_NAV.closeOverlay(); self.setState({ bibel: null }); }
        };
      })()
    };
  }
}

return Component;
})(), ["view", "pron", "pronStyle"]);
DC.register('Main', 'tpl-Main', (function () {
var RK_BREIT = window.matchMedia('(min-width: 1024px) and (orientation: landscape)');
try { RK_BREIT.addEventListener('change', function () { DC.refresh(); }); } catch (e) {}
function RK_REMIND(self, S) {
  var h = S.remindHour != null ? +S.remindHour : 20;
  var hh = ('0' + h).slice(-2), opts = [];
  for (var i = 5; i <= 22; i++) opts.push({ v: i, label: ('0' + i).slice(-2) + ':00 Uhr', sel: i === h });
  var tz = 'Europe/Berlin';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch (e) {}
  var gcal = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    + '&text=' + encodeURIComponent('Rosenkranz beten')
    + '&details=' + encodeURIComponent("https://claudeguichard.github.io/rosenkranz/")
    + '&dates=20260101T' + hh + '0000/20260101T' + hh + '2000'
    + '&ctz=' + encodeURIComponent(tz)
    + '&recur=' + encodeURIComponent('RRULE:FREQ=DAILY');
  return { opts: opts, ics: 'erinnerung-' + hh + '.ics', gcal: gcal, set: function (e) { self.setState({ remindHour: +e.target.value }); } };
}
function RK_COUNT(path, title, isEvent) {
  try {
    var m = window.RK_NAV && RK_NAV.main, st = (m && m.state) || {};
    if (st.stats === false) return;
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
    if (navigator.onLine === false) return;
    if (!/^https:/.test(location.protocol)) return;
    var q = 'p=' + encodeURIComponent(path) + '&t=' + encodeURIComponent(title)
      + (isEvent ? '&e=true' : '')
      + (document.referrer ? '&r=' + encodeURIComponent(document.referrer) : '')
      + '&s=' + encodeURIComponent([screen.width, screen.height, window.devicePixelRatio || 1].join(','))
      + '&rnd=' + Math.random().toString(36).slice(2);
    var img = new Image(); img.referrerPolicy = 'no-referrer'; img.src = "https://guichardclaude.goatcounter.com/count" + '?' + q;
  } catch (e) {}
}
function RK_LOCK(on) {
  if (on === RK_LOCK.on) return;
  RK_LOCK.on = on;
  var d = document.documentElement, b = document.body;
  if (!b) return;
  if (on) {
    RK_LOCK.y = window.scrollY || 0;
    b.style.position = 'fixed'; b.style.top = (-RK_LOCK.y) + 'px'; b.style.left = '0'; b.style.right = '0'; b.style.width = '100%';
    d.style.overflow = 'hidden';
  } else {
    b.style.position = ''; b.style.top = ''; b.style.left = ''; b.style.right = ''; b.style.width = '';
    d.style.overflow = '';
    window.scrollTo(0, RK_LOCK.y || 0);
  }
}
var RK_NAV = window.RK_NAV = {
  main: null,
  pushed: false,
  // Überlagerungen ohne eigene Adresse (Einstellungen, Bibelblatt): eigener Verlaufseintrag,
  // damit die Zurück-Taste unter Android das Blatt schließt statt die App zu verlassen
  overlay: null,
  openOverlay: function (close) {
    if (this.overlay) { this.overlay = close; return; }
    this.overlay = close;
    try { history.pushState({ rkOverlay: 1, rk: (history.state && history.state.rk) || null }, '', location.href); } catch (e) {}
  },
  closeOverlay: function () {
    if (!this.overlay) return;
    this.overlay = null;
    if (history.state && history.state.rkOverlay) { try { history.back(); } catch (e) {} }
  },
  go: function (name) {
    if (location.hash === '#' + name) return;
    if (this.overlay && history.state && history.state.rkOverlay) {
      this.overlay = null;
      try { history.replaceState({ rk: name }, '', '#' + name); this.pushed = true; } catch (e) {}
      return;
    }
    try { history.pushState({ rk: name }, '', '#' + name); this.pushed = true; } catch (e) {}
  },
  leave: function (name) {
    if (location.hash !== '#' + name) return;
    if (this.pushed) { this.pushed = false; history.back(); }
    else { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} try { window.dispatchEvent(new Event('rk-nav')); } catch (e) {} }
  },
  sync: function () {
    var m = this.main; if (!m) return;
    var h = location.hash, S = m.state || {};
    var wantPrayer = h === '#gebet', wantCal = h === '#kalender', wantLegal = h === '#impressum', wantBi = h === '#gebete', wantAbout = h === '#ueber';
    if (!wantPrayer && !wantCal && !wantLegal && !wantBi && !wantAbout) this.pushed = false;
    var u = {};
    if (!!S.legal !== wantLegal) u.legal = wantLegal;
    if (!!S.about !== wantAbout) u.about = wantAbout;
    if (!!S.bilingual !== wantBi) u.bilingual = wantBi;
    if (!!S.prayer !== wantPrayer) u.prayer = wantPrayer;
    if (!!S.calOpen !== wantCal) { u.calOpen = wantCal; if (wantCal) u.calMonth = new Date().getMonth(); }
    if (Object.keys(u).length) m.setState(u);
  }
};
window.addEventListener('popstate', function () {
  if (RK_NAV.overlay && !(history.state && history.state.rkOverlay)) { var f = RK_NAV.overlay; RK_NAV.overlay = null; try { f(); } catch (e) {} }
  RK_NAV.sync();
});
window.addEventListener('hashchange', function () { RK_NAV.sync(); });
function autoSeason(date) {
  var d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  var y = d.getFullYear();
  var e = new Date(y, 0, 6); var bap = new Date(y, 0, 6 + (7 - e.getDay()));
  if (d >= new Date(y, 11, 25) || d <= bap) return 'weihnachtszeit';
  var c = new Date(y, 11, 25);
  var adv = new Date(y, 11, 25 - ((c.getDay() || 7) + 21));
  if (d >= adv) return 'advent';
  var easter = easterDate(y);
  var add = function (n) { return new Date(easter.getFullYear(), easter.getMonth(), easter.getDate() + n); };
  if (d >= add(-46) && d < add(-3)) return 'fastenzeit';
  if (d >= add(-3) && d < easter) return 'triduum';
  if (d >= easter && d <= add(49)) return 'osterzeit';
  return 'jahreskreis';
}
var RK_ENV = window.RK_ENV = (function () {
  var ua = (navigator && navigator.userAgent) || '';
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var sa = false;
  try { sa = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) {}
  var desk = false;
  try { desk = !ios && !android && window.matchMedia('(hover: hover) and (pointer: fine)').matches; } catch (e) {}
  return { standalone: sa, desktop: desk, showIOS: ios || !android, showAndroid: android || !ios };
})();

var SAINTS = {"reg":{"01-01":[["H","Hochfest der Gottesmutter Maria"]],"01-02":[["G","Hl. Basilius der Große und Hl. Gregor von Nazianz"]],"01-03":[["g","Heiligster Name Jesu"]],"01-05":[["g","Hl. Johannes Nepomuk Neumann"]],"01-06":[["H","Erscheinung des Herrn"]],"01-07":[["g","Hl. Valentin von Rätien"],["g","Hl. Raimund von Peñafort"]],"01-08":[["g","Hl. Severin von Noricum"]],"01-13":[["g","Hl. Hilarius von Poitiers"]],"01-17":[["G","Hl. Antonius der Große"]],"01-20":[["g","Hl. Fabian"],["g","Hl. Sebastian"]],"01-21":[["G","Hl. Agnes"],["g","Hl. Meinrad"]],"01-22":[["g","Hl. Vinzenz von Saragossa"]],"01-23":[["g","Sel. Heinrich Seuse"]],"01-24":[["G","Hl. Franz von Sales"]],"01-25":[["F","Bekehrung des Hl. Apostels Paulus"]],"01-26":[["G","Hl. Timotheus und Hl. Titus"]],"01-27":[["g","Hl. Angela Merici"]],"01-28":[["G","Hl. Thomas von Aquin"]],"01-31":[["G","Hl. Johannes Bosco"]],"02-02":[["F","Darstellung des Herrn"]],"02-03":[["g","Hl. Blasius"],["g","Hl. Ansgar"]],"02-04":[["g","Hl. Rabanus Maurus"]],"02-05":[["G","Hl. Agatha"]],"02-06":[["G","Hl. Paul Miki und Gefährten"]],"02-08":[["g","Hl. Hieronymus Ämiliani"],["g","Hl. Josefine Bakhita"]],"02-10":[["G","Hl. Scholastika"]],"02-11":[["g","Gedenktag Unserer Lieben Frau in Lourdes"]],"02-14":[["F","Hl. Cyrill und Hl. Methodius"]],"02-17":[["g","Hll. Sieben Gründer des Servitenordens"]],"02-21":[["g","Hl. Petrus Damiani"]],"02-22":[["F","Kathedra Petri"]],"02-23":[["G","Hl. Polykarp"]],"02-24":[["F","Hl. Matthias, Apostel"]],"02-25":[["g","Hl. Walburga"]],"02-27":[["g","Hl. Gregor von Narek"]],"03-04":[["g","Hl. Kasimir"]],"03-06":[["g","Hl. Fridolin von Säckingen"]],"03-07":[["G","Hl. Perpetua und Hl. Felizitas"]],"03-08":[["g","Hl. Johannes von Gott"]],"03-09":[["g","Hl. Bruno von Querfurt"],["g","Hl. Franziska von Rom"]],"03-14":[["g","Hl. Mathilde"]],"03-15":[["g","Hl. Klemens Maria Hofbauer"]],"03-17":[["g","Hl. Gertrud von Nivelles"],["g","Hl. Patrick"]],"03-18":[["g","Hl. Cyrill von Jerusalem"]],"03-19":[["H","Hl. Josef, Bräutigam der Gottesmutter"]],"03-23":[["g","Hl. Turibio von Mongrovejo"]],"03-25":[["H","Verkündigung des Herrn"]],"03-26":[["g","Hl. Liudger"]],"04-02":[["g","Hl. Franz von Paola"]],"04-04":[["g","Hl. Isidor von Sevilla"]],"04-05":[["g","Hl. Vinzenz Ferrer"]],"04-07":[["G","Hl. Johannes Baptist de La Salle"]],"04-11":[["G","Hl. Stanislaus"]],"04-13":[["g","Hl. Martin I."]],"04-19":[["g","Hl. Leo IX."],["g","Sel. Marcel Callo"]],"04-21":[["g","Hl. Konrad von Parzham"],["g","Hl. Anselm von Canterbury"]],"04-23":[["g","Hl. Georg"],["g","Hl. Adalbert"]],"04-24":[["g","Hl. Fidelis von Sigmaringen"]],"04-25":[["F","Hl. Markus, Evangelist"]],"04-27":[["g","Hl. Petrus Canisius"]],"04-28":[["g","Hl. Peter Chanel"],["g","Hl. Ludwig Maria Grignion de Montfort"]],"04-29":[["F","Hl. Katharina von Siena"]],"04-30":[["g","Hl. Pius V."]],"05-01":[["g","Hl. Josef der Arbeiter"]],"05-02":[["G","Hl. Athanasius"]],"05-03":[["F","Hl. Philippus und Hl. Jakobus, Apostel"]],"05-04":[["g","Hl. Florian und Gefährten"]],"05-05":[["g","Hl. Godehard"]],"05-10":[["g","Hl. Johannes von Avila"]],"05-12":[["g","Hl. Nereus und Hl. Achilleus"],["g","Hl. Pankratius"]],"05-13":[["g","Gedenktag Unserer Lieben Frau in Fatima"]],"05-16":[["g","Hl. Johannes Nepomuk"]],"05-18":[["g","Hl. Johannes I."]],"05-20":[["g","Hl. Bernhardin von Siena"]],"05-21":[["g","Hl. Hermann Josef"],["g","Hl. Christophorus Magallanes und Gefährten"]],"05-22":[["g","Hl. Rita von Cascia"]],"05-25":[["g","Hl. Beda der Ehrwürdige"],["g","Hl. Gregor VII."],["g","Hl. Maria Magdalena von Pazzi"]],"05-26":[["G","Hl. Philipp Neri"]],"05-27":[["g","Hl. Augustinus von Canterbury"]],"05-29":[["g","Hl. Paul VI."]],"06-01":[["G","Hl. Justin"]],"06-02":[["g","Hl. Marcellinus und Hl. Petrus"]],"06-03":[["G","Hl. Karl Lwanga und Gefährten"]],"06-05":[["G","Hl. Bonifatius"]],"06-06":[["g","Hl. Norbert von Xanten"]],"06-09":[["g","Hl. Ephräm der Syrer"]],"06-11":[["G","Hl. Barnabas, Apostel"]],"06-13":[["G","Hl. Antonius von Padua"]],"06-15":[["g","Hl. Vitus"]],"06-16":[["g","Hl. Benno von Meißen"]],"06-19":[["g","Hl. Romuald"]],"06-21":[["G","Hl. Aloisius Gonzaga"]],"06-22":[["g","Hl. Paulinus von Nola"],["g","Hl. John Fisher und Hl. Thomas Morus"]],"06-24":[["H","Geburt des Hl. Johannes des Täufers"]],"06-26":[["g","Hl. Josefmaria Escrivá de Balaguer"]],"06-27":[["g","Hl. Hemma von Gurk"],["g","Hl. Cyrill von Alexandrien"]],"06-28":[["G","Hl. Irenäus von Lyon"]],"06-29":[["H","Hl. Petrus und Hl. Paulus, Apostel"]],"06-30":[["g","Hl. Otto von Bamberg"],["g","Die ersten Heiligen Märtyrer der Stadt Rom"]],"07-02":[["F","Mariä Heimsuchung"]],"07-03":[["F","Hl. Thomas, Apostel"]],"07-04":[["g","Hl. Ulrich von Augsburg"],["g","Hl. Elisabeth von Portugal"]],"07-05":[["g","Hl. Antonius Maria Zaccaria"]],"07-06":[["g","Hl. Maria Goretti"]],"07-07":[["g","Hl. Willibald"]],"07-08":[["g","Hl. Kilian und Gefährten"]],"07-09":[["g","Hl. Augustinus Zhao Rong und Gefährten"]],"07-10":[["g","Hl. Knud, Hl. Erich und Hl. Olaf"]],"07-11":[["F","Hl. Benedikt von Nursia"]],"07-13":[["g","Hl. Heinrich und Hl. Kunigunde"]],"07-14":[["g","Hl. Kamillus von Lellis"]],"07-15":[["G","Hl. Bonaventura"]],"07-16":[["g","Gedenktag Unserer Lieben Frau auf dem Berge Karmel"]],"07-20":[["g","Hl. Margareta von Antiochien"],["g","Hl. Apollinaris"]],"07-21":[["g","Hl. Laurentius von Brindisi"]],"07-22":[["F","Hl. Maria Magdalena"]],"07-23":[["F","Hl. Birgitta von Schweden"]],"07-24":[["g","Hl. Christophorus"],["g","Hl. Scharbel Machluf"]],"07-25":[["F","Hl. Jakobus, Apostel"]],"07-26":[["G","Hl. Joachim und Hl. Anna"]],"07-29":[["G","Hl. Marta, Hl. Maria und Hl. Lazarus"]],"07-30":[["g","Hl. Petrus Chrysologus"]],"07-31":[["G","Hl. Ignatius von Loyola"]],"08-01":[["G","Hl. Alfons Maria von Liguori"]],"08-02":[["g","Hl. Eusebius von Vercelli"],["g","Hl. Petrus Julianus Eymard"]],"08-04":[["G","Hl. Johannes Maria Vianney"]],"08-05":[["g","Weihetag der Basilika Santa Maria Maggiore"]],"08-06":[["F","Verklärung des Herrn"]],"08-07":[["g","Hl. Xystus II. und Gefährten"],["g","Hl. Kajetan"]],"08-08":[["G","Hl. Dominikus"]],"08-09":[["F","Hl. Teresia Benedicta vom Kreuz (Edith Stein)"]],"08-10":[["F","Hl. Laurentius"]],"08-11":[["G","Hl. Klara von Assisi"]],"08-12":[["g","Hl. Johanna Franziska von Chantal"]],"08-13":[["g","Hl. Pontianus und Hl. Hippolyt"]],"08-14":[["G","Hl. Maximilian Maria Kolbe"]],"08-15":[["H","Mariä Aufnahme in den Himmel"]],"08-16":[["g","Hl. Stephan von Ungarn"]],"08-19":[["g","Hl. Johannes Eudes"]],"08-20":[["G","Hl. Bernhard von Clairvaux"]],"08-21":[["G","Hl. Pius X."]],"08-22":[["G","Maria Königin"]],"08-23":[["g","Hl. Rosa von Lima"]],"08-24":[["F","Hl. Bartholomäus, Apostel"]],"08-25":[["g","Hl. Ludwig IX."],["g","Hl. Josef von Calasanz"]],"08-27":[["G","Hl. Monika"]],"08-28":[["G","Hl. Augustinus"]],"08-29":[["G","Enthauptung Johannes des Täufers"]],"08-31":[["g","Hl. Paulinus von Trier"]],"09-03":[["G","Hl. Gregor der Große"]],"09-05":[["g","Hl. Teresa von Kalkutta"]],"09-08":[["F","Mariä Geburt"]],"09-09":[["g","Hl. Petrus Claver"]],"09-12":[["g","Mariä Namen"]],"09-13":[["G","Hl. Johannes Chrysostomus"]],"09-14":[["F","Kreuzerhöhung"]],"09-15":[["G","Gedächtnis der Schmerzen Mariens"]],"09-16":[["G","Hl. Kornelius und Hl. Cyprian"]],"09-17":[["g","Hl. Robert Bellarmin"],["g","Hl. Hildegard von Bingen"]],"09-18":[["g","Hl. Lambert von Maastricht"]],"09-19":[["g","Hl. Januarius"]],"09-20":[["G","Hl. Andreas Kim Taegon, Hl. Paul Chong Hasang und Gefährten"]],"09-21":[["F","Hl. Matthäus, Apostel und Evangelist"]],"09-22":[["g","Hl. Mauritius und Gefährten"]],"09-23":[["G","Hl. Pio von Pietrelcina"]],"09-24":[["g","Hl. Rupert und Hl. Virgil"]],"09-25":[["g","Hl. Niklaus von Flüe"]],"09-26":[["g","Hl. Kosmas und Hl. Damian"]],"09-27":[["G","Hl. Vinzenz von Paul"]],"09-28":[["g","Hl. Lioba"],["g","Hl. Wenzel"],["g","Hl. Laurentius Ruiz und Gefährten"]],"09-29":[["F","Hl. Michael, Hl. Gabriel und Hl. Rafael, Erzengel"]],"09-30":[["G","Hl. Hieronymus"]],"10-01":[["G","Hl. Theresia vom Kinde Jesus"]],"10-02":[["G","Heilige Schutzengel"]],"10-04":[["G","Hl. Franz von Assisi"]],"10-05":[["g","Hl. Faustyna Kowalska"]],"10-06":[["g","Hl. Bruno"]],"10-07":[["G","Unsere Liebe Frau vom Rosenkranz"]],"10-09":[["g","Hl. Dionysius und Gefährten"],["g","Hl. Johannes Leonardi"],["g","Hl. John Henry Newman"]],"10-11":[["g","Hl. Johannes XXIII."]],"10-14":[["g","Hl. Kallistus I."]],"10-15":[["G","Hl. Teresa von Ávila"]],"10-16":[["g","Hl. Hedwig von Andechs"],["g","Hl. Margareta Maria Alacoque"],["g","Hl. Gallus"]],"10-17":[["G","Hl. Ignatius von Antiochien"]],"10-18":[["F","Hl. Lukas, Evangelist"]],"10-19":[["g","Hl. Johannes de Brébeuf, Hl. Isaak Jogues und Gefährten"],["g","Hl. Paul vom Kreuz"]],"10-20":[["g","Hl. Wendelin"]],"10-21":[["g","Hl. Ursula und Gefährtinnen"]],"10-22":[["g","Hl. Johannes Paul II."]],"10-23":[["g","Hl. Johannes von Capestrano"]],"10-24":[["g","Hl. Antonius Maria Claret"]],"10-28":[["F","Hl. Simon und Hl. Judas, Apostel"]],"10-31":[["g","Hl. Wolfgang von Regensburg"]],"11-01":[["H","Allerheiligen"]],"11-02":[["H","Allerseelen"]],"11-03":[["g","Hl. Martin von Porres"],["g","Hl. Hubert"],["g","Hl. Pirmin"],["g","Sel. Rupert Mayer"]],"11-04":[["G","Hl. Karl Borromäus"]],"11-05":[["g","Sel. Bernhard Lichtenberg"]],"11-06":[["g","Hl. Leonhard"]],"11-07":[["g","Hl. Willibrord"]],"11-09":[["F","Weihetag der Lateranbasilika"]],"11-10":[["G","Hl. Leo der Große"]],"11-11":[["G","Hl. Martin von Tours"]],"11-12":[["G","Hl. Josaphat"]],"11-15":[["g","Hl. Albert der Große"],["g","Hl. Leopold III."]],"11-16":[["g","Hl. Margareta von Schottland"]],"11-17":[["g","Hl. Gertrud von Helfta"]],"11-18":[["g","Weihetag der Basiliken St. Peter und St. Paul"]],"11-19":[["G","Hl. Elisabeth von Thüringen"]],"11-20":[["g","Hl. Korbinian"]],"11-21":[["G","Gedenktag Unserer Lieben Frau in Jerusalem"]],"11-22":[["G","Hl. Cäcilia"]],"11-23":[["g","Hl. Klemens I."],["g","Hl. Kolumban"]],"11-24":[["G","Hl. Andreas Dung-Lac und Gefährten"]],"11-25":[["g","Hl. Katharina von Alexandrien"]],"11-26":[["g","Hl. Konrad und Hl. Gebhard von Konstanz"]],"11-30":[["F","Hl. Andreas, Apostel"]],"12-02":[["g","Hl. Luzius von Chur"]],"12-03":[["G","Hl. Franz Xaver"]],"12-04":[["g","Hl. Barbara"],["g","Hl. Johannes von Damaskus"],["g","Sel. Adolph Kolping"]],"12-05":[["g","Hl. Anno"]],"12-06":[["g","Hl. Nikolaus"]],"12-07":[["G","Hl. Ambrosius"]],"12-08":[["H","Hochfest der ohne Erbsünde empfangenen Jungfrau und Gottesmutter Maria"]],"12-09":[["g","Hl. Juan Diego Cuauhtlatoatzin"]],"12-10":[["g","Gedenktag Unserer Lieben Frau von Loreto"]],"12-11":[["g","Hl. Damasus I."]],"12-12":[["g","Unsere Liebe Frau von Guadalupe"]],"12-13":[["G","Hl. Luzia"],["g","Hl. Odilia"]],"12-14":[["G","Hl. Johannes vom Kreuz"]],"12-23":[["g","Hl. Johannes von Krakau"]],"12-25":[["H","Geburt des Herrn"]],"12-26":[["F","Hl. Stephanus"]],"12-27":[["F","Hl. Johannes, Apostel und Evangelist"]],"12-28":[["F","Unschuldige Kinder"]],"12-29":[["g","Hl. Thomas Becket"]],"12-31":[["g","Hl. Silvester I."]]},"c62":{"01-01":[["I","Oktavtag von Weihnachten"]],"01-05":[["C","Hl. Telesphorus"]],"01-06":[["I","Erscheinung des Herrn"]],"01-11":[["C","Hl. Hyginus"]],"01-13":[["II","Gedächtnis der Taufe des Herrn"]],"01-14":[["III","Hl. Hilarius"],["C","Hl. Felix von Nola"]],"01-15":[["III","Hl. Paulus der Einsiedler"],["C","Hl. Maurus"]],"01-16":[["III","Hl. Marcellus I."]],"01-17":[["III","Hl. Antonius der Große"]],"01-18":[["C","Hl. Priska"]],"01-19":[["C","Hll. Marius, Martha, Audifax und Abachum"],["C","Hl. Knud"]],"01-20":[["III","Hl. Fabian und Hl. Sebastian"]],"01-21":[["III","Hl. Agnes"]],"01-22":[["III","Hl. Vinzenz und Hl. Anastasius"]],"01-23":[["III","Hl. Raimund von Peñafort"],["C","Hl. Emerentiana"]],"01-24":[["III","Hl. Timotheus"]],"01-25":[["III","Bekehrung des Hl. Paulus"],["C","Hl. Petrus"]],"01-26":[["III","Hl. Polykarp"]],"01-27":[["III","Hl. Johannes Chrysostomus"]],"01-28":[["III","Hl. Petrus Nolascus"],["C","Hl. Agnes"]],"01-29":[["III","Hl. Franz von Sales"]],"01-30":[["III","Hl. Martina"]],"01-31":[["III","Hl. Johannes Bosco"]],"02-01":[["III","Hl. Ignatius von Antiochien"]],"02-02":[["II","Mariä Lichtmess"]],"02-03":[["C","Hl. Blasius"]],"02-04":[["III","Hl. Andreas Corsini"]],"02-05":[["III","Hl. Agatha"]],"02-06":[["III","Hl. Titus"],["C","Hl. Dorothea"]],"02-07":[["III","Hl. Romuald"]],"02-08":[["III","Hl. Johannes von Matha"]],"02-09":[["III","Hl. Cyrill von Alexandrien"],["C","Hl. Apollonia"]],"02-10":[["III","Hl. Scholastika"]],"02-11":[["III","Erscheinung der Unbefleckten Jungfrau in Lourdes"]],"02-12":[["III","Hll. Sieben Gründer des Servitenordens"]],"02-14":[["C","Hl. Valentin"]],"02-15":[["C","Hl. Faustinus und Hl. Jovita"]],"02-18":[["C","Hl. Simeon"]],"02-22":[["II","Kathedra Petri"],["C","Hl. Paulus"]],"02-23":[["III","Hl. Petrus Damiani"]],"02-24":[["II","Hl. Matthias, Apostel"]],"02-27":[["III","Hl. Gabriel von der schmerzhaften Muttergottes"]],"03-04":[["III","Hl. Kasimir"],["C","Hl. Lucius I."]],"03-06":[["III","Hl. Perpetua und Hl. Felizitas"]],"03-07":[["III","Hl. Thomas von Aquin"]],"03-08":[["III","Hl. Johannes von Gott"]],"03-09":[["III","Hl. Franziska von Rom"]],"03-10":[["III","Hll. Vierzig Märtyrer"]],"03-12":[["III","Hl. Gregor der Große"]],"03-17":[["III","Hl. Patrick"]],"03-18":[["III","Hl. Cyrill von Jerusalem"]],"03-19":[["I","Hl. Josef, Bräutigam der Gottesmutter"]],"03-21":[["III","Hl. Benedikt"]],"03-24":[["III","Hl. Erzengel Gabriel"]],"03-25":[["I","Mariä Verkündigung"]],"03-27":[["III","Hl. Johannes von Damaskus"]],"03-28":[["III","Hl. Johannes von Capestrano"]],"04-02":[["III","Hl. Franz von Paola"]],"04-04":[["III","Hl. Isidor"]],"04-05":[["III","Hl. Vinzenz Ferrer"]],"04-11":[["III","Hl. Leo der Große"]],"04-13":[["III","Hl. Hermenegild"]],"04-14":[["III","Hl. Justin"],["C","Hll. Tiburtius, Valerian und Maximus"]],"04-17":[["C","Hl. Anicetus"]],"04-21":[["III","Hl. Anselm"]],"04-22":[["III","Hl. Soter und Hl. Cajus"]],"04-23":[["C","Hl. Georg"]],"04-24":[["III","Hl. Fidelis von Sigmaringen"]],"04-25":[["II","Hl. Markus, Evangelist"]],"04-26":[["III","Hl. Kletus und Hl. Marcellinus"]],"04-27":[["III","Hl. Petrus Canisius"]],"04-28":[["III","Hl. Paul vom Kreuz"]],"04-29":[["III","Hl. Petrus von Verona"]],"04-30":[["III","Hl. Katharina von Siena"]],"05-01":[["I","Hl. Josef der Arbeiter"]],"05-02":[["III","Hl. Athanasius"]],"05-03":[["C","Hll. Alexander, Eventius und Theodul"],["C","Hl. Juvenal"]],"05-04":[["III","Hl. Monika"]],"05-05":[["III","Hl. Pius V."]],"05-07":[["III","Hl. Stanislaus"]],"05-09":[["III","Hl. Gregor von Nazianz"]],"05-10":[["III","Hl. Antoninus"],["C","Hl. Gordian und Hl. Epimachus"]],"05-11":[["II","Hl. Philippus und Hl. Jakobus, Apostel"]],"05-12":[["III","Hll. Nereus, Achilleus, Domitilla und Pankratius"]],"05-13":[["III","Hl. Robert Bellarmin"]],"05-14":[["C","Hl. Bonifatius von Tarsus"]],"05-15":[["III","Hl. Johannes Baptist de La Salle"]],"05-16":[["III","Hl. Ubald"]],"05-17":[["III","Hl. Paschalis Baylon"]],"05-18":[["III","Hl. Venantius"]],"05-19":[["III","Hl. Petrus Cölestin"],["C","Hl. Pudentiana"]],"05-20":[["III","Hl. Bernhardin von Siena"]],"05-25":[["III","Hl. Gregor VII."],["C","Hl. Urban I."]],"05-26":[["III","Hl. Philipp Neri"],["C","Hl. Eleutherius"]],"05-27":[["III","Hl. Beda der Ehrwürdige"],["C","Hl. Johannes I."]],"05-28":[["III","Hl. Augustinus von Canterbury"]],"05-29":[["III","Hl. Maria Magdalena von Pazzi"]],"05-30":[["C","Hl. Felix I."]],"05-31":[["II","Maria Königin"],["C","Hl. Petronilla"]],"06-01":[["III","Hl. Angela Merici"]],"06-02":[["C","Hll. Marcellinus, Petrus und Erasmus"]],"06-04":[["III","Hl. Franz Caracciolo"]],"06-05":[["III","Hl. Bonifatius"]],"06-06":[["III","Hl. Norbert"]],"06-09":[["C","Hl. Primus und Hl. Felicianus"]],"06-10":[["III","Hl. Margareta von Schottland"]],"06-11":[["III","Hl. Barnabas, Apostel"]],"06-12":[["III","Hl. Johannes von Sahagún"],["C","Hll. Basilides, Cyrinus, Nabor und Nazarius"]],"06-13":[["III","Hl. Antonius von Padua"]],"06-14":[["III","Hl. Basilius der Große"]],"06-15":[["C","Hll. Vitus, Modestus und Crescentia"]],"06-17":[["III","Hl. Gregor Barbarigo"]],"06-18":[["III","Hl. Ephräm der Syrer"],["C","Hl. Markus und Hl. Marcellianus"]],"06-19":[["III","Hl. Juliana Falconieri"],["C","Hl. Gervasius und Hl. Protasius"]],"06-20":[["C","Hl. Silverius"]],"06-21":[["III","Hl. Aloisius Gonzaga"]],"06-22":[["III","Hl. Paulinus von Nola"]],"06-23":[["II","Vigil von Johannes dem Täufer"]],"06-24":[["I","Geburt des Hl. Johannes des Täufers"]],"06-25":[["III","Hl. Wilhelm von Vercelli"]],"06-26":[["III","Hl. Johannes und Hl. Paulus"]],"06-28":[["II","Vigil von Petrus und Paulus"]],"06-29":[["I","Hl. Petrus und Hl. Paulus, Apostel"]],"06-30":[["III","Gedächtnis des Hl. Paulus"]],"07-01":[["I","Kostbares Blut unseres Herrn Jesus Christus"]],"07-02":[["II","Mariä Heimsuchung"],["C","Hl. Processus und Hl. Martinian"]],"07-03":[["III","Hl. Irenäus"]],"07-05":[["III","Hl. Antonius Maria Zaccaria"]],"07-07":[["III","Hl. Cyrill und Hl. Methodius"]],"07-08":[["III","Hl. Elisabeth von Portugal"]],"07-10":[["III","Hll. Sieben Brüder"],["C","Hl. Rufina und Hl. Secunda"]],"07-11":[["C","Hl. Pius I."]],"07-12":[["III","Hl. Johannes Gualbertus"],["C","Hl. Nabor und Hl. Felix"]],"07-14":[["III","Hl. Bonaventura"]],"07-15":[["III","Hl. Heinrich II."]],"07-16":[["C","Unsere Liebe Frau auf dem Berge Karmel"]],"07-17":[["C","Hl. Alexius"]],"07-18":[["III","Hl. Kamillus von Lellis"],["C","Hl. Symphorosa und ihre sieben Söhne"]],"07-19":[["III","Hl. Vinzenz von Paul"]],"07-20":[["III","Hl. Hieronymus Ämiliani"],["C","Hl. Margareta"]],"07-21":[["III","Hl. Laurentius von Brindisi"]],"07-22":[["III","Hl. Maria Magdalena"]],"07-23":[["III","Hl. Apollinaris"]],"07-24":[["C","Hl. Christina"]],"07-25":[["II","Hl. Jakobus, Apostel"]],"07-26":[["II","Hl. Anna"]],"07-27":[["C","Hl. Pantaleon"]],"07-28":[["III","Hll. Nazarius, Celsus, Viktor I. und Innozenz I."]],"07-29":[["III","Hl. Marta"]],"07-30":[["C","Hl. Abdon und Hl. Sennen"]],"07-31":[["III","Hl. Ignatius von Loyola"]],"08-01":[["C","Hll. Makkabäische Brüder"]],"08-02":[["III","Hl. Alfons Maria von Liguori"],["C","Hl. Stephan I."]],"08-04":[["III","Hl. Dominikus"]],"08-05":[["III","Weihe der Kirche Maria Schnee"]],"08-06":[["II","Verklärung des Herrn"],["C","Hll. Xystus II., Felicissimus und Agapitus"]],"08-07":[["III","Hl. Kajetan"],["C","Hl. Donatus"]],"08-08":[["III","Hl. Johannes Maria Vianney"],["C","Hll. Cyriakus, Largus und Smaragdus"]],"08-09":[["III","Vigil des Hl. Laurentius"],["C","Hl. Romanus"]],"08-10":[["II","Hl. Laurentius"]],"08-11":[["C","Hl. Tiburtius und Hl. Susanna"]],"08-12":[["III","Hl. Klara"]],"08-13":[["C","Hl. Hippolyt und Hl. Cassian"]],"08-14":[["II","Vigil von Mariä Himmelfahrt"],["C","Hl. Eusebius"]],"08-15":[["I","Mariä Himmelfahrt"]],"08-16":[["II","Hl. Joachim"]],"08-17":[["III","Hl. Hyazinth"]],"08-18":[["C","Hl. Agapitus"]],"08-19":[["III","Hl. Johannes Eudes"]],"08-20":[["III","Hl. Bernhard von Clairvaux"]],"08-21":[["III","Hl. Johanna Franziska von Chantal"]],"08-22":[["II","Unbeflecktes Herz Mariä"],["C","Hl. Timotheus und Gefährten"]],"08-23":[["III","Hl. Philippus Benitius"]],"08-24":[["II","Hl. Bartholomäus, Apostel"]],"08-25":[["III","Hl. Ludwig IX."]],"08-26":[["C","Hl. Zephyrinus"]],"08-27":[["III","Hl. Josef von Calasanz"]],"08-28":[["III","Hl. Augustinus"],["C","Hl. Hermes"]],"08-29":[["III","Enthauptung Johannes des Täufers"],["C","Hl. Sabina"]],"08-30":[["III","Hl. Rosa von Lima"],["C","Hl. Felix und Hl. Adauctus"]],"08-31":[["III","Hl. Raimund Nonnatus"]],"09-01":[["C","Hl. Ägidius"],["C","Hll. Zwölf Brüder"]],"09-02":[["III","Hl. Stephan von Ungarn"]],"09-03":[["III","Hl. Pius X."]],"09-05":[["III","Hl. Laurentius Justinianus"]],"09-08":[["II","Mariä Geburt"],["C","Hl. Hadrian"]],"09-09":[["C","Hl. Gorgonius"]],"09-10":[["III","Hl. Nikolaus von Tolentino"]],"09-11":[["C","Hl. Protus und Hl. Hyazinth"]],"09-12":[["III","Mariä Namen"]],"09-14":[["II","Kreuzerhöhung"]],"09-15":[["II","Sieben Schmerzen Mariens"],["C","Hl. Nikomedes"]],"09-16":[["III","Hl. Kornelius und Hl. Cyprian"],["C","Hll. Euphemia, Lucia und Geminianus"]],"09-17":[["C","Wundmale des Hl. Franziskus"]],"09-18":[["III","Hl. Josef von Copertino"]],"09-19":[["III","Hl. Januarius und Gefährten"]],"09-20":[["C","Hl. Eustachius und Gefährten"]],"09-21":[["II","Hl. Matthäus, Apostel und Evangelist"]],"09-22":[["III","Hl. Thomas von Villanova"],["C","Hl. Mauritius und Gefährten"]],"09-23":[["III","Hl. Linus"],["C","Hl. Thekla"]],"09-24":[["C","Unsere Liebe Frau vom Loskauf der Gefangenen"]],"09-26":[["C","Hl. Cyprian und Hl. Justina"]],"09-27":[["III","Hl. Kosmas und Hl. Damian"]],"09-28":[["III","Hl. Wenzel"]],"09-29":[["I","Weihe der Kirche des Hl. Erzengels Michael"]],"09-30":[["III","Hl. Hieronymus"]],"10-01":[["C","Hl. Remigius"]],"10-02":[["III","Heilige Schutzengel"]],"10-03":[["III","Hl. Theresia vom Kinde Jesus"]],"10-04":[["III","Hl. Franz von Assisi"]],"10-05":[["C","Hl. Placidus und Gefährten"]],"10-06":[["III","Hl. Bruno"]],"10-07":[["II","Unsere Liebe Frau vom Rosenkranz"],["C","Hl. Markus"]],"10-08":[["III","Hl. Birgitta"],["C","Hll. Sergius, Bacchus, Marcellus und Apuleius"]],"10-09":[["III","Hl. Johannes Leonardi"],["C","Hll. Dionysius, Rustikus und Eleutherius"]],"10-10":[["III","Hl. Franz Borgia"]],"10-11":[["II","Mutterschaft Mariens"]],"10-13":[["III","Hl. Eduard der Bekenner"]],"10-14":[["III","Hl. Kallistus I."]],"10-15":[["III","Hl. Teresa von Ávila"]],"10-16":[["III","Hl. Hedwig"]],"10-17":[["III","Hl. Margareta Maria Alacoque"]],"10-18":[["II","Hl. Lukas, Evangelist"]],"10-19":[["III","Hl. Petrus von Alcantara"]],"10-20":[["III","Hl. Johannes von Krakau"]],"10-21":[["C","Hl. Hilarion"],["C","Hl. Ursula und Gefährtinnen"]],"10-23":[["III","Hl. Antonius Maria Claret"]],"10-24":[["III","Hl. Erzengel Raphael"]],"10-25":[["C","Hl. Chrysanthus und Hl. Daria"]],"10-26":[["C","Hl. Evaristus"]],"10-28":[["II","Hl. Simon und Hl. Judas, Apostel"]],"11-01":[["I","Allerheiligen"]],"11-02":[["I","Allerseelen"]],"11-04":[["III","Hl. Karl Borromäus"],["C","Hl. Vitalis und Hl. Agricola"]],"11-08":[["C","Hll. Vier Gekrönte"]],"11-09":[["II","Weihe der Lateranbasilika"],["C","Hl. Theodor"]],"11-10":[["III","Hl. Andreas Avellino"],["C","Hll. Tryphon, Respicius und Nympha"]],"11-11":[["III","Hl. Martin von Tours"],["C","Hl. Menas"]],"11-12":[["III","Hl. Martin I."]],"11-13":[["III","Hl. Didakus"]],"11-14":[["III","Hl. Josaphat"]],"11-15":[["III","Hl. Albert der Große"]],"11-16":[["III","Hl. Gertrud"]],"11-17":[["III","Hl. Gregor der Wundertäter"]],"11-18":[["III","Weihe der Basiliken St. Peter und St. Paul"]],"11-19":[["III","Hl. Elisabeth von Thüringen"],["C","Hl. Pontianus"]],"11-20":[["III","Hl. Felix von Valois"]],"11-21":[["III","Mariä Opferung"]],"11-22":[["III","Hl. Cäcilia"]],"11-23":[["III","Hl. Klemens I."],["C","Hl. Felizitas"]],"11-24":[["III","Hl. Johannes vom Kreuz"],["C","Hl. Chrysogonus"]],"11-25":[["III","Hl. Katharina von Alexandrien"]],"11-26":[["III","Hl. Silvester Gozzolini"],["C","Hl. Petrus von Alexandrien"]],"11-29":[["C","Hl. Saturninus"]],"11-30":[["II","Hl. Andreas, Apostel"]],"12-02":[["III","Hl. Bibiana"]],"12-03":[["III","Hl. Franz Xaver"]],"12-04":[["III","Hl. Petrus Chrysologus"],["C","Hl. Barbara"]],"12-05":[["C","Hl. Sabbas"]],"12-06":[["III","Hl. Nikolaus"]],"12-07":[["III","Hl. Ambrosius"]],"12-08":[["I","Unbefleckte Empfängnis Mariens"]],"12-10":[["C","Hl. Melchiades"]],"12-11":[["III","Hl. Damasus I."]],"12-13":[["III","Hl. Luzia"]],"12-16":[["III","Hl. Eusebius von Vercelli"]],"12-21":[["II","Hl. Thomas, Apostel"]],"12-24":[["I","Heiliger Abend (Vigil von Weihnachten)"]],"12-25":[["I","Geburt des Herrn"]],"12-26":[["II","Hl. Stephanus"]],"12-27":[["II","Hl. Johannes, Apostel und Evangelist"]],"12-28":[["II","Unschuldige Kinder"]],"12-29":[["II","Tag in der Weihnachtsoktav"],["C","Hl. Thomas Becket"]],"12-30":[["II","Tag in der Weihnachtsoktav"]],"12-31":[["II","Tag in der Weihnachtsoktav"],["C","Hl. Silvester I."]]}};
function pron(src, style) {
  var ACC = '́';
  var s = src.normalize('NFD');
  // tokens: letters with accent flag
  var out = '';
  var words = s.split(/(\s+|[,.:;!?„“"]+)/);
  for (var wi = 0; wi < words.length; wi++) {
    var w = words[wi];
    if (!/[A-Za-z]/.test(w)) { out += w; continue; }
    var L = [];
    for (var i = 0; i < w.length; i++) {
      var ch = w[i];
      if (ch === ACC) { if (L.length) L[L.length - 1].acc = true; continue; }
      if (ch === '\u0308') { if (L.length) L[L.length - 1].hi = true; continue; }
      L.push({ c: ch.toLowerCase(), up: ch !== ch.toLowerCase(), acc: false });
    }
    var cap = L.length && L[0].up;
    var r = '';
    var isV = function (x) { return x && 'aeiouy'.indexOf(x.c) >= 0; };
    var front = function (k) { var x = L[k], y = L[k + 1]; if (!x) return false; if ('eiy'.indexOf(x.c) >= 0) return true; if ((x.c === 'a' || x.c === 'o') && y && y.c === 'e') return true; return false; };
    var a = function (txt, acc) { if (!acc) return txt; var m = txt.match(/[aeiouyäöü](?!.*[aeiouyäöü])/); if (!m) return txt + ACC; var p = txt.lastIndexOf(m[0]); return txt.slice(0, p + 1) + ACC + txt.slice(p + 1); };
    for (var k = 0; k < L.length; k++) {
      var x = L[k], n = L[k + 1], p = L[k - 1], c = x.c;
      if (c === 'c' && n && n.c === 'h') { r += 'k'; k++; continue; }
      if (c === 'p' && n && n.c === 'h') { r += 'f'; k++; continue; }
      if (c === 't' && n && n.c === 'h') { r += 't'; k++; continue; }
      if (c === 'h') { if (style === 'de') r += 'h'; continue; }
      if (c === 'q' && n && n.c === 'u') { r += 'kw'; k++; continue; }
      if (c === 'g' && n && n.c === 'n' && style === 'ro') { r += 'nj'; k++; continue; }
      if (c === 's' && n && n.c === 'c' && front(k + 2)) { r += (style === 'ro' ? 'sch' : 'sz'); k++; continue; }
      if (c === 'c' && n && n.c === 'c' && front(k + 2)) { r += (style === 'ro' ? 'ttsch' : 'kz'); k++; continue; }
      if (c === 'c') { r += front(k + 1) ? (style === 'ro' ? 'tsch' : 'z') : 'k'; continue; }
      if (c === 'g' && style === 'ro' && front(k + 1)) { r += (p && p.c === 'g') ? 'dsch' : 'dsch'; if (p && p.c === 'g') r = r.slice(0, -5) + 'ddsch'; continue; }
      if (c === 't' && n && n.c === 'i' && isV(L[k + 2]) && !(p && 'stx'.indexOf(p.c) >= 0)) { r += (style === 'ro' ? 'ts' : 'z'); continue; }
      if ((c === 'a' || c === 'o') && n && n.c === 'e' && !n.hi) { r += a(style === 'ro' ? 'e' : (c === 'a' ? 'ä' : 'ö'), x.acc || n.acc); k++; continue; }
      if (c === 'e' && k === 0 && n && n.c === 'u') { r += a('e', x.acc) + '·' + a('u', n.acc); k++; continue; }
      if ((c === 'i' || c === 'j') && ((k === 0 && isV(n)) || (isV(p) && isV(n)))) { r += 'j'; continue; }
      if (c === 'j') { r += 'j'; continue; }
      if (c === 'v') { r += 'w'; continue; }
      if (c === 'x') { r += (style === 'ro' ? 'ks' : 'x'); continue; }
      if (c === 'z') { r += (style === 'ro' ? 'ds' : 'z'); continue; }
      if (c === 'y') { r += a(style === 'ro' ? 'i' : 'ü', x.acc); continue; }
      r += a(c, x.acc);
    }
    r = r.normalize('NFC');
    if (cap) r = r.charAt(0).toUpperCase() + r.slice(1);
    out += r;
  }
  return out;
}
function plain(src) { return src.normalize('NFD').replace(/[́̈]/g, '').normalize('NFC'); }
function easterDate(y) {
  var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}
function litDayName(date) {
  var WD = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  var DAY = 86400000;
  var d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  var y = d.getFullYear();
  var diff = function (a, b) { return Math.round((a - b) / DAY); };
  var add = function (a, n) { return new Date(a.getFullYear(), a.getMonth(), a.getDate() + n); };
  var adventStart = function (yy) { var c = new Date(yy, 11, 25); return add(c, -((c.getDay() || 7) + 21)); };
  var baptism = function (yy) { var e = new Date(yy, 0, 6); return add(e, 7 - e.getDay()); };
  var wd = WD[d.getDay()], sun = d.getDay() === 0;
  var easter = easterDate(y), ash = add(easter, -46), pent = add(easter, 49), adv = adventStart(y), bap = baptism(y);
  var nth = function (n, word) { return sun ? n + '. ' + word.replace('woche', 'sonntag').replace('Woche', 'Sonntag') : wd + ' der ' + n + '. ' + word; };
  if (d >= adv && d < new Date(y, 11, 25)) return sun ? (Math.floor(diff(d, adv) / 7) + 1) + '. Adventssonntag' : wd + ' der ' + (Math.floor(diff(d, adv) / 7) + 1) + '. Adventswoche';
  if (diff(d, bap) === 0) return 'Taufe des Herrn';
  if (diff(d, ash) === 0) return 'Aschermittwoch';
  var named = { '-3': 'Gründonnerstag', '-2': 'Karfreitag', '-1': 'Karsamstag', '0': 'Ostersonntag', '1': 'Ostermontag', '49': 'Pfingstsonntag' };
  if (named[String(diff(d, easter))]) return named[String(diff(d, easter))];
  if (d.getMonth() === 11 && d.getDate() === 25) return 'Hochfest der Geburt des Herrn';
  if (d.getMonth() === 11 && d.getDate() > 25) return (d.getDate() - 24) + '. Tag der Weihnachtsoktav';
  if (d.getMonth() === 0 && d.getDate() === 1) return 'Hochfest der Gottesmutter Maria';
  if (d.getMonth() === 0 && d.getDate() === 6) return 'Erscheinung des Herrn';
  if (d >= new Date(y, 11, 25) || d <= bap) return wd + ' der Weihnachtszeit';
  if (d < ash) { var w = Math.floor(diff(d, bap) / 7) + 1; return sun ? w + '. Sonntag im Jahreskreis' : wd + ' der ' + w + '. Woche im Jahreskreis'; }
  if (d < easter) {
    var lent1 = add(ash, 4);
    if (d < lent1) return wd + ' nach Aschermittwoch';
    var lw = Math.floor(diff(d, lent1) / 7) + 1;
    if (lw === 6) return sun ? 'Palmsonntag' : wd + ' der Karwoche';
    return sun ? lw + '. Fastensonntag' : wd + ' der ' + lw + '. Fastenwoche';
  }
  if (d <= pent) {
    var ew = Math.floor(diff(d, easter) / 7) + 1;
    if (ew === 1) return wd + ' der Osteroktav';
    return sun ? ew + '. Sonntag der Osterzeit' : wd + ' der ' + ew + '. Osterwoche';
  }
  var s = add(d, -d.getDay());
  var ow = 34 - Math.round(diff(add(adv, -7), s) / 7);
  return sun ? ow + '. Sonntag im Jahreskreis' : wd + ' der ' + ow + '. Woche im Jahreskreis';
}
// Tagesfeier nach dem Regionalkalender für das deutsche Sprachgebiet.
// Grundlage: Grundordnung des Kirchenjahres (GrKir), Nr. 5, 6, 56 f, 59, 60
// und das Verzeichnis der liturgischen Tage nach ihrer Rangordnung
// (DBK, Arbeitshilfen Nr. 77, Die Messfeier – Dokumentensammlung, 2015).
// Kleinere Zahl = höherer Rang (1 bis 13 wie im Verzeichnis).
// Kalender von 1962: Sonntage und bewegliche Feste (Rubriken von 1960)
function lit62(d) {
  d = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  var DAY = 86400000, y = d.getFullYear(), m = d.getMonth(), dd = d.getDate(), sun = d.getDay() === 0;
  var diff = function (a, b) { return Math.round((a - b) / DAY); };
  var add = function (a, n) { return new Date(a.getFullYear(), a.getMonth(), a.getDate() + n); };
  var E = easterDate(y), e = diff(d, E);
  var c = new Date(y, 11, 25), adv = add(c, -((c.getDay() || 7) + 21));
  var r = function (name, cls, isSun) { return { name: name, cls: cls, sun: !!isSun }; };
  // bewegliche Feste an Wochentagen
  var MOV = { '-46': ['Aschermittwoch', 'I'], '-3': ['Gründonnerstag', 'I'], '-2': ['Karfreitag', 'I'], '-1': ['Karsamstag', 'I'],
    '1': ['Ostermontag', 'I'], '2': ['Osterdienstag', 'I'], '39': ['Christi Himmelfahrt', 'I'], '50': ['Pfingstmontag', 'I'],
    '51': ['Pfingstdienstag', 'I'], '60': ['Fronleichnam', 'I'], '68': ['Heiligstes Herz Jesu', 'I'] };
  if (!sun) {
    if (MOV[String(e)]) return r(MOV[String(e)][0], MOV[String(e)][1], false);
    if (m === 0 && dd === 2) { var j = new Date(y, 0, 2); var hasSun = false; for (var q = 2; q <= 5; q++) if (new Date(y, 0, q).getDay() === 0) hasSun = true; if (!hasSun) return r('Fest des Heiligsten Namens Jesu', 'II', false); }
    return null;
  }
  if (d >= adv && d < c) return r((Math.floor(diff(d, adv) / 7) + 1) + '. Adventssonntag', 'I', true);
  if (m === 11 && dd > 25) return r('Sonntag in der Weihnachtsoktav', 'II', true);
  if (m === 0 && dd >= 2 && dd <= 5) return r('Fest des Heiligsten Namens Jesu', 'II', true);
  if (m === 0 && dd >= 7 && dd <= 13) return r('Fest der Heiligen Familie', 'II', true);
  if (m === 9 && dd >= 25) return r('Christkönigsfest', 'I', true);
  var NAMED = { '-63': ['Sonntag Septuagesima', 'II'], '-56': ['Sonntag Sexagesima', 'II'], '-49': ['Sonntag Quinquagesima', 'II'],
    '-14': ['Passionssonntag', 'I'], '-7': ['Palmsonntag', 'I'], '0': ['Ostersonntag', 'I'], '7': ['Weißer Sonntag', 'I'],
    '42': ['Sonntag nach Christi Himmelfahrt', 'II'], '49': ['Pfingstsonntag', 'I'], '56': ['Dreifaltigkeitssonntag', 'I'] };
  if (NAMED[String(e)]) return r(NAMED[String(e)][0], NAMED[String(e)][1], true);
  if (e >= -42 && e <= -21) return r(((e + 42) / 7 + 1) + '. Fastensonntag', 'I', true);
  if (e >= 14 && e <= 35) return r((e / 7 + 1) + '. Sonntag nach Ostern', 'II', true);
  if (e < -63) {
    var hf = new Date(y, 0, 7); while (hf.getDay() !== 0) hf = add(hf, 1);
    return r((Math.round(diff(d, hf) / 7) + 1) + '. Sonntag nach Erscheinung', 'II', true);
  }
  var n = Math.round(diff(d, add(E, 49)) / 7);
  if (diff(adv, d) === 7) n = 24;
  else if (n >= 24) return r('Nachgeholter Sonntag nach Erscheinung', 'II', true);
  return r(n + '. Sonntag nach Pfingsten', 'II', true);
}
function litTemporale(d) {
  d = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  var DAY = 86400000, y = d.getFullYear();
  var diff = function (a, b) { return Math.round((a - b) / DAY); };
  var add = function (a, n) { return new Date(a.getFullYear(), a.getMonth(), a.getDate() + n); };
  var E = easterDate(y), e = diff(d, E), sun = d.getDay() === 0;
  var c = new Date(y, 11, 25), adv = add(c, -((c.getDay() || 7) + 21));
  var m = d.getMonth(), dd = d.getDate();
  var name = litDayName(d);
  var r = function (rank, label, nm) { return { rank: rank, label: label, name: nm || name }; };
  if (e === -3) return r(1, 'Österliches Triduum');
  if (e === -2 || e === -1) return r(1, 'Österliches Triduum');
  if (e === 0) return r(1, 'Hochfest');
  if (e >= 1 && e <= 7) return r(2, e === 7 ? 'Sonntag' : 'Tag in der Osteroktav', e === 7 ? '2. Sonntag der Osterzeit (Weißer Sonntag, Sonntag der Barmherzigkeit)' : null);
  if (e === 39) return r(2, 'Hochfest', 'Christi Himmelfahrt');
  if (e === 49) return r(2, 'Hochfest');
  if (e === -46) return r(2, 'Beginn der Fastenzeit');
  if (e >= -6 && e <= -4) return r(2, 'Karwoche');
  if (e === 56) return r(3, 'Hochfest', 'Dreifaltigkeitssonntag');
  if (e === 60) return r(3, 'Hochfest', 'Fronleichnam');
  if (e === 68) return r(3, 'Hochfest', 'Heiligstes Herz Jesu');
  if (m === 11 && dd === 25) return r(2, 'Hochfest');
  if (m === 0 && dd === 6) return r(2, 'Hochfest');
  if (sun && diff(d, adv) === -7) return r(3, 'Hochfest', 'Christkönigssonntag');
  var bap = (function () { var x = new Date(y, 0, 6); return add(x, 7 - x.getDay()); })();
  if (diff(d, bap) === 0) return r(5, 'Fest', 'Taufe des Herrn');
  // Heilige Familie: Sonntag in der Weihnachtsoktav, sonst 30. Dezember
  if (m === 11 && dd > 25 && (sun || (dd === 30 && c.getDay() === 0))) return r(5, 'Fest', 'Fest der Heiligen Familie');
  var lent = e > -46 && e < 0, advent = d >= adv && d < c, easterTime = e > 7 && e < 49;
  if (sun && (lent || advent || easterTime)) return r(2, 'Sonntag');
  if (sun) {
    if (m === 0 && dd >= 2 && dd <= 5) return r(6, 'Sonntag', '2. Sonntag nach Weihnachten');
    return r(6, 'Sonntag');
  }
  if (advent && dd >= 17) return r(9, 'Wochentag im Advent');
  if (m === 11 && dd > 25) return r(9, 'Tag in der Weihnachtsoktav');
  if (lent) return r(9, 'Wochentag der Fastenzeit');
  return r(13, 'Wochentag');
}
function litDay(d, saints) {
  d = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  var DAY = 86400000, y = d.getFullYear();
  var add = function (a, n) { return new Date(a.getFullYear(), a.getMonth(), a.getDate() + n); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var keyOf = function (x) { return pad(x.getMonth() + 1) + '-' + pad(x.getDate()); };
  var same = function (a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); };
  var HERRENFEST = { '02-02': 1, '08-06': 1, '09-14': 1, '11-09': 1 };
  var RANK = function (k, code) {
    if (code === 'H') return (k === '12-25' || k === '01-06') ? 2 : 3;
    if (code === 'F') return HERRENFEST[k] ? 5 : 7;
    return code === 'G' ? 10 : 12;
  };
  var LABEL = { H: 'Hochfest', F: 'Fest', G: 'Gebotener Gedenktag', g: 'Nicht gebotener Gedenktag' };
  // Bewegliche Gedenktage
  var E = easterDate(y);
  var movable = {};
  movable[keyOf(add(E, 50))] = [['G', 'Maria, Mutter der Kirche (Pfingstmontag)']];
  movable[keyOf(add(E, 69))] = [['G', 'Unbeflecktes Herz Mariä']];
  var entriesFor = function (x) {
    var k = keyOf(x), out = [];
    (saints[k] || []).forEach(function (s) { if (s[1] !== 'Geburt des Herrn' && s[1] !== 'Erscheinung des Herrn') out.push({ code: s[0], name: s[1], rank: RANK(k, s[0]) }); });
    (movable[k] || []).forEach(function (s) { out.push({ code: s[0], name: s[1], rank: RANK(k, s[0]) }); });
    return out;
  };
  // Verlegte Hochfeste (GrKir 5, 56 f, 60)
  var transferredTo = function (orig) {
    var t = litTemporale(orig), k = keyOf(orig);
    if (t.rank > 3) return orig;
    var E2 = easterDate(orig.getFullYear()), DAYS = Math.round((orig - E2) / DAY);
    if (k === '03-25' && DAYS >= -7 && DAYS <= 7) return add(E2, 8);
    if (k === '03-19' && DAYS >= -7 && DAYS <= -1) return add(E2, -8);
    if (t.rank === 2 && orig.getDay() === 0) return add(orig, 1);
    if (t.rank === 3) { var prev = add(orig, -1); if (litTemporale(prev).rank > 8) return prev; }
    var n = add(orig, 1);
    while (litTemporale(n).rank <= 8 || entriesFor(n).some(function (s) { return s.rank <= 8; })) n = add(n, 1);
    return n;
  };
  var cands = [];
  entriesFor(d).forEach(function (s) {
    if (s.code !== 'H') { cands.push(s); return; }
    if (same(transferredTo(d), d)) cands.push(s);
  });
  // Hochfeste, die auf diesen Tag verlegt wurden
  for (var off = -20; off <= 20; off++) {
    if (off === 0) continue;
    var o = add(d, off);
    entriesFor(o).forEach(function (s) { if (s.code === 'H' && same(transferredTo(o), d)) cands.push({ code: 'H', name: s.name + ' (verlegt)', rank: s.rank }); });
  }
  var t = litTemporale(d);
  cands.sort(function (a, b) { return a.rank - b.rank; });
  var top = cands[0];
  if (top && top.rank < t.rank) {
    // gleichrangige Gedenktage nebeneinander (an einem gebotenen Gedenktag entfallen die nichtgebotenen)
    var rest = cands.slice(1).filter(function (s) { return (top.code === 'G' || top.code === 'g') && s.rank === top.rank; }).map(function (s) { return s.name; });
    // Allerseelen steht im Rang der Hochfeste (GrKir 59, Nr. 3), ist aber selbst kein Hochfest
    return { name: top.name, rank: top.name === 'Allerseelen' ? 'Gedächtnis aller verstorbenen Gläubigen' : LABEL[top.code], others: rest };
  }
  // Tag des Kirchenjahres; Gedenktage an den Tagen nach Nr. 9 nur als Kommemoration
  var comm = t.rank === 9 ? cands.filter(function (s) { return s.code === 'G' || s.code === 'g'; }).map(function (s) { return s.name + ' (Kommemoration)'; }) : [];
  return { name: t.name, rank: t.label, others: comm };
}
// Schriftstellen je Geheimnis: vollständige Erzählabschnitte rund um die Kernverse
// der Rosenkranzseiten des Vatikans und der US-Bischofskonferenz
var BIBEL = {
 gaudiosa: ['Lk 1,26-38', 'Lk 1,39-56', 'Lk 2,1-20', 'Lk 2,21-40', 'Lk 2,41-52'],
 luminosa: ['Mt 3,13-17', 'Joh 2,1-11', 'Mk 1,14-15', 'Mt 17,1-9', 'Mt 26,26-29'],
 dolorosa: ['Mt 26,36-46', 'Mk 15,6-15', 'Mt 27,27-31', 'Lk 23,26-32', 'Lk 23,33-49'],
 gloriosa: ['Lk 24,1-12', 'Apg 1,6-11', 'Apg 2,1-13', 'Lk 1,46-55 · 1 Kor 15,20-26', 'Offb 12,1-6']
};
// Weitere Schriftstellen nach prayinglatin.com (Psalmen und Hoheslied auf die Zählung der Einheitsübersetzung umgerechnet,
// Sir und Jdt in Vulgata-Zählung belassen). Stellen, die schon in der Hauptstelle stehen, sind entfernt.
// Lichtreiche: Stellen aus Rosarium Virginis Mariae 21, auf der Startseite nur als Gesamtverweis genannt
var BIBEL_MORE = {
 gaudiosa: ['Mt 1,18', '', '1 Kor 15,45-48', '', ''],
 luminosa: ['2 Kor 5,21; Mt 3,17 par.', 'Joh 2,1-12', 'Mk 1,15; Mk 2,3-13; Lk 7,47-48; Joh 20,22-23', 'Lk 9,35 par.', 'Joh 13,1'],
 dolorosa: ['Mt 26,47-57; Mk 14,32-52; Lk 22,39-54; Joh 18,1-12', 'Mt 27,26; Joh 19,1; Weisheit 2,12-20; Jesaja 50,6; 53,5',
   'Mk 15,17-20; Joh 19,2-8; Jesaja 63,2', 'Mt 27,32-33; Mk 15,20-22; Lk 9,22-26; 14,27; Joh 19,16-22',
   'Mt 27,33-53; 24,13; Mk 15,24-40; Lk 6,27-35; Joh 19,23-30; 14,6; 10,17; Ps 22,2.9-19'],
 gloriosa: ['Mt 27,62-65; 28,1-10; Mk 16,1-16; Lk 24,13-35; Joh 20,1-31', 'Mk 16,19; Lk 24,46-53; Röm 8,34',
   'Apg 1,13-14; 2,14-42; Hebr 3,7-8; 1 Kor 2,12-15; Röm 8,7-13', 'Hohelied 2,10; 6,9; Ps 16,10; 45,10-12.14; 132,8',
   'Offb 11,19; Jesus Sirach 24,23-31 (Vulgata); Judit 16,10; 13,22-23 (Vulgata); Hohelied 6,10']
};
var MYST_STRESS = {
 gaudiosa: ['Annuntiátio', 'Visitátio', 'Natívitas', 'Praesentátio', 'Invéntio in Témplo'],
 luminosa: ['Baptísma ápud Iordánem', 'Autorevelátio ápud Canénse Matrimónium', 'Régni Déi Proclamátio', 'Transfigurátio', 'Eucharístiae Institútio'],
 dolorosa: ['Cruciátus in Hórto', 'Flagellátio', 'Coronátio cum Spínis', 'Baiulátio Crúcis', 'Crucifíxio'],
 gloriosa: ['Resurréctio', 'Ascénsio', 'Descénsus Spíritus Sáncti', 'Assúmptio', 'Coronátio']
};
var TRAD_STRESS = {
 gaudiosa: ['Annuntiátio', 'Visitátio', 'Natívitas', 'Purificátio', 'Invéntio in Témplo'],
 dolorosa: ['Agónia in Hórto', 'Flagellátio', 'Coronátio Spínis', 'Baiulátio Crúcis', 'Crucifíxio'],
 gloriosa: ['Resurréctio', 'Ascénsio', 'Descénsus Spíritus Sáncti', 'Assúmptio', 'Coronátio']
};

// BIBELTEXT:start (Einheitsübersetzung 2016, erzeugt mit make_bibeltexte.py)
var BIBELTEXT = {"gaudiosa":[{"t":"Verkündigung","kr":"Lk 1,38","k":"Da sagte Maria: Siehe, ich bin die Magd des Herrn; mir geschehe, wie du es gesagt hast. Danach verließ sie der Engel.","bl":[{"b":"Lukas","r":"Lk 1,26-38","v":[[26,"Im sechsten Monat wurde der Engel Gabriel von Gott in eine Stadt in Galiläa namens Nazaret",0],[27,"zu einer Jungfrau gesandt. Sie war mit einem Mann namens Josef verlobt, der aus dem Haus David stammte. Der Name der Jungfrau war Maria.",0],[28,"Der Engel trat bei ihr ein und sagte: Sei gegrüßt, du Begnadete, der Herr ist mit dir.",0],[29,"Sie erschrak über die Anrede und überlegte, was dieser Gruß zu bedeuten habe.",0],[30,"Da sagte der Engel zu ihr: Fürchte dich nicht, Maria; denn du hast bei Gott Gnade gefunden.",0],[31,"Siehe, du wirst schwanger werden und einen Sohn wirst du gebären; dem sollst du den Namen Jesus geben.",0],[32,"Er wird groß sein und Sohn des Höchsten genannt werden. Gott, der Herr, wird ihm den Thron seines Vaters David geben.",0],[33,"Er wird über das Haus Jakob in Ewigkeit herrschen und seine Herrschaft wird kein Ende haben.",0],[34,"Maria sagte zu dem Engel: Wie soll das geschehen, da ich keinen Mann erkenne?",0],[35,"Der Engel antwortete ihr: Heiliger Geist wird über dich kommen und Kraft des Höchsten wird dich überschatten. Deshalb wird auch das Kind heilig und Sohn Gottes genannt werden.",0],[36,"Siehe, auch Elisabet, deine Verwandte, hat noch in ihrem Alter einen Sohn empfangen; obwohl sie als unfruchtbar gilt, ist sie schon im sechsten Monat.",0],[37,"Denn für Gott ist nichts unmöglich.",0],[38,"Da sagte Maria: Siehe, ich bin die Magd des Herrn; mir geschehe, wie du es gesagt hast. Danach verließ sie der Engel.",1]]},{"b":"Matthäus","r":"Mt 1,18-25","v":[[18,"Mit der Geburt Jesu Christi war es so: Maria, seine Mutter, war mit Josef verlobt; noch bevor sie zusammengekommen waren, zeigte sich, dass sie ein Kind erwartete - durch das Wirken des Heiligen Geistes.",0],[19,"Josef, ihr Mann, der gerecht war und sie nicht bloßstellen wollte, beschloss, sich in aller Stille von ihr zu trennen.",0],[20,"Während er noch darüber nachdachte, siehe, da erschien ihm ein Engel des Herrn im Traum und sagte: Josef, Sohn Davids, fürchte dich nicht, Maria als deine Frau zu dir zu nehmen; denn das Kind, das sie erwartet, ist vom Heiligen Geist.",0],[21,"Sie wird einen Sohn gebären; ihm sollst du den Namen Jesus geben; denn er wird sein Volk von seinen Sünden erlösen.",0],[22,"Dies alles ist geschehen, damit sich erfüllte, was der Herr durch den Propheten gesagt hat:",0],[23,"Siehe: Die Jungfrau wird empfangen\nund einen Sohn gebären\nund sie werden ihm den Namen Immanuel geben,\ndas heißt übersetzt: Gott mit uns.",0],[24,"Als Josef erwachte, tat er, was der Engel des Herrn ihm befohlen hatte, und nahm seine Frau zu sich.",0],[25,"Er erkannte sie aber nicht, bis sie ihren Sohn gebar. Und er gab ihm den Namen Jesus.",0]]}]},{"t":"Heimsuchung","kr":"Lk 1,42","k":"und rief mit lauter Stimme: Gesegnet bist du unter den Frauen und gesegnet ist die Frucht deines Leibes.","bl":[{"b":"Lukas","r":"Lk 1,39-56","v":[[39,"In diesen Tagen machte sich Maria auf den Weg und eilte in eine Stadt im Bergland von Judäa.",0],[40,"Sie ging in das Haus des Zacharias und begrüßte Elisabet.",0],[41,"Und es geschah, als Elisabet den Gruß Marias hörte, hüpfte das Kind in ihrem Leib. Da wurde Elisabet vom Heiligen Geist erfüllt",0],[42,"und rief mit lauter Stimme: Gesegnet bist du unter den Frauen und gesegnet ist die Frucht deines Leibes.",1],[43,"Wer bin ich, dass die Mutter meines Herrn zu mir kommt?",0],[44,"Denn siehe, in dem Augenblick, als ich deinen Gruß hörte, hüpfte das Kind vor Freude in meinem Leib.",0],[45,"Und selig, die geglaubt hat, dass sich erfüllt, was der Herr ihr sagen ließ.",0],[46,"Da sagte Maria: Meine Seele preist die Größe des Herrn",0],[47,"und mein Geist jubelt über Gott, meinen Retter.",0],[48,"Denn auf die Niedrigkeit seiner Magd hat er geschaut.\nSiehe, von nun an preisen mich selig alle Geschlechter.",0],[49,"Denn der Mächtige hat Großes an mir getan\nund sein Name ist heilig.",0],[50,"Er erbarmt sich von Geschlecht zu Geschlecht\nüber alle, die ihn fürchten.",0],[51,"Er vollbringt mit seinem Arm machtvolle Taten:\nEr zerstreut, die im Herzen voll Hochmut sind;",0],[52,"er stürzt die Mächtigen vom Thron\nund erhöht die Niedrigen.",0],[53,"Die Hungernden beschenkt er mit seinen Gaben\nund lässt die Reichen leer ausgehen.",0],[54,"Er nimmt sich seines Knechtes Israel an\nund denkt an sein Erbarmen,",0],[55,"das er unsern Vätern verheißen hat,\nAbraham und seinen Nachkommen auf ewig.",0],[56,"Und Maria blieb etwa drei Monate bei ihr; dann kehrte sie nach Hause zurück.",0]]}]},{"t":"Geburt Jesu","kr":"Lk 2,7","k":"und sie gebar ihren Sohn, den Erstgeborenen. Sie wickelte ihn in Windeln und legte ihn in eine Krippe, weil in der Herberge kein Platz für sie war.","bl":[{"b":"Lukas","r":"Lk 2,1-20","v":[[1,"Es geschah aber in jenen Tagen, dass Kaiser Augustus den Befehl erließ, den ganzen Erdkreis in Steuerlisten einzutragen.",0],[2,"Diese Aufzeichnung war die erste; damals war Quirinius Statthalter von Syrien.",0],[3,"Da ging jeder in seine Stadt, um sich eintragen zu lassen.",0],[4,"So zog auch Josef von der Stadt Nazaret in Galiläa hinauf nach Judäa in die Stadt Davids, die Betlehem heißt; denn er war aus dem Haus und Geschlecht Davids.",0],[5,"Er wollte sich eintragen lassen mit Maria, seiner Verlobten, die ein Kind erwartete.",0],[6,"Es geschah, als sie dort waren, da erfüllten sich die Tage, dass sie gebären sollte,",0],[7,"und sie gebar ihren Sohn, den Erstgeborenen. Sie wickelte ihn in Windeln und legte ihn in eine Krippe, weil in der Herberge kein Platz für sie war.",1],[8,"In dieser Gegend lagerten Hirten auf freiem Feld und hielten Nachtwache bei ihrer Herde.",0],[9,"Da trat ein Engel des Herrn zu ihnen und die Herrlichkeit des Herrn umstrahlte sie und sie fürchteten sich sehr.",0],[10,"Der Engel sagte zu ihnen: Fürchtet euch nicht, denn siehe, ich verkünde euch eine große Freude, die dem ganzen Volk zuteilwerden soll:",0],[11,"Heute ist euch in der Stadt Davids der Retter geboren; er ist der Christus, der Herr.",0],[12,"Und das soll euch als Zeichen dienen: Ihr werdet ein Kind finden, das, in Windeln gewickelt, in einer Krippe liegt.",0],[13,"Und plötzlich war bei dem Engel ein großes himmlisches Heer, das Gott lobte und sprach:",0],[14,"Ehre sei Gott in der Höhe\nund Friede auf Erden\nden Menschen seines Wohlgefallens.",0],[15,"Und es geschah, als die Engel von ihnen in den Himmel zurückgekehrt waren, sagten die Hirten zueinander: Lasst uns nach Betlehem gehen, um das Ereignis zu sehen, das uns der Herr kundgetan hat!",0],[16,"So eilten sie hin und fanden Maria und Josef und das Kind, das in der Krippe lag.",0],[17,"Als sie es sahen, erzählten sie von dem Wort, das ihnen über dieses Kind gesagt worden war.",0],[18,"Und alle, die es hörten, staunten über das, was ihnen von den Hirten erzählt wurde.",0],[19,"Maria aber bewahrte alle diese Worte und erwog sie in ihrem Herzen.",0],[20,"Die Hirten kehrten zurück, rühmten Gott und priesen ihn für alles, was sie gehört und gesehen hatten, so wie es ihnen gesagt worden war.",0]]},{"b":"Matthäus","r":"Mt 2,1-12","v":[[1,"Als Jesus zur Zeit des Königs Herodes in Betlehem in Judäa geboren worden war, siehe, da kamen Sterndeuter aus dem Osten nach Jerusalem",0],[2,"und fragten: Wo ist der neugeborene König der Juden? Wir haben seinen Stern aufgehen sehen und sind gekommen, um ihm zu huldigen.",0],[3,"Als König Herodes das hörte, erschrak er und mit ihm ganz Jerusalem.",0],[4,"Er ließ alle Hohepriester und Schriftgelehrten des Volkes zusammenkommen und erkundigte sich bei ihnen, wo der Christus geboren werden solle.",0],[5,"Sie antworteten ihm: in Betlehem in Judäa; denn so steht es geschrieben bei dem Propheten:",0],[6,"Du, Betlehem im Gebiet von Juda,\nbist keineswegs die unbedeutendste\nunter den führenden Städten von Juda;\ndenn aus dir wird ein Fürst hervorgehen,\nder Hirt meines Volkes Israel.",0],[7,"Danach rief Herodes die Sterndeuter heimlich zu sich und ließ sich von ihnen genau sagen, wann der Stern erschienen war.",0],[8,"Dann schickte er sie nach Betlehem und sagte: Geht und forscht sorgfältig nach dem Kind; und wenn ihr es gefunden habt, berichtet mir, damit auch ich hingehe und ihm huldige!",0],[9,"Nach diesen Worten des Königs machten sie sich auf den Weg. Und siehe, der Stern, den sie hatten aufgehen sehen, zog vor ihnen her bis zu dem Ort, wo das Kind war; dort blieb er stehen.",0],[10,"Als sie den Stern sahen, wurden sie von sehr großer Freude erfüllt.",0],[11,"Sie gingen in das Haus und sahen das Kind und Maria, seine Mutter; da fielen sie nieder und huldigten ihm. Dann holten sie ihre Schätze hervor und brachten ihm Gold, Weihrauch und Myrrhe als Gaben dar.",0],[12,"Weil ihnen aber im Traum geboten wurde, nicht zu Herodes zurückzukehren, zogen sie auf einem anderen Weg heim in ihr Land.",0]]},{"b":"Johannes","r":"Joh 1,1-14","v":[[1,"Im Anfang war das Wort und das Wort war bei Gott und das Wort war Gott.",0],[2,"Dieses war im Anfang bei Gott.",0],[3,"Alles ist durch das Wort geworden und ohne es wurde nichts, was geworden ist.",0],[4,"In ihm war Leben und das Leben war das Licht der Menschen.",0],[5,"Und das Licht leuchtet in der Finsternis und die Finsternis hat es nicht erfasst.",0],[6,"Ein Mensch trat auf, von Gott gesandt; sein Name war Johannes.",0],[7,"Er kam als Zeuge, um Zeugnis abzulegen für das Licht, damit alle durch ihn zum Glauben kommen.",0],[8,"Er war nicht selbst das Licht, er sollte nur Zeugnis ablegen für das Licht.",0],[9,"Das wahre Licht, das jeden Menschen erleuchtet, kam in die Welt.",0],[10,"Er war in der Welt und die Welt ist durch ihn geworden, aber die Welt erkannte ihn nicht.",0],[11,"Er kam in sein Eigentum, aber die Seinen nahmen ihn nicht auf.",0],[12,"Allen aber, die ihn aufnahmen, gab er Macht, Kinder Gottes zu werden, allen, die an seinen Namen glauben,",0],[13,"die nicht aus dem Blut, nicht aus dem Willen des Fleisches, nicht aus dem Willen des Mannes, sondern aus Gott geboren sind.",0],[14,"Und das Wort ist Fleisch geworden und hat unter uns gewohnt und wir haben seine Herrlichkeit geschaut, die Herrlichkeit des einzigen Sohnes vom Vater, voll Gnade und Wahrheit.",0]]}]},{"t":"Darstellung im Tempel","kr":"Lk 2,30-32","k":"Denn meine Augen haben das Heil gesehen,\ndas du vor allen Völkern bereitet hast,\nein Licht, das die Heiden erleuchtet,\nund Herrlichkeit für dein Volk Israel.","bl":[{"b":"Lukas","r":"Lk 2,21-40","v":[[21,"Als acht Tage vorüber waren und das Kind beschnitten werden sollte, gab man ihm den Namen Jesus, den der Engel genannt hatte, bevor das Kind im Mutterleib empfangen war.",0],[22,"Als sich für sie die Tage der vom Gesetz des Mose vorgeschriebenen Reinigung erfüllt hatten, brachten sie das Kind nach Jerusalem hinauf, um es dem Herrn darzustellen,",0],[23,"wie im Gesetz des Herrn geschrieben ist: Jede männliche Erstgeburt soll dem Herrn heilig genannt werden.",0],[24,"Auch wollten sie ihr Opfer darbringen, wie es das Gesetz des Herrn vorschreibt: ein Paar Turteltauben oder zwei junge Tauben.",0],[25,"Und siehe, in Jerusalem lebte ein Mann namens Simeon. Dieser Mann war gerecht und fromm und wartete auf den Trost Israels und der Heilige Geist ruhte auf ihm.",0],[26,"Vom Heiligen Geist war ihm offenbart worden, er werde den Tod nicht schauen, ehe er den Christus des Herrn gesehen habe.",0],[27,"Er wurde vom Geist in den Tempel geführt; und als die Eltern das Kind Jesus hereinbrachten, um mit ihm zu tun, was nach dem Gesetz üblich war,",0],[28,"nahm Simeon das Kind in seine Arme und pries Gott mit den Worten:",0],[29,"Nun lässt du, Herr, deinen Knecht,\nwie du gesagt hast, in Frieden scheiden.",0],[30,"Denn meine Augen haben das Heil gesehen,",1],[31,"das du vor allen Völkern bereitet hast,",1],[32,"ein Licht, das die Heiden erleuchtet,\nund Herrlichkeit für dein Volk Israel.",1],[33,"Sein Vater und seine Mutter staunten über die Worte, die über Jesus gesagt wurden.",0],[34,"Und Simeon segnete sie und sagte zu Maria, der Mutter Jesu: Siehe, dieser ist dazu bestimmt, dass in Israel viele zu Fall kommen und aufgerichtet werden, und er wird ein Zeichen sein, dem widersprochen wird, -",0],[35,"und deine Seele wird ein Schwert durchdringen. So sollen die Gedanken vieler Herzen offenbar werden.",0],[36,"Damals lebte auch Hanna, eine Prophetin, eine Tochter Penuëls, aus dem Stamm Ascher. Sie war schon hochbetagt. Als junges Mädchen hatte sie geheiratet und sieben Jahre mit ihrem Mann gelebt;",0],[37,"nun war sie eine Witwe von vierundachtzig Jahren. Sie hielt sich ständig im Tempel auf und diente Gott Tag und Nacht mit Fasten und Beten.",0],[38,"Zu derselben Stunde trat sie hinzu, pries Gott und sprach über das Kind zu allen, die auf die Erlösung Jerusalems warteten.",0],[39,"Als seine Eltern alles getan hatten, was das Gesetz des Herrn vorschreibt, kehrten sie nach Galiläa in ihre Stadt Nazaret zurück.",0],[40,"Das Kind wuchs heran und wurde stark, erfüllt mit Weisheit, und Gottes Gnade ruhte auf ihm.",0]]}]},{"t":"Wiederfinden im Tempel","kr":"Lk 2,49","k":"Da sagte er zu ihnen: Warum habt ihr mich gesucht? Wusstet ihr nicht, dass ich in dem sein muss, was meinem Vater gehört?","bl":[{"b":"Lukas","r":"Lk 2,41-52","v":[[41,"Die Eltern Jesu gingen jedes Jahr zum Paschafest nach Jerusalem.",0],[42,"Als er zwölf Jahre alt geworden war, zogen sie wieder hinauf, wie es dem Festbrauch entsprach.",0],[43,"Nachdem die Festtage zu Ende waren, machten sie sich auf den Heimweg. Der Knabe Jesus aber blieb in Jerusalem, ohne dass seine Eltern es merkten.",0],[44,"Sie meinten, er sei in der Pilgergruppe, und reisten eine Tagesstrecke weit; dann suchten sie ihn bei den Verwandten und Bekannten.",0],[45,"Als sie ihn nicht fanden, kehrten sie nach Jerusalem zurück und suchten nach ihm.",0],[46,"Da geschah es, nach drei Tagen fanden sie ihn im Tempel; er saß mitten unter den Lehrern, hörte ihnen zu und stellte Fragen.",0],[47,"Alle, die ihn hörten, waren erstaunt über sein Verständnis und über seine Antworten.",0],[48,"Als seine Eltern ihn sahen, waren sie voll Staunen und seine Mutter sagte zu ihm: Kind, warum hast du uns das angetan? Siehe, dein Vater und ich haben dich mit Schmerzen gesucht.",0],[49,"Da sagte er zu ihnen: Warum habt ihr mich gesucht? Wusstet ihr nicht, dass ich in dem sein muss, was meinem Vater gehört?",1],[50,"Doch sie verstanden das Wort nicht, das er zu ihnen gesagt hatte.",0],[51,"Dann kehrte er mit ihnen nach Nazaret zurück und war ihnen gehorsam. Seine Mutter bewahrte all die Worte in ihrem Herzen.",0],[52,"Jesus aber wuchs heran und seine Weisheit nahm zu und er fand Gefallen bei Gott und den Menschen.",0]]}]}],"luminosa":[{"t":"Taufe im Jordan","kr":"Mt 3,17","k":"Und siehe, eine Stimme aus dem Himmel sprach: Dieser ist mein geliebter Sohn, an dem ich Wohlgefallen gefunden habe.","bl":[{"b":"Matthäus","r":"Mt 3,13-17","v":[[13,"Zu dieser Zeit kam Jesus von Galiläa an den Jordan zu Johannes, um sich von ihm taufen zu lassen.",0],[14,"Johannes aber wollte es nicht zulassen und sagte zu ihm: Ich müsste von dir getauft werden und du kommst zu mir?",0],[15,"Jesus antwortete ihm: Lass es nur zu! Denn so können wir die Gerechtigkeit ganz erfüllen. Da gab Johannes nach.",0],[16,"Als Jesus getauft war, stieg er sogleich aus dem Wasser herauf. Und siehe, da öffnete sich der Himmel und er sah den Geist Gottes wie eine Taube auf sich herabkommen.",0],[17,"Und siehe, eine Stimme aus dem Himmel sprach: Dieser ist mein geliebter Sohn, an dem ich Wohlgefallen gefunden habe.",1]]},{"b":"Markus","r":"Mk 1,9-11","v":[[9,"Und es geschah in jenen Tagen, da kam Jesus aus Nazaret in Galiläa und ließ sich von Johannes im Jordan taufen.",0],[10,"Und sogleich, als er aus dem Wasser stieg, sah er, dass der Himmel aufriss und der Geist wie eine Taube auf ihn herabkam.",0],[11,"Und eine Stimme aus dem Himmel sprach: Du bist mein geliebter Sohn, an dir habe ich Wohlgefallen gefunden.",0]]},{"b":"Lukas","r":"Lk 3,21-22","v":[[21,"Es geschah aber, dass sich zusammen mit dem ganzen Volk auch Jesus taufen ließ. Und während er betete, öffnete sich der Himmel",0],[22,"und der Heilige Geist kam sichtbar in Gestalt einer Taube auf ihn herab und eine Stimme aus dem Himmel sprach: Du bist mein geliebter Sohn, an dir habe ich Wohlgefallen gefunden.",0]]},{"b":"Johannes","r":"Joh 1,29-34","v":[[29,"Am Tag darauf sah er Jesus auf sich zukommen und sagte: Seht, das Lamm Gottes, das die Sünde der Welt hinwegnimmt!",0],[30,"Er ist es, von dem ich gesagt habe: Nach mir kommt ein Mann, der mir voraus ist, weil er vor mir war.",0],[31,"Auch ich kannte ihn nicht; aber ich bin gekommen und taufe mit Wasser, damit er Israel offenbart wird.",0],[32,"Und Johannes bezeugte: Ich sah, dass der Geist vom Himmel herabkam wie eine Taube und auf ihm blieb.",0],[33,"Auch ich kannte ihn nicht; aber er, der mich gesandt hat, mit Wasser zu taufen, er hat mir gesagt: Auf wen du den Geist herabkommen und auf ihm bleiben siehst, der ist es, der mit dem Heiligen Geist tauft.",0],[34,"Und ich habe es gesehen und bezeugt: Dieser ist der Sohn Gottes.",0]]}]},{"t":"Hochzeit zu Kana","kr":"Joh 2,5","k":"Seine Mutter sagte zu den Dienern: Was er euch sagt, das tut!","bl":[{"b":"Johannes","r":"Joh 2,1-11","v":[[1,"Am dritten Tag fand in Kana in Galiläa eine Hochzeit statt und die Mutter Jesu war dabei.",0],[2,"Auch Jesus und seine Jünger waren zur Hochzeit eingeladen.",0],[3,"Als der Wein ausging, sagte die Mutter Jesu zu ihm: Sie haben keinen Wein mehr.",0],[4,"Jesus erwiderte ihr: Was willst du von mir, Frau? Meine Stunde ist noch nicht gekommen.",0],[5,"Seine Mutter sagte zu den Dienern: Was er euch sagt, das tut!",1],[6,"Es standen dort sechs steinerne Wasserkrüge, wie es der Reinigungssitte der Juden entsprach; jeder fasste ungefähr hundert Liter.",0],[7,"Jesus sagte zu den Dienern: Füllt die Krüge mit Wasser! Und sie füllten sie bis zum Rand.",0],[8,"Er sagte zu ihnen: Schöpft jetzt und bringt es dem, der für das Festmahl verantwortlich ist! Sie brachten es ihm.",0],[9,"Dieser kostete das Wasser, das zu Wein geworden war. Er wusste nicht, woher der Wein kam; die Diener aber, die das Wasser geschöpft hatten, wussten es. Da ließ er den Bräutigam rufen",0],[10,"und sagte zu ihm: Jeder setzt zuerst den guten Wein vor und erst, wenn die Gäste zu viel getrunken haben, den weniger guten. Du jedoch hast den guten Wein bis jetzt aufbewahrt.",0],[11,"So tat Jesus sein erstes Zeichen, in Kana in Galiläa, und offenbarte seine Herrlichkeit und seine Jünger glaubten an ihn.",0]]}]},{"t":"Verkündigung des Reiches Gottes","kr":"Mk 1,15","k":"und sprach: Die Zeit ist erfüllt, das Reich Gottes ist nahe. Kehrt um und glaubt an das Evangelium!","bl":[{"b":"Markus","r":"Mk 1,14-15","v":[[14,"Nachdem Johannes ausgeliefert worden war, ging Jesus nach Galiläa; er verkündete das Evangelium Gottes",0],[15,"und sprach: Die Zeit ist erfüllt, das Reich Gottes ist nahe. Kehrt um und glaubt an das Evangelium!",1]]},{"b":"Matthäus","r":"Mt 4,12-17","v":[[12,"Als Jesus hörte, dass Johannes ausgeliefert worden war, kehrte er nach Galiläa zurück.",0],[13,"Er verließ Nazaret, um in Kafarnaum zu wohnen, das am See liegt, im Gebiet von Sebulon und Naftali.",0],[14,"Denn es sollte sich erfüllen, was durch den Propheten Jesaja gesagt worden ist:",0],[15,"Das Land Sebulon und das Land Naftali,\ndie Straße am Meer, das Gebiet jenseits des Jordan,\ndas heidnische Galiläa:",0],[16,"Das Volk, das im Dunkel saß,\nhat ein helles Licht gesehen;\ndenen, die im Schattenreich des Todes wohnten,\nist ein Licht erschienen.",0],[17,"Von da an begann Jesus zu verkünden: Kehrt um! Denn das Himmelreich ist nahe.",0]]},{"b":"Lukas","r":"Lk 4,14-21","v":[[14,"Jesus kehrte, erfüllt von der Kraft des Geistes, nach Galiläa zurück. Und die Kunde von ihm verbreitete sich in der ganzen Gegend.",0],[15,"Er lehrte in den Synagogen und wurde von allen gepriesen.",0],[16,"So kam er auch nach Nazaret, wo er aufgewachsen war, und ging, wie gewohnt, am Sabbat in die Synagoge. Als er aufstand, um vorzulesen,",0],[17,"reichte man ihm die Buchrolle des Propheten Jesaja. Er öffnete sie und fand die Stelle, wo geschrieben steht:",0],[18,"Der Geist des Herrn ruht auf mir;\ndenn er hat mich gesalbt. Er hat mich gesandt,\ndamit ich den Armen eine frohe Botschaft bringe; damit ich den Gefangenen die Entlassung verkünde\nund den Blinden das Augenlicht; damit ich die Zerschlagenen in Freiheit setze",0],[19,"und ein Gnadenjahr des Herrn ausrufe.",0],[20,"Dann schloss er die Buchrolle, gab sie dem Synagogendiener und setzte sich. Die Augen aller in der Synagoge waren auf ihn gerichtet.",0],[21,"Da begann er, ihnen darzulegen: Heute hat sich das Schriftwort, das ihr eben gehört habt, erfüllt.",0]]}]},{"t":"Verklärung","kr":"Mt 17,5","k":"Noch während er redete, siehe, eine leuchtende Wolke überschattete sie und siehe, eine Stimme erscholl aus der Wolke: Dieser ist mein geliebter Sohn, an dem ich Wohlgefallen gefunden habe; auf ihn sollt ihr hören.","bl":[{"b":"Matthäus","r":"Mt 17,1-9","v":[[1,"Sechs Tage danach nahm Jesus Petrus, Jakobus und dessen Bruder Johannes zu sich und führte sie auf einen hohen Berg.",0],[2,"Und er wurde vor ihnen verwandelt; sein Gesicht leuchtete wie die Sonne und seine Kleider wurden weiß wie das Licht.",0],[3,"Und siehe, es erschienen ihnen Mose und Elija und redeten mit Jesus.",0],[4,"Und Petrus antwortete und sagte zu Jesus: Herr, es ist gut, dass wir hier sind. Wenn du willst, werde ich hier drei Hütten bauen, eine für dich, eine für Mose und eine für Elija.",0],[5,"Noch während er redete, siehe, eine leuchtende Wolke überschattete sie und siehe, eine Stimme erscholl aus der Wolke: Dieser ist mein geliebter Sohn, an dem ich Wohlgefallen gefunden habe; auf ihn sollt ihr hören.",1],[6,"Als die Jünger das hörten, warfen sie sich mit dem Gesicht zu Boden und fürchteten sich sehr.",0],[7,"Da trat Jesus zu ihnen, fasste sie an und sagte: Steht auf und fürchtet euch nicht!",0],[8,"Und als sie aufblickten, sahen sie niemanden außer Jesus allein.",0],[9,"Während sie den Berg hinabstiegen, gebot ihnen Jesus: Erzählt niemandem von dem, was ihr gesehen habt, bis der Menschensohn von den Toten auferweckt ist!",0]]},{"b":"Markus","r":"Mk 9,2-10","v":[[2,"Sechs Tage danach nahm Jesus Petrus, Jakobus und Johannes zu sich und führte sie auf einen hohen Berg, aber nur sie allein. Und er wurde vor ihnen verwandelt;",0],[3,"seine Kleider wurden strahlend weiß, so weiß, wie sie auf Erden kein Bleicher machen kann.",0],[4,"Da erschien ihnen Elija und mit ihm Mose und sie redeten mit Jesus.",0],[5,"Petrus sagte zu Jesus: Rabbi, es ist gut, dass wir hier sind. Wir wollen drei Hütten bauen, eine für dich, eine für Mose und eine für Elija.",0],[6,"Er wusste nämlich nicht, was er sagen sollte; denn sie waren vor Furcht ganz benommen.",0],[7,"Da kam eine Wolke und überschattete sie und es erscholl eine Stimme aus der Wolke: Dieser ist mein geliebter Sohn; auf ihn sollt ihr hören.",0],[8,"Als sie dann um sich blickten, sahen sie auf einmal niemanden mehr bei sich außer Jesus.",0],[9,"Während sie den Berg hinabstiegen, gebot er ihnen, niemandem zu erzählen, was sie gesehen hatten, bis der Menschensohn von den Toten auferstanden sei.",0],[10,"Dieses Wort beschäftigte sie und sie fragten einander, was das sei: von den Toten auferstehen.",0]]},{"b":"Lukas","r":"Lk 9,28-36","v":[[28,"Es geschah aber: Etwa acht Tage nach diesen Worten nahm Jesus Petrus, Johannes und Jakobus zu sich und stieg auf einen Berg, um zu beten.",0],[29,"Und während er betete, veränderte sich das Aussehen seines Gesichtes und sein Gewand wurde leuchtend weiß.",0],[30,"Und siehe, es redeten zwei Männer mit ihm. Es waren Mose und Elija;",0],[31,"sie erschienen in Herrlichkeit und sprachen von seinem Ende, das er in Jerusalem erfüllen sollte.",0],[32,"Petrus und seine Begleiter aber waren eingeschlafen, wurden jedoch wach und sahen Jesus in strahlendem Licht und die zwei Männer, die bei ihm standen.",0],[33,"Und es geschah, als diese sich von ihm trennen wollten, sagte Petrus zu Jesus: Meister, es ist gut, dass wir hier sind. Wir wollen drei Hütten bauen, eine für dich, eine für Mose und eine für Elija. Er wusste aber nicht, was er sagte.",0],[34,"Während er noch redete, kam eine Wolke und überschattete sie. Sie aber fürchteten sich, als sie in die Wolke hineingerieten.",0],[35,"Da erscholl eine Stimme aus der Wolke: Dieser ist mein auserwählter Sohn, auf ihn sollt ihr hören.",0],[36,"Während die Stimme erscholl, fanden sie Jesus allein. Und sie schwiegen und erzählten in jenen Tagen niemandem von dem, was sie gesehen hatten.",0]]}]},{"t":"Einsetzung der Eucharistie","kr":"Mt 26,26","k":"Während des Mahls nahm Jesus das Brot und sprach den Lobpreis; dann brach er das Brot, reichte es den Jüngern und sagte: Nehmt und esst; das ist mein Leib.","bl":[{"b":"Matthäus","r":"Mt 26,26-29","v":[[26,"Während des Mahls nahm Jesus das Brot und sprach den Lobpreis; dann brach er das Brot, reichte es den Jüngern und sagte: Nehmt und esst; das ist mein Leib.",1],[27,"Dann nahm er den Kelch, sprach das Dankgebet, gab ihn den Jüngern und sagte: Trinkt alle daraus;",0],[28,"das ist mein Blut des Bundes, das für viele vergossen wird zur Vergebung der Sünden.",0],[29,"Ich sage euch: Von jetzt an werde ich nicht mehr von dieser Frucht des Weinstocks trinken, bis zu dem Tag, an dem ich mit euch von Neuem davon trinke im Reich meines Vaters.",0]]},{"b":"Markus","r":"Mk 14,22-25","v":[[22,"Während des Mahls nahm er das Brot und sprach den Lobpreis; dann brach er das Brot, reichte es ihnen und sagte: Nehmt, das ist mein Leib.",0],[23,"Dann nahm er den Kelch, sprach das Dankgebet, gab ihn den Jüngern und sie tranken alle daraus.",0],[24,"Und er sagte zu ihnen: Das ist mein Blut des Bundes, das für viele vergossen wird.",0],[25,"Amen, ich sage euch: Ich werde nicht mehr von der Frucht des Weinstocks trinken bis zu dem Tag, an dem ich von Neuem davon trinke im Reich Gottes.",0]]},{"b":"Lukas","r":"Lk 22,14-20","v":[[14,"Als die Stunde gekommen war, legte er sich mit den Aposteln zu Tisch.",0],[15,"Und er sagte zu ihnen: Mit großer Sehnsucht habe ich danach verlangt, vor meinem Leiden dieses Paschamahl mit euch zu essen.",0],[16,"Denn ich sage euch: Ich werde es nicht mehr essen, bis es seine Erfüllung findet im Reich Gottes.",0],[17,"Und er nahm einen Kelch, sprach das Dankgebet und sagte: Nehmt diesen und teilt ihn untereinander!",0],[18,"Denn ich sage euch: Von nun an werde ich nicht mehr von der Frucht des Weinstocks trinken, bis das Reich Gottes kommt.",0],[19,"Und er nahm Brot, sprach das Dankgebet, brach es und reichte es ihnen mit den Worten: Das ist mein Leib, der für euch hingegeben wird. Tut dies zu meinem Gedächtnis!",0],[20,"Ebenso nahm er nach dem Mahl den Kelch und sagte: Dieser Kelch ist der neue Bund in meinem Blut, das für euch vergossen wird.",0]]},{"b":"Johannes","r":"Joh 13,1-15","v":[[1,"Es war vor dem Paschafest. Jesus wusste, dass seine Stunde gekommen war, um aus dieser Welt zum Vater hinüberzugehen. Da er die Seinen liebte, die in der Welt waren, liebte er sie bis zur Vollendung.",0],[2,"Es fand ein Mahl statt und der Teufel hatte Judas, dem Sohn des Simon Iskariot, schon ins Herz gegeben, ihn auszuliefern.",0],[3,"Jesus, der wusste, dass ihm der Vater alles in die Hand gegeben hatte und dass er von Gott gekommen war und zu Gott zurückkehrte,",0],[4,"stand vom Mahl auf, legte sein Gewand ab und umgürtete sich mit einem Leinentuch.",0],[5,"Dann goss er Wasser in eine Schüssel und begann, den Jüngern die Füße zu waschen und mit dem Leinentuch abzutrocknen, mit dem er umgürtet war.",0],[6,"Als er zu Simon Petrus kam, sagte dieser zu ihm: Du, Herr, willst mir die Füße waschen?",0],[7,"Jesus sagte zu ihm: Was ich tue, verstehst du jetzt noch nicht; doch später wirst du es begreifen.",0],[8,"Petrus entgegnete ihm: Niemals sollst du mir die Füße waschen! Jesus erwiderte ihm: Wenn ich dich nicht wasche, hast du keinen Anteil an mir.",0],[9,"Da sagte Simon Petrus zu ihm: Herr, dann nicht nur meine Füße, sondern auch die Hände und das Haupt.",0],[10,"Jesus sagte zu ihm: Wer vom Bad kommt, ist ganz rein und braucht sich nur noch die Füße zu waschen. Auch ihr seid rein, aber nicht alle.",0],[11,"Er wusste nämlich, wer ihn ausliefern würde; darum sagte er: Ihr seid nicht alle rein.",0],[12,"Als er ihnen die Füße gewaschen, sein Gewand wieder angelegt und Platz genommen hatte, sagte er zu ihnen: Begreift ihr, was ich an euch getan habe?",0],[13,"Ihr sagt zu mir Meister und Herr und ihr nennt mich mit Recht so; denn ich bin es.",0],[14,"Wenn nun ich, der Herr und Meister, euch die Füße gewaschen habe, dann müsst auch ihr einander die Füße waschen.",0],[15,"Ich habe euch ein Beispiel gegeben, damit auch ihr so handelt, wie ich an euch gehandelt habe.",0]]}]}],"dolorosa":[{"t":"Jesus betet am Ölberg","kr":"Mt 26,39","k":"Und er ging ein Stück weiter, warf sich auf sein Gesicht und betete: Mein Vater, wenn es möglich ist, gehe dieser Kelch an mir vorüber. Aber nicht wie ich will, sondern wie du willst.","bl":[{"b":"Matthäus","r":"Mt 26,36-46","v":[[36,"Darauf kam Jesus mit ihnen zu einem Grundstück, das man Getsemani nennt, und sagte zu den Jüngern: Setzt euch hier, während ich dorthin gehe und bete!",0],[37,"Und er nahm Petrus und die beiden Söhne des Zebedäus mit sich. Da ergriff ihn Traurigkeit und Angst",0],[38,"und er sagte zu ihnen: Meine Seele ist zu Tode betrübt. Bleibt hier und wacht mit mir!",0],[39,"Und er ging ein Stück weiter, warf sich auf sein Gesicht und betete: Mein Vater, wenn es möglich ist, gehe dieser Kelch an mir vorüber. Aber nicht wie ich will, sondern wie du willst.",1],[40,"Und er ging zu den Jüngern zurück und fand sie schlafend. Da sagte er zu Petrus: Konntet ihr nicht einmal eine Stunde mit mir wachen?",0],[41,"Wacht und betet, damit ihr nicht in Versuchung geratet! Der Geist ist willig, aber das Fleisch ist schwach.",0],[42,"Wieder ging er weg, zum zweiten Mal, und betete: Mein Vater, wenn dieser Kelch an mir nicht vorübergehen kann, ohne dass ich ihn trinke, geschehe dein Wille.",0],[43,"Als er zurückkam, fand er sie wieder schlafend, denn die Augen waren ihnen zugefallen.",0],[44,"Und er ließ sie, ging wieder weg und betete zum dritten Mal mit den gleichen Worten.",0],[45,"Danach kehrte er zu den Jüngern zurück und sagte zu ihnen: Schlaft ihr immer noch und ruht euch aus? Siehe, die Stunde ist gekommen und der Menschensohn wird in die Hände von Sündern ausgeliefert.",0],[46,"Steht auf, wir wollen gehen! Siehe, der mich ausliefert, ist da.",0]]},{"b":"Markus","r":"Mk 14,32-42","v":[[32,"Sie kamen zu einem Grundstück, das Getsemani heißt, und er sagte zu seinen Jüngern: Setzt euch hier, während ich bete!",0],[33,"Und er nahm Petrus, Jakobus und Johannes mit sich. Da ergriff ihn Furcht und Angst",0],[34,"und er sagte zu ihnen: Meine Seele ist zu Tode betrübt. Bleibt hier und wacht!",0],[35,"Und er ging ein Stück weiter, warf sich auf die Erde nieder und betete, dass die Stunde, wenn möglich, an ihm vorübergehe.",0],[36,"Er sprach: Abba, Vater, alles ist dir möglich. Nimm diesen Kelch von mir! Aber nicht, was ich will, sondern was du willst.",0],[37,"Und er ging zurück und fand sie schlafend. Da sagte er zu Petrus: Simon, du schläfst? Konntest du nicht einmal eine Stunde wach bleiben?",0],[38,"Wacht und betet, damit ihr nicht in Versuchung geratet! Der Geist ist willig, aber das Fleisch ist schwach.",0],[39,"Und er ging wieder weg und betete mit den gleichen Worten.",0],[40,"Als er zurückkam, fand er sie wieder schlafend, denn die Augen waren ihnen zugefallen; und sie wussten nicht, was sie ihm antworten sollten.",0],[41,"Und er kam zum dritten Mal und sagte zu ihnen: Schlaft ihr immer noch und ruht euch aus? Es ist genug. Die Stunde ist gekommen; siehe, jetzt wird der Menschensohn in die Hände der Sünder ausgeliefert.",0],[42,"Steht auf, wir wollen gehen! Siehe, der mich ausliefert, ist da.",0]]},{"b":"Lukas","r":"Lk 22,39-46","v":[[39,"Dann verließ Jesus die Stadt und ging, wie er es gewohnt war, zum Ölberg; seine Jünger folgten ihm.",0],[40,"Als er dort war, sagte er zu ihnen: Betet, dass ihr nicht in Versuchung geratet!",0],[41,"Dann entfernte er sich von ihnen ungefähr einen Steinwurf weit, kniete nieder und betete:",0],[42,"Vater, wenn du willst, nimm diesen Kelch von mir! Aber nicht mein, sondern dein Wille soll geschehen.",0],[43,"Da erschien ihm ein Engel vom Himmel und stärkte ihn.",0],[44,"Und er betete in seiner Angst noch inständiger und sein Schweiß war wie Blut, das auf die Erde tropfte.",0],[45,"Nach dem Gebet stand er auf, ging zu den Jüngern zurück und fand sie schlafend; denn sie waren vor Kummer erschöpft.",0],[46,"Da sagte er zu ihnen: Wie könnt ihr schlafen? Steht auf und betet, damit ihr nicht in Versuchung geratet!",0]]}]},{"t":"Jesus wird gegeißelt","kr":"Mk 15,15","k":"Darauf ließ Pilatus, um die Menge zufriedenzustellen, Barabbas frei. Jesus lieferte er, nachdem er ihn hatte geißeln lassen, zur Kreuzigung aus.","bl":[{"b":"Markus","r":"Mk 15,6-15","v":[[6,"Jeweils zum Fest ließ Pilatus einen Gefangenen frei, den sie sich ausbitten durften.",0],[7,"Damals saß gerade ein Mann namens Barabbas im Gefängnis, zusammen mit anderen Aufrührern, die bei einem Aufstand einen Mord begangen hatten.",0],[8,"Die Volksmenge zog zu Pilatus hinauf und verlangte, ihnen die gleiche Gunst zu gewähren wie sonst.",0],[9,"Pilatus fragte sie: Wollt ihr, dass ich euch den König der Juden freilasse?",0],[10,"Er merkte nämlich, dass die Hohepriester Jesus aus Neid an ihn ausgeliefert hatten.",0],[11,"Die Hohepriester aber wiegelten die Menge auf, lieber die Freilassung des Barabbas zu fordern.",0],[12,"Pilatus wandte sich von Neuem an sie und fragte: Was soll ich dann mit dem tun, den ihr den König der Juden nennt?",0],[13,"Da schrien sie: Kreuzige ihn!",0],[14,"Pilatus entgegnete: Was hat er denn für ein Verbrechen begangen? Sie aber schrien noch lauter: Kreuzige ihn!",0],[15,"Darauf ließ Pilatus, um die Menge zufriedenzustellen, Barabbas frei. Jesus lieferte er, nachdem er ihn hatte geißeln lassen, zur Kreuzigung aus.",1]]},{"b":"Matthäus","r":"Mt 27,15-26","v":[[15,"Jeweils zum Fest pflegte der Statthalter einen Gefangenen freizulassen, den das Volk verlangte.",0],[16,"Damals war gerade ein berüchtigter Mann namens Jesus Barabbas im Gefängnis.",0],[17,"Pilatus fragte nun die Menge, die zusammengekommen war: Was wollt ihr? Wen soll ich freilassen, Jesus Barabbas oder Jesus, den man den Christus nennt?",0],[18,"Er wusste nämlich, dass man Jesus nur aus Neid an ihn ausgeliefert hatte.",0],[19,"Während Pilatus auf dem Richterstuhl saß, sandte seine Frau zu ihm und ließ ihm sagen: Habe du nichts zu schaffen mit jenem Gerechten! Ich habe heute seinetwegen im Traum viel gelitten.",0],[20,"Inzwischen überredeten die Hohepriester und die Ältesten die Menge, die Freilassung des Barabbas zu fordern, Jesus aber hinrichten zu lassen.",0],[21,"Der Statthalter fragte sie: Wen von beiden soll ich freilassen? Sie riefen: Barabbas!",0],[22,"Pilatus sagte zu ihnen: Was soll ich dann mit Jesus tun, den man den Christus nennt? Da antworteten sie alle: Ans Kreuz mit ihm!",0],[23,"Er erwiderte: Was für ein Verbrechen hat er denn begangen? Sie aber schrien noch lauter: Ans Kreuz mit ihm!",0],[24,"Als Pilatus sah, dass er nichts erreichte, sondern dass der Tumult immer größer wurde, ließ er Wasser bringen, wusch sich vor allen Leuten die Hände und sagte: Ich bin unschuldig am Blut dieses Menschen. Das ist eure Sache!",0],[25,"Da rief das ganze Volk: Sein Blut - über uns und unsere Kinder!",0],[26,"Darauf ließ er Barabbas frei, Jesus aber ließ er geißeln und lieferte ihn aus zur Kreuzigung.",0]]},{"b":"Lukas","r":"Lk 23,13-25","v":[[13,"Pilatus rief die Hohepriester und die anderen führenden Männer und das Volk zusammen",0],[14,"und sagte zu ihnen: Ihr habt mir diesen Menschen hergebracht und behauptet, er wiegle das Volk auf. Und siehe, ich selbst habe ihn in eurer Gegenwart verhört und habe an diesem Menschen die Schuld, wegen der ihr ihn anklagt, nicht gefunden,",0],[15,"auch Herodes nicht, denn er hat ihn zu uns zurückgeschickt. Ihr seht also: Er hat nichts getan, worauf die Todesstrafe steht.",0],["16-17","Daher will ich ihn auspeitschen lassen und dann freilassen.",0],[18,"Da schrien sie alle miteinander: Weg mit ihm; lass den Barabbas frei!",0],[19,"Dieser Mann war wegen eines Aufruhrs in der Stadt und wegen Mordes ins Gefängnis geworfen worden.",0],[20,"Pilatus aber redete wieder auf sie ein, denn er wollte Jesus freilassen.",0],[21,"Doch sie schrien: Kreuzige ihn, kreuzige ihn!",0],[22,"Zum dritten Mal sagte er zu ihnen: Was für ein Verbrechen hat er denn begangen? Ich habe nichts feststellen können, wofür er den Tod verdient. Daher will ich ihn auspeitschen lassen und dann werde ich ihn freilassen.",0],[23,"Sie aber schrien und forderten immer lauter, er solle Jesus kreuzigen lassen, und mit ihrem Geschrei setzten sie sich durch:",0],[24,"Da entschied Pilatus, dass ihre Forderung erfüllt werden solle.",0],[25,"Er ließ den Mann frei, der wegen Aufruhrs und Mordes im Gefängnis saß und den sie gefordert hatten. Jesus aber lieferte er ihrem Willen aus.",0]]},{"b":"Johannes","r":"Joh 18,39-19,1","v":[["18,39","Ihr seid aber gewohnt, dass ich euch zum Paschafest einen freilasse. Wollt ihr also, dass ich euch den König der Juden freilasse?",0],["18,40","Da schrien sie wieder: Nicht diesen, sondern Barabbas! Barabbas aber war ein Räuber.",0],["19,1","Darauf nahm Pilatus Jesus und ließ ihn geißeln.",0]]}]},{"t":"Jesus wird mit Dornen gekrönt","kr":"Mt 27,29","k":"Dann flochten sie einen Kranz aus Dornen; den setzten sie ihm auf das Haupt und gaben ihm einen Stock in die rechte Hand. Sie fielen vor ihm auf die Knie und verhöhnten ihn, indem sie riefen: Sei gegrüßt, König der Juden!","bl":[{"b":"Matthäus","r":"Mt 27,27-31","v":[[27,"Da nahmen die Soldaten des Statthalters Jesus, führten ihn in das Prätorium und versammelten die ganze Kohorte um ihn.",0],[28,"Sie zogen ihn aus und legten ihm einen purpurroten Mantel um.",0],[29,"Dann flochten sie einen Kranz aus Dornen; den setzten sie ihm auf das Haupt und gaben ihm einen Stock in die rechte Hand. Sie fielen vor ihm auf die Knie und verhöhnten ihn, indem sie riefen: Sei gegrüßt, König der Juden!",1],[30,"Und sie spuckten ihn an, nahmen ihm den Stock wieder weg und schlugen damit auf seinen Kopf.",0],[31,"Nachdem sie so ihren Spott mit ihm getrieben hatten, nahmen sie ihm den Mantel ab und zogen ihm seine eigenen Kleider wieder an. Dann führten sie Jesus hinaus, um ihn zu kreuzigen.",0]]},{"b":"Markus","r":"Mk 15,16-20","v":[[16,"Die Soldaten führten ihn ab, in den Hof hinein, der Prätorium heißt, und riefen die ganze Kohorte zusammen.",0],[17,"Dann legten sie ihm einen Purpurmantel um und flochten einen Dornenkranz; den setzten sie ihm auf",0],[18,"und grüßten ihn: Sei gegrüßt, König der Juden!",0],[19,"Sie schlugen ihm mit einem Stock auf den Kopf und spuckten ihn an, beugten die Knie und huldigten ihm.",0],[20,"Nachdem sie so ihren Spott mit ihm getrieben hatten, nahmen sie ihm den Purpurmantel ab und zogen ihm seine eigenen Kleider wieder an. Dann führten sie Jesus hinaus, um ihn zu kreuzigen.",0]]},{"b":"Johannes","r":"Joh 19,2-5","v":[[2,"Die Soldaten flochten einen Kranz aus Dornen; den setzten sie ihm auf das Haupt und legten ihm einen purpurroten Mantel um.",0],[3,"Sie traten an ihn heran und sagten: Sei gegrüßt, König der Juden! Und sie schlugen ihm ins Gesicht.",0],[4,"Pilatus ging wieder hinaus und sagte zu ihnen: Seht, ich bringe ihn zu euch heraus; ihr sollt wissen, dass ich keine Schuld an ihm finde.",0],[5,"Jesus kam heraus; er trug die Dornenkrone und den purpurroten Mantel. Pilatus sagte zu ihnen: Seht, der Mensch!",0]]}]},{"t":"Jesus trägt das Kreuz","kr":"Lk 23,26","k":"Als sie Jesus hinausführten, ergriffen sie Simon, einen Mann aus Kyrene, der gerade vom Feld kam. Ihm luden sie das Kreuz auf, damit er es hinter Jesus hertrage.","bl":[{"b":"Lukas","r":"Lk 23,26-32","v":[[26,"Als sie Jesus hinausführten, ergriffen sie Simon, einen Mann aus Kyrene, der gerade vom Feld kam. Ihm luden sie das Kreuz auf, damit er es hinter Jesus hertrage.",1],[27,"Es folgte ihm eine große Menge des Volkes, darunter auch Frauen, die um ihn klagten und weinten.",0],[28,"Jesus wandte sich zu ihnen um und sagte: Töchter Jerusalems, weint nicht über mich; weint vielmehr über euch und eure Kinder!",0],[29,"Denn siehe, es kommen Tage, da wird man sagen: Selig die Frauen, die unfruchtbar sind, die nicht geboren und nicht gestillt haben.",0],[30,"Dann wird man zu den Bergen sagen: Fallt auf uns! und zu den Hügeln: Deckt uns zu!",0],[31,"Denn wenn das mit dem grünen Holz geschieht, was wird dann erst mit dem dürren werden?",0],[32,"Zusammen mit Jesus wurden auch zwei Verbrecher zur Hinrichtung geführt.",0]]},{"b":"Matthäus","r":"Mt 27,32","v":[[32,"Auf dem Weg trafen sie einen Mann aus Kyrene namens Simon; ihn zwangen sie, sein Kreuz zu tragen.",0]]},{"b":"Markus","r":"Mk 15,21","v":[[21,"Einen Mann, der gerade vom Feld kam, Simon von Kyrene, den Vater des Alexander und des Rufus, zwangen sie, sein Kreuz zu tragen.",0]]},{"b":"Johannes","r":"Joh 19,16-17","v":[[16,"Da lieferte er ihnen Jesus aus, damit er gekreuzigt würde. Sie übernahmen Jesus.",0],[17,"Und er selbst trug das Kreuz und ging hinaus zur sogenannten Schädelstätte, die auf Hebräisch Golgota heißt.",0]]}]},{"t":"Jesus stirbt am Kreuz","kr":"Lk 23,46","k":"Und Jesus rief mit lauter Stimme: Vater, in deine Hände lege ich meinen Geist. Mit diesen Worten hauchte er den Geist aus.","bl":[{"b":"Lukas","r":"Lk 23,33-49","v":[[33,"Sie kamen an den Ort, der Schädelhöhe heißt; dort kreuzigten sie ihn und die Verbrecher, den einen rechts von ihm, den andern links.",0],[34,"Jesus aber betete: Vater, vergib ihnen, denn sie wissen nicht, was sie tun! Um seine Kleider zu verteilen, warfen sie das Los.",0],[35,"Das Volk stand dabei und schaute zu; auch die führenden Männer verlachten ihn und sagten: Andere hat er gerettet, nun soll er sich selbst retten, wenn er der Christus Gottes ist, der Erwählte.",0],[36,"Auch die Soldaten verspotteten ihn; sie traten vor ihn hin, reichten ihm Essig",0],[37,"und sagten: Wenn du der König der Juden bist, dann rette dich selbst!",0],[38,"Über ihm war eine Aufschrift angebracht: Das ist der König der Juden.",0],[39,"Einer der Verbrecher, die neben ihm hingen, verhöhnte ihn: Bist du denn nicht der Christus? Dann rette dich selbst und auch uns!",0],[40,"Der andere aber wies ihn zurecht und sagte: Nicht einmal du fürchtest Gott? Dich hat doch das gleiche Urteil getroffen.",0],[41,"Uns geschieht recht, wir erhalten den Lohn für unsere Taten; dieser aber hat nichts Unrechtes getan.",0],[42,"Dann sagte er: Jesus, denk an mich, wenn du in dein Reich kommst!",0],[43,"Jesus antwortete ihm: Amen, ich sage dir: Heute noch wirst du mit mir im Paradies sein.",0],[44,"Es war schon um die sechste Stunde, als eine Finsternis über das ganze Land hereinbrach - bis zur neunten Stunde.",0],[45,"Die Sonne verdunkelte sich. Der Vorhang im Tempel riss mitten entzwei.",0],[46,"Und Jesus rief mit lauter Stimme: Vater, in deine Hände lege ich meinen Geist. Mit diesen Worten hauchte er den Geist aus.",1],[47,"Als der Hauptmann sah, was geschehen war, pries er Gott und sagte: Wirklich, dieser Mensch war ein Gerechter.",0],[48,"Und alle, die zu diesem Schauspiel herbeigeströmt waren und sahen, was sich ereignet hatte, schlugen sich an die Brust und gingen weg.",0],[49,"Alle seine Bekannten aber standen in einiger Entfernung, auch die Frauen, die ihm von Galiläa aus nachgefolgt waren und die dies mit ansahen.",0]]},{"b":"Matthäus","r":"Mt 27,33-56","v":[[33,"So kamen sie an den Ort, der Golgota genannt wird, das heißt Schädelhöhe.",0],[34,"Und sie gaben ihm Wein zu trinken, der mit Galle vermischt war; als er aber davon gekostet hatte, wollte er ihn nicht trinken.",0],[35,"Nachdem sie ihn gekreuzigt hatten, verteilten sie seine Kleider, indem sie das Los über sie warfen.",0],[36,"Dann setzten sie sich nieder und bewachten ihn dort.",0],[37,"Über seinem Kopf hatten sie eine Aufschrift angebracht, die seine Schuld angab: Das ist Jesus, der König der Juden.",0],[38,"Zusammen mit ihm wurden zwei Räuber gekreuzigt, der eine rechts von ihm, der andere links.",0],[39,"Die Leute, die vorbeikamen, verhöhnten ihn, schüttelten den Kopf",0],[40,"und riefen: Du willst den Tempel niederreißen und in drei Tagen wieder aufbauen? Wenn du Gottes Sohn bist, rette dich selbst und steig herab vom Kreuz!",0],[41,"Ebenso verhöhnten ihn auch die Hohepriester, die Schriftgelehrten und die Ältesten und sagten:",0],[42,"Andere hat er gerettet, sich selbst kann er nicht retten. Er ist doch der König von Israel! Er soll jetzt vom Kreuz herabsteigen, dann werden wir an ihn glauben.",0],[43,"Er hat auf Gott vertraut, der soll ihn jetzt retten, wenn er an ihm Gefallen hat; er hat doch gesagt: Ich bin Gottes Sohn.",0],[44,"Ebenso beschimpften ihn die beiden Räuber, die mit ihm zusammen gekreuzigt wurden.",0],[45,"Von der sechsten Stunde an war Finsternis über dem ganzen Land bis zur neunten Stunde.",0],[46,"Um die neunte Stunde schrie Jesus mit lauter Stimme: Eli, Eli, lema sabachtani?, das heißt: Mein Gott, mein Gott, warum hast du mich verlassen?",0],[47,"Einige von denen, die dabeistanden und es hörten, sagten: Er ruft nach Elija.",0],[48,"Sogleich lief einer von ihnen hin, tauchte einen Schwamm in Essig, steckte ihn auf ein Rohr und gab Jesus zu trinken.",0],[49,"Die anderen aber sagten: Lass, wir wollen sehen, ob Elija kommt und ihm hilft.",0],[50,"Jesus aber schrie noch einmal mit lauter Stimme. Dann hauchte er den Geist aus.",0],[51,"Und siehe, der Vorhang riss im Tempel von oben bis unten entzwei. Die Erde bebte und die Felsen spalteten sich.",0],[52,"Die Gräber öffneten sich und die Leiber vieler Heiligen, die entschlafen waren, wurden auferweckt.",0],[53,"Nach der Auferstehung Jesu verließen sie ihre Gräber, kamen in die Heilige Stadt und erschienen vielen.",0],[54,"Als der Hauptmann und die Männer, die mit ihm zusammen Jesus bewachten, das Erdbeben bemerkten und sahen, was geschah, erschraken sie sehr und sagten: Wahrhaftig, Gottes Sohn war dieser!",0],[55,"Auch viele Frauen waren dort und sahen von Weitem zu; sie waren Jesus von Galiläa aus nachgefolgt und hatten ihm gedient.",0],[56,"Zu ihnen gehörten Maria aus Magdala, Maria, die Mutter des Jakobus und des Josef, und die Mutter der Söhne des Zebedäus.",0]]},{"b":"Markus","r":"Mk 15,22-41","v":[[22,"Und sie brachten Jesus an einen Ort namens Golgota, das heißt übersetzt: Schädelhöhe.",0],[23,"Dort reichten sie ihm Wein, der mit Myrrhe gewürzt war; er aber nahm ihn nicht.",0],[24,"Dann kreuzigten sie ihn. Sie verteilten seine Kleider, indem sie das Los über sie warfen, wer was bekommen sollte.",0],[25,"Es war die dritte Stunde, als sie ihn kreuzigten.",0],[26,"Und eine Aufschrift gab seine Schuld an: Der König der Juden.",0],["27-28","Zusammen mit ihm kreuzigten sie zwei Räuber, den einen rechts von ihm, den andern links.",0],[29,"Die Leute, die vorbeikamen, verhöhnten ihn, schüttelten den Kopf und riefen: Ach, du willst den Tempel niederreißen und in drei Tagen wieder aufbauen?",0],[30,"Rette dich selbst und steig herab vom Kreuz!",0],[31,"Ebenso verhöhnten ihn auch die Hohepriester und die Schriftgelehrten und sagten untereinander: Andere hat er gerettet, sich selbst kann er nicht retten.",0],[32,"Der Christus, der König von Israel! Er soll jetzt vom Kreuz herabsteigen, damit wir sehen und glauben. Auch die beiden Männer, die mit ihm zusammen gekreuzigt wurden, beschimpften ihn.",0],[33,"Als die sechste Stunde kam, brach eine Finsternis über das ganze Land herein - bis zur neunten Stunde.",0],[34,"Und in der neunten Stunde schrie Jesus mit lauter Stimme: Eloï, Eloï, lema sabachtani?, das heißt übersetzt: Mein Gott, mein Gott, warum hast du mich verlassen?",0],[35,"Einige von denen, die dabeistanden und es hörten, sagten: Hört, er ruft nach Elija!",0],[36,"Einer lief hin, tauchte einen Schwamm in Essig, steckte ihn auf ein Rohr und gab Jesus zu trinken. Dabei sagte er: Lasst, wir wollen sehen, ob Elija kommt und ihn herabnimmt.",0],[37,"Jesus aber schrie mit lauter Stimme. Dann hauchte er den Geist aus.",0],[38,"Da riss der Vorhang im Tempel in zwei Teile von oben bis unten.",0],[39,"Als der Hauptmann, der Jesus gegenüberstand, ihn auf diese Weise sterben sah, sagte er: Wahrhaftig, dieser Mensch war Gottes Sohn.",0],[40,"Auch einige Frauen sahen von Weitem zu, darunter Maria aus Magdala, Maria, die Mutter von Jakobus dem Kleinen und Joses, sowie Salome;",0],[41,"sie waren Jesus schon in Galiläa nachgefolgt und hatten ihm gedient. Noch viele andere Frauen waren dabei, die mit ihm nach Jerusalem hinaufgezogen waren.",0]]},{"b":"Johannes","r":"Joh 19,18-37","v":[[18,"Dort kreuzigten sie ihn und mit ihm zwei andere, auf jeder Seite einen, in der Mitte aber Jesus.",0],[19,"Pilatus ließ auch eine Tafel anfertigen und oben am Kreuz befestigen; die Inschrift lautete: Jesus von Nazaret, der König der Juden.",0],[20,"Diese Tafel lasen viele Juden, weil der Platz, wo Jesus gekreuzigt wurde, nahe bei der Stadt lag. Die Inschrift war hebräisch, lateinisch und griechisch abgefasst.",0],[21,"Da sagten die Hohepriester der Juden zu Pilatus: Schreib nicht: Der König der Juden, sondern dass er gesagt hat: Ich bin der König der Juden.",0],[22,"Pilatus antwortete: Was ich geschrieben habe, habe ich geschrieben.",0],[23,"Nachdem die Soldaten Jesus gekreuzigt hatten, nahmen sie seine Kleider und machten vier Teile daraus, für jeden Soldaten einen Teil, und dazu das Untergewand. Das Untergewand war aber ohne Naht von oben ganz durchgewoben.",0],[24,"Da sagten sie zueinander: Wir wollen es nicht zerteilen, sondern darum losen, wem es gehören soll. So sollte sich das Schriftwort erfüllen: Sie verteilten meine Kleider unter sich und warfen das Los um mein Gewand. Dies taten die Soldaten.",0],[25,"Bei dem Kreuz Jesu standen seine Mutter und die Schwester seiner Mutter, Maria, die Frau des Klopas, und Maria von Magdala.",0],[26,"Als Jesus die Mutter sah und bei ihr den Jünger, den er liebte, sagte er zur Mutter: Frau, siehe, dein Sohn!",0],[27,"Dann sagte er zu dem Jünger: Siehe, deine Mutter! Und von jener Stunde an nahm sie der Jünger zu sich.",0],[28,"Danach, da Jesus wusste, dass nun alles vollbracht war, sagte er, damit sich die Schrift erfüllte: Mich dürstet.",0],[29,"Ein Gefäß voll Essig stand da. Sie steckten einen Schwamm voll Essig auf einen Ysopzweig und hielten ihn an seinen Mund.",0],[30,"Als Jesus von dem Essig genommen hatte, sprach er: Es ist vollbracht! Und er neigte das Haupt und übergab den Geist.",0],[31,"Weil Rüsttag war und die Körper während des Sabbats nicht am Kreuz bleiben sollten - dieser Sabbat war nämlich ein großer Feiertag -, baten die Juden Pilatus, man möge ihnen die Beine zerschlagen und sie dann abnehmen.",0],[32,"Also kamen die Soldaten und zerschlugen dem ersten die Beine, dann dem andern, der mit ihm gekreuzigt worden war.",0],[33,"Als sie aber zu Jesus kamen und sahen, dass er schon tot war, zerschlugen sie ihm die Beine nicht,",0],[34,"sondern einer der Soldaten stieß mit der Lanze in seine Seite und sogleich floss Blut und Wasser heraus.",0],[35,"Und der es gesehen hat, hat es bezeugt und sein Zeugnis ist wahr. Und er weiß, dass er Wahres sagt, damit auch ihr glaubt.",0],[36,"Denn das ist geschehen, damit sich das Schriftwort erfüllte: Man soll an ihm kein Gebein zerbrechen.",0],[37,"Und ein anderes Schriftwort sagt: Sie werden auf den blicken, den sie durchbohrt haben.",0]]}]}],"gloriosa":[{"t":"Auferstehung","kr":"Lk 24,5-6","k":"Die Frauen erschraken und blickten zu Boden. Die Männer aber sagten zu ihnen: Was sucht ihr den Lebenden bei den Toten? Er ist nicht hier, sondern er ist auferstanden. Erinnert euch an das, was er euch gesagt hat, als er noch in Galiläa war:","bl":[{"b":"Lukas","r":"Lk 24,1-12","v":[[1,"Am ersten Tag der Woche gingen die Frauen mit den wohlriechenden Salben, die sie zubereitet hatten, in aller Frühe zum Grab.",0],[2,"Da sahen sie, dass der Stein vom Grab weggewälzt war;",0],[3,"sie gingen hinein, aber den Leichnam Jesu, des Herrn, fanden sie nicht.",0],[4,"Und es geschah, während sie darüber ratlos waren, siehe, da traten zwei Männer in leuchtenden Gewändern zu ihnen.",0],[5,"Die Frauen erschraken und blickten zu Boden. Die Männer aber sagten zu ihnen: Was sucht ihr den Lebenden bei den Toten?",1],[6,"Er ist nicht hier, sondern er ist auferstanden. Erinnert euch an das, was er euch gesagt hat, als er noch in Galiläa war:",1],[7,"Der Menschensohn muss in die Hände sündiger Menschen ausgeliefert und gekreuzigt werden und am dritten Tag auferstehen.",0],[8,"Da erinnerten sie sich an seine Worte.",0],[9,"Und sie kehrten vom Grab zurück und berichteten das alles den Elf und allen Übrigen.",0],[10,"Es waren Maria von Magdala, Johanna und Maria, die Mutter des Jakobus, und die übrigen Frauen mit ihnen. Sie erzählten es den Aposteln.",0],[11,"Doch die Apostel hielten diese Reden für Geschwätz und glaubten ihnen nicht.",0],[12,"Petrus aber stand auf und lief zum Grab. Er beugte sich vor, sah aber nur die Leinenbinden. Dann ging er nach Hause, voll Verwunderung über das, was geschehen war.",0]]},{"b":"Matthäus","r":"Mt 28,1-10","v":[[1,"Nach dem Sabbat, beim Anbruch des ersten Tages der Woche, kamen Maria aus Magdala und die andere Maria, um nach dem Grab zu sehen.",0],[2,"Und siehe, es geschah ein gewaltiges Erdbeben; denn ein Engel des Herrn kam vom Himmel herab, trat an das Grab, wälzte den Stein weg und setzte sich darauf.",0],[3,"Sein Aussehen war wie ein Blitz und sein Gewand weiß wie Schnee.",0],[4,"Aus Furcht vor ihm erbebten die Wächter und waren wie tot.",0],[5,"Der Engel aber sagte zu den Frauen: Fürchtet euch nicht! Ich weiß, ihr sucht Jesus, den Gekreuzigten.",0],[6,"Er ist nicht hier; denn er ist auferstanden, wie er gesagt hat. Kommt her und seht euch den Ort an, wo er lag!",0],[7,"Dann geht schnell zu seinen Jüngern und sagt ihnen: Er ist von den Toten auferstanden und siehe, er geht euch voraus nach Galiläa, dort werdet ihr ihn sehen. Siehe, ich habe es euch gesagt.",0],[8,"Sogleich verließen sie das Grab voll Furcht und großer Freude und sie eilten zu seinen Jüngern, um ihnen die Botschaft zu verkünden.",0],[9,"Und siehe, Jesus kam ihnen entgegen und sagte: Seid gegrüßt! Sie gingen auf ihn zu, warfen sich vor ihm nieder und umfassten seine Füße.",0],[10,"Da sagte Jesus zu ihnen: Fürchtet euch nicht! Geht und sagt meinen Brüdern, sie sollen nach Galiläa gehen und dort werden sie mich sehen.",0]]},{"b":"Markus","r":"Mk 16,1-8","v":[[1,"Als der Sabbat vorüber war, kauften Maria aus Magdala, Maria, die Mutter des Jakobus, und Salome wohlriechende Öle, um damit zum Grab zu gehen und Jesus zu salben.",0],[2,"Am ersten Tag der Woche kamen sie in aller Frühe zum Grab, als eben die Sonne aufging.",0],[3,"Sie sagten zueinander: Wer könnte uns den Stein vom Eingang des Grabes wegwälzen?",0],[4,"Doch als sie hinblickten, sahen sie, dass der Stein schon weggewälzt war; er war sehr groß.",0],[5,"Sie gingen in das Grab hinein und sahen auf der rechten Seite einen jungen Mann sitzen, der mit einem weißen Gewand bekleidet war; da erschraken sie sehr.",0],[6,"Er aber sagte zu ihnen: Erschreckt nicht! Ihr sucht Jesus von Nazaret, den Gekreuzigten. Er ist auferstanden; er ist nicht hier. Seht, da ist die Stelle, wohin man ihn gelegt hat.",0],[7,"Nun aber geht und sagt seinen Jüngern und dem Petrus: Er geht euch voraus nach Galiläa; dort werdet ihr ihn sehen, wie er es euch gesagt hat.",0],[8,"Da verließen sie das Grab und flohen; denn Schrecken und Entsetzen hatte sie gepackt. Und sie sagten niemandem etwas davon; denn sie fürchteten sich.",0]]},{"b":"Johannes","r":"Joh 20,1-18","v":[[1,"Am ersten Tag der Woche kam Maria von Magdala frühmorgens, als es noch dunkel war, zum Grab und sah, dass der Stein vom Grab weggenommen war.",0],[2,"Da lief sie schnell zu Simon Petrus und dem anderen Jünger, den Jesus liebte, und sagte zu ihnen: Sie haben den Herrn aus dem Grab weggenommen und wir wissen nicht, wohin sie ihn gelegt haben.",0],[3,"Da gingen Petrus und der andere Jünger hinaus und kamen zum Grab;",0],[4,"sie liefen beide zusammen, aber weil der andere Jünger schneller war als Petrus, kam er als Erster ans Grab.",0],[5,"Er beugte sich vor und sah die Leinenbinden liegen, ging jedoch nicht hinein.",0],[6,"Da kam auch Simon Petrus, der ihm gefolgt war, und ging in das Grab hinein. Er sah die Leinenbinden liegen",0],[7,"und das Schweißtuch, das auf dem Haupt Jesu gelegen hatte; es lag aber nicht bei den Leinenbinden, sondern zusammengebunden daneben an einer besonderen Stelle.",0],[8,"Da ging auch der andere Jünger, der als Erster an das Grab gekommen war, hinein; er sah und glaubte.",0],[9,"Denn sie hatten noch nicht die Schrift verstanden, dass er von den Toten auferstehen müsse.",0],[10,"Dann kehrten die Jünger wieder nach Hause zurück.",0],[11,"Maria aber stand draußen vor dem Grab und weinte. Während sie weinte, beugte sie sich in die Grabkammer hinein.",0],[12,"Da sah sie zwei Engel in weißen Gewändern sitzen, den einen dort, wo der Kopf, den anderen dort, wo die Füße des Leichnams Jesu gelegen hatten.",0],[13,"Diese sagten zu ihr: Frau, warum weinst du? Sie antwortete ihnen: Sie haben meinen Herrn weggenommen und ich weiß nicht, wohin sie ihn gelegt haben.",0],[14,"Als sie das gesagt hatte, wandte sie sich um und sah Jesus dastehen, wusste aber nicht, dass es Jesus war.",0],[15,"Jesus sagte zu ihr: Frau, warum weinst du? Wen suchst du? Sie meinte, es sei der Gärtner, und sagte zu ihm: Herr, wenn du ihn weggebracht hast, sag mir, wohin du ihn gelegt hast! Dann will ich ihn holen.",0],[16,"Jesus sagte zu ihr: Maria! Da wandte sie sich um und sagte auf Hebräisch zu ihm: Rabbuni!, das heißt: Meister.",0],[17,"Jesus sagte zu ihr: Halte mich nicht fest; denn ich bin noch nicht zum Vater hinaufgegangen. Geh aber zu meinen Brüdern und sag ihnen: Ich gehe hinauf zu meinem Vater und eurem Vater, zu meinem Gott und eurem Gott.",0],[18,"Maria von Magdala kam zu den Jüngern und verkündete ihnen: Ich habe den Herrn gesehen. Und sie berichtete, was er ihr gesagt hatte.",0]]}]},{"t":"Himmelfahrt","kr":"Apg 1,9","k":"Als er das gesagt hatte, wurde er vor ihren Augen emporgehoben und eine Wolke nahm ihn auf und entzog ihn ihren Blicken.","bl":[{"b":"Apostelgeschichte","r":"Apg 1,6-11","v":[[6,"Als sie nun beisammen waren, fragten sie ihn: Herr, stellst du in dieser Zeit das Reich für Israel wieder her?",0],[7,"Er sagte zu ihnen: Euch steht es nicht zu, Zeiten und Fristen zu erfahren, die der Vater in seiner Macht festgesetzt hat.",0],[8,"Aber ihr werdet Kraft empfangen, wenn der Heilige Geist auf euch herabkommen wird; und ihr werdet meine Zeugen sein in Jerusalem und in ganz Judäa und Samarien und bis an die Grenzen der Erde.",0],[9,"Als er das gesagt hatte, wurde er vor ihren Augen emporgehoben und eine Wolke nahm ihn auf und entzog ihn ihren Blicken.",1],[10,"Während sie unverwandt ihm nach zum Himmel emporschauten, siehe, da standen zwei Männer in weißen Gewändern bei ihnen",0],[11,"und sagten: Ihr Männer von Galiläa, was steht ihr da und schaut zum Himmel empor? Dieser Jesus, der von euch fort in den Himmel aufgenommen wurde, wird ebenso wiederkommen, wie ihr ihn habt zum Himmel hingehen sehen.",0]]},{"b":"Markus","r":"Mk 16,19-20","v":[[19,"Nachdem Jesus, der Herr, dies zu ihnen gesagt hatte, wurde er in den Himmel aufgenommen und setzte sich zur Rechten Gottes.",0],[20,"Sie aber zogen aus und verkündeten überall. Der Herr stand ihnen bei und bekräftigte das Wort durch die Zeichen, die es begleiteten.",0]]},{"b":"Lukas","r":"Lk 24,50-53","v":[[50,"Dann führte er sie hinaus in die Nähe von Betanien. Dort erhob er seine Hände und segnete sie.",0],[51,"Und es geschah, während er sie segnete, verließ er sie und wurde zum Himmel emporgehoben.",0],[52,"Sie aber fielen vor ihm nieder. Dann kehrten sie in großer Freude nach Jerusalem zurück.",0],[53,"Und sie waren immer im Tempel und priesen Gott.",0]]}]},{"t":"Sendung des Heiligen Geistes","kr":"Apg 2,4","k":"Und alle wurden vom Heiligen Geist erfüllt und begannen, in anderen Sprachen zu reden, wie es der Geist ihnen eingab.","bl":[{"b":"Apostelgeschichte","r":"Apg 2,1-13","v":[[1,"Als der Tag des Pfingstfestes gekommen war, waren alle zusammen am selben Ort.",0],[2,"Da kam plötzlich vom Himmel her ein Brausen, wie wenn ein heftiger Sturm daherfährt, und erfüllte das ganze Haus, in dem sie saßen.",0],[3,"Und es erschienen ihnen Zungen wie von Feuer, die sich verteilten; auf jeden von ihnen ließ sich eine nieder.",0],[4,"Und alle wurden vom Heiligen Geist erfüllt und begannen, in anderen Sprachen zu reden, wie es der Geist ihnen eingab.",1],[5,"In Jerusalem aber wohnten Juden, fromme Männer aus allen Völkern unter dem Himmel.",0],[6,"Als sich das Getöse erhob, strömte die Menge zusammen und war ganz bestürzt; denn jeder hörte sie in seiner Sprache reden.",0],[7,"Sie waren fassungslos vor Staunen und sagten: Seht! Sind das nicht alles Galiläer, die hier reden?",0],[8,"Wieso kann sie jeder von uns in seiner Muttersprache hören:",0],[9,"Parther, Meder und Elamiter, Bewohner von Mesopotamien, Judäa und Kappadokien, von Pontus und der Provinz Asien,",0],[10,"von Phrygien und Pamphylien, von Ägypten und dem Gebiet Libyens nach Kyrene hin, auch die Römer, die sich hier aufhalten,",0],[11,"Juden und Proselyten, Kreter und Araber - wir hören sie in unseren Sprachen Gottes große Taten verkünden.",0],[12,"Alle gerieten außer sich und waren ratlos. Die einen sagten zueinander: Was hat das zu bedeuten?",0],[13,"Andere aber spotteten: Sie sind vom süßen Wein betrunken.",0]]},{"b":"Johannes","r":"Joh 20,19-23","v":[[19,"Am Abend dieses ersten Tages der Woche, als die Jünger aus Furcht vor den Juden bei verschlossenen Türen beisammen waren, kam Jesus, trat in ihre Mitte und sagte zu ihnen: Friede sei mit euch!",0],[20,"Nach diesen Worten zeigte er ihnen seine Hände und seine Seite. Da freuten sich die Jünger, als sie den Herrn sahen.",0],[21,"Jesus sagte noch einmal zu ihnen: Friede sei mit euch! Wie mich der Vater gesandt hat, so sende ich euch.",0],[22,"Nachdem er das gesagt hatte, hauchte er sie an und sagte zu ihnen: Empfangt den Heiligen Geist!",0],[23,"Denen ihr die Sünden erlasst, denen sind sie erlassen; denen ihr sie behaltet, sind sie behalten.",0]]}]},{"t":"Aufnahme Mariens in den Himmel","kr":"Lk 1,48","k":"Denn auf die Niedrigkeit seiner Magd hat er geschaut.\nSiehe, von nun an preisen mich selig alle Geschlechter.","bl":[{"b":"Lukas","r":"Lk 1,46-55","v":[[46,"Da sagte Maria: Meine Seele preist die Größe des Herrn",0],[47,"und mein Geist jubelt über Gott, meinen Retter.",0],[48,"Denn auf die Niedrigkeit seiner Magd hat er geschaut.\nSiehe, von nun an preisen mich selig alle Geschlechter.",1],[49,"Denn der Mächtige hat Großes an mir getan\nund sein Name ist heilig.",0],[50,"Er erbarmt sich von Geschlecht zu Geschlecht\nüber alle, die ihn fürchten.",0],[51,"Er vollbringt mit seinem Arm machtvolle Taten:\nEr zerstreut, die im Herzen voll Hochmut sind;",0],[52,"er stürzt die Mächtigen vom Thron\nund erhöht die Niedrigen.",0],[53,"Die Hungernden beschenkt er mit seinen Gaben\nund lässt die Reichen leer ausgehen.",0],[54,"Er nimmt sich seines Knechtes Israel an\nund denkt an sein Erbarmen,",0],[55,"das er unsern Vätern verheißen hat,\nAbraham und seinen Nachkommen auf ewig.",0]]},{"b":"1. Korintherbrief","r":"1 Kor 15,20-26","v":[[20,"Nun aber ist Christus von den Toten auferweckt worden als der Erste der Entschlafenen.",0],[21,"Da nämlich durch einen Menschen der Tod gekommen ist, kommt durch einen Menschen auch die Auferstehung der Toten.",0],[22,"Denn wie in Adam alle sterben, so werden in Christus alle lebendig gemacht werden.",0],[23,"Es gibt aber eine bestimmte Reihenfolge: Erster ist Christus; dann folgen, wenn Christus kommt, alle, die zu ihm gehören.",0],[24,"Danach kommt das Ende, wenn er jede Macht, Gewalt und Kraft entmachtet hat und seine Herrschaft Gott, dem Vater, übergibt.",0],[25,"Denn er muss herrschen, bis Gott ihm alle Feinde unter seine Füße gelegt hat.",0],[26,"Der letzte Feind, der entmachtet wird, ist der Tod.",0]]}]},{"t":"Krönung Mariens","kr":"Offb 12,1","k":"Dann erschien ein großes Zeichen am Himmel: eine Frau, mit der Sonne bekleidet; der Mond war unter ihren Füßen und ein Kranz von zwölf Sternen auf ihrem Haupt.","bl":[{"b":"Offenbarung","r":"Offb 12,1-6","v":[[1,"Dann erschien ein großes Zeichen am Himmel: eine Frau, mit der Sonne bekleidet; der Mond war unter ihren Füßen und ein Kranz von zwölf Sternen auf ihrem Haupt.",1],[2,"Sie war schwanger und schrie vor Schmerz in ihren Geburtswehen.",0],[3,"Ein anderes Zeichen erschien am Himmel und siehe, ein Drache, groß und feuerrot, mit sieben Köpfen und zehn Hörnern und mit sieben Diademen auf seinen Köpfen.",0],[4,"Sein Schwanz fegte ein Drittel der Sterne vom Himmel und warf sie auf die Erde herab. Der Drache stand vor der Frau, die gebären sollte; er wollte ihr Kind verschlingen, sobald es geboren war.",0],[5,"Und sie gebar ein Kind, einen Sohn, der alle Völker mit eisernem Zepter weiden wird. Und ihr Kind wurde zu Gott und zu seinem Thron entrückt.",0],[6,"Die Frau aber floh in die Wüste, wo Gott ihr einen Zufluchtsort geschaffen hatte; dort wird man sie mit Nahrung versorgen, zwölfhundertsechzig Tage lang.",0]]}]}]};
// Blatt mit dem ganzen Bibelabschnitt und den Parallelen (Gebet und Startseite)
function bibelBlatt(self, S, c) {
  var bs = S.bibel;
  if (!bs || !BIBELTEXT[bs.set] || !BIBELTEXT[bs.set][bs.dec]) return { open: false };
  var item = BIBELTEXT[bs.set][bs.dec], tab = Math.min(bs.tab || 0, item.bl.length - 1), bl = item.bl[tab];
  return {
    open: true, title: item.t, ref: bl.r, book: bl.b,
    hasTabs: item.bl.length > 1,
    tabs: item.bl.map(function (b, i) {
      var on = i === tab;
      return { label: b.b, pressed: on ? 'true' : 'false', bg: on ? c.ink : c.card, fg: on ? c.paper : c.ink, border: on ? c.ink : c.rule,
        pick: function () { self.setState({ bibel: { set: bs.set, dec: bs.dec, tab: i } }); try { var el = document.querySelector('[data-bibel-text]'); if (el) el.scrollTop = 0; } catch (e) {} } };
    }),
    verses: bl.v.map(function (v) { return { n: v[0], t: v[1], bg: v[2] ? c.rule2 : 'transparent' }; }),
    close: function () { RK_NAV.closeOverlay(); self.setState({ bibel: null }); }
  };
}

// BIBELTEXT:end

class Component extends DCLogic {
  renderVals() {
    var S = this.state || {};
    if (!this.props.season && !RK_COUNT.done) { RK_COUNT.done = true; setTimeout(function () { RK_COUNT('/', 'Rosenkranz', false); try { var qm = /(^|[?&])q=(flyer|aushang)\b/.exec(location.search); if (qm) { RK_COUNT('qr-' + qm[2], qm[2] === 'flyer' ? 'QR-Code vom Flyer' : 'QR-Code vom Aushang', true); history.replaceState(history.state, '', location.pathname + location.hash); } } catch (e) {} }, 0); }
    if (!this.props.season) { RK_NAV.main = this; RK_LOCK(!!(S.prayer || S.calOpen || S.legal || S.bilingual || S.settings || S.bibel || S.about || S.ikone || !S.introSeen)); }
    // Sprache der Gebete: DE, LA oder LA+ (Latein mit Aussprachehilfe)
    var langSel = S.lang || 'de';
    var lang = langSel === 'de' ? 'de' : 'la';
    var mode = S.mode || 'anf';
    var season = this.props.season ?? autoSeason(new Date());
    var self = this;

    // Erscheinungsbild: hell, dunkel oder System; optional liturgische Farbe als Akzent
    var themePref = S.theme || (this.props.erscheinungsbild ?? 'hell');
    var sysDark = false;
    try { sysDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) {}
    var dark = themePref === 'dunkel' || (themePref === 'system' && sysDark);
    var litOn = S.lit !== undefined ? S.lit : (this.props.liturgischeFarbe ?? false);
    var pronOn = langSel === 'la+';
    var pronStyle = S.pronStyle || (this.props.ausspracheStil ?? 'ro');
    var LIT = { jahreskreis: 'gruen', weihnachtszeit: 'weiss', osterzeit: 'weiss', advent: 'violett', fastenzeit: 'violett', triduum: 'rot' };
    var ACCENTS = { rot: ['#9E2A20', '#9E2A20', '#E8907F', '#A8352A'], gruen: ['#2E6B3C', '#2E6B3C', '#86C495', '#2F6D3D'], weiss: ['#85631A', '#85631A', '#D9B866', '#7A5B16'], violett: ['#5E3A78', '#5E3A78', '#C2A5DB', '#6A4386'] };
    var A = ACCENTS[litOn ? (LIT[season] || 'gruen') : 'rot'];
    var c = dark
      ? { paper: '#171512', card: '#221F1B', ink: '#EDE7DC', muted: '#A9A194', rule: '#3B362F', rule2: '#2E2A25', gold: '#D4B061', trackOff: '#7A7266', accentText: A[2], accentFill: A[3] }
      : { paper: '#F8F6F1', card: '#FFFFFF', ink: '#1D1B18', muted: '#5E5850', rule: '#DDD6CA', rule2: '#EAE4DA', gold: '#8A6417', trackOff: '#8C8478', accentText: A[0], accentFill: A[1] };
    var seg = function (opts, cur, key) {
      return opts.map(function (o) {
        var on = o[0] === cur;
        return { label: o[1], pressed: on ? 'true' : 'false', bg: on ? c.ink : c.card, fg: on ? c.paper : c.ink, pick: function () { var u = {}; u[key] = o[0]; self.setState(u); } };
      });
    };

    var T = {
      de: {
        app: 'Rosenkranz',
        today: 'Heute zu beten',
        selected: 'Ausgewählt',
        start: 'Rosenkranz beginnen',
        decadeHelp: 'Zu jedem Gesätz: ein Vaterunser, zehn Ave Maria mit dem Geheimnis nach „Jesus“, ein Ehre sei dem Vater.',
        modeAnf: 'Anfänger',
        modeFort: 'Fortgeschritten',
        modeBetr: 'Betrachtung',
        hintBetr: 'Still: nur die Geheimnisse mit ihren Bildern und Perlen zum Zählen, ohne Gebetstexte.',
        hintAnf: 'Geführt: alle Gebete im vollen Wortlaut, mit Hinweisen zu jedem Schritt.',
        hintFort: 'Kompakt: die Gebete ohne Erklärungen, beim Ave nur Name und Einschub.',
        saintHeading: 'Heiliger des Tages',
        allHeading: 'Alle Geheimnisse',
        todayTag: 'Heute'
      }
    };
    var t = T.de;

    var M = {
      gaudiosa: {
        de: { name: 'Freudenreiche Geheimnisse', title: 'Die freudenreichen Geheimnisse', days: 'Montag · Samstag', decades: [
          'Jesus, den du, o Jungfrau, vom Heiligen Geist empfangen hast',
          'Jesus, den du, o Jungfrau, zu Elisabeth getragen hast',
          'Jesus, den du, o Jungfrau, geboren hast',
          'Jesus, den du, o Jungfrau, im Tempel aufgeopfert hast',
          'Jesus, den du, o Jungfrau, im Tempel wiedergefunden hast'] },
        la: { name: 'Mysteria Gaudiosa', title: 'Mysteria Gaudiosa', adj: 'gaudiosum', days: 'Feria II · Sabbatum', decades: [
          'Annuntiatio',
          'Visitatio',
          'Nativitas',
          'Praesentatio',
          'Inventio in Templo'] }
      },
      luminosa: {
        de: { name: 'Lichtreiche Geheimnisse', title: 'Die lichtreichen Geheimnisse', days: 'Donnerstag', decades: [
          'Jesus, der von Johannes getauft worden ist',
          'Jesus, der sich bei der Hochzeit in Kana offenbart hat',
          'Jesus, der uns das Reich Gottes verkündet hat',
          'Jesus, der auf dem Berg verklärt worden ist',
          'Jesus, der uns die Eucharistie geschenkt hat'] },
        la: { name: 'Mysteria Luminosa', title: 'Mysteria Luminosa', adj: 'luminosum', days: 'Feria V', decades: [
          'Baptisma apud Iordanem',
          'Autorevelatio apud Canense Matrimonium',
          'Regni Dei Proclamatio',
          'Transfiguratio',
          'Eucharistiae Institutio'] }
      },
      dolorosa: {
        de: { name: 'Schmerzhafte Geheimnisse', title: 'Die schmerzhaften Geheimnisse', days: 'Dienstag · Freitag', decades: [
          'Jesus, der für uns Blut geschwitzt hat',
          'Jesus, der für uns gegeißelt worden ist',
          'Jesus, der für uns mit Dornen gekrönt worden ist',
          'Jesus, der für uns das schwere Kreuz getragen hat',
          'Jesus, der für uns gekreuzigt worden ist'] },
        la: { name: 'Mysteria Dolorosa', title: 'Mysteria Dolorosa', adj: 'dolorosum', days: 'Feria III · Feria VI', decades: [
          'Cruciatus in Horto',
          'Flagellatio',
          'Coronatio cum Spinis',
          'Baiulatio Crucis',
          'Crucifixio'] }
      },
      gloriosa: {
        de: { name: 'Glorreiche Geheimnisse', title: 'Die glorreichen Geheimnisse', days: 'Mittwoch · Sonntag', decades: [
          'Jesus, der von den Toten auferstanden ist',
          'Jesus, der in den Himmel aufgefahren ist',
          'Jesus, der uns den Heiligen Geist gesandt hat',
          'Jesus, der dich, o Jungfrau, in den Himmel aufgenommen hat',
          'Jesus, der dich, o Jungfrau, im Himmel gekrönt hat'] },
        la: { name: 'Mysteria Gloriosa', title: 'Mysteria Gloriosa', adj: 'gloriosum', days: 'Feria IV · Dominica', decades: [
          'Resurrectio',
          'Ascensio',
          'Descensus Spiritus Sancti',
          'Assumptio',
          'Coronatio'] }
      }
    };
    var alt = S.alt !== undefined ? S.alt : (this.props.altRhythmus ?? false);
    var trad = S.trad !== undefined ? S.trad : (this.props.traditionell ?? false);
    var cal62 = S.cal62 !== undefined ? S.cal62 : (this.props.kalender1962 ?? false);
    var calOpen = S.calOpen !== undefined ? S.calOpen : ((this.props.startansicht ?? 'start') === 'kalender');

    // Tagesheilige
    var RANK_REG = { H: 'Hochfest', F: 'Fest', G: 'Gebotener Gedenktag', g: 'Nicht gebotener Gedenktag' };
    var RANK_62 = { I: 'Fest I. Klasse', II: 'Fest II. Klasse', III: 'Fest III. Klasse', C: 'Kommemoration' };
    var ORDER = { H: 0, F: 1, G: 2, g: 3, I: 0, II: 1, III: 2, C: 3 };
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    // Ikonen für Hochfeste und Feste (Name -> [Bild, Beschreibung]); in der Web-App beim Bauen gefüllt
    var SAINT_ICONS = {"Hochfest der Gottesmutter Maria": ["img/heilige/00.jpg", "Gottesmutter Hodegetria, Ikone, um 1320", "img/heilige/gross/00.jpg"], "Erscheinung des Herrn": ["img/heilige/01.jpg", "Anbetung der Könige, Ikone von Emmanuel Tzanes, 1667", "img/heilige/gross/01.jpg"], "Bekehrung des Hl. Apostels Paulus": ["img/heilige/02.jpg", "Apostel Paulus, Ikone aus Ubisi, 14. Jh.", "img/heilige/gross/02.jpg"], "Darstellung des Herrn": ["img/heilige/03.jpg", "Darstellung des Herrn, Werkstatt von Andrei Rubljow, 1420er Jahre", "img/heilige/gross/03.jpg"], "Hl. Cyrill und Hl. Methodius": ["img/heilige/04.jpg", "Hl. Cyrill und Hl. Methodius, Ikone von Velko Iliev, vor 1880", "img/heilige/gross/04.jpg"], "Kathedra Petri": ["img/heilige/05.jpg", "Apostel Petrus, Theophanes der Kreter, Kloster Stavronikita, 16. Jh.", "img/heilige/gross/05.jpg"], "Hl. Matthias, Apostel": ["img/heilige/06.jpg", "Hl. Matthias, Werkstatt von Simone Martini, um 1317", "img/heilige/gross/06.jpg"], "Hl. Josef, Bräutigam der Gottesmutter": ["img/heilige/07.jpg", "Hl. Josef mit dem Jesuskind, Ikone, um 1850", "img/heilige/gross/07.jpg"], "Verkündigung des Herrn": ["img/heilige/08.jpg", "Verkündigung, Ikone, 2. Hälfte 15. Jh.", "img/heilige/gross/08.jpg"], "Hl. Markus, Evangelist": ["img/heilige/09.jpg", "Evangelist Markus, Ikone von Emmanuel Tzanes, 1657", "img/heilige/gross/09.jpg"], "Hl. Katharina von Siena": ["img/heilige/10.jpg", "Hl. Katharina von Siena, Giovanni di Paolo, 1462", "img/heilige/gross/10.jpg"], "Hl. Philippus und Hl. Jakobus, Apostel": ["img/heilige/11.jpg", "Apostel Philippus, russische Ikone, 19. Jh.", "img/heilige/gross/11.jpg"], "Geburt des Hl. Johannes des Täufers": ["img/heilige/12.jpg", "Geburt Johannes des Täufers, Ikone", "img/heilige/gross/12.jpg"], "Hl. Petrus und Hl. Paulus, Apostel": ["img/heilige/13.jpg", "Hl. Petrus und Hl. Paulus, Ikone aus Aleppo, 1667", "img/heilige/gross/13.jpg"], "Mariä Heimsuchung": ["img/heilige/14.jpg", "Mariä Heimsuchung, Andachtsbild, Odessa 1908", "img/heilige/gross/14.jpg"], "Hl. Thomas, Apostel": ["img/heilige/15.jpg", "Der ungläubige Thomas, Ikone, 15. Jh.", "img/heilige/gross/15.jpg"], "Hl. Benedikt von Nursia": ["img/heilige/16.jpg", "Hl. Benedikt, Fra Angelico, 1441", "img/heilige/gross/16.jpg"], "Hl. Maria Magdalena": ["img/heilige/17.jpg", "Hl. Maria Magdalena, Ikone, 16. Jh.", "img/heilige/gross/17.jpg"], "Hl. Birgitta von Schweden": ["img/heilige/18.jpg", "Hl. Birgitta von Schweden, Maso da San Friano, um 1540", "img/heilige/gross/18.jpg"], "Hl. Jakobus, Apostel": ["img/heilige/19.jpg", "Apostel Jakobus, griechische Ikone, um 1900", "img/heilige/gross/19.jpg"], "Verklärung des Herrn": ["img/heilige/20.jpg", "Verklärung des Herrn, Ikone aus Pereslawl-Salesski, um 1403", "img/heilige/gross/20.jpg"], "Hl. Teresia Benedicta vom Kreuz (Edith Stein)": ["img/heilige/21.jpg", "Edith Stein als Karmelitin, Fotografie, um 1938", "img/heilige/gross/21.jpg"], "Hl. Laurentius": ["img/heilige/22.jpg", "Hl. Laurentius, Ikone von Konstantinos Adrianoupolitis, 17. Jh.", "img/heilige/gross/22.jpg"], "Mariä Aufnahme in den Himmel": ["img/heilige/23.jpg", "Entschlafen der Gottesmutter, Ikone der Twerer Schule, 15. Jh.", "img/heilige/gross/23.jpg"], "Hl. Bartholomäus, Apostel": ["img/heilige/24.jpg", "Apostel Bartholomäus, Theophanes der Kreter, Kloster Stavronikita, 1546", "img/heilige/gross/24.jpg"], "Mariä Geburt": ["img/heilige/25.jpg", "Geburt der Gottesmutter, Ikone, 18. Jh.", "img/heilige/gross/25.jpg"], "Kreuzerhöhung": ["img/heilige/26.jpg", "Kreuzerhöhung, russische Ikone, 1490er Jahre", "img/heilige/gross/26.jpg"], "Hl. Matthäus, Apostel und Evangelist": ["img/heilige/27.jpg", "Evangelist Matthäus, russische Ikone, 19. Jh.", "img/heilige/gross/27.jpg"], "Hl. Michael, Hl. Gabriel und Hl. Rafael, Erzengel": ["img/heilige/28.jpg", "Erzengel Michael und Gabriel, Ikone der Schule von Galatista, 19. Jh.", "img/heilige/gross/28.jpg"], "Hl. Lukas, Evangelist": ["img/heilige/29.jpg", "Evangelist Lukas, russische Ikone, 18. Jh.", "img/heilige/gross/29.jpg"], "Hl. Simon und Hl. Judas, Apostel": ["img/heilige/30.jpg", "Apostel Simon, kretische Ikone", "img/heilige/gross/30.jpg"], "Allerheiligen": ["img/heilige/31.jpg", "Alle Heiligen, Ikone", "img/heilige/gross/31.jpg"], "Allerseelen": ["img/heilige/32.jpg", "Christus steigt hinab in das Reich des Todes, Ikone von Dionysios von Fourna, um 1711", "img/heilige/gross/32.jpg"], "Weihetag der Lateranbasilika": ["img/heilige/33.jpg", "Christus Pantokrator, russische Ikone, 19. Jh. (die Lateranbasilika ist Christus dem Erlöser geweiht)", "img/heilige/gross/33.jpg"], "Hl. Andreas, Apostel": ["img/heilige/34.jpg", "Apostel Andreas, Ikone von Theodoros Poulakis, 17. Jh.", "img/heilige/gross/34.jpg"], "Hochfest der ohne Erbsünde empfangenen Jungfrau und Gottesmutter Maria": ["img/heilige/35.jpg", "Begegnung von Joachim und Anna, russische Ikone, 17. Jh.", "img/heilige/gross/35.jpg"], "Geburt des Herrn": ["img/heilige/36.jpg", "Geburt Christi, Ikone, 15. Jh.", "img/heilige/gross/36.jpg"], "Hl. Stephanus": ["img/heilige/37.jpg", "Hl. Stephanus, Ikone, 1865", "img/heilige/gross/37.jpg"], "Hl. Johannes, Apostel und Evangelist": ["img/heilige/38.jpg", "Evangelist Johannes, Ikone, Patmos, um 1500", "img/heilige/gross/38.jpg"], "Unschuldige Kinder": ["img/heilige/39.jpg", "Kindermord in Betlehem, Ikone, 17. Jh.", "img/heilige/gross/39.jpg"], "Ostersonntag": ["img/heilige/40.jpg", "Auferstehung Christi, Ikone von Zisis Samariniotis, 1879", "img/heilige/gross/40.jpg"], "Christi Himmelfahrt": ["img/heilige/41.jpg", "Christi Himmelfahrt, bulgarische Ikone, 16. Jh.", "img/heilige/gross/41.jpg"], "Pfingstsonntag": ["img/heilige/42.jpg", "Pfingsten, Ikone", "img/heilige/gross/42.jpg"], "Dreifaltigkeitssonntag": ["img/heilige/43.jpg", "Dreifaltigkeit, Andrei Rubljow, um 1425", "img/heilige/gross/43.jpg"], "Fronleichnam": ["img/heilige/44.jpg", "Letztes Abendmahl, Ikone, 18. Jh.", "img/heilige/gross/44.jpg"], "Heiligstes Herz Jesu": ["img/heilige/45.jpg", "Heiligstes Herz Jesu mit Maria Droste zu Vischering, Andachtsbild, 1906", "img/heilige/gross/45.jpg"], "Christkönigssonntag": ["img/heilige/46.jpg", "Christus Pantokrator, Katharinenkloster Sinai, 6. Jh.", "img/heilige/gross/46.jpg"], "Taufe des Herrn": ["img/heilige/47.jpg", "Taufe des Herrn, koptische Ikone", "img/heilige/gross/47.jpg"], "Fest der Heiligen Familie": ["img/heilige/48.jpg", "Heilige Familie (Tondo Doni), Michelangelo, 1506", "img/heilige/gross/48.jpg"], "Oktavtag von Weihnachten": ["img/heilige/36.jpg", "Geburt Christi, Ikone, 15. Jh.", "img/heilige/gross/36.jpg"], "Hochfest der Geburt des Herrn": ["img/heilige/36.jpg", "Geburt Christi, Ikone, 15. Jh.", "img/heilige/gross/36.jpg"], "Mariä Lichtmess": ["img/heilige/03.jpg", "Darstellung des Herrn, Werkstatt von Andrei Rubljow, 1420er Jahre", "img/heilige/gross/03.jpg"], "Mariä Verkündigung": ["img/heilige/08.jpg", "Verkündigung, Ikone, 2. Hälfte 15. Jh.", "img/heilige/gross/08.jpg"], "Hl. Josef der Arbeiter": ["img/heilige/07.jpg", "Hl. Josef mit dem Jesuskind, Ikone, um 1850", "img/heilige/gross/07.jpg"], "Mariä Himmelfahrt": ["img/heilige/23.jpg", "Entschlafen der Gottesmutter, Ikone der Twerer Schule, 15. Jh.", "img/heilige/gross/23.jpg"], "Unbefleckte Empfängnis Mariens": ["img/heilige/35.jpg", "Begegnung von Joachim und Anna, russische Ikone, 17. Jh.", "img/heilige/gross/35.jpg"], "Weihe der Lateranbasilika": ["img/heilige/33.jpg", "Christus Pantokrator, russische Ikone, 19. Jh. (die Lateranbasilika ist Christus dem Erlöser geweiht)", "img/heilige/gross/33.jpg"], "Weihe der Kirche des Hl. Erzengels Michael": ["img/heilige/28.jpg", "Erzengel Michael und Gabriel, Ikone der Schule von Galatista, 19. Jh.", "img/heilige/gross/28.jpg"], "Bekehrung des Hl. Paulus": ["img/heilige/02.jpg", "Apostel Paulus, Ikone aus Ubisi, 14. Jh.", "img/heilige/gross/02.jpg"], "Christkönigsfest": ["img/heilige/46.jpg", "Christus Pantokrator, Katharinenkloster Sinai, 6. Jh.", "img/heilige/gross/46.jpg"]};
    function withIcon(o) {
      var ic = SAINT_ICONS[String(o.name).replace(' (verlegt)', '')];
      o.hasIcon = !!ic; o.noIcon = !ic; o.icon = ic ? ic[0] : ''; o.iconAlt = ic ? ic[1] : '';
      var big = ic ? (ic[2] || ic[0]) : '', nm = String(o.name);
      o.openIcon = function () { RK_NAV.openOverlay(function () { self.setState({ ikone: null }); }); self.setState({ ikone: { src: big, alt: o.iconAlt, name: nm } }); };
      return o;
    }
    function dayInfo(m, d) { return withIcon(dayInfoRaw(m, d)); }
    // Überschrift der Tageskarte passend zu Zahl und Geschlecht; ohne Heiligen „Heute im Kirchenjahr“
    var FEM = /^(Agatha|Agnes|Angela|Anna|Apollonia|Barbara|Bibiana|Birgitta|Christina|Cäcilia|Dorothea|Elisabeth|Emerentiana|Faustyna|Felizitas|Franziska|Gertrud|Hedwig|Hemma|Hildegard|Johanna|Josefine|Juliana|Katharina|Klara|Lioba|Luzia|Margareta|Maria|Marta|Martina|Mathilde|Monika|Odilia|Perpetua|Petronilla|Priska|Pudentiana|Rita|Rosa|Sabina|Scholastika|Teresa|Teresia|Thekla|Theresia|Walburga)$/;
    var PERSON = /^(Hl\.|Sel\.|Hll\.)\s/;
    var GROUP = /^(Hll\.|Unschuldige Kinder|Die ersten Heiligen Märtyrer|Heilige Schutzengel)|\sund\s(Hl\.|Sel\.|Gefährt)|,\s*(Hl\.|Sel\.)\s/;
    function saintHeadingFor(info) {
      var nm = String(info.name || ''), oth = String(info.others || '');
      var person = PERSON.test(nm) || /^(Unschuldige Kinder|Die ersten Heiligen Märtyrer|Heilige Schutzengel)/.test(nm);
      var othSaints = /(^|,\s*)(Hl\.|Sel\.|Hll\.)\s/.test(oth);
      if (person && (GROUP.test(nm) || othSaints)) return 'Heilige des Tages';
      if (person) {
        var first = (nm.match(/^(?:Hl\.|Sel\.)\s+([^\s,]+)/) || [])[1] || '';
        var fem = FEM.test(first), sel = /^Sel\./.test(nm);
        return sel ? (fem ? 'Selige des Tages' : 'Seliger des Tages') : (fem ? 'Heilige des Tages' : 'Heiliger des Tages');
      }
      return 'Heute im Kirchenjahr';
    }
    function dayInfoRaw(m, d) {
      var key = pad(m + 1) + '-' + pad(d);
      if (cal62) {
        var list = SAINTS.c62[key];
        var mv = lit62(new Date(new Date().getFullYear(), m, d));
        if (mv) {
          var fixed = (list || []).slice().sort(function (a, b) { return ORDER[a[0]] - ORDER[b[0]]; });
          var fixedTop = fixed[0];
          var mvLabel = mv.sun ? 'Sonntag ' + mv.cls + '. Klasse' : RANK_62[mv.cls];
          if (fixedTop && fixedTop[0] === 'I' && mv.cls !== 'I') {
            var rest = [mv.name].concat(fixed.slice(1).map(function (e) { return e[1]; }));
            return { name: fixedTop[1], rank: RANK_62.I, hasOthers: true, others: rest.join(', ') };
          }
          var comm = fixed.map(function (e) { return e[1] + ' (Kommemoration)'; });
          return { name: mv.name, rank: mvLabel, hasOthers: comm.length > 0, others: comm.join(', ') };
        }
        if (list && list.length) {
          var sorted = list.slice().sort(function (a, b) { return ORDER[a[0]] - ORDER[b[0]]; });
          var others = sorted.slice(1).map(function (e) { return e[1]; });
          return { name: sorted[0][1], rank: RANK_62[sorted[0][0]], hasOthers: others.length > 0, others: others.join(', ') };
        }
        return { name: 'Feria', rank: 'Kein Fest im Kalender von 1962', hasOthers: false, others: '' };
      }
      var info = litDay(new Date(new Date().getFullYear(), m, d), SAINTS.reg);
      return { name: info.name, rank: info.rank, hasOthers: info.others.length > 0, others: info.others.join(', ') };
    }

    // Ältere lateinische Bezeichnungen (nur Latein; lichtreiche gibt es in dieser Form nicht)
    var TRAD = {
      gaudiosa: ['Annuntiatio', 'Visitatio', 'Nativitas', 'Purificatio', 'Inventio in Templo'],
      dolorosa: ['Agonia in Horto', 'Flagellatio', 'Coronatio Spinis', 'Baiulatio Crucis', 'Crucifixio'],
      gloriosa: ['Resurrectio', 'Ascensio', 'Descensus Spiritus Sancti', 'Assumptio', 'Coronatio']
    };
    var ALTDAYS = { gaudiosa: 'Montag · Donnerstag', dolorosa: 'Dienstag · Freitag', gloriosa: 'Mittwoch · Samstag · Sonntag' };

    var orderKeys = alt ? ['gaudiosa', 'dolorosa', 'gloriosa'] : ['gaudiosa', 'luminosa', 'dolorosa', 'gloriosa'];

    var now = new Date();
    var wd = now.getDay();
    var todayKey = alt
      ? ['gloriosa', 'gaudiosa', 'dolorosa', 'gloriosa', 'gaudiosa', 'dolorosa', 'gloriosa'][wd]
      : ['gloriosa', 'gaudiosa', 'dolorosa', 'gloriosa', 'luminosa', 'dolorosa', 'gaudiosa'][wd];
    var sel = S.sel || todayKey;
    if (alt && sel === 'luminosa') sel = todayKey;

    var daysDe = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
    var monthsDe = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
    // Kopfzeile: echtes Datum; auf den Beispiel-Startseiten ein Beispieltag der jeweiligen Zeit
    var hd = now;
    if (this.props.season === 'weihnachtszeit') hd = new Date(now.getFullYear(), 11, 29);
    if (this.props.season === 'osterzeit') { var ed = easterDate(now.getFullYear()); hd = new Date(ed.getFullYear(), ed.getMonth(), ed.getDate() + 19); }
    var dateLabel = daysDe[hd.getDay()] + ', ' + hd.getDate() + '. ' + monthsDe[hd.getMonth()];
    var litDayLabel = litTemporale(hd).name;
    if (!cal62) { var hdInfo = litDay(hd, SAINTS.reg); if (hdInfo.rank === 'Hochfest' || hdInfo.rank === 'Fest') litDayLabel = hdInfo.name; }

    var SEASONS = {
      jahreskreis: { color: '#2E6B3C', de: 'Zeit im Jahreskreis', la: 'Tempus per annum', ph: '[Platzhalter: Zeit im Jahreskreis]' },
      weihnachtszeit: { color: '#8A6417', de: 'Weihnachtszeit', la: 'Tempus Nativitatis', ph: '[Platzhalter: Weihnachtszeit]' },
      osterzeit: { color: '#8A6417', de: 'Osterzeit', la: 'Tempus Paschale', ph: '[Platzhalter: Osterzeit]' },
      advent: { color: '#5E3A78', de: 'Advent', la: 'Tempus Adventus', ph: '[Platzhalter: Advent]' },
      fastenzeit: { color: '#5E3A78', de: 'Fastenzeit', la: 'Tempus Quadragesimae', ph: '[Platzhalter: Fastenzeit]' },
      triduum: { color: '#9E2A20', de: 'Österliches Triduum', la: 'Triduum Paschale', ph: '[Platzhalter: Österliches Triduum]' }
    };
    var s = SEASONS[season] || SEASONS.jahreskreis;

    // Angefangenes Gebet von heute (wird bis Mitternacht gemerkt)
    var resume = null;
    try {
      var gs = JSON.parse(window.localStorage.getItem('rosenkranz.v1.Gebetsstand') || 'null');
      var pd = function (n) { return (n < 10 ? '0' : '') + n; };
      var todayStr = now.getFullYear() + '-' + pd(now.getMonth() + 1) + '-' + pd(now.getDate());
      var hasCounts = gs && gs.counts && Object.keys(gs.counts).some(function (k) { return gs.counts[k] > 0; });
      if (gs && gs.datum === todayStr && gs.m === sel && !gs.last && (gs.step > 0 || hasCounts)) resume = gs;
    } catch (e) {}

    var heroData = M[sel][lang];
    var title = heroData.title;
    var nums = ['I', 'II', 'III', 'IV', 'V'];
    var hero = {
      initial: title.charAt(0),
      rest: title.slice(1),
      decades: ((lang === 'la' && trad && TRAD[sel]) ? TRAD[sel] : heroData.decades).map(function (txt, i) {
        var stressed = (lang === 'la') ? ((trad && TRAD_STRESS[sel]) ? TRAD_STRESS[sel][i] : MYST_STRESS[sel][i]) : '';
        var showPron = lang === 'la' && pronOn && !!stressed;
        return { num: nums[i], text: txt, hasPron: showPron, pron: showPron ? pron(stressed, pronStyle) : '', ref: BIBEL[sel][i], openBibel: function () { RK_NAV.openOverlay(function () { self.setState({ bibel: null }); }); self.setState({ bibel: { set: sel, dec: i, tab: 0 } }); }, hasMore: sel !== 'luminosa' && !!BIBEL_MORE[sel][i], more: BIBEL_MORE[sel][i] ? 'Weitere Stellen: ' + BIBEL_MORE[sel][i] : '' };
      })
    };

    var langs = [
      { id: 'de', label: 'DE' },
      { id: 'la', label: 'LA' },
      { id: 'la+', label: 'LA+' }
    ].map(function (o) {
      var on = o.id === langSel;
      return { label: o.label, pressed: on ? 'true' : 'false', bg: on ? c.ink : c.card, fg: on ? c.paper : c.ink, pick: function () { self.setState({ lang: o.id }); } };
    });

    var modes = [
      { id: 'anf', label: t.modeAnf },
      { id: 'fort', label: t.modeFort },
      { id: 'betr', label: t.modeBetr }
    ].map(function (o) {
      var on = o.id === mode;
      return { label: o.label, pressed: on ? 'true' : 'false', bg: on ? c.ink : c.card, fg: on ? c.paper : c.ink, pick: function () { self.setState({ mode: o.id }); } };
    });

    var mysteries = orderKeys.map(function (k) {
      var on = k === sel;
      return {
        name: M[k][lang].name,
        days: alt ? ALTDAYS[k] : M[k].de.days,
        isToday: k === todayKey,
        pressed: on ? 'true' : 'false',
        borderColor: on ? c.ink : c.rule,
        ring: on ? 'inset 0 0 0 1px ' + c.ink : 'none',
        pick: function () { self.setState({ sel: k }); }
      };
    });

    var perlenOn = S.perlen !== undefined ? S.perlen : (this.props.perlenzaehler ?? true);
    // In der Betrachtung eigener Schalter, standardmäßig aus
    var perlenBetrOn = S.perlenBetr !== undefined ? S.perlenBetr : false;
    var fatimaOn = S.fatima !== undefined ? S.fatima : true;
    var salveOn = S.salve !== undefined ? S.salve : true;
    var michaelOn = S.michael !== undefined ? S.michael : false;
    var statsOn = S.stats !== undefined ? S.stats : true;
    var einschubLaOn = S.einschubLa !== undefined ? S.einschubLa : false;
    var vorbetenOn = S.vorbeten !== undefined ? S.vorbeten : false;
    var toggles = [
      { id: 'opt-rhythmus', key: 'alt', on: alt, label: 'Alter Rhythmus',
        desc: 'Wochenplan vor 2002: Montag und Donnerstag freudenreich, Dienstag und Freitag schmerzhaft, Mittwoch, Samstag und Sonntag glorreich. Ohne lichtreiche Geheimnisse.' },
      { id: 'opt-traditionell', key: 'trad', on: trad, label: 'Traditionelle Bezeichnungen',
        desc: 'Lateinische Namen der Geheimnisse in der älteren Form, zum Beispiel Agonia in Horto.' },
      { id: 'opt-kalender', key: 'cal62', on: cal62, label: 'Kalender von 1962',
        desc: 'Tagesheilige nach dem Kalender der außerordentlichen Form statt nach dem Regionalkalender für das deutsche Sprachgebiet.' },
      { id: 'opt-perlen', key: 'perlen', on: perlenOn, label: 'Perlenzähler',
        desc: 'Beim Ave Maria zehn Perlen zum Mitzählen anzeigen. Ausgeschaltet zählst du selbst, zum Beispiel mit deinem eigenen Rosenkranz.' },
      { id: 'opt-perlen-betr', key: 'perlenBetr', on: perlenBetrOn, label: 'Perlenzähler in der Betrachtung',
        desc: 'Auch im Modus Betrachtung zehn Perlen zum Mitzählen anzeigen. Standardmäßig aus, damit nichts vom Bild ablenkt.' },
      { id: 'opt-vorbeten', key: 'vorbeten', on: vorbetenOn, label: 'Vorbeten',
        desc: 'Teilt die Gebete in Vorbeter und Antwort aller, wie beim gemeinsamen Beten in der Kirche oder in der Familie. Beim Ave Maria betet der Vorbeter bis zum Geheimnis, alle antworten mit „Heilige Maria“.' },
      { id: 'opt-fatima', key: 'fatima', on: fatimaOn, label: 'Fatima-Gebet',
        desc: 'Nach jedem Ehre sei dem Vater das Gebet „O mein Jesus“. Verbreiteter Brauch, aber kein fester Teil des Rosenkranzes.' },
      { id: 'opt-salve', key: 'salve', on: salveOn, label: 'Salve Regina',
        desc: 'Der übliche Abschluss des Rosenkranzes.' },
      { id: 'opt-michael', key: 'michael', on: michaelOn, label: 'Gebet zum Hl. Michael',
        desc: 'Gehört eigentlich nicht zum Rosenkranz; viele beten es zum Schluss trotzdem dazu.' },
      { id: 'opt-einschub-la', key: 'einschubLa', on: einschubLaOn, label: 'Einschübe auf Latein',
        desc: 'Beim lateinischen Rosenkranz das Geheimnis auch im Ave nach „Iesus“ beten, zum Beispiel „quem, Virgo, de Spiritu Sancto concepisti“. Ausgeschaltet wird es nur vor dem Gesätz angesagt.' },
      { id: 'opt-statistik', key: 'stats', on: statsOn, label: 'Besucherstatistik',
        desc: 'Zählt anonym, wie oft die App geöffnet und ein Gebet begonnen wird (GoatCounter, ohne Cookies). Hilft mir zu sehen, ob die App genutzt wird.' },
      { id: 'opt-litfarbe', key: 'lit', on: litOn, label: 'Liturgische Farbe',
        desc: 'Färbt Knöpfe und Hervorhebungen in der Farbe der Zeit im Kirchenjahr, in hellem wie dunklem Erscheinungsbild.' }
    ].map(function (o) {
      return {
        id: o.id, label: o.label, desc: o.desc,
        checked: o.on ? 'true' : 'false',
        track: o.on ? c.accentFill : c.trackOff,
        justify: o.on ? 'flex-end' : 'flex-start',
        toggle: function () { var u = {}; u[o.key] = !o.on; self.setState(u); }
      };
    });

    var monthsCal = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
    var wdShort = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    var year = now.getFullYear();
    var calMonth = S.calMonth !== undefined ? S.calMonth : now.getMonth();
    var daysInMonth = new Date(year, calMonth + 1, 0).getDate();
    var monthDays = [];
    for (var dd = 1; dd <= daysInMonth; dd++) {
      var info = dayInfo(calMonth, dd);
      var isToday = calMonth === now.getMonth() && dd === now.getDate();
      monthDays.push({ day: dd, wd: wdShort[new Date(year, calMonth, dd).getDay()], name: info.name, rank: info.rank,
        hasOthers: info.hasOthers, others: info.others, hasIcon: info.hasIcon, icon: info.icon, iconAlt: info.iconAlt, openIcon: info.openIcon, cols: info.hasIcon ? '52px minmax(0, 1fr) 48px' : '52px minmax(0, 1fr)', bg: isToday ? c.card : 'transparent', numColor: isToday ? c.accentText : c.ink });
    }

    // Titelbild: erstes Geheimnis der gewählten Reihe, Variante wechselt täglich
    var HERO = {
      gaudiosa: [[RK_IMG('freud-1-a'), 'Fra Angelico, Verkündigung'], [RK_IMG('freud-1-b'), 'Leonardo da Vinci, Verkündigung'], [RK_IMG('freud-1-c'), 'Henry Ossawa Tanner, Die Verkündigung']],
      luminosa: [[RK_IMG('licht-1-a'), 'Piero della Francesca, Taufe Christi'], [RK_IMG('licht-1-b'), 'Verrocchio und Leonardo, Taufe Christi'], [RK_IMG('licht-1-c'), 'Gerard David, Taufe Christi']],
      dolorosa: [[RK_IMG('schmerz-1-a'), 'Andrea Mantegna, Christus am Ölberg'], [RK_IMG('schmerz-1-b'), 'Giovanni Bellini, Christus am Ölberg'], [RK_IMG('schmerz-1-c'), 'El Greco, Christus am Ölberg']],
      gloriosa: [[RK_IMG('glor-1-a'), 'Piero della Francesca, Auferstehung'], [RK_IMG('glor-1-b'), 'Matthias Grünewald, Auferstehung'], [RK_IMG('glor-1-c'), 'Fra Angelico, Noli me tangere']]
    };
    var doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    var hv = HERO[sel][doy % 3];

    var menue = (this.props.aufbau ?? 'ausfuehrlich') === 'menue';
    // Menü-Startseite: je Rosenkranz das schönste Bild, passend zu den Geheimnissen des Tages
    var MENU_IMG = {
      gaudiosa: [RK_IMG('freud-1-a'), 'Fra Angelico, Verkündigung'],
      luminosa: [RK_IMG('licht-1-a'), 'Piero della Francesca, Taufe Christi'],
      dolorosa: [RK_IMG('schmerz-4-a'), 'El Greco, Christus trägt das Kreuz'],
      gloriosa: [RK_IMG('glor-1-b'), 'Matthias Grünewald, Auferstehung (Isenheimer Altar)']
    };
    var mi = MENU_IMG[todayKey] || MENU_IMG.gaudiosa;
    var view = S.view || (this.props.menueansicht ?? 'start');
    var menuRk = menue && view === 'rosenkranz', menuHome = menue && !menuRk;
    var ICON = {
      rosary: 'M8.04 12.41a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M6.15 9.81a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M6.15 6.59a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M8.04 3.99a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M11.10 3.00a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M14.16 3.99a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M16.05 6.59a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M16.05 9.81a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M14.16 12.41a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M12 13.4v2.2M12 16.6v5.4M9.6 18.6h4.8',
      book: 'M4 5.5c2.5-1.2 5.5-1.2 8 0v14c-2.5-1.2-5.5-1.2-8 0zM12 5.5c2.5-1.2 5.5-1.2 8 0v14c-2.5-1.2-5.5-1.2-8 0z',
      sliders: 'M4 7h10M18 7h2M16 5v4M4 17h4M12 17h8M10 15v4',
      info: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18M12 11v6M12 7.5v.5'
    };
    var todaySetName = M[todayKey] ? M[todayKey].de.title : '';
    var menuItems = [
      { key: 'rk', title: 'Rosenkranz', icon: ICON.rosary, primary: true,
        desc: resume ? 'Weiter bei: ' + resume.where : 'Heute: ' + todaySetName,
        go: function () { try { window.scrollTo(0, 0); } catch (e) {} self.setState({ view: 'rosenkranz' }); } },
      { key: 'gebete', title: 'Gebete', icon: ICON.book, desc: 'Alle Texte auf Deutsch und Latein, mit Aussprachehilfe',
        href: 'Gebete-Zweisprachig.dc.html', go: null },
      { key: 'einst', title: 'Einstellungen', icon: ICON.sliders, desc: 'Sprache, Modus, Erscheinungsbild, Perlenzähler',
        go: function () { RK_NAV.openOverlay(function () { self.setState({ settings: false }); }); self.setState({ settings: true }); } },
      { key: 'imp', title: 'Impressum', icon: ICON.info, desc: 'Impressum und Datenschutz',
        go: function () { self.setState({ legal: true }); } }
    ].map(function (n) {
      return Object.assign(n, {
        isLink: !!n.href, isButton: !n.href,
        bg: n.primary ? c.accentFill : c.card, border: n.primary ? c.accentFill : c.rule, fg: n.primary ? '#FFFFFF' : c.ink,
        sub: n.primary ? 'rgba(255,255,255,0.85)' : c.muted, arrow: n.primary ? '#FFFFFF' : c.accentText,
        iconBg: n.primary ? 'rgba(255,255,255,0.16)' : c.paper, iconFg: n.primary ? '#FFFFFF' : c.accentText
      });
    });

    return {
      c: c,
      prayerOpen: !!S.prayer,
      openPrayer: function () { RK_NAV.go('gebet'); RK_COUNT('gebet-begonnen', 'Gebet begonnen', true); self.setState({ prayer: true }); },
      startLabel: resume ? 'Rosenkranz fortsetzen' : t.start,
      hasResume: !!resume,
      resumeWhere: resume ? resume.where : '',
      restartPrayer: function () { try { window.localStorage.removeItem('rosenkranz.v1.Gebetsstand'); } catch (e) {} RK_NAV.go('gebet'); RK_COUNT('gebet-begonnen', 'Gebet begonnen', true); self.setState({ prayer: true }); },
      closePrayer: function () { RK_NAV.leave('gebet'); self.setState({ prayer: false }); },
      mode: mode, sel: sel, themePref: themePref, litOn: litOn, season: season,
      pronAttr: pronOn ? pronStyle : 'aus',
      pronStyle: pronStyle,
      themes: seg([['hell', 'Hell'], ['dunkel', 'Dunkel'], ['system', 'System']], themePref, 'theme'),
      kranzBild: S.kranzBild || 'auto',
      kranzOpts: seg([['auto', 'Automatisch'], ['bild', 'Bild'], ['rosenkranz', 'Rosenkranz']], S.kranzBild || 'auto', 'kranzBild'),
      kranzHint: { auto: 'Im Modus Anfänger zeigt die App oben einen Rosenkranz, auf dem du siehst, an welcher Perle du gerade bist. Sonst steht dort das Bild zum Geheimnis.', bild: 'Oben steht immer das Bild zum Geheimnis.', rosenkranz: 'Oben steht immer der Rosenkranz mit deiner Position. Das Bild zum Geheimnis erscheint nur noch bei der Ansage des Geheimnisses.' }[S.kranzBild || 'auto'],
      pronOn: pronOn,
      pronStyles: seg([['ro', 'Römisch'], ['de', 'Deutsch']], pronStyle, 'pronStyle'),
      pronStyleHint: 'Wählst du oben LA+, steht unter jedem lateinischen Text, wie er gesprochen wird; betonte Silben tragen einen Akzent. ' + (pronStyle === 'ro' ? 'Römisch: italienische Kirchenaussprache, caeli wie „tschéli“.' : 'Deutsch: Schultradition, caeli wie „zäli“.'),
      heroImg: { src: hv[0], alt: hv[1] },
      saint: dayInfo(now.getMonth(), now.getDate()),
      ikone: S.ikone ? { open: true, src: S.ikone.src, alt: S.ikone.alt, name: S.ikone.name, close: function () { RK_NAV.closeOverlay(); self.setState({ ikone: null }); } } : { open: false },
      calendarOpen: calOpen,
      openCalendar: function () { RK_NAV.go('kalender'); self.setState({ calOpen: true, calMonth: now.getMonth() }); },
      closeCalendar: function () { RK_NAV.leave('kalender'); self.setState({ calOpen: false }); },
      prevMonth: function () { self.setState({ calMonth: (calMonth + 11) % 12 }); },
      nextMonth: function () { self.setState({ calMonth: (calMonth + 1) % 12 }); },
      monthLabel: monthsCal[calMonth] + ' ' + year,
      monthDays: monthDays,
      calSourceLabel: cal62 ? 'Kalender von 1962' : 'Regionalkalender für das deutsche Sprachgebiet',
      // Aufbau: ausführlich (alles auf einer Seite) oder Menü (Startseite mit Tagesheiligem und vier Einträgen)
      full: !menue, menuHome: menuHome, menuRk: menuRk, notMenuRk: !menuRk,
      showControls: !menue || menuRk, showDate: !menuRk, showRosary: !menue || menuRk, showSaint: !menuRk,
      menuBack: function () { try { window.scrollTo(0, 0); } catch (e) {} self.setState({ view: 'start' }); },
      canvasLegal: menue && !!S.legal,
      closeCanvasLegal: function () { self.setState({ legal: false }); },
      menu: menuItems,
      bb: bibelBlatt(self, S, c),
      menuImg: { src: mi[0], alt: mi[1] },
      saintHeading: menue ? 'Heute' : saintHeadingFor(dayInfoRaw(now.getMonth(), now.getDate())),
      settingsOpen: !!S.settings,
      openSettings: function () { RK_NAV.openOverlay(function () { self.setState({ settings: false }); }); self.setState({ settings: true }); },
      closeSettings: function () { RK_NAV.closeOverlay(); self.setState({ settings: false }); },
      toggles: toggles,
      perlenOn: perlenOn, perlenGebet: mode === 'betr' ? perlenBetrOn : perlenOn, fatimaOn: fatimaOn, salveOn: salveOn, michaelOn: michaelOn, einschubLaOn: einschubLaOn, vorbetenOn: vorbetenOn,
      t: t,
      lang: lang,
      langs: langs,
      modes: modes,
      modeHint: mode === 'anf' ? t.hintAnf : (mode === 'betr' ? t.hintBetr : t.hintFort),
      isBeginner: mode === 'anf',
      dateLabel: dateLabel,
      litDayLabel: litDayLabel,
      seasonColor: s.color,
      seasonName: s.de,
      seasonPlaceholder: '', breit: RK_BREIT.matches, schmal: !RK_BREIT.matches,
      legalOpen: !this.props.season && !!S.legal,
      openLegal: function () { RK_NAV.go('impressum'); self.setState({ legal: true, settings: false }); },
      closeLegal: function () { RK_NAV.leave('impressum'); self.setState({ legal: false }); },
      imp: {"name": "David Pape", "strasse": "Klingenteichstraße 21", "ort": "69117 Heidelberg", "email": "guichardclaude@proton.me", "stand": "Dezember 2026"},
      impHasEmail: true,
      introOpen: !this.props.season && !S.introSeen,
      closeIntro: function () { self.setState({ introSeen: true }); },
      reopenIntro: function () { try { window.scrollTo(0, 0); } catch (e) {} self.setState({ introSeen: false, settings: false }); },
      introInstalled: RK_ENV.standalone, introNotInstalled: !RK_ENV.standalone,
      introIOS: RK_ENV.showIOS, introAndroid: RK_ENV.showAndroid, introDesktop: RK_ENV.desktop,
      introTap: RK_ENV.desktop ? 'anklickst' : 'antippst',
      introSaveHead: RK_ENV.desktop ? 'Als App speichern' : 'Auf dem Handy speichern',
      introSaveText: RK_ENV.desktop ? 'Du kannst die App am Computer wie ein eigenes Programm speichern und auch auf dein Handy legen. Dann startet sie ohne Browserleisten.' : 'Leg die App auf deinen Home-Bildschirm. Dann startet sie wie eine normale App, ohne Browserleisten.',
      introSaveFrom: RK_ENV.desktop ? 'als App' : 'vom Home-Bildschirm aus',
      desktopSteps: [
        'Chrome oder Edge: Klicke rechts in der Adresszeile auf das Symbol zum Installieren und bestätige.',
        'Safari auf dem Mac (ab macOS Sonoma): Wähle im Menü „Ablage“ den Punkt „Zum Dock hinzufügen“.'
      ],
      iosSteps: [
        'Öffne die Seite in Safari.',
        'Tippe auf die drei Punkte (•••) neben der Adresszeile und dann auf „Teilen“. Bei älteren iOS-Versionen tippst du direkt auf das Teilen-Symbol (Quadrat mit Pfeil nach oben).',
        'Scrolle nach unten und tippe auf „Zum Home-Bildschirm“.',
        'Lass „Als Web-App öffnen“ eingeschaltet, falls der Schalter erscheint, und tippe auf „Hinzufügen“.'
      ],
      androidSteps: [
        'Öffne die Seite in Chrome.',
        'Tippe oben rechts auf die drei Punkte (⋮).',
        'Tippe auf „App installieren“ oder „Zum Startbildschirm hinzufügen“ und bestätige.'
      ], aboutOpen: !this.props.season && !!S.about,
      openAbout: function () { RK_NAV.go('ueber'); self.setState({ about: true }); },
      closeAbout: function () { RK_NAV.leave('ueber'); self.setState({ about: false }); },
      remind: RK_REMIND(self, S), offlineText: window.__rkOfflineText || '', hasOffline: !!window.__rkOfflineText,
      bilingualOpen: !this.props.season && !!S.bilingual,
      openBilingual: function () { RK_NAV.go('gebete'); self.setState({ bilingual: true }); },
      closeBilingual: function () { RK_NAV.leave('gebete'); self.setState({ bilingual: false }); },
      bilingualPron: langSel === 'la+',
      heroLabel: sel === todayKey ? t.today : t.selected,
      hasSetNote: sel === 'luminosa',
      setNote: 'Die lichtreichen Geheimnisse nach Johannes Paul II., Rosarium Virginis Mariae, Nr. 21.',
      hero: hero,
      mysteries: mysteries
    };
  }
}

(function () {
  function vis(el) { return !!(el && el.offsetParent !== null); }
  function footButtons() {
    var f = document.querySelector('.rk-gb-foot'); if (!vis(f)) return [];
    return Array.prototype.slice.call(f.querySelectorAll('button')).filter(function (b) { return !b.disabled && vis(b); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    var a = document.activeElement, tag = a && a.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (a && a.isContentEditable)) return;
    if (e.key === 'Escape') {
      if (RK_NAV.overlay) { e.preventDefault(); history.back(); return; }
      var h = location.hash.slice(1);
      if (['gebet', 'kalender', 'impressum', 'gebete', 'ueber'].indexOf(h) >= 0) { e.preventDefault(); RK_NAV.leave(h); RK_NAV.sync(); }
      return;
    }
    if (location.hash !== '#gebet' || RK_NAV.overlay) return;
    var bs = footButtons(); if (!bs.length) return;
    var onButton = tag === 'BUTTON' || tag === 'A';
    if (e.key === ' ' && !onButton) {
      e.preventDefault();
      var ctr = bs.filter(function (b) { return /^Ave gebetet, \d+ von \d+/.test(b.getAttribute('aria-label') || ''); })[0];
      var mm = ctr && /(\d+) von (\d+)/.exec(ctr.getAttribute('aria-label'));
      if (mm && +mm[1] < +mm[2]) ctr.click(); else bs[bs.length - 1].click();
    } else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault(); bs[bs.length - 1].click();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      var back = bs.filter(function (b) { return /^\s*Zurück/.test(b.textContent); })[0];
      if (back) { e.preventDefault(); back.click(); }
    }
  });
})();

return Component;
})(), ["lang", "mode", "theme", "lit", "pronStyle", "alt", "trad", "cal62", "introSeen", "perlen", "fatima", "salve", "michael", "einschubLa", "remindHour", "stats", "perlenBetr", "kranzBild", "vorbeten"]);
DC.mount('Main', document.getElementById('app'));
RK_NAV.sync();

// Hintergrund und Statusleiste folgen dem Erscheinungsbild der App
(function () {
  var app = document.getElementById('app');
  var meta = document.querySelector('meta[name="theme-color"]');
  function sync() {
    var r = app.firstElementChild;
    var bg = r && r.style.background;
    if (bg) { document.documentElement.style.setProperty('--bg', bg); if (meta) meta.setAttribute('content', bg); }
  }
  new MutationObserver(sync).observe(app, { childList: true });
  sync();
})();

// Offline-Betrieb: Grundgerüst sofort, Bilder nach und nach (auch über mehrere Starts)
(function () {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  var IMGS = ["img/freud-1-a.webp", "img/freud-1-b.webp", "img/freud-1-c.webp", "img/freud-2-a.webp", "img/freud-2-b.webp", "img/freud-2-c.webp", "img/freud-3-a.webp", "img/freud-3-b.webp", "img/freud-3-c.webp", "img/freud-4-a.webp", "img/freud-4-b2.webp", "img/freud-4-c.webp", "img/freud-5-a.webp", "img/freud-5-b.webp", "img/freud-5-c.webp", "img/glor-1-a.webp", "img/glor-1-b.webp", "img/glor-1-c.webp", "img/glor-2-a.webp", "img/glor-2-b.webp", "img/glor-2-c.webp", "img/glor-3-a.webp", "img/glor-3-b.webp", "img/glor-3-c.webp", "img/glor-4-a.webp", "img/glor-4-b.webp", "img/glor-4-c.webp", "img/glor-5-a.webp", "img/glor-5-b.webp", "img/glor-5-c.webp", "img/heilige/00.jpg", "img/heilige/01.jpg", "img/heilige/02.jpg", "img/heilige/03.jpg", "img/heilige/04.jpg", "img/heilige/05.jpg", "img/heilige/06.jpg", "img/heilige/07.jpg", "img/heilige/08.jpg", "img/heilige/09.jpg", "img/heilige/10.jpg", "img/heilige/11.jpg", "img/heilige/12.jpg", "img/heilige/13.jpg", "img/heilige/14.jpg", "img/heilige/15.jpg", "img/heilige/16.jpg", "img/heilige/17.jpg", "img/heilige/18.jpg", "img/heilige/19.jpg", "img/heilige/20.jpg", "img/heilige/21.jpg", "img/heilige/22.jpg", "img/heilige/23.jpg", "img/heilige/24.jpg", "img/heilige/25.jpg", "img/heilige/26.jpg", "img/heilige/27.jpg", "img/heilige/28.jpg", "img/heilige/29.jpg", "img/heilige/30.jpg", "img/heilige/31.jpg", "img/heilige/32.jpg", "img/heilige/33.jpg", "img/heilige/34.jpg", "img/heilige/35.jpg", "img/heilige/36.jpg", "img/heilige/37.jpg", "img/heilige/38.jpg", "img/heilige/39.jpg", "img/heilige/40.jpg", "img/heilige/41.jpg", "img/heilige/42.jpg", "img/heilige/43.jpg", "img/heilige/44.jpg", "img/heilige/45.jpg", "img/heilige/46.jpg", "img/heilige/47.jpg", "img/heilige/48.jpg", "img/heilige/gross/00.jpg", "img/heilige/gross/01.jpg", "img/heilige/gross/02.jpg", "img/heilige/gross/03.jpg", "img/heilige/gross/04.jpg", "img/heilige/gross/05.jpg", "img/heilige/gross/06.jpg", "img/heilige/gross/07.jpg", "img/heilige/gross/08.jpg", "img/heilige/gross/09.jpg", "img/heilige/gross/10.jpg", "img/heilige/gross/11.jpg", "img/heilige/gross/12.jpg", "img/heilige/gross/13.jpg", "img/heilige/gross/14.jpg", "img/heilige/gross/15.jpg", "img/heilige/gross/16.jpg", "img/heilige/gross/17.jpg", "img/heilige/gross/18.jpg", "img/heilige/gross/19.jpg", "img/heilige/gross/20.jpg", "img/heilige/gross/21.jpg", "img/heilige/gross/22.jpg", "img/heilige/gross/23.jpg", "img/heilige/gross/24.jpg", "img/heilige/gross/25.jpg", "img/heilige/gross/26.jpg", "img/heilige/gross/27.jpg", "img/heilige/gross/28.jpg", "img/heilige/gross/29.jpg", "img/heilige/gross/30.jpg", "img/heilige/gross/31.jpg", "img/heilige/gross/32.jpg", "img/heilige/gross/33.jpg", "img/heilige/gross/34.jpg", "img/heilige/gross/35.jpg", "img/heilige/gross/36.jpg", "img/heilige/gross/37.jpg", "img/heilige/gross/38.jpg", "img/heilige/gross/39.jpg", "img/heilige/gross/40.jpg", "img/heilige/gross/41.jpg", "img/heilige/gross/42.jpg", "img/heilige/gross/43.jpg", "img/heilige/gross/44.jpg", "img/heilige/gross/45.jpg", "img/heilige/gross/46.jpg", "img/heilige/gross/47.jpg", "img/heilige/gross/48.jpg", "img/licht-1-a.webp", "img/licht-1-b.webp", "img/licht-1-c.webp", "img/licht-2-a.webp", "img/licht-2-b.webp", "img/licht-2-c.webp", "img/licht-3-a.webp", "img/licht-3-b.webp", "img/licht-3-c.webp", "img/licht-4-a.webp", "img/licht-4-b.webp", "img/licht-4-c.webp", "img/licht-5-a.webp", "img/licht-5-b.webp", "img/licht-5-c.webp", "img/schmerz-1-a.webp", "img/schmerz-1-b.webp", "img/schmerz-1-c.webp", "img/schmerz-2-a.webp", "img/schmerz-2-b.webp", "img/schmerz-2-c.webp", "img/schmerz-3-a.webp", "img/schmerz-3-b.webp", "img/schmerz-3-c.webp", "img/schmerz-4-a.webp", "img/schmerz-4-b.webp", "img/schmerz-4-c.webp", "img/schmerz-5-a.webp", "img/schmerz-5-b.webp", "img/schmerz-5-c.webp"];
  // Neu zeichnen nur, wenn die Anzeige zu sehen ist (Hinweise am Anfang, Einstellungen), und nie während
  // der Finger auf dem Bildschirm liegt oder der Inhalt noch nachscrollt. Sonst bricht jedes Neuzeichnen
  // beim Herunterladen das Scrollen ab (iPhone, iPad).
  var touching = false, pendingRefresh = false, lastMove = 0, flushTimer = null;
  function moved() { lastMove = Date.now(); }
  function flush() {
    flushTimer = null;
    if (!pendingRefresh) return;
    var wait = 1200 - (Date.now() - lastMove);
    if (touching || wait > 0) { flushTimer = setTimeout(flush, Math.max(wait, 300)); return; }
    pendingRefresh = false; DC.refresh();
  }
  document.addEventListener('touchstart', function () { touching = true; moved(); }, { passive: true, capture: true });
  document.addEventListener('touchmove', moved, { passive: true, capture: true });
  document.addEventListener('touchend', function () { touching = false; moved(); }, { passive: true, capture: true });
  document.addEventListener('touchcancel', function () { touching = false; moved(); }, { passive: true, capture: true });
  document.addEventListener('scroll', moved, { passive: true, capture: true });
  document.addEventListener('wheel', moved, { passive: true, capture: true });
  function setText(t) {
    if (window.__rkOfflineText === t) return;
    window.__rkOfflineText = t;
    // Steht die Anzeige schon da, nur ihren Text tauschen; ein Neuzeichnen der ganzen Ansicht
    // würde Knöpfe neu erzeugen und dabei Klicks und den VoiceOver-Fokus verlieren
    var els = document.querySelectorAll('[data-rk-offline]');
    if (els.length) {
      for (var q = 0; q < els.length; q++) els[q].textContent = (els[q].getAttribute('data-rk-offline') === 'stand' ? 'Stand: ' : '') + t;
      return;
    }
    var m = window.RK_NAV && RK_NAV.main, st = (m && m.state) || {};
    if (!(st.settings || !st.introSeen)) return;
    pendingRefresh = true;
    if (!flushTimer) flushTimer = setTimeout(flush, 300);
  }
  function recount() {
    if (!window.caches) return;
    Promise.all(IMGS.map(function (u) { return caches.match(u); })).then(function (r) {
      var n = r.filter(Boolean).length, total = IMGS.length;
      setText(n === total
        ? 'Die App und alle ' + total + ' Bilder sind auf diesem Gerät gespeichert. Sie funktioniert auch ohne Internet.'
        : n + ' von ' + total + ' Bildern sind gespeichert. Die übrigen werden geladen, solange die App geöffnet und mit dem Internet verbunden ist.');
    }).catch(function () {});
  }
  var running = false;
  function timedFetch(u) {
    var ctl = window.AbortController ? new AbortController() : null;
    var t = ctl ? setTimeout(function () { ctl.abort(); }, 30000) : null;
    return fetch(u, ctl ? { cache: 'no-cache', signal: ctl.signal } : { cache: 'no-cache' })
      .then(function (r) { clearTimeout(t); return r; }, function (e) { clearTimeout(t); throw e; });
  }
  // Fehlende Bilder von der Seite aus nachladen, solange die App offen ist
  function fillFromPage() {
    if (running || !window.caches || navigator.onLine === false) return;
    running = true;
    caches.open('rosenkranz-bilder-1').then(function (cache) {
      var i = 0;
      function worker() {
        if (i >= IMGS.length) return Promise.resolve();
        var u = IMGS[i++];
        return caches.match(u).then(function (hit) {
          if (hit) return;
          return timedFetch(u).then(function (r) { if (r.ok) return cache.put(u, r).then(recount); });
        }).catch(function () {}).then(worker);
      }
      return Promise.all([worker(), worker()]);
    }).catch(function () {}).then(function () {
      running = false;
      recount();
      // Fehlt noch etwas (z. B. Netz kurz weg), in 20 Sekunden erneut versuchen
      Promise.all(IMGS.map(function (u) { return caches.match(u); })).then(function (r) {
        if (r.some(function (x) { return !x; })) setTimeout(fillFromPage, 20000);
      }).catch(function () {});
    });
  }
  navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.type === 'progress') recount(); });
  // Neue Version sofort übernehmen: Seite einmal neu laden, aber nie mitten im Gebet
  var hadController = !!navigator.serviceWorker.controller, pendingReload = false;
  function reloadIfIdle() {
    if (location.hash === '#gebet') { pendingReload = true; return; }
    pendingReload = false;
    location.reload();
  }
  navigator.serviceWorker.addEventListener('controllerchange', function () { if (hadController) reloadIfIdle(); });
  window.addEventListener('hashchange', function () { if (pendingReload && location.hash !== '#gebet') reloadIfIdle(); });
  window.addEventListener('popstate', function () { if (pendingReload && location.hash !== '#gebet') reloadIfIdle(); });
  window.addEventListener('rk-nav', function () { if (pendingReload && location.hash !== '#gebet') reloadIfIdle(); });
  // Neue Version sofort übernehmen: Seite einmal neu laden, aber nie mitten im Gebet
  var hadController = !!navigator.serviceWorker.controller, pendingReload = false;
  function reloadIfIdle() {
    if (location.hash === '#gebet') { pendingReload = true; return; }
    pendingReload = false;
    location.reload();
  }
  navigator.serviceWorker.addEventListener('controllerchange', function () { if (hadController) reloadIfIdle(); });
  window.addEventListener('hashchange', function () { if (pendingReload && location.hash !== '#gebet') reloadIfIdle(); });
  window.addEventListener('popstate', function () { if (pendingReload && location.hash !== '#gebet') reloadIfIdle(); });
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () {});
    recount();
    navigator.serviceWorker.ready.then(function (reg) {
      recount();
      if (reg.active) reg.active.postMessage('fill');
      setTimeout(fillFromPage, 1500);
    });
  });
  window.addEventListener('online', fillFromPage);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') return;
    navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); }).catch(function () {});
    navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); }).catch(function () {});
    if (navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage('fill');
    setTimeout(fillFromPage, 1500);
  });
})();
