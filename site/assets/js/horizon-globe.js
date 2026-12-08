/* Multimodalis horizon globe (hero). Canvas 2D only: no three.js, no network requests, no cookies, no storage.
   Map, ports and routes come from the live site's globe (site/assets/js/globe.js @ 4faf2ff, "Globe routes v4"):
   - land: site/assets/img/multimodalis-globe-world-fill.png, reduced to a small land mask (multimodalis-globe-land-mask.png)
   - ports/hubs (CITIES) and the surface route pool (ROUTES) are copied verbatim from that file
   - trip logic (21 surface slots over the route pool, 6 air slots with random port pairs, trail lengths, timing) is the same, except the trip speeds, which are deliberately 0.7× the live speeds (Saad, 2026-12-08).
   The routes are decorative illustrations between well-known ports/hubs: no claim that Multimodalis operates these lanes. */
(function () {
  var cv = document.getElementById('hz-globe');
  if (!cv || !cv.getContext) return;
  var hero = cv.parentNode, ctx = cv.getContext('2d'), D = Math.PI / 180;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lang = document.documentElement.lang === 'de' ? 'de' : 'en';

  /* ── Ports / hubs: verbatim from live globe.js (hub:true = inland endpoint, no label, no marker, not an air endpoint) ── */
  var CITIES = [
    { name:'Rotterdam',   lat: 51.95, lng:   4.14 },
    { name:'Hamburg',     lat: 53.54, lng:   9.97 },
    { name:'Frankfurt',   lat: 50.03, lng:   8.57 },
    { name:'Duisburg',    lat: 51.43, lng:   6.76 },
    { name:'Chengdu',     lat: 30.66, lng: 104.07 },
    { name:'Singapore',   lat:  1.26, lng: 103.82 },
    { name:'Shanghai',    lat: 30.63, lng: 122.06 },
    { name:'Los Angeles', lat: 33.74, lng:-118.27 },
    { name:'New York',    lat: 40.64, lng: -73.78 },
    { name:'Chicago',     lat: 41.88, lng: -87.63 },
    { name:'Dubai',       lat: 25.25, lng:  55.36 },
    { name:'Milan',       lat: 45.46, lng:   9.19 },
    { name:'Istanbul',    lat: 41.01, lng:  28.98 },
    { name:'Warsaw',      lat: 52.23, lng:  21.01 },
    { name:'Santos',      lat:-23.96, lng: -46.33 },
    { name:'Tokyo',       lat: 35.55, lng: 139.78 },
    { name:'Hong Kong',   lat: 22.31, lng: 113.92 },
    { name:'Sydney',      lat:-33.86, lng: 151.21 },
    { name:'Perth',       lat:-32.05, lng: 115.74 }, // Fremantle port
    { name:'Durban',      lat:-29.87, lng:  31.03 },
    { name:'Lagos',       lat:  6.44, lng:   3.40 },
    { name:'Buenos Aires',lat:-34.60, lng: -58.37 },
    { name:'Houston',     lat: 29.73, lng: -95.27 },
    { name:'Vancouver',   lat: 49.29, lng:-123.11 },
    { name:'Auckland',    lat:-36.84, lng: 174.77 },
    { name:'Mexico City', lat: 19.43, lng: -99.13 }, // inland hub (MEX)
    { name:'Antofagasta', lat:-23.65, lng: -70.40 }, // port
    { name:'Cairo',       lat: 30.04, lng:  31.24 },
    { name:'Mombasa',     lat: -4.04, lng:  39.67 }, // port
    { name:'Lobito',      lat:-12.35, lng:  13.55 }, // port
    { name:'Moscow',      lat: 55.75, lng:  37.62 },
    { name:'Vladivostok', lat: 43.12, lng: 131.89 }, // port
    { name:'Mumbai',      lat: 18.95, lng:  72.95 }, // Nhava Sheva / JNPT
    { name:'Bandar Abbas',lat: 27.19, lng:  56.27 }, // port
    { name:'Halifax',     lat: 44.65, lng: -63.57 }, // port
    // unlabelled inland hubs
    { name:'Johannesburg',lat:-26.21, lng:  28.07, hub:true },
    { name:'Pretoria',    lat:-25.75, lng:  28.19, hub:true },
    { name:'Nairobi',     lat: -1.29, lng:  36.82, hub:true },
    { name:'Kolwezi',     lat:-10.72, lng:  25.47, hub:true },
    { name:'Delhi',       lat: 28.55, lng:  77.55, hub:true }, // Dadri
    { name:'Astrakhan',   lat: 46.35, lng:  48.04, hub:true },
    { name:'Laredo',      lat: 27.51, lng: -99.51, hub:true },
    { name:'Minneapolis', lat: 44.98, lng: -93.27, hub:true },
    { name:'Winnipeg',    lat: 49.90, lng: -97.14, hub:true },
    { name:'Rondonópolis',lat:-16.47, lng: -54.64, hub:true },
    { name:'São Paulo',   lat:-23.55, lng: -46.63, hub:true },
  ];
  /* ── Surface route pool: verbatim from live globe.js (waypoints keep sea lanes on water, road/rail on land) ── */
  var ROUTES = [
    // ── Sea
    { mode:'sea', path:['Rotterdam',[50.0,-1.5],[48.5,-6.5],[43.0,-10.0],[36.0,-6.5],[36.0,-5.4],[37.3,11.0],[33.0,25.0],[31.3,32.3],[27.5,33.9],[20.0,38.5],[12.6,43.4],[12.0,51.0],[8.0,60.0],[5.6,80.6],[6.0,95.0],'Singapore'] },
    { mode:'sea', path:['Shanghai',[33.0,140.0],[42.0,165.0],[44.0,-170.0],[40.0,-140.0],'Los Angeles'] },
    { mode:'sea', path:['Rotterdam',[50.0,-1.5],[49.5,-6.0],[41.5,-50.0],[40.3,-72.0],[40.6,-73.9]] },
    { mode:'sea', path:['Santos',[-20.0,-38.0],[-5.0,-33.0],[15.0,-27.0],[38.0,-14.0],[43.5,-10.5],[48.5,-6.5],[50.0,-1.5],'Rotterdam'] },
    { mode:'sea', path:['Singapore',[-6.0,105.8],[-12.0,110.0],[-22.0,112.0],[-30.0,113.6],'Perth'] },
    { mode:'sea', path:['Sydney',[-34.5,160.0],[-34.0,172.5],[-35.6,175.0],'Auckland'] },
    { mode:'sea', path:['Durban',[-35.0,26.0],[-36.0,18.0],[-25.0,12.0],[-10.0,8.0],[0.0,4.0],'Lagos'] },
    { mode:'sea', path:['Lagos',[4.0,0.0],[4.5,-8.0],[10.0,-18.0],[20.0,-19.0],[30.0,-14.0],[38.0,-12.0],[43.5,-10.5],[48.5,-6.5],[50.0,-1.5],'Rotterdam'] },
    { mode:'sea', path:['Buenos Aires',[-35.5,-55.0],[-30.0,-48.0],[-25.0,-45.0],'Santos'] },
    { mode:'sea', path:['Houston',[27.5,-94.0],[24.5,-86.0],[23.8,-82.0],[25.0,-79.8],[30.0,-78.0],[40.0,-50.0],[48.5,-6.5],[50.0,-1.5],'Rotterdam'] },
    { mode:'sea', path:['Vancouver',[48.3,-123.5],[48.5,-125.5],[50.0,-145.0],[48.0,-170.0],[42.0,160.0],[35.0,142.0],[33.0,140.0],'Shanghai'] },
    // ── Rail
    { mode:'rail', path:['Duisburg','Warsaw',[52.08,23.66],[53.90,27.56],'Moscow',[55.16,61.40],[51.17,71.45],[45.20,82.40],[43.83,87.62],[36.06,103.83],'Chengdu'] },
    { mode:'rail', path:['Hamburg',[52.37,9.73],[50.11,8.68],[48.14,11.58],[47.00,11.50],[45.44,10.99],'Milan'] },
    { mode:'rail', path:['Chicago',[39.10,-94.58],[35.08,-106.65],[35.20,-111.65],[34.90,-117.02],'Los Angeles'] },
    { mode:'rail', path:['Vancouver',[51.05,-114.07],[50.45,-104.61],'Winnipeg','Minneapolis','Chicago'] },
    // Trans-Australian: Sydney → Parkes → Broken Hill → Port Augusta → Kalgoorlie → Perth
    { mode:'rail', path:['Sydney',[-33.14,148.18],[-31.95,141.47],[-32.49,137.77],[-30.75,121.47],'Perth'] },
    // Rumo: Rondonópolis → Campo Grande area → Campinas → Santos
    { mode:'rail', path:['Rondonópolis',[-20.47,-54.62],[-22.91,-47.06],'Santos'] },
    // Natcor: Durban → Pietermaritzburg → Ladysmith → Johannesburg
    { mode:'rail', path:['Durban',[-29.60,30.38],[-28.56,29.78],'Johannesburg'] },
    // Mombasa–Nairobi SGR
    { mode:'rail', path:['Mombasa',[-3.40,38.56],'Nairobi'] },
    // Lobito Corridor (Benguela Railway)
    { mode:'rail', path:['Lobito',[-12.78,15.73],[-10.71,22.23],'Kolwezi'] },
    // Trans-Siberian
    { mode:'rail', path:['Moscow',[56.84,60.61],[55.03,82.92],[52.29,104.28],[48.48,135.07],'Vladivostok'] },
    // India Western DFC
    { mode:'rail', path:['Mumbai',[22.31,73.18],[23.02,72.57],[26.91,75.79],[28.19,76.62],'Delhi'] },
    // ── Road
    { mode:'road', path:['Rotterdam',[51.23,6.78],[50.94,6.96],'Frankfurt',[48.78,9.18],[47.56,7.59],[46.0,8.95],'Milan'] },
    { mode:'road', path:['Istanbul',[42.70,23.32],[44.43,26.10],[45.75,21.23],[47.50,19.04],[50.06,19.94],'Warsaw'] },
    { mode:'road', path:['Chicago',[41.50,-81.69],[40.44,-79.99],[40.27,-76.88],'New York'] },
    { mode:'road', path:['Houston',[32.78,-96.80],[36.15,-95.99],[38.63,-90.20],'Chicago'] },
    // Capricorn Bioceanic: Santos → Campo Grande → Porto Murtinho → Chaco → Pozo Hondo → Jujuy → Paso de Jama → Antofagasta
    { mode:'road', path:['Santos',[-20.47,-54.62],[-21.70,-57.88],[-22.03,-60.62],[-22.26,-62.67],[-24.19,-65.30],[-23.24,-67.03],'Antofagasta'] },
    // Mercosur BR-116: São Paulo → Curitiba → Porto Alegre → Uruguaiana → Rosario → Buenos Aires
    { mode:'road', path:['São Paulo',[-25.43,-49.27],[-30.03,-51.23],[-29.75,-57.09],[-32.95,-60.65],'Buenos Aires'] },
    // TAH 4: Cairo → Khartoum → Addis Ababa → Nairobi → Dodoma → Lusaka → Gaborone → Pretoria
    { mode:'road', path:['Cairo',[15.50,32.56],[8.98,38.76],'Nairobi',[-6.16,35.75],[-15.39,28.32],[-24.65,25.91],'Pretoria'] },
    // INSTC: Bandar Abbas → Tehran → Rasht → Astara → Baku → Makhachkala → Astrakhan
    { mode:'road', path:['Bandar Abbas',[35.69,51.39],[37.28,49.58],[38.43,48.87],[40.41,49.87],[42.98,47.50],'Astrakhan'] },
    // I-35: Laredo → San Antonio → Dallas → Oklahoma City → Kansas City → Des Moines → Minneapolis
    { mode:'road', path:['Laredo',[29.42,-98.49],[32.78,-96.80],[35.47,-97.52],[39.10,-94.58],[41.59,-93.62],'Minneapolis'] },
    // Trans-Canada (east): Winnipeg → Thunder Bay → Sudbury → Toronto → Montréal → Fredericton → Halifax
    { mode:'road', path:['Winnipeg',[48.38,-89.25],[46.49,-80.99],[43.65,-79.38],[45.50,-73.57],[45.96,-66.64],'Halifax'] },
    // Mexico: Mexico City → Querétaro → San Luis Potosí → Monterrey → Laredo (CPKC/NAFTA axis, road)
    { mode:'road', path:['Mexico City',[20.59,-100.39],[22.15,-100.98],[25.69,-100.32],'Laredo'] },
  ];

  function V(a, o) { a *= D; o *= D; return [Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)]; }
  function ang(a, b) { return Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))); }
  function slerp(a, b, t) { var d = ang(a, b); if (d < 1e-6) return a; var s = Math.sin(d), k1 = Math.sin((1 - t) * d) / s, k2 = Math.sin(t * d) / s; return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2]; }
  var CITY = {};
  CITIES.forEach(function (c) { CITY[c.name] = c; c.v = V(c.lat, c.lng); });
  function nodeV(p) { return typeof p === 'string' ? CITY[p].v : V(p[0], p[1]); }

  /* ── Modes. Base speeds (rad/s of arc) and trail lengths (fraction of the path) are the live site's MODE_CFG.
        Deliberate override (Saad, 2026-12-08: "only to the animated transport modes (all 4 of them) please reduce the speed by 30%"):
        trip speed = live speed × SPEED_FACTOR 0.7 → air 0.665, sea 0.266, rail 0.294, road 0.21 rad/s.
        Trail lengths, the +0.6 s and the 1.2 s gap/fade are unchanged.
        Colors: brand mode colors; road uses road.300 (#949BA5) so it reads on the dark globe. ── */
  var SPEED_FACTOR = 0.7;
  var M = {
    air:  { c: '#037AE2', live: .95, trail: .22, w: 2 },
    sea:  { c: '#0294AB', live: .38, trail: .16, w: 2.3 },
    rail: { c: '#D11767', live: .42, trail: .16, w: 2.2 },
    road: { c: '#949BA5', live: .30, trail: .20, w: 2.4 }
  };
  Object.keys(M).forEach(function (k) { M[k].speed = M[k].live * SPEED_FACTOR; });
  var SURFACE_SLOTS = 21, AIR_SLOTS = [0.3, 1.8, 3.0, 4.2, 5.6, 6.8], AIR_MIN_ANG = 1500 / 6371, AIR_MAX_ANG = 2.8, GAP = 1.2;
  var STEP = .012, SURFACE_R = 1.008, AIR_MAX_H = .26;

  /* Path through nodes: slerp segments of ~STEP rad; air arcs lifted like the live site. Returns packed xyz + arc length (rad). */
  function build(mode, path) {
    var nodes = path.map(nodeV), pts = [], len = 0, i, k;
    for (i = 0; i < nodes.length - 1; i++) {
      var a = nodes[i], b = nodes[i + 1], an = ang(a, b), n = Math.max(2, Math.ceil(an / STEP));
      for (k = (i ? 1 : 0); k <= n; k++) {
        var t = k / n, u = slerp(a, b, t), rad = SURFACE_R;
        if (mode === 'air') rad += Math.min(AIR_MAX_H, .06 + an * .16) * Math.sin(Math.PI * t);
        pts.push(u[0] * rad, u[1] * rad, u[2] * rad);
      }
      len += an;
    }
    return { mode: mode, p: new Float32Array(pts), n: pts.length / 3, len: len, dur: len / M[mode].speed + .6, active: false };
  }
  var pool = ROUTES.map(function (r) { return build(r.mode, r.path); });
  var airPool = CITIES.filter(function (c) { return !c.hub; }).map(function (c) { return c.name; });

  /* Randomness: live uses Math.random. Reduced motion uses a fixed seed so the still frame is reproducible. */
  var seed = 11, rnd = reduced ? function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; } : Math.random;
  function airTrip() {
    for (var k = 0; k < 50; k++) {
      var a = airPool[Math.floor(rnd() * airPool.length)], b = airPool[Math.floor(rnd() * airPool.length)];
      if (a === b) continue;
      var an = ang(CITY[a].v, CITY[b].v);
      if (an >= AIR_MIN_ANG && an <= AIR_MAX_ANG) return build('air', [a, b]);
    }
    return build('air', ['Frankfurt', 'Shanghai']);
  }
  var slots = [], i0;
  for (i0 = 0; i0 < SURFACE_SLOTS; i0++) slots.push({ air: false, delay: i0 * .35, cur: null, start: 0 });
  AIR_SLOTS.forEach(function (d) { slots.push({ air: true, delay: d, cur: null, start: d }); });
  function advance(clock) {
    slots.forEach(function (s) {
      if (clock < s.delay) return;
      if (!s.cur || clock - s.start > s.cur.dur + GAP) {
        if (s.cur) s.cur.active = false;
        if (s.air) s.cur = airTrip();
        else { var free = pool.filter(function (t) { return !t.active; }); s.cur = free[Math.floor(rnd() * free.length)]; s.cur.active = true; }
        s.start = clock;
      }
    });
  }

  /* Glow sprites per mode (cheaper than shadowBlur) */
  var glow = {};
  Object.keys(M).forEach(function (k) {
    var s = document.createElement('canvas'); s.width = s.height = 48; var g = s.getContext('2d'), gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    gr.addColorStop(0, M[k].c); gr.addColorStop(.35, M[k].c + '99'); gr.addColorStop(1, M[k].c + '00'); g.fillStyle = gr; g.fillRect(0, 0, 48, 48); glow[k] = s;
  });

  /* ── Land: dots sampled on an equal-area grid from the land mask (the live map, reduced to 720×360) ── */
  var land = [], landUrl = cv.getAttribute('data-land');
  function sampleLand(img) {
    var mc = document.createElement('canvas'); mc.width = 720; mc.height = 360; var mx = mc.getContext('2d'); mx.drawImage(img, 0, 0, 720, 360);
    var px = mx.getImageData(0, 0, 720, 360).data, out = [], s = .85, row = 0;
    for (var lat = -62; lat <= 86; lat += s, row++) {
      var st = s / Math.max(.05, Math.cos(lat * D)), off = (row % 2) * st / 2;
      for (var lon = -180 + off; lon < 180; lon += st) {
        var c = Math.min(719, Math.floor((lon + 180) / 360 * 720)), r = Math.min(359, Math.floor((90 - lat) / 180 * 360));
        if (px[(r * 720 + c) * 4] > 127) { var v = V(lat, lon); out.push(v[0], v[1], v[2]); }
      }
    }
    land = new Float32Array(out);
  }
  var alphaStr = []; for (var q0 = 0; q0 < 8; q0++) alphaStr.push('rgba(135,184,243,' + (.2 + .75 * q0 / 7).toFixed(2) + ')');

  var W = 0, H = 0, Rr, cx, cy, stars = [], cl = hero.querySelector('.hero-stats');
  function fit() {
    var b = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(1, b.width); H = Math.max(1, b.height); cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
    var cb = cl.getBoundingClientRect().bottom - b.top;
    Rr = W < 760 ? W * .95 : Math.min(W * .56, 760); cx = W / 2; cy = cb - (W < 760 ? -10 : 34) + Rr;
    var sr = (function (s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })(7);
    stars = []; for (var i = 0; i < 70; i++) stars.push([sr() * W, sr() * H * .6, sr()]);
    labelW = {};
  }
  var labelW = {}, labels = CITIES.filter(function (c) { return !c.hub; });
  labels.forEach(function (c, i) { c.la = 0; c.ph = i * .52; });

  var ptr = { x: 0, tx: 0 };
  window.addEventListener('pointermove', function (e) { ptr.tx = e.clientX / innerWidth * 2 - 1; }, { passive: true });

  var lon0, lat0 = 4, QB = new Float32Array(3 * 4096), VB = new Float32Array(4096), tmp = [0, 0, 0];
  /* t = animation clock (s), tr = rotation clock (s). They are the same except for the reduced-motion still frame (tr = 0). */
  function frame(t, tr) {
    var w = W, h = H; ptr.x += (ptr.tx - ptr.x) * .06; var pt = ptr;
    /* Globe rotation – slow continuous spin (Saad, 2026-12-08: "give the globe a slow spin"): base longitude 58° (28° below 760px)
       as in hero option 01, then -3°/s (one turn ≈ 120 s). The minus sign makes surface features drift to the right, i.e. the globe
       turns eastward as seen by the viewer. Cursor drift 6°. */
    lon0 = (w < 760 ? 28 : 58) - (tr * 3) % 360 + pt.x * 6;
    var co = Math.cos(lon0 * D), so = Math.sin(lon0 * D), c2 = Math.cos(lat0 * D), s2 = Math.sin(lat0 * D);
    function pr(x0, y0, z0, o, k) { var x = x0 * co - z0 * so, z = z0 * co + x0 * so, y = y0 * c2 - z * s2; o[k] = cx + Rr * x; o[k + 1] = cy - Rr * y; o[k + 2] = z * c2 + y0 * s2; }
    var i, j, k;
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, w, h);
    for (i = 0; i < stars.length; i++) { var s = stars[i]; ctx.fillStyle = 'rgba(226,232,240,' + (.15 + .35 * Math.abs(Math.sin(t * .8 + s[2] * 9))) + ')'; ctx.fillRect(s[0], s[1], 1.2, 1.2); }
    var g = ctx.createRadialGradient(cx, cy, Rr * .92, cx, cy, Rr * 1.12); g.addColorStop(0, 'rgba(3,122,226,0)'); g.addColorStop(.45, 'rgba(3,122,226,.38)'); g.addColorStop(1, 'rgba(3,122,226,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, Rr * 1.12, 0, 7); ctx.fill();
    var g2 = ctx.createRadialGradient(cx, cy - Rr * .6, Rr * .1, cx, cy, Rr); g2.addColorStop(0, '#13254A'); g2.addColorStop(1, '#0B1224'); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, 7); ctx.fill();
    /* land dots */
    var lastB = -1;
    for (i = 0; i < land.length; i += 3) {
      var x0 = land[i], y0 = land[i + 1], z0 = land[i + 2], zz = z0 * co + x0 * so, z2 = zz * c2 + y0 * s2; if (z2 <= 0) continue;
      var yy = y0 * c2 - zz * s2, py = cy - Rr * yy; if (py > h + 2) continue;
      var bk = Math.min(7, Math.floor(z2 * 8)); if (bk !== lastB) { ctx.fillStyle = alphaStr[bk]; lastB = bk; }
      var sz = .9 + z2 * 1.0; ctx.fillRect(cx + Rr * (x0 * co - z0 * so), py, sz, sz);
    }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    /* Visibility of a projected point (orthographic): in front of the horizon, or behind it but sticking out past the globe's
       outline (high air arcs). Points just behind the horizon fade over a short band, so routes on the far side disappear
       smoothly instead of popping as the globe turns fully round. */
    function vis(Q, n) {
      for (var i = 0; i < n; i++) { var k3 = i * 3, dx = (Q[k3] - cx) / Rr, dy = (Q[k3 + 1] - cy) / Rr, s = 1 - dx * dx - dy * dy, v = 1;
        if (s > 0) { var d = Q[k3 + 2] - Math.sqrt(s); if (d < 0) v = Math.max(0, 1 + d / .08); }
        VB[i] = Q[k3 + 1] < h + 4 ? v : 0; }
    }
    /* active trips: faint track + comet (same head position, trail length and fade as the live site's trail shader) */
    advance(t);
    for (k = 0; k < slots.length; k++) {
      var sl = slots[k], r = sl.cur; if (!r) continue;
      var cyc = t - sl.start, p = Math.min(cyc / r.dur, 1), fade = cyc > r.dur ? Math.max(0, 1 - (cyc - r.dur) / GAP) : 1; if (fade <= 0) continue;
      var m = M[r.mode], n = r.n, P = r.p, Q = QB;
      for (i = 0; i < n; i++) pr(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], Q, i * 3);
      vis(Q, n);
      ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = m.c; ctx.lineWidth = 1.1;
      var run = false;
      for (i = 1; i < n; i++) { var vf = Math.min(VB[i - 1], VB[i]), a3 = (i - 1) * 3, b3 = i * 3;
        if (vf >= .999) { if (!run) { ctx.beginPath(); ctx.moveTo(Q[a3], Q[a3 + 1]); run = true; ctx.globalAlpha = .24 * fade; } ctx.lineTo(Q[b3], Q[b3 + 1]); }
        else { if (run) { ctx.stroke(); run = false; }
          if (vf > 0) { ctx.globalAlpha = .24 * fade * vf; ctx.beginPath(); ctx.moveTo(Q[a3], Q[a3 + 1]); ctx.lineTo(Q[b3], Q[b3 + 1]); ctx.stroke(); } } }
      if (run) ctx.stroke();
      var head = p * (n - 1), tail = Math.max(2, m.trail * (n - 1)), j0 = Math.max(1, Math.floor(head - tail)), j1 = Math.min(n - 1, Math.floor(head)), grp = Math.max(1, Math.ceil((j1 - j0 + 1) / 28));
      ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = m.w; ctx.strokeStyle = m.c;
      for (j = j0; j <= j1; j += grp) {
        var je = Math.min(j1, j + grp - 1), vv = Math.min(VB[j - 1], VB[je]); if (vv <= 0) continue;
        ctx.globalAlpha = Math.max(0, .1 + .9 * (1 - (head - (j + je) / 2) / tail)) * fade * vv;
        ctx.beginPath(); ctx.moveTo(Q[(j - 1) * 3], Q[(j - 1) * 3 + 1]);
        for (i = j; i <= je; i++) ctx.lineTo(Q[i * 3], Q[i * 3 + 1]); ctx.stroke();
      }
      if (p < 1) {
        var hi = Math.floor(head), f = head - hi, c0 = hi * 3, c1 = Math.min(n - 1, hi + 1) * 3, hv = VB[hi] + (VB[Math.min(n - 1, hi + 1)] - VB[hi]) * f;
        if (hv > 0) {
          var hx = Q[c0] + (Q[c1] - Q[c0]) * f, hy = Q[c0 + 1] + (Q[c1 + 1] - Q[c0 + 1]) * f;
          ctx.globalAlpha = .9 * hv * fade; ctx.drawImage(glow[r.mode], hx - 12, hy - 12, 24, 24);
          ctx.globalAlpha = hv * fade; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx, hy, 1.9, 0, 7); ctx.fill();
        }
      }
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    /* ports: dot + pulse ring (labelled ports only, as on the live site), then name labels */
    var small = w < 760, fs = small ? 9.5 : 10.5, placed = [], lab = [];
    ctx.font = '500 ' + fs + 'px "Geist Mono",ui-monospace,monospace'; ctx.textBaseline = 'middle';
    for (k = 0; k < labels.length; k++) {
      var c = labels[k]; pr(c.v[0], c.v[1], c.v[2], tmp, 0); var face = tmp[2], tx = tmp[0], ty = tmp[1];
      var on = face > .18 && ty < h - 12 && tx > 8 && tx < w - 8; 
      if (face > 0 && ty < h - 6) {
        var pu = (t * .7 + c.ph * .56) % 1, pf = Math.min(1, face / .25);
        ctx.strokeStyle = 'rgba(255,255,255,' + ((1 - pu) * .5 * pf).toFixed(2) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(tx, ty, 3 + pu * 9, 0, 7); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,' + (.92 * pf).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(tx, ty, 2.2, 0, 7); ctx.fill();
      }
      /* greedy de-overlap in list order so stacked ports (e.g. Rotterdam/Duisburg/Frankfurt) never print over each other */
      var tw = labelW[c.name] || (labelW[c.name] = ctx.measureText(c.name).width), rx = tx - tw / 2 - 6, ry = ty - 8 - fs - 8, rw = tw + 12, rh = fs + 8, ok = on;
      if (ok) for (j = 0; j < placed.length; j++) { var o = placed[j]; if (rx < o[0] + o[2] + 3 && rx + rw + 3 > o[0] && ry < o[1] + o[3] + 3 && ry + rh + 3 > o[1]) { ok = false; break; } }
      if (ok) placed.push([rx, ry, rw, rh]);
      c.la += ((ok ? Math.min(1, (face - .18) / .25) : 0) - c.la) * (reduced ? 1 : .2);
      if (c.la > .02) lab.push([c, rx, ry, rw, rh, tx, ty]);
    }
    for (k = 0; k < lab.length; k++) {
      var L = lab[k], cc = L[0];
      ctx.globalAlpha = cc.la; ctx.fillStyle = 'rgba(15,23,42,.78)'; ctx.strokeStyle = 'rgba(135,184,243,.32)'; ctx.lineWidth = 1;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(L[1], L[2], L[3], L[4], 5); else ctx.rect(L[1], L[2], L[3], L[4]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E2E8F0'; ctx.textAlign = 'center'; ctx.fillText(cc.name, L[1] + L[3] / 2, L[2] + L[4] / 2 + .5);
    }
    ctx.globalAlpha = 1; ctx.textAlign = 'start';
  }

  /* Loop: pauses when the hero is off-screen or the tab is hidden (the clock only advances while drawing, so nothing jumps on
     resume). Reduced motion: one still frame (trips simulated to 9 s with a fixed seed, no spin, no loop). */
  var vis = true, run = false, clock = 0, last = 0, ready = false;
  function tick(now) { if (!vis || document.hidden) { run = false; return; } clock += Math.min(.1, (now - last) / 1000); last = now; frame(clock, clock); requestAnimationFrame(tick); }
  function go() { if (ready && !run && vis && !document.hidden) { run = true; last = performance.now(); requestAnimationFrame(tick); } }
  function still() { for (var c = 0; c <= 9; c += .25) advance(c); frame(9, 0); }
  function refit() { fit(); if (reduced && ready) still(); }
  function start() {
    ready = true;
    if (reduced) { still(); return; }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; go(); }, { threshold: 0 }).observe(hero);
    document.addEventListener('visibilitychange', go); go();
  }
  fit();
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(refit, 100); });
  if ('ResizeObserver' in window) new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(refit, 60); }).observe(hero);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
  /* the globe starts as soon as the land mask has loaded (or failed: the globe then runs without land dots) */
  if (landUrl) { var im = new Image(); im.onload = function () { try { sampleLand(im); } catch (e) {} start(); }; im.onerror = start; im.src = landUrl; } else start();

  /* Example price card: cost split bars + total count-up. Illustrative example – not a market quote. */
  var items = [[210, 'road'], [150, 'sea'], [1400, 'sea'], [520, 'sea'], [96, 'sea'], [900, 'sea'], [110, 'sea'], [260, 'sea'], [340, 'sea'], [135, 'sea'], [290, 'road']];
  var col = { road: '#949BA5', sea: '#0294AB' };
  var bars = document.getElementById('hz-bars');
  if (bars) items.forEach(function (it, i) { var e = document.createElement('i'); e.style.flex = it[0]; e.style.background = col[it[1]]; e.style.animationDelay = (.4 + i * .06) + 's'; bars.appendChild(e); });
  var tot = document.getElementById('hz-total');
  if (tot && !reduced) {
    var to = +tot.getAttribute('data-total'), fmt = function (n) { return lang === 'de' ? n.toLocaleString('de-DE') + '\u00A0€' : '€' + n.toLocaleString('en-US'); }, s0 = null;
    var step = function (t) { s0 = s0 || t; var p = Math.min(1, (t - s0) / 1800), e = 1 - Math.pow(1 - p, 3); tot.textContent = fmt(Math.round(to * e)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
})();
