// HomeLedger canvas charts, drawn by hand with the 2D canvas API.
// No chart library: the first load stays small and every line is ours.
// Each helper sizes its canvas to its container, draws axes and labels,
// and returns nothing. Colours come from the site palette in style.css.

function chartSetup(canvas) {
  var dpr = window.devicePixelRatio || 1;
  var w = canvas.clientWidth || canvas.parentNode.clientWidth || 600;
  var h = canvas.clientHeight || 300;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  var ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx: ctx, w: w, h: h };
}

function chartMoney(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

// Horizontal bars: one bar per category, value label at the bar's end.
function chartBar(canvas, rows, opts) {
  var s = chartSetup(canvas);
  var ctx = s.ctx;
  var padL = 118, padR = 70, padT = 12, padB = 26;
  var plotW = s.w - padL - padR;
  var plotH = s.h - padT - padB;
  var max = 0;
  rows.forEach(function (r) { if (r.value > max) max = r.value; });
  if (max <= 0) max = 1;
  var rowH = plotH / rows.length;
  var barH = Math.min(22, rowH * 0.62);
  ctx.font = '13px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textBaseline = 'middle';
  rows.forEach(function (r, i) {
    var y = padT + i * rowH + rowH / 2;
    var bw = (r.value / max) * plotW;
    ctx.fillStyle = '#33402f';
    ctx.textAlign = 'right';
    ctx.fillText(r.label, padL - 10, y);
    ctx.fillStyle = r.color || '#2e7d5b';
    ctx.beginPath();
    ctx.roundRect(padL, y - barH / 2, Math.max(bw, 2), barH, 4);
    ctx.fill();
    ctx.fillStyle = '#33402f';
    ctx.textAlign = 'left';
    ctx.fillText(chartMoney(r.value), padL + bw + 8, y);
  });
  // Baseline and a light grid at the max value.
  ctx.strokeStyle = '#d8d2c4';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padL, padT + plotH);
  ctx.lineTo(padL + plotW, padT + plotH);
  ctx.stroke();
  ctx.fillStyle = '#6b7280';
  ctx.textAlign = 'left';
  ctx.font = '11px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText('0', padL, padT + plotH + 14);
  ctx.textAlign = 'right';
  ctx.fillText(chartMoney(max), padL + plotW, padT + plotH + 14);
  if (opts && opts.note) {
    ctx.fillStyle = '#6b7280';
    ctx.textAlign = 'left';
    ctx.fillText(opts.note, padL, s.h - 4);
  }
}

// Paired bars: planned vs actual per category, with a legend.
function chartPairedBar(canvas, rows) {
  var s = chartSetup(canvas);
  var ctx = s.ctx;
  var padL = 118, padR = 70, padT = 28, padB = 26;
  var plotW = s.w - padL - padR;
  var plotH = s.h - padT - padB;
  var max = 0;
  rows.forEach(function (r) {
    if (r.planned > max) max = r.planned;
    if (r.actual > max) max = r.actual;
  });
  if (max <= 0) max = 1;
  var rowH = plotH / rows.length;
  var barH = Math.min(11, rowH * 0.28);
  ctx.font = '13px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textBaseline = 'middle';
  // Legend
  ctx.fillStyle = '#1d4d3a';
  ctx.fillRect(padL, 8, 12, 12);
  ctx.fillStyle = '#33402f';
  ctx.textAlign = 'left';
  ctx.fillText('Planned', padL + 18, 14);
  ctx.fillStyle = '#c98a2e';
  ctx.fillRect(padL + 96, 8, 12, 12);
  ctx.fillStyle = '#33402f';
  ctx.fillText('Spent', padL + 114, 14);
  rows.forEach(function (r, i) {
    var y = padT + i * rowH + rowH / 2;
    ctx.fillStyle = '#33402f';
    ctx.textAlign = 'right';
    ctx.fillText(r.label, padL - 10, y);
    var pw = (r.planned / max) * plotW;
    var aw = (r.actual / max) * plotW;
    ctx.fillStyle = '#1d4d3a';
    ctx.beginPath();
    ctx.roundRect(padL, y - barH - 2, Math.max(pw, 2), barH, 3);
    ctx.fill();
    ctx.fillStyle = '#c98a2e';
    ctx.beginPath();
    ctx.roundRect(padL, y + 2, Math.max(aw, 2), barH, 3);
    ctx.fill();
    ctx.fillStyle = '#33402f';
    ctx.textAlign = 'left';
    ctx.fillText(chartMoney(r.actual) + ' / ' + chartMoney(r.planned), padL + Math.max(pw, aw) + 8, y);
  });
  ctx.strokeStyle = '#d8d2c4';
  ctx.beginPath();
  ctx.moveTo(padL, padT + plotH);
  ctx.lineTo(padL + plotW, padT + plotH);
  ctx.stroke();
}

