/*
 * Turmfalke Drohnenservice: Marken Visuals (Referenz des Design Agenten)
 *
 * Reines JavaScript ohne Abhängigkeiten. Läuft im Browser und in Node.
 * Jede Funktion liefert einen SVG Text mit viewBox 0 0 600 400 (Verhältnis 3:2).
 * Andere Verhältnisse entstehen über preserveAspectRatio="xMidYMid slice":
 * alles Wichtige liegt deshalb in der Mitte (x 60 bis 540, y 50 bis 350).
 *
 * Regeln (siehe art-direction.md, Abschnitt 4):
 *   - Blick von oben. Runde Formen sind nur Punkte und Ringe. Flächen sind eckig.
 *   - Zwei Töne: "hell" (Papier, Linien in Ultraviolett) und "nacht" (Nachtviolett, Wärmebild Skala).
 *   - Signalgelb kommt in keinem Visual vor. Es gehört dem Hauptbutton.
 *   - Zahlen im Bild sind Beispielwerte. Wärmebild Visuals tragen im Bildrahmen die Kennzeichnung "Beispiel".
 *   - Gleicher seed = gleiches Bild. Der seed entsteht aus dem Namen des Bildplatzes (hash).
 *   - Alle Beschriftungen tragen die Klasse "tf-l". Unter 420 Pixel Bildbreite blendet das CSS sie aus
 *     (Schrift wäre dann kleiner als 9 Pixel). Die nummerierten Befundpunkte verschwinden mit.
 *   - Paare für den Schieber (Foto und Wärmebild) entstehen aus demselben Aufruf mit anderem mode oder tone.
 *     Gleicher seed und gleiche Optionen ergeben deckungsgleiche Bilder. mode "luftbild" zeigt das Objekt
 *     im sichtbaren Licht (nichts fällt auf), "thermal" oder tone "nacht" zeigt dasselbe Objekt als Wärmebild.
 *   - befunde legt Auffälligkeiten dorthin, wo der Viewer seine Markierungen zeichnet (Prozent des sichtbaren Bildes).
 *   - ausschnitt: [x, y, Breite, Höhe] zeigt nur einen Teil der Zeichenfläche (für Details).
 *   - Zuordnung der Bildplätze der Website: slot-map.json im selben Ordner.
 *
 * Empfehlung: zur Bauzeit erzeugen und als statisches SVG einbinden. Kein Laufzeit Skript für das Bild im ersten Bildschirm.
 */
