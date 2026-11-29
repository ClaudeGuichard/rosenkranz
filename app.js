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

  function renderRoot() {
    var used = {};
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
    la: ['Dómine Iésu,', 'dimítte nóbis débita nóstra,', 'sálva nos ab ígne inferióri,', 'perdúc in caélum ómnes ánimas,', 'praesértim éas,',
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
    de: ['Heiliger Erzengel Michael,', 'beschirme uns im Kampfe gegen die Bosheiten', 'und Nachstellungen des Teufels.', 'Sei Du unsere Schutzwehr;',
      'Gott gebiete ihm mit Macht,', 'wir bitten demütig darum.', 'Und Du, Fürst der himmlischen Heerscharen,', 'stürze den Satan und die anderen bösen Geister,',
      'die zum Verderben der Seelen in der Welt umherwandern,', 'mit göttlicher Kraft in die Hölle hinab.', 'Amen.'],
    la: ['Sáncte Míchaël Archángele,', 'defénde nos in proélio,', 'cóntra nequítiam et insídias diáboli ésto praesídium.',
      'Ímperet ílli Déus, súpplices deprecámur:', 'túque, prínceps milítiae caeléstis,', 'Sátanam aliósque spíritus malígnos,',
      'qui ad perditiónem animárum pervagántur in múndo,', 'divína virtúte, in inférnum detrúde.', 'Ámen.']
  }
};
var OPEN_INS = {
  de: ['Jesus, der in uns den Glauben vermehre.', 'Jesus, der in uns die Hoffnung stärke.', 'Jesus, der in uns die Liebe entzünde.'],
  laIntro: 'Ad augméntum fídei, spéi et caritátis.'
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
function buildSteps(myst, mode) {
  var S = [];
  if (mode === 'betr') {
    for (var bd = 0; bd < 5; bd++) S.push({ part: 'dec', dec: bd, key: 'betr', de: 'Geheimnis', la: 'Mysterium', hint: '', beads: 10 });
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
    S.push({ part: 'dec', dec: d, key: 'ave', de: 'Ave Maria', la: 'Ave Maria', hint: 'Zehnmal an den kleinen Perlen. Nach „Jesus“ fügst du das Geheimnis ein. Tippe nach jedem Ave auf den Zähler.', beads: 10 });
    S.push({ part: 'dec', dec: d, key: 'gloria', de: 'Ehre sei dem Vater', la: 'Gloria Patri', hint: 'Nach dem zehnten Ave.' });
    S.push({ part: 'dec', dec: d, key: 'fatima', de: 'Fatima-Gebet', la: 'Domine Iesu', hint: 'Das Gebet, um das Maria in Fatima gebeten hat.' });
  }
  S.push({ part: 'close', key: 'salve', de: 'Salve Regina', la: 'Salve Regina', hint: 'Zum Abschluss grüßt du Maria als Königin.' });
  S.push({ part: 'close', key: 'michael', de: 'Gebet zum hl. Michael', la: 'Sancte Michael', hint: 'Mit dem Gebet zum Erzengel Michael endet der Rosenkranz.' });
  return S;
}
var IMG = {
"freud-1-a":'img/freud-1-a.jpg',"freud-1-b":'img/freud-1-b.jpg',"freud-1-c":'img/freud-1-c.jpg',
"freud-2-a":'img/freud-2-a.jpg',"freud-2-b":'img/freud-2-b.jpg',"freud-2-c":'img/freud-2-c.jpg',
"freud-3-a":'img/freud-3-a.jpg',"freud-3-b":'img/freud-3-b.jpg',"freud-3-c":'img/freud-3-c.jpg',
"freud-4-a":'img/freud-4-a.jpg',"freud-4-b":'img/freud-4-b.jpg',"freud-4-c":'img/freud-4-c.jpg',
"freud-5-a":'img/freud-5-a.jpg',"freud-5-b":'img/freud-5-b.jpg',"freud-5-c":'img/freud-5-c.jpg',
"licht-1-a":'img/licht-1-a.jpg',"licht-1-b":'img/licht-1-b.jpg',"licht-1-c":'img/licht-1-c.jpg',
"licht-2-a":'img/licht-2-a.jpg',"licht-2-b":'img/licht-2-b.jpg',"licht-2-c":'img/licht-2-c.jpg',
"licht-3-a":'img/licht-3-a.jpg',"licht-3-b":'img/licht-3-b.jpg',"licht-3-c":'img/licht-3-c.jpg',
"licht-4-a":'img/licht-4-a.jpg',"licht-4-b":'img/licht-4-b.jpg',"licht-4-c":'img/licht-4-c.jpg',
"licht-5-a":'img/licht-5-a.jpg',"licht-5-b":'img/licht-5-b.jpg',"licht-5-c":'img/licht-5-c.jpg',
"schmerz-1-a":'img/schmerz-1-a.jpg',"schmerz-1-b":'img/schmerz-1-b.jpg',"schmerz-1-c":'img/schmerz-1-c.jpg',
"schmerz-2-a":'img/schmerz-2-a.jpg',"schmerz-2-b":'img/schmerz-2-b.jpg',"schmerz-2-c":'img/schmerz-2-c.jpg',
"schmerz-3-a":'img/schmerz-3-a.jpg',"schmerz-3-b":'img/schmerz-3-b.jpg',"schmerz-3-c":'img/schmerz-3-c.jpg',
"schmerz-4-a":'img/schmerz-4-a.jpg',"schmerz-4-b":'img/schmerz-4-b.jpg',"schmerz-4-c":'img/schmerz-4-c.jpg',
"schmerz-5-a":'img/schmerz-5-a.jpg',"schmerz-5-b":'img/schmerz-5-b.jpg',"schmerz-5-c":'img/schmerz-5-c.jpg',
"glor-1-a":'img/glor-1-a.jpg',"glor-1-b":'img/glor-1-b.jpg',"glor-1-c":'img/glor-1-c.jpg',
"glor-2-a":'img/glor-2-a.jpg',"glor-2-b":'img/glor-2-b.jpg',"glor-2-c":'img/glor-2-c.jpg',
"glor-3-a":'img/glor-3-a.jpg',"glor-3-b":'img/glor-3-b.jpg',"glor-3-c":'img/glor-3-c.jpg',
"glor-4-a":'img/glor-4-a.jpg',"glor-4-b":'img/glor-4-b.jpg',"glor-4-c":'img/glor-4-c.jpg',
"glor-5-a":'img/glor-5-a.jpg',"glor-5-b":'img/glor-5-b.jpg',"glor-5-c":'img/glor-5-c.jpg'
};
var CREDIT = {
"freud-1-a":["Fra Angelico","Verkündigung, Prado, Madrid"],"freud-1-b":["Leonardo da Vinci","Verkündigung, Uffizien, Florenz"],"freud-1-c":["Henry Ossawa Tanner","Die Verkündigung, Philadelphia Museum of Art"],
"freud-2-a":["Domenico Ghirlandaio","Heimsuchung, Louvre, Paris"],"freud-2-b":["Jacopo Pontormo","Heimsuchung, Carmignano"],"freud-2-c":["Rogier van der Weyden","Heimsuchung"],
"freud-3-a":["Sandro Botticelli","Mystische Geburt, National Gallery, London"],"freud-3-b":["Geertgen tot Sint Jans","Geburt Christi bei Nacht"],"freud-3-c":["Gerard van Honthorst","Anbetung der Hirten (1622)"],
"freud-4-a":["Andrea Mantegna","Darstellung im Tempel"],"freud-4-b":["Giovanni Bellini","Darstellung im Tempel, Querini Stampalia, Venedig"],"freud-4-c":["Stefan Lochner","Darbringung im Tempel (1447)"],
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
    var toTop = function () { try { var el = document.querySelector('[data-gebet-main]'); if (el) el.scrollTop = 0; } catch (e) {} };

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

    var steps = buildSteps(m, mode);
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
      return { text: la ? plain(raw) : raw, hasPron: showP, pron: showP ? pron(raw, pronMode) : '', color: em ? c.accentText : c.ink, weight: em ? '500' : '400' };
    };
    var lines = [];
    var mystLine = '', refLine = '';
    if (s.part === 'dec') {
      mystLine = la ? plain(MYST_LA[m][s.dec]) : 'Jesus, ' + DEC_DE[m][s.dec];
      refLine = NAME_DE[m][s.dec] + ' · ' + REF[m][s.dec];
    }
    if (s.key === 'ansage') {
      lines = la
        ? [mk(ORD.la[s.dec] + ' mystérium ' + ADJ[m][1] + ':', false), mk(MYST_LA[m][s.dec], true)]
        : [mk('Das ' + ORD.de[s.dec] + ' ' + ADJ[m][0] + ' Geheimnis:', false), mk('Jesus, ' + DEC_DE[m][s.dec] + '.', true)];
    } else if (s.key === 'ave') {
      var A = TX.aveA[lang].map(function (l) { return mk(l, false); });
      var B = TX.aveB[lang].map(function (l) { return mk(l, false); });
      if (s.part === 'open') {
        var oi = s.open;
        // Latein: schlichtes Ave; vor dem ersten steht die Meinung (nach prayinglatin.com)
        if (!la) A.push(mk(OPEN_INS.de[oi], true));
        else if (oi === 0) A.unshift(mk(OPEN_INS.laIntro, true));
      } else if (!la) {
        A.push(mk('Jesus, ' + DEC_DE[m][s.dec] + '.', true));
      }
      lines = A.concat(B);
    } else if (TX[s.key]) {
      lines = TX[s.key][lang].map(function (l) { return mk(l, false); });
    }

    // Lange Gebete (Credo, Salve Regina, Michaelsgebet) als Fließtext, damit man sie auf einen Blick lesen kann.
    // Mit Aussprachehilfe bleiben sie zeilenweise, weil die Umschrift unter jeder Zeile steht.
    var totalChars = lines.reduce(function (n, l) { return n + l.text.length; }, 0);
    var longText = totalChars > 320;
    var flow = longText && !(la && pronMode !== 'aus');
    var beginner = mode === 'anf';
    // Gebetstext immer sichtbar; wer ohne Text beten will, nimmt den Modus Betrachtung
    var showText = true;
    // Fortgeschritten: beim Ave nur Gebetsname und Einschub, der Wortlaut ist bekannt
    var aveShort = mode === 'fort' && s.key === 'ave';
    if (aveShort && s.part === 'open') mystLine = la ? (s.open === 0 ? plain(OPEN_INS.laIntro) : '') : OPEN_INS.de[s.open];
    if (aveShort) showText = false;
    var mystRaw = '';
    if (la && s.part === 'dec') mystRaw = MYST_LA[m][s.dec];
    if (la && aveShort && s.part === 'open' && s.open === 0) mystRaw = OPEN_INS.laIntro;
    var mystPron = (mystRaw && pronMode !== 'aus') ? pron(mystRaw, pronMode) : '';
    var section = s.part === 'open' ? 'Eröffnung' : (s.part === 'close' ? 'Abschluss' : (s.dec + 1) + '. Gesätz · ' + NAME_DE[m][s.dec]);
    var setTitle = { gaudiosa: 'Die freudenreichen Geheimnisse', luminosa: 'Die lichtreichen Geheimnisse', dolorosa: 'Die schmerzhaften Geheimnisse', gloriosa: 'Die glorreichen Geheimnisse' }[m];
    var key = s.part === 'dec' ? GRP[m] + '-' + (s.dec + 1) + '-' + variant : '';
    var kicker = la ? s.la : s.de;
    if (betr) kicker = (s.dec + 1) + '. ' + kicker;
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
    if (s.part === 'open') {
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
      hasImage: !!key, noImage: !key,
      img: key ? { src: IMG[key], alt: CREDIT[key][0] + ', ' + CREDIT[key][1], count: 'Bild ' + (vIdx + 1) + ' von 3' } : { src: '', alt: '', count: '' },
      nextImage: function () { var u = {}; for (var k in vars) u[k] = vars[k]; u[s.dec] = (vIdx + 1) % 3; self.setState({ vars: u }); },
      hasRef: s.key === 'ansage',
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
      hasMystLine: (s.part === 'dec' && s.key !== 'ansage') || (aveShort && !!mystLine),
      mystLine: mystLine, refLine: refLine,
      hasMystPron: !!mystPron && ((s.part === 'dec' && s.key !== 'ansage') || (aveShort && !!mystLine)), mystPron: mystPron,
      showLines: !betr && showText,
      showFlow: flow && !betr && showText,
      lineSize: longText ? '19px' : '22px',
      showLineList: !flow && !betr && showText,
      // Betrachtung: Geheimnis über dem Bild, damit beides ohne Scrollen sichtbar ist
      imgOrder: betr ? 2 : 0,
      bodyPad: betr ? '22px 20px 16px' : '18px 20px 24px',
      // Betrachtung: Bild nimmt den ganzen freien Platz zwischen Geheimnis und Zähler ein
      imgHeight: betr ? '0; flex: 1 1 0; min-height: 160px' : 'clamp(230px, 38vh, 380px)',
      figFlex: betr ? '1 1 auto; min-height: 0' : 'none',
      imgBg: betr ? 'transparent' : c.rule2,
      mystSize: (betr || aveShort) ? '26px' : '20px',
      lines: lines,
      lineGap: (la && pronMode !== 'aus') ? '8px' : '0px',
      canToggleText: false,
      toggleText: function () { self.setState({ hideText: !S.hideText }); },
      textChecked: S.hideText ? 'false' : 'true',
      textTrack: S.hideText ? (dark ? '#5A544B' : '#B8AFA2') : c.accentFill,
      textJustify: S.hideText ? 'flex-start' : 'flex-end',
      hasHint: beginner && !!s.hint,
      hint: (function () {
        var h = perlenOn ? s.hint : s.hint.replace(' Tippe nach jedem Ave auf den Zähler.', '');
        if (la) h = h.replace(' Nach „Jesus“ fügst du das Geheimnis ein.', ' Auf Latein wird das Geheimnis nur einmal angesagt, das Ave bleibt ohne Einschub.');
        return h;
      })(),
      beads: beadsArr,
      beadLabel: s.beads ? 'Ave gebetet, ' + cnt + ' von ' + s.beads + ' gezählt' : '',
      prev: function () { toTop(); self.setState({ step: Math.max(0, i - 1) }); },
      prevOpacity: i === 0 ? '0.4' : '1',
      next: function () { toTop(); self.setState({ step: Math.min(N - 1, i + 1) }); },
      nextLabel: betr ? 'Nächstes Geheimnis' : ((s.key === 'ave' && s.beads && N > i + 1) ? 'Weiter zu ' + (la ? steps[i + 1].la : steps[i + 1].de) : 'Weiter'),
      rootW: P.vollbild ? 'min(100vw, 480px)' : '390px',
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
      ['bewahre uns vor dem Feuer der Hölle,', 'sálva nos ab ígne inferióri,'],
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
  { id: 'michael', de: 'Gebet zum hl. Michael', la: 'Sancte Michael', where: 'Zum Abschluss',
    pairs: [
      ['Heiliger Erzengel Michael, beschirme uns im Kampfe', 'Sáncte Míchaël Archángele, defénde nos in proélio,'],
      ['gegen die Bosheiten und Nachstellungen des Teufels. Sei Du unsere Schutzwehr;', 'cóntra nequítiam et insídias diáboli ésto praesídium.'],
      ['Gott gebiete ihm mit Macht, wir bitten demütig darum.', 'Ímperet ílli Déus, súpplices deprecámur:'],
      ['Und Du, Fürst der himmlischen Heerscharen,', 'túque, prínceps milítiae caeléstis,'],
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
    var view = S.view || (P.ansicht ?? 'zeilen');
    var pronOn = S.pron !== undefined ? S.pron : (P.aussprache === true || P.aussprache === 'true');
    var pronStyle = S.pronStyle || (P.ausspracheStil ?? 'ro');
    var themePref = P.erscheinungsbild ?? 'hell';
    var sysDark = false;
    try { sysDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) {}
    var dark = themePref === 'dunkel' || (themePref === 'system' && sysDark);
    var c = dark
      ? { paper: '#171512', card: '#221F1B', ink: '#EDE7DC', muted: '#A9A194', rule: '#3B362F', rule2: '#2E2A25', trackOff: '#5A544B', accentText: '#E8907F', accentFill: '#A8352A' }
      : { paper: '#F8F6F1', card: '#FFFFFF', ink: '#1D1B18', muted: '#5E5850', rule: '#DDD6CA', rule2: '#EAE4DA', trackOff: '#B8AFA2', accentText: '#9E2A20', accentFill: '#9E2A20' };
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
      return {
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
      zeilen: view === 'zeilen', spalten: view === 'spalten',
      pronOn: pronOn,
      pronChecked: pronOn ? 'true' : 'false',
      pronTrack: pronOn ? c.accentFill : c.trackOff,
      pronJustify: pronOn ? 'flex-end' : 'flex-start',
      togglePron: function () { self.setState({ pron: !pronOn }); },
      styles: seg([['ro', 'Römisch'], ['de', 'Deutsch']], pronStyle, 'pronStyle'),
      chips: chips,
      prayers: prayers,
      myst: myst
    };
  }
}

return Component;
})(), ["view", "pron", "pronStyle"]);
DC.register('Main', 'tpl-Main', (function () {
var RK_NAV = window.RK_NAV = {
  main: null,
  pushed: false,
  go: function (name) {
    if (location.hash === '#' + name) return;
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
    var wantPrayer = h === '#gebet', wantCal = h === '#kalender', wantLegal = h === '#impressum', wantBi = h === '#gebete';
    if (!wantPrayer && !wantCal && !wantLegal && !wantBi) this.pushed = false;
    var u = {};
    if (!!S.legal !== wantLegal) u.legal = wantLegal;
    if (!!S.bilingual !== wantBi) u.bilingual = wantBi;
    if (!!S.prayer !== wantPrayer) u.prayer = wantPrayer;
    if (!!S.calOpen !== wantCal) { u.calOpen = wantCal; if (wantCal) u.calMonth = new Date().getMonth(); }
    if (Object.keys(u).length) m.setState(u);
  }
};
window.addEventListener('popstate', function () { RK_NAV.sync(); });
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
var RK_ENV = (function () {
  var ua = (navigator && navigator.userAgent) || '';
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var sa = false;
  try { sa = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) {}
  return { standalone: sa, showIOS: ios || !android, showAndroid: android || !ios };
})();

var SAINTS = {"reg":{"01-01":[["H","Hochfest der Gottesmutter Maria"]],"01-02":[["G","Hl. Basilius der Große und hl. Gregor von Nazianz"]],"01-03":[["g","Heiligster Name Jesu"]],"01-05":[["g","Hl. Johannes Nepomuk Neumann"]],"01-06":[["H","Erscheinung des Herrn"]],"01-07":[["g","Hl. Valentin von Rätien"],["g","Hl. Raimund von Peñafort"]],"01-08":[["g","Hl. Severin von Noricum"]],"01-13":[["g","Hl. Hilarius von Poitiers"]],"01-17":[["G","Hl. Antonius der Große"]],"01-20":[["g","Hl. Fabian"],["g","Hl. Sebastian"]],"01-21":[["G","Hl. Agnes"],["g","Hl. Meinrad"]],"01-22":[["g","Hl. Vinzenz von Saragossa"]],"01-23":[["g","Sel. Heinrich Seuse"]],"01-24":[["G","Hl. Franz von Sales"]],"01-25":[["F","Bekehrung des hl. Apostels Paulus"]],"01-26":[["G","Hl. Timotheus und hl. Titus"]],"01-27":[["g","Hl. Angela Merici"]],"01-28":[["G","Hl. Thomas von Aquin"]],"01-31":[["G","Hl. Johannes Bosco"]],"02-02":[["F","Darstellung des Herrn"]],"02-03":[["g","Hl. Blasius"],["g","Hl. Ansgar"]],"02-04":[["g","Hl. Rabanus Maurus"]],"02-05":[["G","Hl. Agatha"]],"02-06":[["G","Hl. Paul Miki und Gefährten"]],"02-08":[["g","Hl. Hieronymus Ämiliani"],["g","Hl. Josefine Bakhita"]],"02-10":[["G","Hl. Scholastika"]],"02-11":[["g","Gedenktag Unserer Lieben Frau in Lourdes"]],"02-14":[["F","Hl. Cyrill und hl. Methodius"]],"02-17":[["g","Hll. Sieben Gründer des Servitenordens"]],"02-21":[["g","Hl. Petrus Damiani"]],"02-22":[["F","Kathedra Petri"]],"02-23":[["G","Hl. Polykarp"]],"02-24":[["F","Hl. Matthias, Apostel"]],"02-25":[["g","Hl. Walburga"]],"02-27":[["g","Hl. Gregor von Narek"]],"03-04":[["g","Hl. Kasimir"]],"03-06":[["g","Hl. Fridolin von Säckingen"]],"03-07":[["G","Hl. Perpetua und hl. Felizitas"]],"03-08":[["g","Hl. Johannes von Gott"]],"03-09":[["g","Hl. Bruno von Querfurt"],["g","Hl. Franziska von Rom"]],"03-14":[["g","Hl. Mathilde"]],"03-15":[["g","Hl. Klemens Maria Hofbauer"]],"03-17":[["g","Hl. Gertrud von Nivelles"],["g","Hl. Patrick"]],"03-18":[["g","Hl. Cyrill von Jerusalem"]],"03-19":[["H","Hl. Josef, Bräutigam der Gottesmutter"]],"03-23":[["g","Hl. Turibio von Mongrovejo"]],"03-25":[["H","Verkündigung des Herrn"]],"03-26":[["g","Hl. Liudger"]],"04-02":[["g","Hl. Franz von Paola"]],"04-04":[["g","Hl. Isidor von Sevilla"]],"04-05":[["g","Hl. Vinzenz Ferrer"]],"04-07":[["G","Hl. Johannes Baptist de La Salle"]],"04-11":[["G","Hl. Stanislaus"]],"04-13":[["g","Hl. Martin I."]],"04-19":[["g","Hl. Leo IX."],["g","Sel. Marcel Callo"]],"04-21":[["g","Hl. Konrad von Parzham"],["g","Hl. Anselm von Canterbury"]],"04-23":[["g","Hl. Georg"],["g","Hl. Adalbert"]],"04-24":[["g","Hl. Fidelis von Sigmaringen"]],"04-25":[["F","Hl. Markus, Evangelist"]],"04-27":[["g","Hl. Petrus Canisius"]],"04-28":[["g","Hl. Peter Chanel"],["g","Hl. Ludwig Maria Grignion de Montfort"]],"04-29":[["F","Hl. Katharina von Siena"]],"04-30":[["g","Hl. Pius V."]],"05-01":[["g","Hl. Josef der Arbeiter"]],"05-02":[["G","Hl. Athanasius"]],"05-03":[["F","Hl. Philippus und hl. Jakobus, Apostel"]],"05-04":[["g","Hl. Florian und Gefährten"]],"05-05":[["g","Hl. Godehard"]],"05-10":[["g","Hl. Johannes von Avila"]],"05-12":[["g","Hl. Nereus und hl. Achilleus"],["g","Hl. Pankratius"]],"05-13":[["g","Gedenktag Unserer Lieben Frau in Fatima"]],"05-16":[["g","Hl. Johannes Nepomuk"]],"05-18":[["g","Hl. Johannes I."]],"05-20":[["g","Hl. Bernhardin von Siena"]],"05-21":[["g","Hl. Hermann Josef"],["g","Hl. Christophorus Magallanes und Gefährten"]],"05-22":[["g","Hl. Rita von Cascia"]],"05-25":[["g","Hl. Beda der Ehrwürdige"],["g","Hl. Gregor VII."],["g","Hl. Maria Magdalena von Pazzi"]],"05-26":[["G","Hl. Philipp Neri"]],"05-27":[["g","Hl. Augustinus von Canterbury"]],"05-29":[["g","Hl. Paul VI."]],"06-01":[["G","Hl. Justin"]],"06-02":[["g","Hl. Marcellinus und hl. Petrus"]],"06-03":[["G","Hl. Karl Lwanga und Gefährten"]],"06-05":[["G","Hl. Bonifatius"]],"06-06":[["g","Hl. Norbert von Xanten"]],"06-09":[["g","Hl. Ephräm der Syrer"]],"06-11":[["G","Hl. Barnabas, Apostel"]],"06-13":[["G","Hl. Antonius von Padua"]],"06-15":[["g","Hl. Vitus"]],"06-16":[["g","Hl. Benno von Meißen"]],"06-19":[["g","Hl. Romuald"]],"06-21":[["G","Hl. Aloisius Gonzaga"]],"06-22":[["g","Hl. Paulinus von Nola"],["g","Hl. John Fisher und hl. Thomas Morus"]],"06-24":[["H","Geburt des hl. Johannes des Täufers"]],"06-26":[["g","Hl. Josefmaria Escrivá de Balaguer"]],"06-27":[["g","Hl. Hemma von Gurk"],["g","Hl. Cyrill von Alexandrien"]],"06-28":[["G","Hl. Irenäus von Lyon"]],"06-29":[["H","Hl. Petrus und hl. Paulus, Apostel"]],"06-30":[["g","Hl. Otto von Bamberg"],["g","Die ersten heiligen Märtyrer der Stadt Rom"]],"07-02":[["F","Mariä Heimsuchung"]],"07-03":[["F","Hl. Thomas, Apostel"]],"07-04":[["g","Hl. Ulrich von Augsburg"],["g","Hl. Elisabeth von Portugal"]],"07-05":[["g","Hl. Antonius Maria Zaccaria"]],"07-06":[["g","Hl. Maria Goretti"]],"07-07":[["g","Hl. Willibald"]],"07-08":[["g","Hl. Kilian und Gefährten"]],"07-09":[["g","Hl. Augustinus Zhao Rong und Gefährten"]],"07-10":[["g","Hl. Knud, hl. Erich und hl. Olaf"]],"07-11":[["F","Hl. Benedikt von Nursia"]],"07-13":[["g","Hl. Heinrich und hl. Kunigunde"]],"07-14":[["g","Hl. Kamillus von Lellis"]],"07-15":[["G","Hl. Bonaventura"]],"07-16":[["g","Gedenktag Unserer Lieben Frau auf dem Berge Karmel"]],"07-20":[["g","Hl. Margareta von Antiochien"],["g","Hl. Apollinaris"]],"07-21":[["g","Hl. Laurentius von Brindisi"]],"07-22":[["F","Hl. Maria Magdalena"]],"07-23":[["F","Hl. Birgitta von Schweden"]],"07-24":[["g","Hl. Christophorus"],["g","Hl. Scharbel Machluf"]],"07-25":[["F","Hl. Jakobus, Apostel"]],"07-26":[["G","Hl. Joachim und hl. Anna"]],"07-29":[["G","Hl. Marta, hl. Maria und hl. Lazarus"]],"07-30":[["g","Hl. Petrus Chrysologus"]],"07-31":[["G","Hl. Ignatius von Loyola"]],"08-01":[["G","Hl. Alfons Maria von Liguori"]],"08-02":[["g","Hl. Eusebius von Vercelli"],["g","Hl. Petrus Julianus Eymard"]],"08-04":[["G","Hl. Johannes Maria Vianney"]],"08-05":[["g","Weihetag der Basilika Santa Maria Maggiore"]],"08-06":[["F","Verklärung des Herrn"]],"08-07":[["g","Hl. Xystus II. und Gefährten"],["g","Hl. Kajetan"]],"08-08":[["G","Hl. Dominikus"]],"08-09":[["F","Hl. Teresia Benedicta vom Kreuz (Edith Stein)"]],"08-10":[["F","Hl. Laurentius"]],"08-11":[["G","Hl. Klara von Assisi"]],"08-12":[["g","Hl. Johanna Franziska von Chantal"]],"08-13":[["g","Hl. Pontianus und hl. Hippolyt"]],"08-14":[["G","Hl. Maximilian Maria Kolbe"]],"08-15":[["H","Mariä Aufnahme in den Himmel"]],"08-16":[["g","Hl. Stephan von Ungarn"]],"08-19":[["g","Hl. Johannes Eudes"]],"08-20":[["G","Hl. Bernhard von Clairvaux"]],"08-21":[["G","Hl. Pius X."]],"08-22":[["G","Maria Königin"]],"08-23":[["g","Hl. Rosa von Lima"]],"08-24":[["F","Hl. Bartholomäus, Apostel"]],"08-25":[["g","Hl. Ludwig IX."],["g","Hl. Josef von Calasanz"]],"08-27":[["G","Hl. Monika"]],"08-28":[["G","Hl. Augustinus"]],"08-29":[["G","Enthauptung Johannes des Täufers"]],"08-31":[["g","Hl. Paulinus von Trier"]],"09-03":[["G","Hl. Gregor der Große"]],"09-05":[["g","Hl. Teresa von Kalkutta"]],"09-08":[["F","Mariä Geburt"]],"09-09":[["g","Hl. Petrus Claver"]],"09-12":[["g","Mariä Namen"]],"09-13":[["G","Hl. Johannes Chrysostomus"]],"09-14":[["F","Kreuzerhöhung"]],"09-15":[["G","Gedächtnis der Schmerzen Mariens"]],"09-16":[["G","Hl. Kornelius und hl. Cyprian"]],"09-17":[["g","Hl. Robert Bellarmin"],["g","Hl. Hildegard von Bingen"]],"09-18":[["g","Hl. Lambert von Maastricht"]],"09-19":[["g","Hl. Januarius"]],"09-20":[["G","Hl. Andreas Kim Taegon, hl. Paul Chong Hasang und Gefährten"]],"09-21":[["F","Hl. Matthäus, Apostel und Evangelist"]],"09-22":[["g","Hl. Mauritius und Gefährten"]],"09-23":[["G","Hl. Pio von Pietrelcina"]],"09-24":[["g","Hl. Rupert und hl. Virgil"]],"09-25":[["g","Hl. Niklaus von Flüe"]],"09-26":[["g","Hl. Kosmas und hl. Damian"]],"09-27":[["G","Hl. Vinzenz von Paul"]],"09-28":[["g","Hl. Lioba"],["g","Hl. Wenzel"],["g","Hl. Laurentius Ruiz und Gefährten"]],"09-29":[["F","Hl. Michael, hl. Gabriel und hl. Rafael, Erzengel"]],"09-30":[["G","Hl. Hieronymus"]],"10-01":[["G","Hl. Theresia vom Kinde Jesus"]],"10-02":[["G","Heilige Schutzengel"]],"10-04":[["G","Hl. Franz von Assisi"]],"10-05":[["g","Hl. Faustyna Kowalska"]],"10-06":[["g","Hl. Bruno"]],"10-07":[["G","Unsere Liebe Frau vom Rosenkranz"]],"10-09":[["g","Hl. Dionysius und Gefährten"],["g","Hl. Johannes Leonardi"],["g","Hl. John Henry Newman"]],"10-11":[["g","Hl. Johannes XXIII."]],"10-14":[["g","Hl. Kallistus I."]],"10-15":[["G","Hl. Teresa von Ávila"]],"10-16":[["g","Hl. Hedwig von Andechs"],["g","Hl. Margareta Maria Alacoque"],["g","Hl. Gallus"]],"10-17":[["G","Hl. Ignatius von Antiochien"]],"10-18":[["F","Hl. Lukas, Evangelist"]],"10-19":[["g","Hl. Johannes de Brébeuf, hl. Isaak Jogues und Gefährten"],["g","Hl. Paul vom Kreuz"]],"10-20":[["g","Hl. Wendelin"]],"10-21":[["g","Hl. Ursula und Gefährtinnen"]],"10-22":[["g","Hl. Johannes Paul II."]],"10-23":[["g","Hl. Johannes von Capestrano"]],"10-24":[["g","Hl. Antonius Maria Claret"]],"10-28":[["F","Hl. Simon und hl. Judas, Apostel"]],"10-31":[["g","Hl. Wolfgang von Regensburg"]],"11-01":[["H","Allerheiligen"]],"11-02":[["H","Allerseelen"]],"11-03":[["g","Hl. Martin von Porres"],["g","Hl. Hubert"],["g","Hl. Pirmin"],["g","Sel. Rupert Mayer"]],"11-04":[["G","Hl. Karl Borromäus"]],"11-05":[["g","Sel. Bernhard Lichtenberg"]],"11-06":[["g","Hl. Leonhard"]],"11-07":[["g","Hl. Willibrord"]],"11-09":[["F","Weihetag der Lateranbasilika"]],"11-10":[["G","Hl. Leo der Große"]],"11-11":[["G","Hl. Martin von Tours"]],"11-12":[["G","Hl. Josaphat"]],"11-15":[["g","Hl. Albert der Große"],["g","Hl. Leopold III."]],"11-16":[["g","Hl. Margareta von Schottland"]],"11-17":[["g","Hl. Gertrud von Helfta"]],"11-18":[["g","Weihetag der Basiliken St. Peter und St. Paul"]],"11-19":[["G","Hl. Elisabeth von Thüringen"]],"11-20":[["g","Hl. Korbinian"]],"11-21":[["G","Gedenktag Unserer Lieben Frau in Jerusalem"]],"11-22":[["G","Hl. Cäcilia"]],"11-23":[["g","Hl. Klemens I."],["g","Hl. Kolumban"]],"11-24":[["G","Hl. Andreas Dung-Lac und Gefährten"]],"11-25":[["g","Hl. Katharina von Alexandrien"]],"11-26":[["g","Hl. Konrad und hl. Gebhard von Konstanz"]],"11-30":[["F","Hl. Andreas, Apostel"]],"12-02":[["g","Hl. Luzius von Chur"]],"12-03":[["G","Hl. Franz Xaver"]],"12-04":[["g","Hl. Barbara"],["g","Hl. Johannes von Damaskus"],["g","Sel. Adolph Kolping"]],"12-05":[["g","Hl. Anno"]],"12-06":[["g","Hl. Nikolaus"]],"12-07":[["G","Hl. Ambrosius"]],"12-08":[["H","Hochfest der ohne Erbsünde empfangenen Jungfrau und Gottesmutter Maria"]],"12-09":[["g","Hl. Juan Diego Cuauhtlatoatzin"]],"12-10":[["g","Gedenktag Unserer Lieben Frau von Loreto"]],"12-11":[["g","Hl. Damasus I."]],"12-12":[["g","Unsere Liebe Frau von Guadalupe"]],"12-13":[["G","Hl. Luzia"],["g","Hl. Odilia"]],"12-14":[["G","Hl. Johannes vom Kreuz"]],"12-23":[["g","Hl. Johannes von Krakau"]],"12-25":[["H","Geburt des Herrn"]],"12-26":[["F","Hl. Stephanus"]],"12-27":[["F","Hl. Johannes, Apostel und Evangelist"]],"12-28":[["F","Unschuldige Kinder"]],"12-29":[["g","Hl. Thomas Becket"]],"12-31":[["g","Hl. Silvester I."]]},"c62":{"01-01":[["I","Oktavtag von Weihnachten"]],"01-05":[["C","Hl. Telesphorus"]],"01-06":[["I","Erscheinung des Herrn"]],"01-11":[["C","Hl. Hyginus"]],"01-13":[["II","Gedächtnis der Taufe des Herrn"]],"01-14":[["III","Hl. Hilarius"],["C","Hl. Felix von Nola"]],"01-15":[["III","Hl. Paulus der Einsiedler"],["C","Hl. Maurus"]],"01-16":[["III","Hl. Marcellus I."]],"01-17":[["III","Hl. Antonius der Große"]],"01-18":[["C","Hl. Priska"]],"01-19":[["C","Hll. Marius, Martha, Audifax und Abachum"],["C","Hl. Knud"]],"01-20":[["III","Hl. Fabian und hl. Sebastian"]],"01-21":[["III","Hl. Agnes"]],"01-22":[["III","Hl. Vinzenz und hl. Anastasius"]],"01-23":[["III","Hl. Raimund von Peñafort"],["C","Hl. Emerentiana"]],"01-24":[["III","Hl. Timotheus"]],"01-25":[["III","Bekehrung des hl. Paulus"],["C","Hl. Petrus"]],"01-26":[["III","Hl. Polykarp"]],"01-27":[["III","Hl. Johannes Chrysostomus"]],"01-28":[["III","Hl. Petrus Nolascus"],["C","Hl. Agnes"]],"01-29":[["III","Hl. Franz von Sales"]],"01-30":[["III","Hl. Martina"]],"01-31":[["III","Hl. Johannes Bosco"]],"02-01":[["III","Hl. Ignatius von Antiochien"]],"02-02":[["II","Mariä Lichtmess"]],"02-03":[["C","Hl. Blasius"]],"02-04":[["III","Hl. Andreas Corsini"]],"02-05":[["III","Hl. Agatha"]],"02-06":[["III","Hl. Titus"],["C","Hl. Dorothea"]],"02-07":[["III","Hl. Romuald"]],"02-08":[["III","Hl. Johannes von Matha"]],"02-09":[["III","Hl. Cyrill von Alexandrien"],["C","Hl. Apollonia"]],"02-10":[["III","Hl. Scholastika"]],"02-11":[["III","Erscheinung der Unbefleckten Jungfrau in Lourdes"]],"02-12":[["III","Hll. Sieben Gründer des Servitenordens"]],"02-14":[["C","Hl. Valentin"]],"02-15":[["C","Hl. Faustinus und hl. Jovita"]],"02-18":[["C","Hl. Simeon"]],"02-22":[["II","Kathedra Petri"],["C","Hl. Paulus"]],"02-23":[["III","Hl. Petrus Damiani"]],"02-24":[["II","Hl. Matthias, Apostel"]],"02-27":[["III","Hl. Gabriel von der schmerzhaften Muttergottes"]],"03-04":[["III","Hl. Kasimir"],["C","Hl. Lucius I."]],"03-06":[["III","Hl. Perpetua und hl. Felizitas"]],"03-07":[["III","Hl. Thomas von Aquin"]],"03-08":[["III","Hl. Johannes von Gott"]],"03-09":[["III","Hl. Franziska von Rom"]],"03-10":[["III","Hll. Vierzig Märtyrer"]],"03-12":[["III","Hl. Gregor der Große"]],"03-17":[["III","Hl. Patrick"]],"03-18":[["III","Hl. Cyrill von Jerusalem"]],"03-19":[["I","Hl. Josef, Bräutigam der Gottesmutter"]],"03-21":[["III","Hl. Benedikt"]],"03-24":[["III","Hl. Erzengel Gabriel"]],"03-25":[["I","Mariä Verkündigung"]],"03-27":[["III","Hl. Johannes von Damaskus"]],"03-28":[["III","Hl. Johannes von Capestrano"]],"04-02":[["III","Hl. Franz von Paola"]],"04-04":[["III","Hl. Isidor"]],"04-05":[["III","Hl. Vinzenz Ferrer"]],"04-11":[["III","Hl. Leo der Große"]],"04-13":[["III","Hl. Hermenegild"]],"04-14":[["III","Hl. Justin"],["C","Hll. Tiburtius, Valerian und Maximus"]],"04-17":[["C","Hl. Anicetus"]],"04-21":[["III","Hl. Anselm"]],"04-22":[["III","Hl. Soter und hl. Cajus"]],"04-23":[["C","Hl. Georg"]],"04-24":[["III","Hl. Fidelis von Sigmaringen"]],"04-25":[["II","Hl. Markus, Evangelist"]],"04-26":[["III","Hl. Kletus und hl. Marcellinus"]],"04-27":[["III","Hl. Petrus Canisius"]],"04-28":[["III","Hl. Paul vom Kreuz"]],"04-29":[["III","Hl. Petrus von Verona"]],"04-30":[["III","Hl. Katharina von Siena"]],"05-01":[["I","Hl. Josef der Arbeiter"]],"05-02":[["III","Hl. Athanasius"]],"05-03":[["C","Hll. Alexander, Eventius und Theodul"],["C","Hl. Juvenal"]],"05-04":[["III","Hl. Monika"]],"05-05":[["III","Hl. Pius V."]],"05-07":[["III","Hl. Stanislaus"]],"05-09":[["III","Hl. Gregor von Nazianz"]],"05-10":[["III","Hl. Antoninus"],["C","Hl. Gordian und hl. Epimachus"]],"05-11":[["II","Hl. Philippus und hl. Jakobus, Apostel"]],"05-12":[["III","Hll. Nereus, Achilleus, Domitilla und Pankratius"]],"05-13":[["III","Hl. Robert Bellarmin"]],"05-14":[["C","Hl. Bonifatius von Tarsus"]],"05-15":[["III","Hl. Johannes Baptist de La Salle"]],"05-16":[["III","Hl. Ubald"]],"05-17":[["III","Hl. Paschalis Baylon"]],"05-18":[["III","Hl. Venantius"]],"05-19":[["III","Hl. Petrus Cölestin"],["C","Hl. Pudentiana"]],"05-20":[["III","Hl. Bernhardin von Siena"]],"05-25":[["III","Hl. Gregor VII."],["C","Hl. Urban I."]],"05-26":[["III","Hl. Philipp Neri"],["C","Hl. Eleutherius"]],"05-27":[["III","Hl. Beda der Ehrwürdige"],["C","Hl. Johannes I."]],"05-28":[["III","Hl. Augustinus von Canterbury"]],"05-29":[["III","Hl. Maria Magdalena von Pazzi"]],"05-30":[["C","Hl. Felix I."]],"05-31":[["II","Maria Königin"],["C","Hl. Petronilla"]],"06-01":[["III","Hl. Angela Merici"]],"06-02":[["C","Hll. Marcellinus, Petrus und Erasmus"]],"06-04":[["III","Hl. Franz Caracciolo"]],"06-05":[["III","Hl. Bonifatius"]],"06-06":[["III","Hl. Norbert"]],"06-09":[["C","Hl. Primus und hl. Felicianus"]],"06-10":[["III","Hl. Margareta von Schottland"]],"06-11":[["III","Hl. Barnabas, Apostel"]],"06-12":[["III","Hl. Johannes von Sahagún"],["C","Hll. Basilides, Cyrinus, Nabor und Nazarius"]],"06-13":[["III","Hl. Antonius von Padua"]],"06-14":[["III","Hl. Basilius der Große"]],"06-15":[["C","Hll. Vitus, Modestus und Crescentia"]],"06-17":[["III","Hl. Gregor Barbarigo"]],"06-18":[["III","Hl. Ephräm der Syrer"],["C","Hl. Markus und hl. Marcellianus"]],"06-19":[["III","Hl. Juliana Falconieri"],["C","Hl. Gervasius und hl. Protasius"]],"06-20":[["C","Hl. Silverius"]],"06-21":[["III","Hl. Aloisius Gonzaga"]],"06-22":[["III","Hl. Paulinus von Nola"]],"06-23":[["II","Vigil von Johannes dem Täufer"]],"06-24":[["I","Geburt des hl. Johannes des Täufers"]],"06-25":[["III","Hl. Wilhelm von Vercelli"]],"06-26":[["III","Hl. Johannes und hl. Paulus"]],"06-28":[["II","Vigil von Petrus und Paulus"]],"06-29":[["I","Hl. Petrus und hl. Paulus, Apostel"]],"06-30":[["III","Gedächtnis des hl. Paulus"]],"07-01":[["I","Kostbares Blut unseres Herrn Jesus Christus"]],"07-02":[["II","Mariä Heimsuchung"],["C","Hl. Processus und hl. Martinian"]],"07-03":[["III","Hl. Irenäus"]],"07-05":[["III","Hl. Antonius Maria Zaccaria"]],"07-07":[["III","Hl. Cyrill und hl. Methodius"]],"07-08":[["III","Hl. Elisabeth von Portugal"]],"07-10":[["III","Hll. Sieben Brüder"],["C","Hl. Rufina und hl. Secunda"]],"07-11":[["C","Hl. Pius I."]],"07-12":[["III","Hl. Johannes Gualbertus"],["C","Hl. Nabor und hl. Felix"]],"07-14":[["III","Hl. Bonaventura"]],"07-15":[["III","Hl. Heinrich II."]],"07-16":[["C","Unsere Liebe Frau auf dem Berge Karmel"]],"07-17":[["C","Hl. Alexius"]],"07-18":[["III","Hl. Kamillus von Lellis"],["C","Hl. Symphorosa und ihre sieben Söhne"]],"07-19":[["III","Hl. Vinzenz von Paul"]],"07-20":[["III","Hl. Hieronymus Ämiliani"],["C","Hl. Margareta"]],"07-21":[["III","Hl. Laurentius von Brindisi"]],"07-22":[["III","Hl. Maria Magdalena"]],"07-23":[["III","Hl. Apollinaris"]],"07-24":[["C","Hl. Christina"]],"07-25":[["II","Hl. Jakobus, Apostel"]],"07-26":[["II","Hl. Anna"]],"07-27":[["C","Hl. Pantaleon"]],"07-28":[["III","Hll. Nazarius, Celsus, Viktor I. und Innozenz I."]],"07-29":[["III","Hl. Marta"]],"07-30":[["C","Hl. Abdon und hl. Sennen"]],"07-31":[["III","Hl. Ignatius von Loyola"]],"08-01":[["C","Hll. Makkabäische Brüder"]],"08-02":[["III","Hl. Alfons Maria von Liguori"],["C","Hl. Stephan I."]],"08-04":[["III","Hl. Dominikus"]],"08-05":[["III","Weihe der Kirche Maria Schnee"]],"08-06":[["II","Verklärung des Herrn"],["C","Hll. Xystus II., Felicissimus und Agapitus"]],"08-07":[["III","Hl. Kajetan"],["C","Hl. Donatus"]],"08-08":[["III","Hl. Johannes Maria Vianney"],["C","Hll. Cyriakus, Largus und Smaragdus"]],"08-09":[["III","Vigil des hl. Laurentius"],["C","Hl. Romanus"]],"08-10":[["II","Hl. Laurentius"]],"08-11":[["C","Hl. Tiburtius und hl. Susanna"]],"08-12":[["III","Hl. Klara"]],"08-13":[["C","Hl. Hippolyt und hl. Cassian"]],"08-14":[["II","Vigil von Mariä Himmelfahrt"],["C","Hl. Eusebius"]],"08-15":[["I","Mariä Himmelfahrt"]],"08-16":[["II","Hl. Joachim"]],"08-17":[["III","Hl. Hyazinth"]],"08-18":[["C","Hl. Agapitus"]],"08-19":[["III","Hl. Johannes Eudes"]],"08-20":[["III","Hl. Bernhard von Clairvaux"]],"08-21":[["III","Hl. Johanna Franziska von Chantal"]],"08-22":[["II","Unbeflecktes Herz Mariä"],["C","Hl. Timotheus und Gefährten"]],"08-23":[["III","Hl. Philippus Benitius"]],"08-24":[["II","Hl. Bartholomäus, Apostel"]],"08-25":[["III","Hl. Ludwig IX."]],"08-26":[["C","Hl. Zephyrinus"]],"08-27":[["III","Hl. Josef von Calasanz"]],"08-28":[["III","Hl. Augustinus"],["C","Hl. Hermes"]],"08-29":[["III","Enthauptung Johannes des Täufers"],["C","Hl. Sabina"]],"08-30":[["III","Hl. Rosa von Lima"],["C","Hl. Felix und hl. Adauctus"]],"08-31":[["III","Hl. Raimund Nonnatus"]],"09-01":[["C","Hl. Ägidius"],["C","Hll. Zwölf Brüder"]],"09-02":[["III","Hl. Stephan von Ungarn"]],"09-03":[["III","Hl. Pius X."]],"09-05":[["III","Hl. Laurentius Justinianus"]],"09-08":[["II","Mariä Geburt"],["C","Hl. Hadrian"]],"09-09":[["C","Hl. Gorgonius"]],"09-10":[["III","Hl. Nikolaus von Tolentino"]],"09-11":[["C","Hl. Protus und hl. Hyazinth"]],"09-12":[["III","Mariä Namen"]],"09-14":[["II","Kreuzerhöhung"]],"09-15":[["II","Sieben Schmerzen Mariens"],["C","Hl. Nikomedes"]],"09-16":[["III","Hl. Kornelius und hl. Cyprian"],["C","Hll. Euphemia, Lucia und Geminianus"]],"09-17":[["C","Wundmale des hl. Franziskus"]],"09-18":[["III","Hl. Josef von Copertino"]],"09-19":[["III","Hl. Januarius und Gefährten"]],"09-20":[["C","Hl. Eustachius und Gefährten"]],"09-21":[["II","Hl. Matthäus, Apostel und Evangelist"]],"09-22":[["III","Hl. Thomas von Villanova"],["C","Hl. Mauritius und Gefährten"]],"09-23":[["III","Hl. Linus"],["C","Hl. Thekla"]],"09-24":[["C","Unsere Liebe Frau vom Loskauf der Gefangenen"]],"09-26":[["C","Hl. Cyprian und hl. Justina"]],"09-27":[["III","Hl. Kosmas und hl. Damian"]],"09-28":[["III","Hl. Wenzel"]],"09-29":[["I","Weihe der Kirche des hl. Erzengels Michael"]],"09-30":[["III","Hl. Hieronymus"]],"10-01":[["C","Hl. Remigius"]],"10-02":[["III","Heilige Schutzengel"]],"10-03":[["III","Hl. Theresia vom Kinde Jesus"]],"10-04":[["III","Hl. Franz von Assisi"]],"10-05":[["C","Hl. Placidus und Gefährten"]],"10-06":[["III","Hl. Bruno"]],"10-07":[["II","Unsere Liebe Frau vom Rosenkranz"],["C","Hl. Markus"]],"10-08":[["III","Hl. Birgitta"],["C","Hll. Sergius, Bacchus, Marcellus und Apuleius"]],"10-09":[["III","Hl. Johannes Leonardi"],["C","Hll. Dionysius, Rustikus und Eleutherius"]],"10-10":[["III","Hl. Franz Borgia"]],"10-11":[["II","Mutterschaft Mariens"]],"10-13":[["III","Hl. Eduard der Bekenner"]],"10-14":[["III","Hl. Kallistus I."]],"10-15":[["III","Hl. Teresa von Ávila"]],"10-16":[["III","Hl. Hedwig"]],"10-17":[["III","Hl. Margareta Maria Alacoque"]],"10-18":[["II","Hl. Lukas, Evangelist"]],"10-19":[["III","Hl. Petrus von Alcantara"]],"10-20":[["III","Hl. Johannes von Krakau"]],"10-21":[["C","Hl. Hilarion"],["C","Hl. Ursula und Gefährtinnen"]],"10-23":[["III","Hl. Antonius Maria Claret"]],"10-24":[["III","Hl. Erzengel Raphael"]],"10-25":[["C","Hl. Chrysanthus und hl. Daria"]],"10-26":[["C","Hl. Evaristus"]],"10-28":[["II","Hl. Simon und hl. Judas, Apostel"]],"11-01":[["I","Allerheiligen"]],"11-02":[["I","Allerseelen"]],"11-04":[["III","Hl. Karl Borromäus"],["C","Hl. Vitalis und hl. Agricola"]],"11-08":[["C","Hll. Vier Gekrönte"]],"11-09":[["II","Weihe der Lateranbasilika"],["C","Hl. Theodor"]],"11-10":[["III","Hl. Andreas Avellino"],["C","Hll. Tryphon, Respicius und Nympha"]],"11-11":[["III","Hl. Martin von Tours"],["C","Hl. Menas"]],"11-12":[["III","Hl. Martin I."]],"11-13":[["III","Hl. Didakus"]],"11-14":[["III","Hl. Josaphat"]],"11-15":[["III","Hl. Albert der Große"]],"11-16":[["III","Hl. Gertrud"]],"11-17":[["III","Hl. Gregor der Wundertäter"]],"11-18":[["III","Weihe der Basiliken St. Peter und St. Paul"]],"11-19":[["III","Hl. Elisabeth von Thüringen"],["C","Hl. Pontianus"]],"11-20":[["III","Hl. Felix von Valois"]],"11-21":[["III","Mariä Opferung"]],"11-22":[["III","Hl. Cäcilia"]],"11-23":[["III","Hl. Klemens I."],["C","Hl. Felizitas"]],"11-24":[["III","Hl. Johannes vom Kreuz"],["C","Hl. Chrysogonus"]],"11-25":[["III","Hl. Katharina von Alexandrien"]],"11-26":[["III","Hl. Silvester Gozzolini"],["C","Hl. Petrus von Alexandrien"]],"11-29":[["C","Hl. Saturninus"]],"11-30":[["II","Hl. Andreas, Apostel"]],"12-02":[["III","Hl. Bibiana"]],"12-03":[["III","Hl. Franz Xaver"]],"12-04":[["III","Hl. Petrus Chrysologus"],["C","Hl. Barbara"]],"12-05":[["C","Hl. Sabbas"]],"12-06":[["III","Hl. Nikolaus"]],"12-07":[["III","Hl. Ambrosius"]],"12-08":[["I","Unbefleckte Empfängnis Mariens"]],"12-10":[["C","Hl. Melchiades"]],"12-11":[["III","Hl. Damasus I."]],"12-13":[["III","Hl. Luzia"]],"12-16":[["III","Hl. Eusebius von Vercelli"]],"12-21":[["II","Hl. Thomas, Apostel"]],"12-24":[["I","Heiliger Abend (Vigil von Weihnachten)"]],"12-25":[["I","Geburt des Herrn"]],"12-26":[["II","Hl. Stephanus"]],"12-27":[["II","Hl. Johannes, Apostel und Evangelist"]],"12-28":[["II","Unschuldige Kinder"]],"12-29":[["II","Tag in der Weihnachtsoktav"],["C","Hl. Thomas Becket"]],"12-30":[["II","Tag in der Weihnachtsoktav"]],"12-31":[["II","Tag in der Weihnachtsoktav"],["C","Hl. Silvester I."]]}};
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
    if (m === 0 && dd === 2) { var j = new Date(y, 0, 2); var hasSun = false; for (var q = 2; q <= 5; q++) if (new Date(y, 0, q).getDay() === 0) hasSun = true; if (!hasSun) return r('Fest des heiligsten Namens Jesu', 'II', false); }
    return null;
  }
  if (d >= adv && d < c) return r((Math.floor(diff(d, adv) / 7) + 1) + '. Adventssonntag', 'I', true);
  if (m === 11 && dd > 25) return r('Sonntag in der Weihnachtsoktav', 'II', true);
  if (m === 0 && dd >= 2 && dd <= 5) return r('Fest des heiligsten Namens Jesu', 'II', true);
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
  if (e >= 1 && e <= 7) return r(2, e === 7 ? 'Sonntag' : 'Tag in der Osteroktav', e === 7 ? '2. Sonntag der Osterzeit (Weißer Sonntag)' : null);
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
    return { name: top.name, rank: LABEL[top.code], others: rest };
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

class Component extends DCLogic {
  renderVals() {
    var S = this.state || {};
    if (!this.props.season) RK_NAV.main = this;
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
      ? { paper: '#171512', card: '#221F1B', ink: '#EDE7DC', muted: '#A9A194', rule: '#3B362F', rule2: '#2E2A25', gold: '#D4B061', trackOff: '#5A544B', accentText: A[2], accentFill: A[3] }
      : { paper: '#F8F6F1', card: '#FFFFFF', ink: '#1D1B18', muted: '#5E5850', rule: '#DDD6CA', rule2: '#EAE4DA', gold: '#8A6417', trackOff: '#B8AFA2', accentText: A[0], accentFill: A[1] };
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
    function dayInfo(m, d) {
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
        return { num: nums[i], text: txt, hasPron: showPron, pron: showPron ? pron(stressed, pronStyle) : '', ref: BIBEL[sel][i], hasMore: sel !== 'luminosa' && !!BIBEL_MORE[sel][i], more: BIBEL_MORE[sel][i] ? 'Weitere Stellen: ' + BIBEL_MORE[sel][i] : '' };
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
    var toggles = [
      { id: 'opt-rhythmus', key: 'alt', on: alt, label: 'Alter Rhythmus',
        desc: 'Wochenplan vor 2002: Montag und Donnerstag freudenreich, Dienstag und Freitag schmerzhaft, Mittwoch, Samstag und Sonntag glorreich. Ohne lichtreiche Geheimnisse.' },
      { id: 'opt-traditionell', key: 'trad', on: trad, label: 'Traditionelle Bezeichnungen',
        desc: 'Lateinische Namen der Geheimnisse in der älteren Form, zum Beispiel Agonia in Horto.' },
      { id: 'opt-kalender', key: 'cal62', on: cal62, label: 'Kalender von 1962',
        desc: 'Tagesheilige nach dem Kalender der außerordentlichen Form statt nach dem Regionalkalender für das deutsche Sprachgebiet.' },
      { id: 'opt-perlen', key: 'perlen', on: perlenOn, label: 'Perlenzähler',
        desc: 'Beim Ave Maria zehn Perlen zum Mitzählen anzeigen. Ausgeschaltet zählst du selbst, zum Beispiel mit deinem eigenen Rosenkranz.' },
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
        hasOthers: info.hasOthers, others: info.others, bg: isToday ? c.card : 'transparent', numColor: isToday ? c.accentText : c.ink });
    }

    // Titelbild: erstes Geheimnis der gewählten Reihe, Variante wechselt täglich
    var HERO = {
      gaudiosa: [['img/freud-1-a.jpg', 'Fra Angelico, Verkündigung'], ['img/freud-1-b.jpg', 'Leonardo da Vinci, Verkündigung'], ['img/freud-1-c.jpg', 'Henry Ossawa Tanner, Die Verkündigung']],
      luminosa: [['img/licht-1-a.jpg', 'Piero della Francesca, Taufe Christi'], ['img/licht-1-b.jpg', 'Verrocchio und Leonardo, Taufe Christi'], ['img/licht-1-c.jpg', 'Gerard David, Taufe Christi']],
      dolorosa: [['img/schmerz-1-a.jpg', 'Andrea Mantegna, Christus am Ölberg'], ['img/schmerz-1-b.jpg', 'Giovanni Bellini, Christus am Ölberg'], ['img/schmerz-1-c.jpg', 'El Greco, Christus am Ölberg']],
      gloriosa: [['img/glor-1-a.jpg', 'Piero della Francesca, Auferstehung'], ['img/glor-1-b.jpg', 'Matthias Grünewald, Auferstehung'], ['img/glor-1-c.jpg', 'Fra Angelico, Noli me tangere']]
    };
    var doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    var hv = HERO[sel][doy % 3];

    var menue = (this.props.aufbau ?? 'ausfuehrlich') === 'menue';
    // Menü-Startseite: je Rosenkranz das schönste Bild, passend zu den Geheimnissen des Tages
    var MENU_IMG = {
      gaudiosa: ['img/freud-1-a.jpg', 'Fra Angelico, Verkündigung'],
      luminosa: ['img/licht-1-a.jpg', 'Piero della Francesca, Taufe Christi'],
      dolorosa: ['img/schmerz-4-a.jpg', 'El Greco, Christus trägt das Kreuz'],
      gloriosa: ['img/glor-1-b.jpg', 'Matthias Grünewald, Auferstehung (Isenheimer Altar)']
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
        go: function () { self.setState({ settings: true }); } },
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
      openPrayer: function () { RK_NAV.go('gebet'); self.setState({ prayer: true }); },
      startLabel: resume ? 'Rosenkranz fortsetzen' : t.start,
      hasResume: !!resume,
      resumeWhere: resume ? resume.where : '',
      restartPrayer: function () { try { window.localStorage.removeItem('rosenkranz.v1.Gebetsstand'); } catch (e) {} RK_NAV.go('gebet'); self.setState({ prayer: true }); },
      closePrayer: function () { RK_NAV.leave('gebet'); self.setState({ prayer: false }); },
      mode: mode, sel: sel, themePref: themePref, litOn: litOn, season: season,
      pronAttr: pronOn ? pronStyle : 'aus',
      pronStyle: pronStyle,
      themes: seg([['hell', 'Hell'], ['dunkel', 'Dunkel'], ['system', 'System']], themePref, 'theme'),
      pronOn: pronOn,
      pronStyles: seg([['ro', 'Römisch'], ['de', 'Deutsch']], pronStyle, 'pronStyle'),
      pronStyleHint: 'Wählst du oben LA+, steht unter jedem lateinischen Text, wie er gesprochen wird; betonte Silben tragen einen Akzent. ' + (pronStyle === 'ro' ? 'Römisch: italienische Kirchenaussprache, caeli wie „tschéli“.' : 'Deutsch: Schultradition, caeli wie „zäli“.'),
      heroImg: { src: hv[0], alt: hv[1] },
      saint: dayInfo(now.getMonth(), now.getDate()),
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
      menuImg: { src: mi[0], alt: mi[1] },
      saintHeading: menue ? 'Heute' : t.saintHeading,
      settingsOpen: !!S.settings,
      openSettings: function () { self.setState({ settings: true }); },
      closeSettings: function () { self.setState({ settings: false }); },
      toggles: toggles,
      perlenOn: perlenOn,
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
      seasonPlaceholder: '',
      legalOpen: !this.props.season && !!S.legal,
      openLegal: function () { RK_NAV.go('impressum'); self.setState({ legal: true, settings: false }); },
      closeLegal: function () { RK_NAV.leave('impressum'); self.setState({ legal: false }); },
      imp: {"name": "David Pape", "strasse": "Eichkampstraße 142", "ort": "14055 Berlin", "email": "guichardclaude@proton.me", "stand": "Oktober 2026"},
      impHasEmail: true,
      introOpen: !this.props.season && !S.introSeen,
      closeIntro: function () { self.setState({ introSeen: true }); },
      reopenIntro: function () { try { window.scrollTo(0, 0); } catch (e) {} self.setState({ introSeen: false, settings: false }); },
      introInstalled: RK_ENV.standalone, introNotInstalled: !RK_ENV.standalone,
      introIOS: RK_ENV.showIOS, introAndroid: RK_ENV.showAndroid,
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
      ], offlineText: window.__rkOfflineText || '', hasOffline: !!window.__rkOfflineText,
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

return Component;
})(), ["lang", "mode", "theme", "lit", "pronStyle", "alt", "trad", "cal62", "introSeen", "perlen"]);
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
  var IMGS = ["img/freud-1-a.jpg", "img/freud-1-b.jpg", "img/freud-1-c.jpg", "img/freud-2-a.jpg", "img/freud-2-b.jpg", "img/freud-2-c.jpg", "img/freud-3-a.jpg", "img/freud-3-b.jpg", "img/freud-3-c.jpg", "img/freud-4-a.jpg", "img/freud-4-b.jpg", "img/freud-4-c.jpg", "img/freud-5-a.jpg", "img/freud-5-b.jpg", "img/freud-5-c.jpg", "img/glor-1-a.jpg", "img/glor-1-b.jpg", "img/glor-1-c.jpg", "img/glor-2-a.jpg", "img/glor-2-b.jpg", "img/glor-2-c.jpg", "img/glor-3-a.jpg", "img/glor-3-b.jpg", "img/glor-3-c.jpg", "img/glor-4-a.jpg", "img/glor-4-b.jpg", "img/glor-4-c.jpg", "img/glor-5-a.jpg", "img/glor-5-b.jpg", "img/glor-5-c.jpg", "img/licht-1-a.jpg", "img/licht-1-b.jpg", "img/licht-1-c.jpg", "img/licht-2-a.jpg", "img/licht-2-b.jpg", "img/licht-2-c.jpg", "img/licht-3-a.jpg", "img/licht-3-b.jpg", "img/licht-3-c.jpg", "img/licht-4-a.jpg", "img/licht-4-b.jpg", "img/licht-4-c.jpg", "img/licht-5-a.jpg", "img/licht-5-b.jpg", "img/licht-5-c.jpg", "img/schmerz-1-a.jpg", "img/schmerz-1-b.jpg", "img/schmerz-1-c.jpg", "img/schmerz-2-a.jpg", "img/schmerz-2-b.jpg", "img/schmerz-2-c.jpg", "img/schmerz-3-a.jpg", "img/schmerz-3-b.jpg", "img/schmerz-3-c.jpg", "img/schmerz-4-a.jpg", "img/schmerz-4-b.jpg", "img/schmerz-4-c.jpg", "img/schmerz-5-a.jpg", "img/schmerz-5-b.jpg", "img/schmerz-5-c.jpg"];
  function setText(t) { window.__rkOfflineText = t; DC.refresh(); }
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