// Line chart with dots and value labels; or a bar version of the same data.
function chartTrend(canvas, points, mode) {
  var s = chartSetup(canvas);
  var ctx = s.ctx;
  var padL = 56, padR = 24, padT = 24, padB = 30;
  var plotW = s.w - padL - padR;
  var plotH = s.h - padT - padB;
  var max = 0, min = Infinity;
  points.forEach(function (p) {
    if (p.value > max) max = p.value;
    if (p.value < min) min = p.value;
  });
  if (max <= 0) max = 1;
  var lo = Math.max(0, Math.floor((min - 300) / 500) * 500);
  var span = max - lo;
  if (span <= 0) span = 1;
  var n = points.length;
  function xAt(i) { return padL + (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW); }
  function yAt(v) { return padT + plotH - ((v - lo) / span) * plotH; }
  ctx.font = '11px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillStyle = '#6b7280';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  // Gridlines at 0, mid and max.
  [lo, lo + span / 2, max].forEach(function (g) {
    var y = yAt(g);
    ctx.strokeStyle = '#e5e0d3';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.stroke();
    ctx.fillStyle = '#6b7280';
    ctx.fillText(chartMoney(g), padL - 8, y);
  });
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  if (mode === 'bar') {
    var bw = Math.min(90, (plotW / n) * 0.5);
    points.forEach(function (p, i) {
      var x = xAt(i);
      var y = yAt(p.value);
      ctx.fillStyle = '#2e7d5b';
      ctx.beginPath();
      ctx.roundRect(x - bw / 2, y, bw, padT + plotH - y, 4);
      ctx.fill();
      ctx.fillStyle = '#33402f';
      ctx.font = '12px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillText(chartMoney(p.value), x, y - 18);
      ctx.fillStyle = '#6b7280';
      ctx.font = '11px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillText(p.label, x, padT + plotH + 8);
    });
  } else {
    ctx.strokeStyle = '#1d4d3a';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    points.forEach(function (p, i) {
      var x = xAt(i), y = yAt(p.value);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    points.forEach(function (p, i) {
      var x = xAt(i), y = yAt(p.value);
      ctx.fillStyle = '#faf6ef';
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1d4d3a';
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#faf6ef';
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#33402f';
      ctx.font = '12px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(chartMoney(p.value), x, y - 12);
      ctx.fillStyle = '#6b7280';
      ctx.font = '11px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText(p.label, x, padT + plotH + 8);
    });
  }
}

// Donut chart: slice per category, centre total, legend at the side.
function chartDonut(canvas, rows) {
  var s = chartSetup(canvas);
  var ctx = s.ctx;
  var total = 0;
  rows.forEach(function (r) { total += r.value; });
  if (total <= 0) total = 1;
  var cx = 130, cy = s.h / 2, rOuter = Math.min(105, s.h / 2 - 14), rInner = rOuter * 0.58;
  var start = -Math.PI / 2;
  rows.forEach(function (r) {
    var frac = r.value / total;
    var end = start + frac * Math.PI * 2;
    ctx.fillStyle = r.color || '#2e7d5b';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, rOuter, start, end);
    ctx.closePath();
    ctx.fill();
    start = end;
  });
  ctx.fillStyle = '#faf6ef';
  ctx.beginPath();
  ctx.arc(cx, cy, rInner, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d4d3a';
  ctx.font = 'bold 20px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(chartMoney(total), cx, cy - 8);
  ctx.fillStyle = '#6b7280';
  ctx.font = '11px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText('spent', cx, cy + 12);
  // Legend
  var lx = cx + rOuter + 28;
  var ly = 18;
  ctx.font = '12px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  rows.forEach(function (r) {
    ctx.fillStyle = r.color || '#2e7d5b';
    ctx.fillRect(lx, ly - 5, 10, 10);
    ctx.fillStyle = '#33402f';
    var pct = Math.round((r.value / total) * 100);
    ctx.fillText(r.label + ' — ' + chartMoney(r.value) + ' (' + pct + '%)', lx + 16, ly);
    ly += 24;
  });
}