(function (root) {
  'use strict';

  var W = 600, H = 400;

  /* Farben. Müssen zu tokens.css passen. Über opts.palette überschreibbar. */
  var PAL = {
    night: '#171234', nightSurface: '#241D47', nightStrong: '#332D5E',
    paper: '#FFFFFF', paperMuted: '#F4F3FB', paperStrong: '#E8E6F5',
    ink: '#171234', inkSubtle: '#625F7E', line: '#D9D6E9', lineStrong: '#8582A0',
    brand: '#502FB0', accent: '#7552DB', lilac: '#D4C9FB', white: '#FFFFFF',
    danger: '#AA1E25', warning: '#974C00', success: '#036D3D',
    thermal: ['#171234', '#5A2391', '#D0357D', '#FF9340', '#FFEBD3']
  };
  var FONT = "'Sofia Sans Condensed Variable','Sofia Sans Condensed',system-ui,sans-serif";

  /* ---------- Hilfen ---------- */
  function f(n) { return Math.round(n * 10) / 10; }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function seedOf(opts) { return typeof opts.seed === 'string' ? hash(opts.seed) : (opts.seed || 7); }

  /* sRGB <-> OKLab, für die Wärmebild Skala */
  function toLin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function toSrgb(c) { c = Math.max(0, Math.min(1, c)); return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)); }
  function hexToLab(hex) {
    var r = toLin(parseInt(hex.slice(1, 3), 16)), g = toLin(parseInt(hex.slice(3, 5), 16)), b = toLin(parseInt(hex.slice(5, 7), 16));
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
  }
  function labToHex(L, a, b) {
    var l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3), m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3), s = Math.pow(L - 0.0894841775 * a - 1.2914855480 * b, 3);
    var r = toSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), g = toSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), bb = toSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s);
    return '#' + [r, g, bb].map(function (v) { return (v < 16 ? '0' : '') + v.toString(16); }).join('').toUpperCase();
  }
  /** Wärmebild Skala: t von 0 (kalt) bis 1 (heiß). Interpolation in OKLab zwischen den fünf Stufen. */
  function makeThermal(stops) {
    var labs = stops.map(hexToLab);
    return function (t) {
      t = Math.max(0, Math.min(1, t)) * (labs.length - 1);
      var i = Math.min(labs.length - 2, Math.floor(t)), k = t - i, A = labs[i], B = labs[i + 1];
      return labToHex(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k);
    };
  }

  function tone(opts) {
    var p = Object.assign({}, PAL, opts.palette || {});
    var night = opts.tone === 'nacht';
    return {
      p: p, night: night, thermal: makeThermal(p.thermal),
      bg: night ? p.night : p.paperMuted,
      face: night ? p.nightSurface : p.paper,
      main: night ? p.lilac : p.brand,
      fine: night ? p.lilac : p.accent,
      text: night ? p.white : p.ink,
      textSoft: night ? p.lilac : p.inkSubtle,
      markFill: night ? p.white : p.brand,
      markText: night ? p.night : p.white
    };
  }

  function wrap(inner, t, opts, label) {
    var vb = opts.ausschnitt && opts.ausschnitt.length === 4 ? opts.ausschnitt.join(' ') : '0 0 ' + W + ' ' + H;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + label + '"' +
      (opts.className ? ' class="' + opts.className + '"' : '') + ' font-family="' + FONT + '">' +
      '<rect width="' + W + '" height="' + H + '" fill="' + t.bg + '"/>' + inner + '</svg>';
  }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text class="tf-l" x="' + f(x) + '" y="' + f(y) + '" font-size="' + (o.size || 13) + '" font-weight="' + (o.weight || 600) + '" fill="' + (o.fill || '#000') + '"' +
      (o.anchor ? ' text-anchor="' + o.anchor + '"' : '') + (o.rotate ? ' transform="rotate(' + f(o.rotate) + ' ' + f(x) + ' ' + f(y) + ')"' : '') +
      ' style="font-variant-numeric:tabular-nums;letter-spacing:.01em">' + s + '</text>';
  }
  /** Der ruhige Punkt: Punkt mit einem Ring. */
  function punkt(x, y, color, o) {
    o = o || {};
    var r = o.r || 4.5;
    return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r * 2.3) + '" fill="none" stroke="' + color + '" stroke-width="1.5"/>' +
      '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + r + '" fill="' + color + '"/>';
  }
  /** Nummerierter Befundpunkt (nur wo die Reihenfolge eine Bedeutung hat: Liste der Befunde). */
  function marke(x, y, n, t) {
    return '<circle class="tf-l" cx="' + f(x) + '" cy="' + f(y) + '" r="11" fill="' + t.markFill + '"/>' +
      txt(x, y + 4.5, String(n), { size: 13, weight: 700, fill: t.markText, anchor: 'middle' });
  }
  /** Maßlinie mit Schrägstrichen an den Enden und Maßzahl in der Mitte. */
  function mass(x1, y1, x2, y2, label, t) {
    var horizontal = Math.abs(y2 - y1) < Math.abs(x2 - x1);
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, tick = 5;
    var s = '<g stroke="' + t.textSoft + '" stroke-width="1" fill="none">' +
      '<path d="M' + f(x1) + ' ' + f(y1) + 'L' + f(x2) + ' ' + f(y2) + '"/>' +
      '<path d="M' + f(x1 - tick) + ' ' + f(y1 + tick) + 'L' + f(x1 + tick) + ' ' + f(y1 - tick) + 'M' + f(x2 - tick) + ' ' + f(y2 + tick) + 'L' + f(x2 + tick) + ' ' + f(y2 - tick) + '"/></g>';
    var wLabel = label.length * 6.4 + 12;
    if (horizontal) {
      s += '<rect class="tf-l" x="' + f(mx - wLabel / 2) + '" y="' + f(my - 8) + '" width="' + f(wLabel) + '" height="16" fill="' + t.bg + '"/>' + txt(mx, my + 4.5, label, { size: 13, fill: t.text, anchor: 'middle' });
    } else {
      s += '<rect class="tf-l" x="' + f(mx - 8) + '" y="' + f(my - wLabel / 2) + '" width="16" height="' + f(wLabel) + '" fill="' + t.bg + '"/>' + txt(mx + 4.5, my, label, { size: 13, fill: t.text, anchor: 'middle', rotate: -90 });
    }
    return s;
  }
  /** Legende der Wärmebild Skala mit zwei Beschriftungen. */
  function skala(x, y, w, t, minLabel, maxLabel, id) {
    var stops = t.p.thermal.map(function (c, i) { return '<stop offset="' + (i / (t.p.thermal.length - 1)) + '" stop-color="' + c + '"/>'; }).join('');
    return '<defs><linearGradient id="' + id + '">' + stops + '</linearGradient></defs>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="8" fill="url(#' + id + ')" stroke="' + t.p.white + '" stroke-opacity=".5" stroke-width=".75"/>' +
      txt(x, y + 23, minLabel, { size: 12, fill: t.p.white }) + txt(x + w, y + 23, maxLabel, { size: 12, fill: t.p.white, anchor: 'end' });
  }

  /* ---------- Höhenlinien: Feld, Marching Squares, Glättung ---------- */
  function field(nx, ny, cell, fn) {
    var a = new Float32Array((nx + 1) * (ny + 1));
    for (var j = 0; j <= ny; j++) for (var i = 0; i <= nx; i++) a[j * (nx + 1) + i] = fn(i * cell, j * cell);
    return a;
  }
  function isolines(a, nx, ny, cell, level) {
    var segs = [];
    function v(i, j) { return a[j * (nx + 1) + i]; }
    function k(p, q) { return (level - p) / (q - p); }
    for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
      var A = v(i, j), B = v(i + 1, j), C = v(i + 1, j + 1), D = v(i, j + 1);
      var idx = (A > level ? 8 : 0) | (B > level ? 4 : 0) | (C > level ? 2 : 0) | (D > level ? 1 : 0);
      if (idx === 0 || idx === 15) continue;
      var x = i * cell, y = j * cell;
      var top = [x + cell * k(A, B), y], right = [x + cell, y + cell * k(B, C)], bottom = [x + cell * k(D, C), y + cell], left = [x, y + cell * k(A, D)];
      if (idx === 1 || idx === 14) segs.push([left, bottom]);
      else if (idx === 2 || idx === 13) segs.push([bottom, right]);
      else if (idx === 3 || idx === 12) segs.push([left, right]);
      else if (idx === 4 || idx === 11) segs.push([top, right]);
      else if (idx === 6 || idx === 9) segs.push([top, bottom]);
      else if (idx === 7 || idx === 8) segs.push([top, left]);
      else if (idx === 5) { segs.push([top, left]); segs.push([bottom, right]); }
      else if (idx === 10) { segs.push([top, right]); segs.push([left, bottom]); }
    }
    return link(segs);
  }
  function link(segs) {
    function key(p) { return Math.round(p[0] * 50) + ',' + Math.round(p[1] * 50); }
    var map = {}, used = new Uint8Array(segs.length), lines = [];
    segs.forEach(function (s, i) { s.forEach(function (p) { var kk = key(p); (map[kk] = map[kk] || []).push(i); }); });
    for (var i = 0; i < segs.length; i++) {
      if (used[i]) continue;
      used[i] = 1;
      var line = [segs[i][0], segs[i][1]];
      for (var dir = 0; dir < 2; dir++) {
        var grow = true;
        while (grow) {
          grow = false;
          var end = dir ? line[0] : line[line.length - 1], cand = map[key(end)] || [];
          for (var c = 0; c < cand.length; c++) {
            var si = cand[c];
            if (used[si]) continue;
            var s = segs[si], other = key(s[0]) === key(end) ? s[1] : s[0];
            used[si] = 1;
            if (dir) line.unshift(other); else line.push(other);
            grow = true;
            break;
          }
        }
      }
      lines.push(line);
    }
    return lines;
  }
  function smooth(pts) {
    if (pts.length < 3) return 'M' + pts.map(function (p) { return f(p[0]) + ' ' + f(p[1]); }).join('L');
    var d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
    for (var i = 1; i < pts.length - 1; i++) {
      d += 'Q' + f(pts[i][0]) + ' ' + f(pts[i][1]) + ' ' + f((pts[i][0] + pts[i + 1][0]) / 2) + ' ' + f((pts[i][1] + pts[i + 1][1]) / 2);
    }
    return d + 'L' + f(pts[pts.length - 1][0]) + ' ' + f(pts[pts.length - 1][1]);
  }
  function hills(r, n, box) {
    var hs = [];
    for (var i = 0; i < n; i++) hs.push({ x: box[0] + r() * (box[2] - box[0]), y: box[1] + r() * (box[3] - box[1]), sx: 70 + r() * 90, sy: 50 + r() * 70, a: 0.55 + r() * 0.6, th: r() * Math.PI });
    return function (x, y) {
      var z = 0;
      for (var i = 0; i < hs.length; i++) {
        var h = hs[i], dx = x - h.x, dy = y - h.y, c = Math.cos(h.th), s = Math.sin(h.th), u = dx * c + dy * s, w = -dx * s + dy * c;
        z += h.a * Math.exp(-(u * u) / (2 * h.sx * h.sx) - (w * w) / (2 * h.sy * h.sy));
      }
      return z;
    };
  }

  /* ================= 1. Höhenlinien ================= */
  function hoehenlinien(opts) {
    opts = opts || {};
    var t = tone(opts), r = rng(seedOf(opts)), cell = 12.5, nx = 48, ny = 32;
    var hf = hills(r, 4, [80, 60, 520, 340]);
    var main = { x: 330 + r() * 90, y: 150 + r() * 60 };
    var fn = function (x, y) { var dx = x - main.x, dy = y - main.y; return hf(x, y) + 1.15 * Math.exp(-(dx * dx) / (2 * 120 * 120) - (dy * dy) / (2 * 85 * 85)) + (x - 300) * 0.0006; };
    var a = field(nx, ny, cell, fn), zmax = 0, px = main.x, py = main.y;
    for (var j = 0; j <= ny; j++) for (var i = 0; i <= nx; i++) { var z = a[j * (nx + 1) + i]; if (z > zmax) { zmax = z; px = i * cell; py = j * cell; } }
    var levels = 13, fineD = '', idxD = '', labels = '', base = 280 + Math.floor(r() * 6) * 10;
    for (var l = 1; l <= levels; l++) {
      var level = zmax * l / (levels + 0.6), lines = isolines(a, nx, ny, cell, level), isIdx = l % 4 === 0;
      for (var q = 0; q < lines.length; q++) {
        var d = smooth(lines[q]);
        if (isIdx) idxD += d; else fineD += d;
        if (isIdx && opts.labels !== false && lines[q].length > 14) {
          var best = -1, bestScore = 1e9;
          for (var m = 4; m < lines[q].length - 4; m++) {
            var p0 = lines[q][m - 2], p1 = lines[q][m + 2], ang = Math.abs(Math.atan2(p1[1] - p0[1], p1[0] - p0[0]));
            if (ang > Math.PI / 2) ang = Math.PI - ang;
            var pm = lines[q][m], score = ang * 60 + Math.abs(pm[0] - 180) * 0.2;
            if (pm[0] > 70 && pm[0] < 530 && pm[1] > 50 && pm[1] < 350 && score < bestScore) { bestScore = score; best = m; }
          }
          if (best > 0) {
            var b0 = lines[q][best - 2], b1 = lines[q][best + 2], bp = lines[q][best];
            var deg = Math.atan2(b1[1] - b0[1], b1[0] - b0[0]) * 180 / Math.PI;
            if (deg > 90) deg -= 180; if (deg < -90) deg += 180;
            labels += '<g class="tf-l" transform="rotate(' + f(deg) + ' ' + f(bp[0]) + ' ' + f(bp[1]) + ')"><rect x="' + f(bp[0] - 14) + '" y="' + f(bp[1] - 7) + '" width="28" height="14" fill="' + t.bg + '"/>' +
              txt(bp[0], bp[1] + 4, String(base + l * 5), { size: 12, fill: t.main, anchor: 'middle' }) + '</g>';
          }
        }
      }
    }
    var inner = '<path d="' + fineD + '" fill="none" stroke="' + t.fine + '" stroke-opacity="' + (t.night ? 0.38 : 0.5) + '" stroke-width="1"/>' +
      '<path d="' + idxD + '" fill="none" stroke="' + t.main + '" stroke-width="1.6"/>' + labels;
    if (opts.punkt !== false) inner += punkt(px, py, t.main) + (opts.labels !== false ? txt(px + 16, py - 10, (base + levels * 5 + 3) + ',4', { size: 13, fill: t.text }) : '');
    return wrap(inner, t, opts, 'Grafik: Höhenlinien eines Geländes mit Höhenpunkt');
  }

  /* ================= 2. Modulraster (PV Anlage von oben) ================= */
  /* Zwei Felder (A oben, B unten) mit je 18 x 3 Modulen auf einem Hallendach. */
  var MOD = { cols: 18, rows: 3, mw: 24, mh: 40, gap: 3, x0: 58, yA: 62, yB: 212 };
  /**
   * Modul, das einem Punkt des sichtbaren Bildes am nächsten liegt.
   * x und y in Prozent des Bildes (wie im Block viewer, Feld findings), ratio = Breite durch Höhe des Bildplatzes
   * (3:2 = 1.5, 16:10 = 1.6). Der Bildplatz schneidet das Visual mittig zu (slice), das wird hier eingerechnet.
   */
  function zelleBei(x, y, ratio) {
    ratio = ratio || W / H;
    var visW = ratio >= W / H ? W : H * ratio, visH = ratio >= W / H ? W / ratio : H;
    var vx = (W - visW) / 2 + x / 100 * visW, vy = (H - visH) / 2 + y / 100 * visH, best = null, bd = 1e9;
    ['A', 'B'].forEach(function (fld) {
      for (var j = 0; j < MOD.rows; j++) {
        var d = Math.abs((fld === 'A' ? MOD.yA : MOD.yB) + j * (MOD.mh + MOD.gap) + MOD.mh / 2 - vy);
        if (d < bd) { bd = d; best = { r: j, f: fld }; }
      }
    });
    best.c = Math.max(0, Math.min(MOD.cols - 1, Math.round((vx - MOD.x0 - MOD.mw / 2) / (MOD.mw + MOD.gap))));
    return best;
  }
  function modulInner(t, opts, mode) {
    var r = rng(seedOf(opts)), th = t.thermal, s = '';
    var cols = MOD.cols, rows = MOD.rows, mw = MOD.mw, mh = MOD.mh, gap = MOD.gap, x0 = MOD.x0, yA = MOD.yA, yB = MOD.yB;
    var isThermal = mode === 'thermal', isPoints = mode === 'points', isPhoto = mode === 'luftbild';
    var roofFill = isThermal ? th(0.07) : isPhoto ? t.p.paperStrong : t.p.paper, roofStroke = isThermal ? t.p.lilac : isPhoto ? t.p.lineStrong : t.p.brand;
    s += '<rect x="40" y="40" width="520" height="320" fill="' + roofFill + '" stroke="' + roofStroke + '" stroke-opacity="' + (isThermal ? 0.35 : 1) + '" stroke-width="1.5"/>';
    if (isPhoto) {
      // Dachbahnen: feine Nähte quer zum First
      var seams = '';
      for (var sx = 92; sx < 560; sx += 52) seams += 'M' + sx + ' 41V359';
      s += '<path d="' + seams + '" stroke="' + t.p.lineStrong + '" stroke-opacity=".28" stroke-width="1"/>';
    }
    s += '<path d="M40 200H560" stroke="' + roofStroke + '" stroke-opacity="' + (isThermal ? 0.3 : 0.55) + '" stroke-width="1"' + (isPhoto ? '' : ' stroke-dasharray="10 4 2 4"') + '/>';
    var skip = { '5,1,A': 1, '12,1,A': 1, '8,0,B': 1 };
    var hot = { c: opts.hotCol === undefined ? 13 : opts.hotCol, r: 0, f: 'A' }, strang = { r: 2, f: 'B', c0: 2, c1: 7 }, diode = { c: 4, r: 2, f: 'A' };
    if (opts.befunde) {
      // Auffälligkeiten liegen dort, wo der Viewer seine Markierungen zeichnet. Nur die genannten erscheinen.
      hot = null; strang = null; diode = null;
      opts.befunde.forEach(function (b) {
        var z = zelleBei(b.x, b.y, opts.ratio);
        if (b.art === 'strang') { var c0 = Math.max(0, Math.min(cols - 6, z.c - 3)); strang = { r: z.r, f: z.f, c0: c0, c1: c0 + 5 }; }
        else if (b.art === 'diode') diode = z;
        else hot = z;
      });
    }
    [hot, diode].forEach(function (z) { if (z) delete skip[z.c + ',' + z.r + ',' + z.f]; });
    if (strang) for (var q = strang.c0; q <= strang.c1; q++) delete skip[q + ',' + strang.r + ',' + strang.f];
    var pts = '';
    ['A', 'B'].forEach(function (fld) {
      var y0 = fld === 'A' ? yA : yB;
      for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
        var x = x0 + i * (mw + gap), y = y0 + j * (mh + gap), noise = (r() - 0.5) * 0.07;
        if (skip[i + ',' + j + ',' + fld]) {
          s += '<rect x="' + (x + 2) + '" y="' + (y + 8) + '" width="' + (mw - 4) + '" height="' + (mh - 16) + '" fill="' + (isThermal ? th(0.0) : isPhoto ? t.p.paper : t.p.paperMuted) + '" stroke="' + roofStroke + '" stroke-opacity="' + (isPhoto ? 0.9 : 0.5) + '" stroke-width="1"/>';
          continue;
        }
        if (isPhoto) {
          // sichtbares Licht: dunkle Module mit feinem Zellraster, alle gleich
          s += '<rect x="' + x + '" y="' + y + '" width="' + mw + '" height="' + mh + '" fill="' + (noise > 0.012 ? t.p.nightStrong : t.p.nightSurface) + '" stroke="' + t.p.lilac + '" stroke-opacity=".45" stroke-width=".75"/>' +
            '<path d="M' + (x + 8) + ' ' + y + 'v' + mh + 'M' + (x + 16) + ' ' + y + 'v' + mh + 'M' + x + ' ' + (y + 10) + 'h' + mw + 'M' + x + ' ' + (y + 20) + 'h' + mw + 'M' + x + ' ' + (y + 30) + 'h' + mw + '" stroke="' + t.p.lilac + '" stroke-opacity=".16" stroke-width=".5"/>';
          continue;
        }
        if (isPoints) {
          for (var a = 0; a < 3; a++) for (var b = 0; b < 5; b++) pts += 'M' + f(x + 4 + a * 8 + (r() - 0.5) * 2) + ' ' + f(y + 4 + b * 8 + (r() - 0.5) * 2) + 'h0';
          continue;
        }
        var tt = 0.27 + noise - (i === 0 || i === cols - 1 ? 0.03 : 0);
        if (strang && fld === strang.f && j === strang.r && i >= strang.c0 && i <= strang.c1) tt = 0.47 + noise;
        var fill = isThermal ? th(tt) : t.p.paperStrong;
        s += '<rect x="' + x + '" y="' + y + '" width="' + mw + '" height="' + mh + '" fill="' + fill + '"' + (isThermal ? '' : ' stroke="' + t.p.accent + '" stroke-opacity=".55" stroke-width=".75"') + '/>';
        if (!isThermal) s += '<path d="M' + x + ' ' + (y + mh / 2) + 'h' + mw + '" stroke="' + t.p.accent + '" stroke-opacity=".3" stroke-width=".5"/>';
        if (isThermal && diode && fld === diode.f && i === diode.c && j === diode.r) s += '<rect x="' + x + '" y="' + y + '" width="' + (mw / 3) + '" height="' + mh + '" fill="' + th(0.7) + '"/>';
      }
    });
    if (isPoints) s += '<path d="' + pts + '" stroke="' + t.p.brand + '" stroke-width="2.2" stroke-linecap="round" fill="none"/>';
    var hx = hot ? x0 + hot.c * (mw + gap) + 14 : 0, hy = hot ? (hot.f === 'A' ? yA : yB) + hot.r * (mh + gap) + 24 : 0;
    var id = 'tf' + seedOf(opts) + mode;
    if (isThermal && hot) {
      s += '<defs><radialGradient id="' + id + 'g"><stop offset="0" stop-color="' + th(0.9) + '" stop-opacity=".95"/><stop offset=".4" stop-color="' + th(0.66) + '" stop-opacity=".55"/><stop offset="1" stop-color="' + th(0.5) + '" stop-opacity="0"/></radialGradient></defs>';
      s += '<circle cx="' + hx + '" cy="' + hy + '" r="36" fill="url(#' + id + 'g)"/><rect x="' + (hx - 6) + '" y="' + (hy - 6) + '" width="12" height="12" fill="' + th(1) + '"/>';
      if (opts.rings) {
        s += '<g fill="none" stroke="' + t.p.white + '" stroke-width="1.25">' +
          '<ellipse class="tf-ring" pathLength="1" cx="' + (hx + 3) + '" cy="' + (hy + 4) + '" rx="40" ry="34" stroke-opacity=".85"/>' +
          '<ellipse class="tf-ring" pathLength="1" cx="' + (hx + 9) + '" cy="' + (hy + 11) + '" rx="70" ry="58" stroke-opacity=".55"/>' +
          '<ellipse class="tf-ring" pathLength="1" cx="' + (hx + 18) + '" cy="' + (hy + 20) + '" rx="106" ry="86" stroke-opacity=".3"/></g>';
        if (opts.labels !== false && opts.ringLabel !== false) {
          var lx = hx + 9 + 70 * Math.cos(-0.5), ly = hy + 11 + 58 * Math.sin(-0.5);
          s += '<rect class="tf-l" x="' + f(lx - 19) + '" y="' + f(ly - 9) + '" width="38" height="18" fill="' + th(0.3) + '"/>' + txt(lx, ly + 4.5, '+18 K', { size: 13, fill: t.p.white, anchor: 'middle' });
        }
      }
    }
    if (opts.marken !== false && !isPoints) {
      var mt = isThermal ? { markFill: t.p.white, markText: t.p.night } : { markFill: t.p.brand, markText: t.p.white }, n = 0;
      if (hot) s += marke(hx + 27, hy - 27, ++n, mt);
      if (strang) s += marke(strang.c0 > 0 ? x0 + strang.c0 * (mw + gap) - 16 : x0 + (strang.c1 + 1) * (mw + gap) + 13, (strang.f === 'A' ? yA : yB) + strang.r * (mh + gap) + mh / 2, ++n, mt);
      if (diode) s += marke(x0 + diode.c * (mw + gap) + 4, (diode.f === 'A' ? yA : yB) + (diode.r + 1) * (mh + gap) + 11, ++n, mt);
    }
    if (isThermal && opts.legende) s += skala(420, 372, 130, t, '20 °C', '65 °C', id + 's');
    return s;
  }
  function modulraster(opts) {
    opts = opts || {};
    var t = tone(opts);
    var mode = opts.mode || (t.night ? 'thermal' : 'plan');
    if (mode === 'thermal') { opts = Object.assign({}, opts, { tone: 'nacht' }); t = tone(opts); }
    if (mode === 'luftbild') { opts = Object.assign({}, opts, { tone: 'hell' }); t = tone(opts); }
    return wrap(modulInner(t, opts, mode), t, opts, mode === 'thermal' ? 'Beispiel: Wärmebild einer PV Anlage von oben mit auffälligen Modulen'
      : mode === 'luftbild' ? 'Beispiel: PV Anlage auf einem Hallendach von oben im sichtbaren Licht' : 'Grafik: PV Anlage auf einem Hallendach von oben');
  }

  /* ================= 3. Punktwolke ================= */
  function punktwolke(opts) {
    opts = opts || {};
    var t = tone(opts), r = rng(seedOf(opts));
    var yaw = -38 * Math.PI / 180, pit = 52 * Math.PI / 180, sc = 6.9, ox = 312, oy = 236;
    function pr(x, y, z) { var xr = (x - 29) * Math.cos(yaw) - (y - 12) * Math.sin(yaw), yr = (x - 29) * Math.sin(yaw) + (y - 12) * Math.cos(yaw); return [ox + xr * sc, oy + (yr * Math.sin(pit) - z * Math.cos(pit)) * sc]; }
    function faces(nx, ny) { return nx * Math.sin(yaw) + ny * Math.cos(yaw) > 0; }
    var bins = ['', '', '', '', ''];
    function add(x, y, z) { var p = pr(x, y, z), b = z < 0.4 ? 0 : z < 4 ? 1 : z < 8.2 ? 2 : z < 10 ? 3 : 4; if (p[0] > -5 && p[0] < 605 && p[1] > -5 && p[1] < 405) bins[b] += 'M' + f(p[0]) + ' ' + f(p[1]) + 'h0'; }
    var i, j, k, st = 1.15;
    for (i = 0; i < 900; i++) { var gx = -22 + r() * 104, gy = -22 + r() * 70, dd = Math.hypot(gx - 29, gy - 12); if (r() < 1.25 - dd / 52 && !(gx > 0 && gx < 44 && gy > 0 && gy < 24) && !(gx > 44 && gx < 58 && gy > 4 && gy < 18)) add(gx, gy, 0); }
    for (i = 0; i <= 44 / st; i++) for (j = 0; j <= 24 / st; j++) { var x = i * st + (r() - 0.5) * 0.5, y = j * st + (r() - 0.5) * 0.5; add(x, y, 8 + 3 * (1 - Math.abs(y - 12) / 12)); }
    for (i = 0; i <= 14 / st; i++) for (j = 0; j <= 14 / st; j++) add(44 + i * st + (r() - 0.5) * 0.4, 4 + j * st + (r() - 0.5) * 0.4, 5);
    var ws = 1.5;
    function wall(x1, y1, x2, y2, h, nx, ny, gable) {
      if (!faces(nx, ny)) return;
      var len = Math.hypot(x2 - x1, y2 - y1), n = Math.floor(len / ws);
      for (var a = 0; a <= n; a++) { var u = a / n, wx = x1 + (x2 - x1) * u, wy = y1 + (y2 - y1) * u, top = h + (gable ? 3 * (1 - Math.abs(wy - 12) / 12) : 0); for (var z = 0.8; z < top; z += ws) add(wx + (r() - 0.5) * 0.3, wy + (r() - 0.5) * 0.3, z); }
    }
    wall(0, 0, 44, 0, 8, 0, -1); wall(0, 24, 44, 24, 8, 0, 1); wall(0, 0, 0, 24, 8, -1, 0, true); wall(44, 0, 44, 24, 8, 1, 0, true);
    wall(44, 4, 58, 4, 5, 0, -1); wall(44, 18, 58, 18, 5, 0, 1); wall(58, 4, 58, 18, 5, 1, 0);
    [[-9, 30], [8, 34], [66, -6], [70, 26], [-12, 4]].forEach(function (c) { for (k = 0; k < 46; k++) { var aa = r() * 6.283, rr = Math.sqrt(r()) * 3.1, zz = 2.5 + r() * 5; add(c[0] + Math.cos(aa) * rr * (1 - Math.abs(zz - 5) / 6), c[1] + Math.sin(aa) * rr * (1 - Math.abs(zz - 5) / 6), zz); } });
    var cols = t.night ? [t.p.accent, t.p.accent, t.p.lilac, t.p.lilac, t.p.white] : [t.p.lineStrong, t.p.accent, t.p.accent, t.p.brand, t.p.ink];
    var ops = t.night ? [0.5, 0.8, 0.75, 1, 1] : [0.55, 0.6, 0.9, 1, 1], wd = [1.5, 1.8, 2, 2.2, 2.4], inner = '';
    for (i = 0; i < 5; i++) inner += '<path d="' + bins[i] + '" stroke="' + cols[i] + '" stroke-opacity="' + ops[i] + '" stroke-width="' + wd[i] + '" stroke-linecap="round" fill="none"/>';
    if (opts.punkt !== false) {
      var top = pr(22, 12, 30), foot = pr(22, 12, 11);
      inner += '<path d="M' + f(top[0]) + ' ' + f(top[1] + 12) + 'L' + f(foot[0]) + ' ' + f(foot[1]) + '" stroke="' + t.main + '" stroke-width="1" stroke-dasharray="2 4"/>' + punkt(top[0], top[1], t.main);
    }
    if (opts.labels !== false) {
      var a1 = pr(0, 30, 0), a2 = pr(44, 30, 0);
      inner += '<path d="M' + f(a1[0]) + ' ' + f(a1[1]) + 'L' + f(a2[0]) + ' ' + f(a2[1]) + '" stroke="' + t.textSoft + '" stroke-width="1"/>' +
        txt((a1[0] + a2[0]) / 2 - 6, (a1[1] + a2[1]) / 2 + 20, '44,0 m', { size: 13, fill: t.text, anchor: 'middle', rotate: Math.atan2(a2[1] - a1[1], a2[0] - a1[0]) * 180 / Math.PI });
    }
    return wrap(inner, t, opts, 'Beispiel: Punktwolke einer Gewerbehalle, schräg von oben');
  }

  /* ================= 4. Dachaufsicht (Wohnhaus), hell als Plan, nacht als Wärmebild ================= */
  function dachInner(t, opts, thermal) {
    var th = t.thermal, s = '', id = 'td' + seedOf(opts) + (thermal ? 'w' : 'p');
    var photo = !thermal && opts.mode === 'luftbild';
    var line = thermal ? t.p.lilac : photo ? t.p.ink : t.p.brand, lo = thermal ? 0.4 : photo ? 0.7 : 1;
    var cross = '250,290 310,235 370,290 370,350 250,350';
    s += '<defs><clipPath id="' + id + 'm"><rect x="120" y="90" width="360" height="200"/></clipPath><clipPath id="' + id + 'c"><polygon points="' + cross + '"/></clipPath>' +
      '<filter id="' + id + 'b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter></defs>';
    s += '<rect x="112" y="82" width="376" height="216" fill="none" stroke="' + line + '" stroke-opacity="' + (thermal ? 0.2 : 0.35) + '" stroke-width="1"/>';
    s += '<rect x="120" y="90" width="360" height="100" fill="' + (thermal ? th(0.2) : photo ? t.p.lineStrong : t.p.paper) + '"/><rect x="120" y="190" width="360" height="100" fill="' + (thermal ? th(0.25) : photo ? t.p.inkSubtle : t.p.paper) + '"/>';
    var c = '';
    for (var y = 100; y < 290; y += 10) if (y !== 190) c += 'M120 ' + y + 'H480';
    s += '<path d="' + c + '" stroke="' + (thermal ? t.p.lilac : photo ? t.p.ink : t.p.accent) + '" stroke-opacity="' + (thermal ? 0.1 : photo ? 0.22 : 0.28) + '" stroke-width=".75" clip-path="url(#' + id + 'm)"/>';
    s += '<polygon points="' + cross + '" fill="' + (thermal ? th(0.23) : photo ? t.p.lineStrong : t.p.paper) + '"/>';
    if (photo) s += '<polygon points="310,235 370,290 370,350 310,350" fill="' + t.p.inkSubtle + '"/>';
    c = '';
    for (var x = 260; x < 370; x += 10) if (x !== 310) c += 'M' + x + ' 230V350';
    s += '<path d="' + c + '" stroke="' + (thermal ? t.p.lilac : photo ? t.p.ink : t.p.accent) + '" stroke-opacity="' + (thermal ? 0.1 : photo ? 0.22 : 0.28) + '" stroke-width=".75" clip-path="url(#' + id + 'c)"/>';
    if (thermal) {
      s += '<g filter="url(#' + id + 'b)"><path d="M205 190H338" stroke="' + th(0.72) + '" stroke-width="9" stroke-linecap="round"/><ellipse cx="150" cy="272" rx="26" ry="13" fill="' + th(0.58) + '"/>' +
        '<rect x="392" y="144" width="30" height="30" fill="' + th(0.8) + '"/><rect x="164" y="209" width="42" height="52" fill="' + th(0.6) + '"/><rect x="209" y="209" width="42" height="52" fill="' + th(0.6) + '"/></g>';
      s += '<path d="M215 190H330" stroke="' + th(0.9) + '" stroke-width="2.5" stroke-linecap="round"/>';
    }
    s += '<g fill="none" stroke="' + line + '" stroke-opacity="' + lo + '"><rect x="120" y="90" width="360" height="200" stroke-width="1.75"/><path d="M120 190H480" stroke-width="1.75"/>' +
      '<path d="M250 290L310 235L370 290M310 235V350M250 290V350H370V290" stroke-width="1.5"/></g>';
    s += '<rect x="398" y="150" width="18" height="18" fill="' + (thermal ? th(0.95) : t.p.paperStrong) + '" stroke="' + line + '" stroke-opacity="' + lo + '" stroke-width="1.5"/>';
    [170, 215].forEach(function (wx) { s += '<rect x="' + wx + '" y="215" width="30" height="40" fill="' + (thermal ? th(0.42) : t.p.paperMuted) + '" stroke="' + (thermal ? th(0.78) : line) + '" stroke-width="' + (thermal ? 3 : 1.5) + '"/>'; });
    if (opts.marken !== false) {
      var mt = thermal ? { markFill: t.p.white, markText: t.p.night } : t;
      s += marke(352, 176, 1, mt) + marke(430, 136, 2, mt) + marke(150, 254, 3, mt);
    }
    if (!thermal && !photo && opts.labels !== false) {
      s += mass(120, 376, 480, 376, '14,40 m', t) + mass(510, 90, 510, 290, '8,00 m', t);
      s += '<path d="M548 70V38M548 38l-5 9M548 38l5 9" stroke="' + t.textSoft + '" stroke-width="1.25" fill="none"/>' + txt(548, 84, 'N', { size: 13, fill: t.text, anchor: 'middle' });
    }
    if (thermal && opts.legende) s += skala(420, 372, 130, t, '2 °C', '14 °C', id + 's');
    return s;
  }
  function dachaufsicht(opts) {
    opts = opts || {};
    var t = tone(opts), thermal = t.night;
    return wrap(dachInner(t, opts, thermal), t, opts, thermal ? 'Beispiel: Wärmebild eines Wohnhausdachs von oben mit warmen Stellen an First, Dachfenster und Traufe'
      : opts.mode === 'luftbild' ? 'Beispiel: Schieferdach eines Wohnhauses von oben im sichtbaren Licht' : 'Grafik: Dachaufsicht eines Wohnhauses mit Maßen und Prüfpunkten');
  }

  /* ================= 5. Flugraster ================= */
  function flugraster(opts) {
    opts = opts || {};
    var t = tone(opts), poly = [[92, 300], [138, 92], [428, 62], [522, 172], [470, 332]], ang = -7 * Math.PI / 180, cx = 300, cy = 200, s = '';
    function rot(p, a) { var dx = p[0] - cx, dy = p[1] - cy; return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)]; }
    var rp = poly.map(function (p) { return rot(p, -ang); }), pathPts = [], foot = '', dots = '', flip = false;
    for (var y = 98; y <= 316; y += 36) {
      var xs = [];
      for (var i = 0; i < rp.length; i++) { var a = rp[i], b = rp[(i + 1) % rp.length]; if ((a[1] - y) * (b[1] - y) < 0) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); }
      if (xs.length < 2) continue;
      xs.sort(function (m, n) { return m - n; });
      var xa = xs[0] - 10, xb = xs[xs.length - 1] + 10, pa = rot([xa, y], ang), pb = rot([xb, y], ang);
      for (var x = xs[0] + 14; x < xs[xs.length - 1] - 8; x += 40) { var p = rot([x, y], ang); foot += '<rect x="' + f(p[0] - 30) + '" y="' + f(p[1] - 23) + '" width="60" height="46" transform="rotate(' + f(ang * 180 / Math.PI) + ' ' + f(p[0]) + ' ' + f(p[1]) + ')"/>'; dots += 'M' + f(p[0]) + ' ' + f(p[1]) + 'h0'; }
      if (flip) { pathPts.push(pb, pa); } else { pathPts.push(pa, pb); }
      flip = !flip;
    }
    s += '<polygon points="' + poly.map(function (p) { return p.join(','); }).join(' ') + '" fill="' + t.face + '" stroke="' + t.main + '" stroke-opacity=".9" stroke-width="1.5" stroke-dasharray="12 4 2 4"/>';
    var cid = 'tfl' + seedOf(opts) + (t.night ? 'n' : 'h');
    s += '<defs><clipPath id="' + cid + '"><polygon points="' + poly.map(function (p) { return p.join(','); }).join(' ') + '"/></clipPath></defs>';
    if (opts.feld) {
      // Feld mit Saatreihen und einer schraffierten Schadfläche (Wildschaden)
      var rows = '', hatch = '', dmg = '238,182 276,156 312,166 350,150 384,192 366,214 372,244 326,262 292,248 256,254 232,222';
      for (var ry = 70; ry < 340; ry += 9) rows += 'M80 ' + ry + 'L540 ' + (ry - 26);
      for (var hx = 150; hx < 520; hx += 9) hatch += 'M' + hx + ' 130L' + (hx - 130) + ' 290';
      s += '<path d="' + rows + '" stroke="' + t.fine + '" stroke-opacity="' + (t.night ? 0.22 : 0.3) + '" stroke-width="1" clip-path="url(#' + cid + ')"/>';
      s += '<defs><clipPath id="' + cid + 'd"><polygon points="' + dmg + '"/></clipPath></defs>';
      s += '<polygon points="' + dmg + '" fill="' + t.bg + '"/><path d="' + hatch + '" stroke="' + t.main + '" stroke-opacity=".7" stroke-width="1.25" clip-path="url(#' + cid + 'd)"/>';
      s += '<polygon points="' + dmg + '" fill="none" stroke="' + t.main + '" stroke-width="1.75" stroke-linejoin="round"/>';
    } else {
      s += '<g fill="none" stroke="' + t.textSoft + '" stroke-opacity=".7" stroke-width="1"><rect x="206" y="150" width="150" height="74"/><path d="M206 187H356"/><rect x="376" y="196" width="62" height="46"/><path d="M118 262L250 282L452 268" stroke-dasharray="3 5"/></g>';
    }
    if (!opts.feld) s += '<g clip-path="url(#' + cid + ')" fill="' + t.fine + '" fill-opacity="' + (t.night ? 0.1 : 0.07) + '">' + foot + '</g>';
    s += '<path d="M' + pathPts.map(function (p) { return f(p[0]) + ' ' + f(p[1]); }).join('L') + '" fill="none" stroke="' + t.main + '" stroke-opacity="' + (opts.feld ? 0.45 : 1) + '" stroke-width="' + (opts.feld ? 1.25 : 1.75) + '" stroke-linejoin="round"/>';
    if (!opts.feld) s += '<path d="' + dots + '" stroke="' + t.main + '" stroke-width="4.5" stroke-linecap="round"/>';
    s += punkt(pathPts[0][0], pathPts[0][1], t.main);
    if (opts.labels !== false) {
      s += txt(pathPts[0][0] - 2, pathPts[0][1] - 18, 'Start', { size: 13, fill: t.text, anchor: 'middle' });
      if (opts.feld) s += '<rect class="tf-l" x="398" y="196" width="66" height="34" fill="' + t.bg + '"/>' + txt(431, 212, '0,84 ha', { size: 15, weight: 700, fill: t.main, anchor: 'middle' }) + txt(431, 225, 'Schadfläche', { size: 11, fill: t.textSoft, anchor: 'middle' });
    }
    return wrap(s, t, opts, opts.feld ? 'Beispiel: Feld von oben mit markierter Schadfläche, Flächenangabe und Flugbahn' : 'Grafik: Flugbahn in Bahnen über einem Grundstück mit Aufnahmepunkten');
  }

  /* ================= 6. Geländeschnitt mit Volumen ================= */
  function gelaendeschnitt(opts) {
    opts = opts || {};
    var t = tone(opts), cell = 6, nx = 100, ny = 40, s = '';
    var fn = function (x, y) { var a = (x - 290) / 150, b = (y - 128) / 62, c = (x - 430) / 60, d = (y - 150) / 40; return Math.exp(-(a * a + b * b)) + 0.42 * Math.exp(-(c * c + d * d)); };
    var a = field(nx, ny, cell, fn), fine = '', idx = '';
    for (var l = 1; l <= 8; l++) { var ls = isolines(a, nx, ny, cell, l / 8.6); for (var q = 0; q < ls.length; q++) { if (l % 4 === 0) idx += smooth(ls[q]); else fine += smooth(ls[q]); } }
    s += '<path d="' + fine + '" fill="none" stroke="' + t.fine + '" stroke-opacity=".5" stroke-width="1"/><path d="' + idx + '" fill="none" stroke="' + t.main + '" stroke-width="1.6"/>';
    s += '<path d="M70 128H530" stroke="' + t.text + '" stroke-width="1.25" stroke-dasharray="14 4 2 4"/>';
    s += '<circle cx="70" cy="128" r="11" fill="' + t.bg + '" stroke="' + t.text + '" stroke-width="1.25"/>' + txt(70, 132.5, 'A', { size: 13, weight: 700, fill: t.text, anchor: 'middle' });
    s += '<circle cx="530" cy="128" r="11" fill="' + t.bg + '" stroke="' + t.text + '" stroke-width="1.25"/>' + txt(530, 132.5, 'B', { size: 13, weight: 700, fill: t.text, anchor: 'middle' });
    var base = 362, hh = 92, d = 'M82 ' + base, peak = [0, base];
    for (var x = 82; x <= 518; x += 4) { var yy = base - fn(x, 128) * hh; d += 'L' + x + ' ' + f(yy); if (yy < peak[1]) peak = [x, yy]; }
    s += '<path d="' + d + 'L518 ' + base + 'Z" fill="' + t.fine + '" fill-opacity="' + (t.night ? 0.22 : 0.14) + '"/><path d="' + d.replace('M82 ' + base + 'L', 'M') + '" fill="none" stroke="' + t.main + '" stroke-width="1.9"/>';
    s += '<path d="M70 ' + base + 'H530" stroke="' + t.text + '" stroke-width="1.25"/><path d="M70 143V' + (base + 6) + 'M530 143V' + (base + 6) + '" stroke="' + t.textSoft + '" stroke-width="1" stroke-dasharray="2 4"/>';
    if (opts.labels !== false) {
      s += '<path d="M' + peak[0] + ' ' + f(peak[1]) + 'V' + base + '" stroke="' + t.textSoft + '" stroke-width="1"/>' + txt(peak[0] + 8, (peak[1] + base) / 2 + 4, '6,20 m', { size: 13, fill: t.text });
      s += txt(70, base + 22, 'A', { size: 13, weight: 700, fill: t.text, anchor: 'middle' }) + txt(530, base + 22, 'B', { size: 13, weight: 700, fill: t.text, anchor: 'middle' });
      s += txt(518, base - 62, '1.240 m³', { size: 20, weight: 700, fill: t.main, anchor: 'end' }) + txt(518, base - 44, 'Volumen', { size: 13, fill: t.textSoft, anchor: 'end' });
    }
    s += punkt(peak[0], 128 - 0, t.main);
    return wrap(s, t, opts, 'Beispiel: Höhenlinien einer Halde mit Schnitt von A nach B und Volumen');
  }

  /* ================= 7. Einsatzgebiet: Ottweiler, Kernorte, Ringe ================= */
  var ORTE = [
    ['Saarbrücken', 49.234, 6.997, 0, 21, 'middle'], ['Neunkirchen', 49.345, 7.180, 8, 18, 'start'], ['Homburg', 49.327, 7.339, 10, -3, 'start'],
    ['Saarlouis', 49.313, 6.752, -10, 5, 'end'], ['St. Wendel', 49.467, 7.167, 10, -5, 'start'], ['Kaiserslautern', 49.444, 7.769, 10, 5, 'start'],
    ['Trier', 49.757, 6.641, -10, 5, 'end'], ['Mainz', 49.999, 8.274, 10, 5, 'start']
  ];
  function einsatzgebiet(opts) {
    opts = opts || {};
    var t = tone(opts), lat0 = 49.401, lon0 = 7.164, k = 2.2, cx = 236, cy = 236, s = '';
    function pos(lat, lon) { return [cx + (lon - lon0) * Math.cos(lat0 * Math.PI / 180) * 111.32 * k, cy - (lat - lat0) * 110.57 * k]; }
    [[50, '', 0.75], [100, '7 6', 0.55], [150, '2 6', 0.45]].forEach(function (ring) {
      var rr = ring[0] * k, an = ring[0] === 150 ? -0.2 : -1.05, ax = cx + rr * Math.cos(an), ay = cy + rr * Math.sin(an);
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + f(rr) + '" fill="none" stroke="' + t.main + '" stroke-opacity="' + ring[2] + '" stroke-width="1.25"' + (ring[1] ? ' stroke-dasharray="' + ring[1] + '"' : '') + '/>';
      if (opts.labels !== false && ay > 14) s += '<rect class="tf-l" x="' + f(ax - 24) + '" y="' + f(ay - 9) + '" width="48" height="18" fill="' + t.bg + '"/>' + txt(ax, ay + 4.5, ring[0] + ' km', { size: 13, fill: t.main, anchor: 'middle' });
    });
    var fokus = opts.fokus ? [].concat(opts.fokus) : [];
    ORTE.forEach(function (o) {
      var p = pos(o[1], o[2]), hit = fokus.indexOf(o[0]) >= 0, dim = fokus.length > 0 && !hit;
      if (hit) s += '<path d="M' + cx + ' ' + cy + 'L' + f(p[0]) + ' ' + f(p[1]) + '" stroke="' + t.main + '" stroke-width="1.25" stroke-dasharray="2 5"/>' + punkt(p[0], p[1], t.main, { r: 3.6 });
      else s += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="3.2" fill="' + (dim ? t.textSoft : t.text) + '"/>';
      if (opts.labels !== false) s += txt(p[0] + o[3] + (hit ? (o[5] === 'end' ? -4 : o[5] === 'start' ? 4 : 0) : 0), p[1] + o[4] + (hit && o[5] === 'middle' ? 6 : 0), o[0], { size: 14, weight: hit ? 700 : 500, fill: hit ? t.main : dim ? t.textSoft : t.text, anchor: o[5] });
    });
    s += punkt(cx, cy, t.main, { r: 5.5 });
    if (opts.labels !== false) s += txt(cx - 18, cy + 5, 'Ottweiler', { size: 15, weight: 700, fill: t.main, anchor: 'end' });
    return wrap(s, t, opts, 'Grafik: Einsatzgebiet mit Ottweiler als Basis, den Kernorten und Ringen für 50, 100 und 150 Kilometer Luftlinie');
  }

  /* ================= 8. Drei Sichten: ein Dach als Zoom, Wärmebild und 3D Aufmaß ================= */
  function dreiSichten(opts) {
    opts = opts || {};
    var hell = tone(Object.assign({}, opts, { tone: 'hell' })), nacht = tone(Object.assign({}, opts, { tone: 'nacht' })), id = 'ts' + seedOf(opts);
    var o = Object.assign({}, opts, { marken: false, hotCol: 9, ringLabel: false, befunde: null, mode: null });
    var s = '<defs><clipPath id="' + id + 'a"><rect width="200" height="400"/></clipPath><clipPath id="' + id + 'b"><rect x="200" width="200" height="400"/></clipPath><clipPath id="' + id + 'c"><rect x="400" width="200" height="400"/></clipPath>' +
      '<clipPath id="' + id + 'z"><circle cx="112" cy="250" r="62"/></clipPath></defs>';
    s += '<g clip-path="url(#' + id + 'a)">' + modulInner(hell, o, 'plan') + '</g>';
    s += '<g clip-path="url(#' + id + 'b)"><rect x="200" width="200" height="400" fill="' + nacht.bg + '"/>' + modulInner(nacht, Object.assign({}, o, { seed: seedOf(opts) }), 'thermal') + '</g>';
    s += '<g clip-path="url(#' + id + 'c)">' + modulInner(hell, o, 'points') + '</g>';
    // Zoom: vergrößerter Ausschnitt als Kreis (Punkt und Ring gelten auch hier: rund ist nur die Lupe)
    s += '<circle cx="112" cy="250" r="62" fill="' + hell.p.paper + '"/><g clip-path="url(#' + id + 'z)"><g transform="translate(112 250) scale(3.1) translate(-99 -122)">' + modulInner(hell, o, 'plan') + '</g>' +
      '<path d="M84 228l14 9l-6 12l16 10l-4 13" fill="none" stroke="' + hell.p.ink + '" stroke-width="1.75" stroke-linejoin="round"/></g>' +
      '<circle cx="112" cy="250" r="62" fill="none" stroke="' + hell.p.brand + '" stroke-width="2"/><path d="M99 122L84 196M99 122L138 194" stroke="' + hell.p.brand + '" stroke-width="1" stroke-dasharray="2 4" fill="none"/><circle cx="99" cy="122" r="5" fill="none" stroke="' + hell.p.brand + '" stroke-width="1.5"/>';
    s += '<path d="M200 0V400M400 0V400" stroke="' + hell.p.paper + '" stroke-width="3"/>';
    if (opts.labels !== false) {
      s += mass(418, 376, 560, 376, '14,2 m', hell);
      [['Zoom', 14, hell], ['Wärmebild', 214, nacht], ['3D Aufmaß', 414, hell]].forEach(function (l) {
        var w = l[0].length * 7.2 + 18;
        s += '<rect class="tf-l" x="' + l[1] + '" y="12" width="' + f(w) + '" height="24" fill="' + (l[2].night ? nacht.p.white : hell.p.ink) + '"/>' + txt(l[1] + 9, 29, l[0], { size: 14, weight: 700, fill: l[2].night ? nacht.p.night : hell.p.white });
      });
    }
    return wrap(s, hell, opts, 'Beispiel: dasselbe Hallendach als Zoomaufnahme, als Wärmebild und als 3D Aufmaß');
  }

  /* ================= 9. Eigene Drohne (Ringrahmen): Draufsicht und Seitenansicht ================= */
  function drohne(opts) {
    opts = opts || {};
    var t = tone(opts), s = '', cx = 190, cy = 196, R = 104, body = t.night ? t.p.lilac : t.p.ink, puck = t.night ? t.p.nightStrong : t.p.line;
    // Draufsicht
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="' + body + '" stroke-width="3.5"/>';
    for (var i = 0; i < 4; i++) {
      var a = (45 + i * 90) * Math.PI / 180, rx = cx + R * Math.cos(a), ry = cy + R * Math.sin(a);
      s += '<path d="M' + f(cx + 27 * Math.cos(a)) + ' ' + f(cy + 27 * Math.sin(a)) + 'L' + f(rx) + ' ' + f(ry) + '" stroke="' + body + '" stroke-width="3.5"/>';
      s += '<circle cx="' + f(rx) + '" cy="' + f(ry) + '" r="38" fill="' + t.fine + '" fill-opacity=".1" stroke="' + t.fine + '" stroke-opacity=".7" stroke-width="1" stroke-dasharray="3 4"/>';
      for (var b = 0; b < 3; b++) { var ba = a + 0.5 + b * 2.094; s += '<path d="M' + f(rx) + ' ' + f(ry) + 'L' + f(rx + 36 * Math.cos(ba)) + ' ' + f(ry + 36 * Math.sin(ba)) + '" stroke="' + body + '" stroke-width="2.5" stroke-linecap="round" stroke-opacity=".75"/>'; }
      s += '<circle cx="' + f(rx) + '" cy="' + f(ry) + '" r="6.5" fill="' + body + '"/>';
    }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="28" fill="' + puck + '" stroke="' + body + '" stroke-width="2"/><circle cx="' + cx + '" cy="' + cy + '" r="14" fill="none" stroke="' + t.fine + '" stroke-width="2"/><circle cx="' + cx + '" cy="' + cy + '" r="9.5" fill="' + body + '"/>';
    s += '<path d="M' + cx + ' ' + (cy - R - 7) + 'v14" stroke="' + t.fine + '" stroke-width="5" stroke-linecap="round"/>';
    // Seitenansicht
    var sx = 452, sy = 204, off = R * Math.cos(Math.PI / 4);
    s += '<path d="M' + (sx - R) + ' ' + sy + 'H' + (sx + R) + '" stroke="' + body + '" stroke-width="5" stroke-linecap="round"/>';
    [-off, off].forEach(function (o) {
      s += '<rect x="' + f(sx + o - 4) + '" y="' + (sy - 15) + '" width="8" height="13" fill="' + body + '"/><ellipse cx="' + f(sx + o) + '" cy="' + (sy - 17) + '" rx="38" ry="2.6" fill="' + body + '" fill-opacity=".7"/>' +
        '<path d="M' + f(sx + o) + ' ' + (sy + 3) + 'v17" stroke="' + body + '" stroke-width="3.5" stroke-linecap="round"/>';
    });
    s += '<rect x="' + (sx - 29) + '" y="' + (sy - 11) + '" width="58" height="22" rx="3" fill="' + puck + '" stroke="' + body + '" stroke-width="2"/><path d="M' + (sx - 14) + ' ' + (sy + 11) + 'a14 14 0 0 0 28 0z" fill="' + body + '"/><path d="M' + (sx - 16) + ' ' + (sy + 11.5) + 'h32" stroke="' + t.fine + '" stroke-width="2.5"/>';
    s += '<path d="M' + (sx - R - 14) + ' ' + (sy + 23) + 'H' + (sx + R + 14) + '" stroke="' + t.textSoft + '" stroke-width="1" stroke-dasharray="2 4"/>';
    if (opts.labels !== false) {
      s += mass(cx - R, 338, cx + R, 338, 'D', t) + mass(sx - R, 254, sx + R, 254, 'D', t);
      s += txt(cx, 372, 'Draufsicht', { size: 13, fill: t.textSoft, anchor: 'middle' }) + txt(sx, 284, 'Seitenansicht', { size: 13, fill: t.textSoft, anchor: 'middle' });
      s += txt(sx, sy - 40, 'Rotor 0,36 D, Körper 0,26 D', { size: 13, fill: t.text, anchor: 'middle' }) + txt(sx, 320, 'Sensorkuppel unten in der Mitte', { size: 13, fill: t.text, anchor: 'middle' });
    }
    return wrap(s, t, opts, 'Grafik: eigene neutrale Drohne mit Ringrahmen in Draufsicht und Seitenansicht');
  }

  /* ================= 10. Berichtsseiten: drei Seiten eines Flugbefunds ================= */
  function bericht(opts) {
    opts = opts || {};
    var t = tone(Object.assign({}, opts, { tone: 'hell' })), p = t.p, th = t.thermal, s = '', pw = 150, ph = 212, y0 = 94, xs = [60, 225, 390], x, i, j;
    function page(px) { return '<rect x="' + px + '" y="' + y0 + '" width="' + pw + '" height="' + ph + '" fill="' + p.paper + '" stroke="' + p.lineStrong + '" stroke-width="1"/>'; }
    function bar(bx, by, w, fill, h) { return '<rect x="' + f(bx) + '" y="' + f(by) + '" width="' + f(w) + '" height="' + (h || 4) + '" fill="' + (fill || p.line) + '"/>'; }
    function plan(px, py, w, h, dot) {
      var g = '<rect x="' + px + '" y="' + py + '" width="' + w + '" height="' + h + '" fill="' + p.paperMuted + '" stroke="' + p.line + '" stroke-width="1"/>' +
        '<rect x="' + (px + 10) + '" y="' + (py + 9) + '" width="' + (w - 20) + '" height="' + (h - 18) + '" fill="' + p.paper + '" stroke="' + p.brand + '" stroke-width="1.25"/>';
      var cols = 8, rows = 3, mw = (w - 34) / cols, mh = (h - 30) / rows;
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) g += '<rect x="' + f(px + 16 + i * mw + 0.75) + '" y="' + f(py + 14 + j * mh + 0.75) + '" width="' + f(mw - 1.5) + '" height="' + f(mh - 1.5) + '" fill="' + p.paperStrong + '"/>';
      if (dot) g += '<circle cx="' + f(px + 16 + 5.5 * mw) + '" cy="' + f(py + 14 + 0.5 * mh) + '" r="5" fill="' + p.brand + '" stroke="' + p.paper + '" stroke-width="1.5"/>';
      return g;
    }
    // Seite 1: Deckblatt
    x = xs[0];
    s += page(x) + punkt(x + 22, y0 + 26, p.brand, { r: 3.5 }) + txt(x + 38, y0 + 31, 'Flugbefund', { size: 15, weight: 700, fill: p.ink });
    s += bar(x + 14, y0 + 52, 96, p.lineStrong) + bar(x + 14, y0 + 62, 70) + plan(x + 14, y0 + 80, 122, 84, false);
    s += bar(x + 14, y0 + 180, 60, p.lineStrong) + bar(x + 14, y0 + 190, 84) + bar(x + 14, y0 + 200, 40);
    // Seite 2: Prioritätenliste mit den drei festen Stufen
    x = xs[1];
    s += page(x) + txt(x + 14, y0 + 30, 'Prioritätenliste', { size: 13, weight: 700, fill: p.ink });
    var yy = y0 + 46;
    [['Zuerst prüfen', p.danger, 2], ['Beobachten', p.warning, 2], ['Unauffällig', p.success, 1]].forEach(function (g) {
      s += '<circle cx="' + (x + 19) + '" cy="' + (yy + 5) + '" r="4.5" fill="' + g[1] + '"/>' + txt(x + 30, yy + 9.5, g[0], { size: 12, weight: 700, fill: g[1] });
      yy += 17;
      for (i = 0; i < g[2]; i++) { s += '<rect x="' + (x + 14) + '" y="' + yy + '" width="122" height="13" fill="' + p.paperMuted + '"/>' + bar(x + 20, yy + 4.5, 54 + (i * 19) % 30, p.lineStrong) + bar(x + 112, yy + 4.5, 18); yy += 16; }
      yy += 7;
    });
    // Seite 3: Befund mit Wärmebild, sichtbarem Licht, Lageplan und Stufe
    x = xs[2];
    s += page(x) + txt(x + 14, y0 + 30, 'Befund 1', { size: 13, weight: 700, fill: p.ink });
    [0, 1].forEach(function (k) {
      var tx = x + 14 + k * 63, ty = y0 + 42;
      s += '<rect x="' + tx + '" y="' + ty + '" width="59" height="44" fill="' + (k ? p.paperStrong : th(0.07)) + '"/>';
      for (j = 0; j < 2; j++) for (i = 0; i < 4; i++) s += '<rect x="' + f(tx + 5 + i * 12.5) + '" y="' + (ty + 5 + j * 17.5) + '" width="11" height="16" fill="' + (k ? p.nightSurface : th(0.27 + ((i + j) % 3) * 0.02)) + '"/>';
      if (!k) s += '<circle cx="' + f(tx + 35.5) + '" cy="' + (ty + 13) + '" r="9" fill="' + th(0.66) + '" fill-opacity=".5"/><rect x="' + f(tx + 32.5) + '" y="' + (ty + 10) + '" width="6" height="6" fill="' + th(1) + '"/>';
    });
    s += plan(x + 14, y0 + 94, 122, 56, true);
    s += bar(x + 14, y0 + 160, 110, p.lineStrong) + bar(x + 14, y0 + 169, 96) + bar(x + 14, y0 + 178, 70);
    s += '<rect x="' + (x + 14) + '" y="' + (y0 + 189) + '" width="74" height="15" fill="' + p.danger + '"/>' + txt(x + 51, y0 + 200, 'Zuerst prüfen', { size: 11, weight: 700, fill: p.white, anchor: 'middle' });
    return wrap(s, t, opts, 'Beispiel: drei Seiten eines Flugbefunds mit Deckblatt, Prioritätenliste und Befund');
  }

  var api = {
    hoehenlinien: hoehenlinien, modulraster: modulraster, punktwolke: punktwolke, dachaufsicht: dachaufsicht,
    flugraster: flugraster, gelaendeschnitt: gelaendeschnitt, einsatzgebiet: einsatzgebiet, dreiSichten: dreiSichten, drohne: drohne, bericht: bericht,
    zelleBei: zelleBei, hash: hash, makeThermal: makeThermal, PAL: PAL, VERSION: '1.2.0'
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TurmfalkeVisuals = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
