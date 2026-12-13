/* 성장 캐릭터 시안 5: 납작한 스티커풍 4단계 (직접 그린 원본 캐릭터). 앱에서는 아직 쓰지 않음.
   갸웃한 큰 머리 + 작은 몸과 팔다리, 살짝 옆을 본 얼굴, 아주 굵은 진갈색 외곽선, 그늘 없는 색. */
(function () {
  var NS = 'http://www.w3.org/2000/svg', serial = 0, INK = '#36090b', RED = '#e6232c';
  var SKIN = {
    bird: ['#ffd23c', '#ffd23c', '#fff1f3', '#ffd23c'],
    tiger: ['#f2962c', '#f2962c', '#fbfbff', '#fbfbff'],
    dragon: ['#7cc444', '#7cc444', '#4ea6e8', '#5a82da'],
    rabbit: ['#f7b4bc', '#f7b4bc', '#fbfaff', '#fbfaff'],
    fox: ['#f4702c', '#f4702c', '#fff4ea', '#f4702c'],
    hamster: ['#d89458', '#d89458', '#ffd24a', '#d89458'],
    bear: ['#eef5ff', '#eef5ff', '#d8efff', '#eef5ff'],
    dog: ['#f4cc8c', '#f4cc8c', '#f6f7ff', '#f4cc8c'],
    elephant: ['#98bcec', '#98bcec', '#c6b2f2', '#98bcec']
  };
  var STOLE = { tiger: '#b49ae6', dragon: '#74c4ee', rabbit: '#f4748a', bird: '#ffcc2c', fox: '#f4748a', hamster: '#6cd0b0', bear: '#74c4ee', dog: '#ffcc2c', elephant: '#f4748a' };
  var CREAM = '#fde8c4', BUTTER = '#ffcc2c', ROSE = '#f4748a', SKY = '#74c4ee', MINT = '#6cd0b0', LAV = '#b49ae6', NAVY = '#3e4478', TAN = '#c8864a', WHITE = '#fffaf2';

  function draw(kind, level) {
    var svg = el(null, 'svg', { viewBox: '0 0 400 400', role: 'img', 'aria-label': level ? PETS[kind].names[level - 1] : '알' });

    function el(parent, tag, attrs) {
      var e = document.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
      if (parent) parent.appendChild(e);
      return e;
    }
    function group(p, t) { return el(p, 'g', t ? { transform: t } : {}); }
    function path(p, d, fill, extra) { return el(p, 'path', Object.assign({ d: d, fill: fill || 'none' }, extra || {})); }
    function oval(p, x, y, rx, ry, fill, extra) { return el(p, 'ellipse', Object.assign({ cx: x, cy: y, rx: rx, ry: ry, fill: fill }, extra || {})); }
    function line(p, d, color, w) { return path(p, d, 'none', { stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); }
    function round(x, y, rx, ry) { return 'M' + (x - rx) + ' ' + y + 'A' + rx + ' ' + ry + ' 0 1 1 ' + (x + rx) + ' ' + y + 'A' + rx + ' ' + ry + ' 0 1 1 ' + (x - rx) + ' ' + y + 'Z'; }
    /* 양 끝이 둥근 팔다리 */
    function limb(x1, y1, x2, y2, r) {
      var n = Math.hypot(x2 - x1, y2 - y1) || 1, ox = -(y2 - y1) / n * r, oy = (x2 - x1) / n * r;
      return 'M' + (x1 + ox) + ' ' + (y1 + oy) + 'L' + (x2 + ox) + ' ' + (y2 + oy) + 'A' + r + ' ' + r + ' 0 0 0 ' + (x2 - ox) + ' ' + (y2 - oy) + 'L' + (x1 - ox) + ' ' + (y1 - oy) + 'A' + r + ' ' + r + ' 0 0 0 ' + (x1 + ox) + ' ' + (y1 + oy) + 'Z';
    }
    /* 여러 도형을 하나의 굵은 윤곽으로: 선을 먼저 긋고 색으로 덮음 */
    function sticker(p, ds, color, w) {
      var g = group(p); ds = [].concat(ds);
      ds.forEach(function (d) { line(g, d, INK, (w === undefined ? 11 : w) * 2); });
      ds.forEach(function (d) { path(g, d, color); });
      return g;
    }

    if (!level) { /* 0단계 알: 어떤 동물인지 알 수 없게 모두 같은 모습 */
      el(svg, 'rect', { x: 0, y: 0, width: 400, height: 400, rx: 30, fill: '#dcefff' });
      oval(svg, 200, 348, 108, 15, 'rgba(100,70,40,.22)');
      var egg = group(svg, 'rotate(-5 200 330)'), shell = 'M200 70C272 70 314 176 314 238C314 306 266 344 200 344C134 344 86 306 86 238C86 176 128 70 200 70Z';
      sticker(egg, shell, '#fff6dc');
      [[150, 160, 22, '#74c4ee'], [248, 138, 15, '#f4748a'], [262, 244, 28, '#ffcc2c'], [142, 268, 17, '#6cd0b0'], [204, 108, 10, '#b49ae6'], [206, 312, 13, '#f4748a']].forEach(function (v) { oval(egg, v[0], v[1], v[2], v[2] * 0.86, v[3]); });
      oval(egg, 168, 196, 15, 17, INK); oval(egg, 164, 190, 4, 4.5, '#fff'); oval(egg, 232, 196, 15, 17, INK); oval(egg, 228, 190, 4, 4.5, '#fff');
      oval(egg, 136, 224, 17, 11, RED); oval(egg, 264, 224, 17, 11, RED);
      line(egg, 'M184 226Q192 238 200 226Q208 238 216 226', INK, 5.5);
      [[70, 130, 'M0 0q-14 16-12 38'], [334, 118, 'M0 0q16 14 16 36']].forEach(function (v) { line(group(svg, 'translate(' + v[0] + ' ' + v[1] + ')'), v[2], INK, 8); });
      return svg;
    }

    var rise = level >= 3,last = level === 4, c = SKIN[kind][level - 1];
    var face = kind === 'tiger' && rise ? '#ffffff' : kind === 'rabbit' ? '#fff6ee' : CREAM;
    if (kind === 'tiger' && rise) face = '#fff0dc';
    if (kind === 'fox') face = level === 3 ? '#ffffff' : '#fff6ec';
    if (kind === 'bear') face = '#ffffff';
    if (kind === 'dog') face = level === 3 ? '#ffffff' : '#fff2dc';
    if (kind === 'elephant') face = level === 3 ? '#e8dcff' : '#c4daf8'; // 배와 손끝 색
    var holds = level === 3 && (kind === 'dragon' || kind === 'fox' || kind === 'hamster'); // 두 손으로 무언가를 안은 자세
    /* 여우 꼬리: 몸 오른쪽 아래에서 위로 뻗는 풍성한 모양 */
    var foxTail = 'M232 318C300 352 378 314 372 224C352 244 334 232 316 248C296 266 290 294 232 288Z';

    el(svg, 'rect', { x: 0, y: 0, width: 400, height: 400, rx: 30, fill: ['#fff3cc', '#e4f3d4', '#ffe2d4', '#e8e0f8'][level - 1] });
    var s = group(svg, level === 1 ? 'translate(30 50) scale(.85)' : level === 2 ? 'translate(4 6) scale(.98)' : 'translate(18 34) scale(.91)'); // 귀·뿔이 카드 안에 들어오도록
    oval(s, 200, 358, 100, 13, 'rgba(100,70,40,.22)');
    if (last) [[54, 96, 13], [352, 118, 10], [58, 246, 8], [356, 312, 12]].forEach(function (v) { path(s, 'M' + v[0] + ' ' + (v[1] - v[2]) + 'Q' + v[0] + ' ' + v[1] + ' ' + (v[0] + v[2]) + ' ' + v[1] + 'Q' + v[0] + ' ' + v[1] + ' ' + v[0] + ' ' + (v[1] + v[2]) + 'Q' + v[0] + ' ' + v[1] + ' ' + (v[0] - v[2]) + ' ' + v[1] + 'Q' + v[0] + ' ' + v[1] + ' ' + v[0] + ' ' + (v[1] - v[2]) + 'Z', '#fff'); });

    /* ── 몸 뒤: 큰 장식과 꼬리 ── */
    if (rise && kind === 'rabbit') sticker(s, 'M290 118C386 188 368 326 262 352C318 294 332 204 290 118Z', BUTTER, 9);
    if (rise && kind === 'bird') {
      sticker(s, 'M130 270C74 288 34 262 30 214C54 228 66 220 82 218C62 196 66 164 80 148C96 196 132 206 156 234Z', last ? SKY : ROSE, 9);
      sticker(s, 'M256 262C310 280 366 250 372 188C346 210 336 198 318 200C340 168 332 140 316 124C304 178 266 200 238 232Z', last ? ROSE : SKY, 9);
    }
    if (level === 3 && kind === 'fox') { /* 구미호: 부채처럼 펼친 꼬리 (오른쪽 앞의 하나까지 아홉) */
      [-178, 2, -152, -26, -126, -52, -102, -76].forEach(function (a) {
        var g = group(s, 'translate(196 232) rotate(' + a + ') scale(1.14)');
        sticker(g, 'M10 -18C70 -48 134 -30 168 4C136 8 134 30 100 32C66 34 40 24 10 18Z', '#fff4ea', 8);
        path(g, 'M168 4C152 -14 134 -22 122 -24C130 -8 124 10 128 20C144 18 148 8 168 4Z', '#f4702c');
      });
    }

    /* ── 몸·팔·다리·꼬리: 하나의 윤곽 (졸업 때는 통째로 가운 색) ── */
    var suit = last ? NAVY : c, hand = kind === 'bird' ? c : face;
    var arms = holds ?[[148, 262, 130, 296], [244, 262, 262, 296]] : level === 3 ?[[166, 266, 116, kind === 'rabbit' ? 280 : 258],[228, 268, 268, 254]] : last ? [[164, 266, 138, 300], [228, 266, 252, 296]] : level === 2 ? [[164, 264, 122, 244], [230, 266, 250, 304]] : [[164, 264, 128, 296], [230, 266, 262, 292]];
    var legs = [limb(172, 304, 160, 336, 21), limb(222, 304, 236, 334, 21)];
    var bodyD = last ? 'M152 236C140 262 124 306 120 332Q196 356 272 330C264 296 252 262 240 236Z' : 'M152 236C134 262 132 300 150 318Q196 342 242 316C258 296 256 262 240 236Z';
    var armDs = arms.map(function (v) { return limb(v[0], v[1], v[2], v[3], 18); });
    var tailD = kind === 'tiger' || kind === 'dragon' ? 'M222 312C270 334 292 308 306 282C316 264 332 254 346 254'
      : kind === 'dog' ? 'M226 312C272 322 306 302 296 262' : kind === 'elephant' ? 'M230 306C262 318 282 310 294 288' : null;
    var tw = kind === 'dog' ? 26 : kind === 'elephant' ? 12 : 34;
    var shapes = kind === 'bird' && !rise ? [['M226 280Q286 250 306 266Q290 280 316 290Q290 318 226 310Z', c]]
      : kind === 'rabbit' ? [[round(256, 306, 26, 22), face], [round(278, 292, 16, 16), face]]
      : kind === 'fox' ? [[foxTail, c]] : kind === 'bear' ? [[round(252, 308, 20, 18), c]] : kind === 'hamster' ? [[round(250, 312, 15, 13), face]] : [];
    /* 1) 바깥 선을 먼저 모두 긋기 */
    if (tailD) line(s, tailD, INK, tw + 22);
    legs.concat(bodyD, armDs, shapes.map(function (v) { return v[0]; })).forEach(function (d) { line(s, d, INK, 22); });
    /* 2) 색으로 덮으면 겹치는 부분의 선이 사라짐 */
    if (tailD) {
      line(s, tailD, c, tw);
      if (kind === 'tiger') { line(s, 'M280 300l22 14M302 268l24 12', rise ? '#7c78b8' : '#a8501c', 9); oval(s, 345, 254, 17, 17, rise ? '#7c78b8' : '#a8501c'); }
      if (kind === 'dragon') sticker(s, 'M342 264C318 252 322 226 344 216C346 230 354 232 358 226C360 214 368 208 378 210C374 220 384 232 378 248C372 264 356 270 342 264Z', rise ? BUTTER : '#ffb32c', 8);
      if (kind === 'dog') oval(s, 296, 263, 13, 13, face);
      if (kind === 'elephant') sticker(s, 'M290 294C282 272 292 260 306 262C304 270 312 274 318 270C318 286 306 298 290 294Z', '#5c6cb0', 7);
    }
    shapes.forEach(function (v) { path(s, v[0], v[1]); });
    if (kind === 'fox') path(s, 'M372 224C352 244 334 232 316 248C328 254 322 272 334 282C346 274 364 276 368 266C374 252 374 238 372 224Z', face);
    legs.forEach(function (d) { path(s, d, kind === 'bird' ? '#ff9a2c' : c); });
    armDs.forEach(function (d) { path(s, d, suit); });
    path(s, bodyD, suit);
    if (!last) oval(s, 188, 296, 28, 27, face);
    else {
      line(s, 'M120 332Q196 356 272 330', INK, 11); /* 가운 밑단 */
      path(s, 'M164 246L192 316L222 246Q192 266 164 246Z', WHITE, { stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' });
      var stole = STOLE[kind];
      path(s, 'M158 246L192 322L178 336L142 258ZM228 246L194 322L208 336L246 258Z', stole, { stroke: INK, 'stroke-width': 4.5, 'stroke-linejoin': 'round' });
    }
    if (level === 2) { /* 가방끈과 가방 */
      line(s, 'M156 240Q206 296 256 304', INK, 17); line(s, 'M156 240Q206 296 256 304', '#8c5828', 7);
      var bag = sticker(s, 'M232 288Q262 276 290 290Q298 332 272 338Q246 344 232 330Q222 306 232 288Z', TAN, 7);
      line(bag, 'M231 304q31 17 62 0', INK, 5); oval(bag, 262, 313, 6, 6, BUTTER);
    }
    /* 팔: 어깨 쪽에는 선을 두지 않고, 손 쪽 선만 남겨 몸에서 이어지게 */
    function arm(v) {
      var x1 = v[0], y1 = v[1], x2 = v[2], y2 = v[3], r = 18, n = Math.hypot(x2 - x1, y2 - y1) || 1, ox = -(y2 - y1) / n * r, oy = (x2 - x1) / n * r;
      var at = function (t, side) { return (x1 + (x2 - x1) * t + ox * side) + ' ' + (y1 + (y2 - y1) * t + oy * side); };
      path(s, limb(x1, y1, x2, y2, r), suit);
      line(s, 'M' + at(0.5, 1) + 'L' + at(1, 1) + 'A' + r + ' ' + r + ' 0 0 0 ' + at(1, -1) + 'L' + at(0.5, -1), INK, 9);
      oval(s, x2, y2, 12, 12, hand);
    }
    if (!holds) arms.forEach(arm);

    /* ── 머리 (살짝 갸웃) ── */
    var h = group(s, 'rotate(-6 196 240)');
    var headD = kind === 'dragon' ? 'M200 74C266 74 304 112 300 160C316 192 300 236 252 246C216 262 148 262 116 244C78 224 78 182 96 162C96 112 134 74 200 74Z'
      : 'M196 74C262 74 302 116 302 166C302 220 260 254 192 254C128 254 90 220 90 166C90 116 130 74 196 74Z';
    var parts = [headD];
    if (kind === 'tiger') parts.push(round(120, 100, 34, 34), round(272, 98, 36, 36));
    if (kind === 'rabbit') parts.push(limb(158, 104, 132, 42, 26), rise ? limb(228, 100, 260, 42, 28) :'M214 96C222 50 284 28 324 56C358 90 316 118 290 100C280 90 262 92 248 110Z');
    if (kind === 'dragon') {
      var horn = rise ? BUTTER : '#ffe6a8';
      sticker(h, rise ? 'M150 96C122 78 110 52 118 24C130 36 136 42 148 46C144 28 152 14 168 6C164 36 176 58 192 76Z' : 'M142 100C122 74 126 48 148 44C166 56 174 76 180 88Z', horn, 9);
      sticker(h, rise ? 'M222 76C228 52 248 34 240 8C262 16 270 32 266 48C278 40 286 34 292 22C304 52 288 82 258 98Z' : 'M226 86C234 58 256 40 276 48C284 68 268 90 252 98Z', horn, 9);
      sticker(h, 'M292 140Q336 108 354 124Q332 144 350 164Q324 170 330 196Q308 186 290 186Z', rise ? (last ? BUTTER : MINT) : '#ffb32c', 9);
    }
    if (kind === 'bird') sticker(h, rise ? 'M182 84C146 66 140 28 164 12C166 34 178 42 186 48C186 26 202 10 224 12C210 24 212 38 218 48C232 34 250 32 262 42C232 52 230 72 214 86Z' : 'M184 84C166 58 184 36 214 42C198 50 200 60 206 66C218 54 236 58 242 68C220 68 216 76 210 88Z', rise ? ROSE : c, 9);
    if (kind === 'fox') parts.push('M100 150C88 100 92 50 108 36C140 48 166 72 178 96Z', 'M218 90C232 62 262 36 292 28C308 52 308 108 296 148Z', 'M96 176L68 212L98 212L82 236L128 238Z', 'M296 170L328 204L298 206L316 232L268 238Z');
    if (kind === 'dog' && level === 3) parts.push('M100 180L70 206L96 212L76 240L110 238L108 262L146 244Z', 'M294 172L326 200L300 208L318 236L286 232L284 258L248 242Z'); /* 삽살개의 긴 볼털 */
    if (kind === 'hamster') parts.push(round(122, 100, 27, 27), round(270, 96, 29, 29), round(118, 212, 42, 36), round(272, 206, 44, 38));
    if (kind === 'bear') parts.push(round(118, 102, 31, 31), round(274, 98, 33, 33));
    if (kind === 'elephant') { /* 큰 귀는 머리 뒤에 */
      var earCol = c, earIn = level === 3 ? '#f4a8cc' : '#f6aebe';
      sticker(h, 'M122 112C72 72 26 102 32 158C28 206 70 238 116 216Z', earCol, 10); sticker(h, 'M268 108C318 64 372 96 364 154C372 204 326 238 278 214Z', earCol, 10);
      path(h, 'M108 124C76 102 50 122 54 158C52 190 78 210 104 196Z', earIn); path(h, 'M282 120C314 96 344 116 340 154C346 188 318 210 290 196Z', earIn);
    }
    sticker(h, parts, c);
    if (kind === 'fox') { path(h, 'M108 62C128 72 144 84 154 96L112 128C106 108 104 84 108 62Z', '#5a2018'); path(h, 'M286 56C266 66 248 80 238 94L282 126C288 106 290 82 286 56Z', '#5a2018'); }
    if (kind === 'hamster') { oval(h, 122, 100, 13, 14, ROSE); oval(h, 270, 96, 14, 15, ROSE); path(h, 'M178 74Q190 108 196 128Q206 104 212 75Q196 70 178 74Z', level === 3 ? '#f0a020' : '#a8602c'); }
    if (kind === 'bear') { oval(h, 118, 102, 14, 14, '#ffc2cc'); oval(h, 274, 98, 15, 15, '#ffc2cc'); }
    if (kind === 'tiger') {
      oval(h, 122, 100, 17, 18, face); oval(h, 272, 98, 19, 20, face);
      var st = rise ? '#7c78b8' : '#a8501c';
      path(h, 'M170 77Q180 100 186 118Q196 98 194 74ZM212 74Q214 98 226 112Q236 94 232 77ZM300 146Q272 148 256 162Q278 170 302 166ZM300 186Q278 186 264 198Q282 204 297 200Z', st);
    }
    if (kind === 'rabbit') { path(h, limb(156, 94, 136, 50, 11), ROSE); path(h, rise ? limb(230, 90, 255, 50, 12) :'M236 90C250 64 288 52 308 68C320 84 296 90 282 82C266 78 252 82 236 90Z', ROSE); }

    /* 크림색 얼굴: 왼쪽으로 치우친 하트 모양 */
    if (kind === 'dragon') path(h, 'M92 196C100 168 140 182 180 180C222 178 262 172 270 204C280 236 232 250 184 250C132 250 88 232 92 196Z', face);
    else if (kind === 'fox') path(h, 'M94 188C128 170 160 186 181 204C204 182 246 160 298 176C298 222 254 250 184 250C128 250 96 226 94 188Z', face);
    else if (kind === 'bear') oval(h, 181, 214, 46, 33, face);
    else if (kind !== 'elephant') path(h, 'M110 164C112 126 144 112 164 126Q176 136 186 136Q198 136 208 124C232 104 266 120 268 154C284 172 286 204 268 222C246 246 214 248 180 248C134 248 98 232 96 200C94 186 100 174 110 164Z', face);

    /* 눈·볼·코·입 */
    var eyes = [[140, 178], [222, 172]];
    eyes.forEach(function (e, i) {
      oval(h, e[0], e[1], 15, 17, INK);
      if (level === 3) line(h, i ? 'M208 145Q222 138 240 139' : 'M126 145Q142 144 154 151', INK, 7); /* 또렷하지만 화나 보이지 않는 눈썹 */
      oval(h, e[0] - 4, e[1] - 6, 4, 4.5, '#fff');
    });
    oval(h, 114, 210, 17, 12, RED); oval(h, 252, 204, 21, 14, RED);
    if (kind === 'bird') { sticker(h, 'M162 196Q180 184 200 193Q194 214 180 218Q166 212 162 196Z', '#ff9a2c', 5); line(h, 'M168 199q13 6 27 -2', INK, 3.5); }
    else if (kind === 'dragon') { [169, 193].forEach(function (x) { oval(h, x, 199, 4, 5.5, INK); }); path(h, 'M167 224l5 11l7-8Z', '#fff', { stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }); line(h, 'M161 218Q181 234 201 217', INK, 6); }
    else if (kind === 'elephant') { /* 옆으로 말아 올린 코 */
      /* 코 뿌리에는 선을 두지 않아 얼굴에서 바로 이어지게: 색은 위까지 채우고, 외곽선은 중간부터 */
      var edge = 'C161 244 168 275 197 277C226 279 247 258 237 238C232 228 216 230 214 241C214 250 202 252 197 245C192 237 193 224 196 208';
      path(h, 'M166 212' + edge + 'C197 188 190 180 181 180C171 180 167 194 166 212Z', c);
      line(h, 'M166 212' + edge, INK, 9.5);
      line(h, 'M171 226q10 5 19 1M171 242q10 5 19 0', level === 3 ? '#9c84d4' : '#6c92cc', 4.5);
      line(h, 'M134 222Q144 234 156 226', INK, 5.5);
    }
    else {
      path(h, 'M168 194Q180 189 192 193L181 206Z',kind === 'rabbit' ? '#d8405c' : INK, { stroke: kind === 'rabbit' ? '#d8405c' : INK, 'stroke-width': 4, 'stroke-linejoin': 'round' });
      line(h, 'M181 206v7M165 214Q173 226 181 213Q189 226 197 213', INK, 5.5);
    }

    if (kind === 'hamster') line(h, 'M174 227v9q7 5 7-3M188 227v9q-7 5-7-3', INK, 3); /* 앞니 */
    if (kind === 'dog') { /* 늘어진 귀 */
      var dogEar = level === 3 ? '#aebcec' : '#a8603c';
      /* 귀 뿌리는 머리 외곽선에서 이어 시작하고, 안쪽 위에는 선을 두지 않음 */
      [['M146 87C102 82 60 134 64 188C66 220 100 222 108 196C112 176 116 162 124 146', 'Q134 114 152 97Z'],
        ['M244 85C292 78 332 130 328 184C328 214 294 218 284 192C280 172 276 158 268 142', 'Q258 112 240 96Z']].forEach(function (v) {
        path(h, v[0] + v[1], dogEar); line(h, v[0], INK, 11);
      });
    }

    /* ── 머리 위 소품 ── */
    if (level === 1) {
      line(h, 'M198 76q-3-16 3-30', INK, 17); line(h, 'M198 76q-3-16 3-30', MINT, 6);
      sticker(h, 'M200 48q-42 0-46-32q40-8 46 32Z', MINT, 7); sticker(h, 'M200 48q38-4 40-38q-40-2-40 38Z', MINT, 7);
    }
    if (level === 2) { /* 탐험 모자 */
      sticker(h, 'M136 100C136 38 256 34 260 96Q198 120 136 100Z', SKY, 9);
      path(h, 'M136 84Q198 104 260 80V96Q198 120 136 100Z', WHITE);
      sticker(h, 'M112 100Q196 128 282 94Q298 112 270 122Q196 148 124 126Q96 116 112 100Z', SKY, 8);
    }
    if (level === 3) {
      if (kind === 'bird') { sticker(h, 'M164 92L166 52L184 74L198 42L214 72L232 48L234 90Q198 104 164 92Z', BUTTER, 7); oval(h, 199, 80, 8, 9, SKY, { stroke: INK, 'stroke-width': 4 }); }
      if (kind === 'tiger') { path(h, 'M188 84l14 20l-12 22l-14-20Z', SKY, { stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' }); sticker(s, [round(144, 262, 22, 18), round(172, 274, 27, 21), round(210, 274, 28, 21), round(242, 260, 23, 18)], SKY, 7); }
      if (kind === 'rabbit') sticker(h, 'M198 88C220 90 226 118 204 130C188 138 172 132 170 122C194 126 208 108 198 88Z', BUTTER, 6);
      if (kind === 'dragon' || kind === 'fox') {
        var fox = kind === 'fox';
        oval(s, 196, 296, 54, 54, fox ? '#ffc8f0' : '#fff6a8', { opacity: 0.65 }); var orb = sticker(s, round(196, 296, 34, 34), fox ? '#ff7cc0' : BUTTER, 8);
        line(orb, 'M196 312a15 15 0 1 0-13-21', fox ? '#ffd8f0' : '#fff6c0', 6); oval(orb, 182, 281, 9, 7, '#fff'); arms.forEach(arm);
      }
      if (kind === 'fox') path(h, 'M196 82C208 98 214 108 206 118C198 128 184 122 184 110C190 112 194 108 190 102C190 94 194 88 196 82Z', '#e6232c', { stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round' });
      if (kind === 'hamster') { /* 왕관과 커다란 해바라기씨 */
        var seed = sticker(s, 'M196 250C228 268 236 300 224 322C212 340 180 340 168 322C156 300 164 268 196 250Z', '#5a4a52', 8);
        line(seed, 'M196 262Q182 296 188 332M196 262Q216 294 212 330', '#e8dcd0', 6); arms.forEach(arm);
        sticker(h, 'M166 86L162 48L182 68L196 34L212 66L234 44L232 86Q198 98 166 86Z', '#ff8c3c', 7); oval(h, 197, 74, 8, 9, WHITE, { stroke: INK, 'stroke-width': 4 });
      }
      if (kind === 'bear') { /* 눈 결정과 오로라 목도리 */
        line(h, 'M196 84v36M181 93l30 18M211 93l-30 18', '#3c8cdc', 7);
        sticker(s, 'M232 262C262 270 262 300 290 312C268 328 240 316 230 292Z', LAV, 7);
        var sc = sticker(s, 'M138 244Q196 278 252 238L260 264Q196 310 134 270Z', MINT, 8); line(s, 'M146 262Q196 290 248 256', '#d8fff0', 7);
      }
      if (kind === 'dog') { /* 삽살개: 눈 위로 흐르는 앞머리와 금방울 */
        sticker(h, 'M130 100C150 68 238 62 266 96C272 112 262 126 250 120C252 136 232 142 222 126C216 144 192 146 186 128C176 146 152 142 154 124C142 134 126 122 130 100Z', '#c6d0f6', 8);
        line(s, 'M154 248Q196 274 238 244', INK, 20); line(s, 'M154 248Q196 274 238 244', ROSE, 10);
        sticker(s, round(196, 278, 17, 16), BUTTER, 6); line(s, 'M182 276h28M196 280v10', INK, 4);
      }
      if (kind === 'elephant') { /* 연꽃 관과 황금 이마 장식 */
        [['M196 98C170 92 150 70 156 48C178 52 194 70 196 98Z', '#ff8cc0'], ['M200 98C226 92 246 70 240 48C218 52 202 70 200 98Z', '#ff8cc0'], ['M198 100C176 80 178 46 198 26C220 46 220 80 198 100Z', '#ffb4d8']].forEach(function (v) { sticker(h, v[0], v[1], 7); });
        sticker(h, 'M162 102Q198 88 234 100Q230 118 214 118L198 138L180 120Q164 118 162 102Z', BUTTER, 6); oval(h, 198, 112, 8, 9, SKY, { stroke: INK, 'stroke-width': 4 });
      }
    }
    if (level === 3 && kind === 'rabbit') { /* 떡메: 머리에 가리지 않게 맨 앞에 */
      var m = group(s, 'translate(116 280) rotate(-36)');
      line(m, 'M0 16V-50', INK, 30); line(m, 'M0 16V-50', TAN, 12);
      sticker(m, 'M-36 -94Q0 -106 36 -94Q46 -72 36 -50Q0 -38 -36 -50Q-46 -72 -36 -94Z', TAN, 8); line(m, 'M-22 -88v32', '#e8b478', 8);
      oval(s, 116, 280, 15, 15, hand, { stroke: INK, 'stroke-width': 6 });
    }
    if (last) {
      var cap =group(h, 'translate(198 84) rotate(-4)');
      sticker(cap, 'M-46 2Q-44 34 0 36Q44 34 46 2Z', NAVY, 9);
      sticker(cap, 'M0 -42L94 -12L0 18L-94 -12Z', NAVY, 9);
      line(cap, 'M0 -12Q-54 -8 -72 8L-78 44', INK, 14); line(cap, 'M0 -12Q-54 -8 -72 8L-78 44', BUTTER, 5);
      oval(cap, 0, -12, 10, 7, BUTTER, { stroke: INK, 'stroke-width': 3.5 }); sticker(cap, 'M-89 42H-69L-62 72Q-79 82 -96 72Z', BUTTER, 6);
      var d = group(s, 'translate(262 288) rotate(-52)');
      sticker(d, 'M-40 -13H40Q52 0 40 13H-40Q-52 0 -40 -13Z', WHITE, 7); path(d, 'M-8 -13H8V13H-8Z', RED);
      oval(s, 252, 296, 14, 14, hand, { stroke: INK, 'stroke-width': 5 });
    }
    return svg;
  }

  var PETS = {
    bird: { label: '새 → 봉황', names: ['새싹 병아리', '탐험가 새', '봉황', '졸업의 봉황'] },
    tiger: { label: '호랑이 → 백호', names: ['새싹 호랑이', '탐험가 호랑이', '구름 백호', '졸업의 백호'] },
    dragon: { label: '용 → 청룡', names: ['새싹 용', '탐험가 용', '여의주 청룡', '졸업의 청룡'] },
    rabbit: { label: '토끼 → 달토끼', names: ['새싹 토끼', '탐험가 토끼', '떡방아 달토끼', '졸업의 달토끼'] },
    fox: { label: '여우 → 구미호', names: ['새싹 여우', '탐험가 여우', '구미호', '졸업의 구미호'] },
    hamster: { label: '햄스터 → 황금 햄스터', names: ['새싹 햄스터', '탐험가 햄스터', '황금 햄스터', '졸업의 햄스터'] },
    bear: { label: '백곰 → 오로라 백곰', names: ['새싹 백곰', '탐험가 백곰', '오로라 백곰', '졸업의 백곰'] },
    dog: { label: '강아지 → 삽살개', names: ['새싹 강아지', '탐험가 강아지', '수호 삽살개', '졸업의 강아지'] },
    elephant: { label: '코끼리 → 연꽃 코끼리', names: ['새싹 코끼리', '탐험가 코끼리', '연꽃 코끼리', '졸업의 코끼리'] }
  };
  window.PetMini = { pets: PETS, stages: [1, 2, 3, 4], draw: draw };
})();
