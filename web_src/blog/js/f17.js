(function () {
  'use strict';
  var math = window.AgamaMath;
  var app = document.querySelector('[data-f17]');
  if (!app || !math) return;
  var curve = { p: 17, a: 0, b: 7 };
  var points = math.points(curve);
  var G = [15, 13], sequence, lastAddition;
  function el(id) { return document.getElementById(id); }
  function format(point) { return point === null ? 'O' : '(' + point.join(', ') + ')'; }
  function key(point) { return point === null ? 'O' : point.join(','); }
  function parse(value) { return value === 'O' ? null : value.split(',').map(Number); }
  function option(point) {
    var node = document.createElement('option');
    node.value = key(point); node.textContent = format(point); return node;
  }
  function cell(row, value) {
    var node = document.createElement('td'); node.textContent = value; row.appendChild(node);
  }
  [el('f17-base'), el('f17-p'), el('f17-q')].forEach(function (select, index) {
    if (index) select.appendChild(option(null));
    points.forEach(function (point) { select.appendChild(option(point)); });
    select.value = key(G);
  });

  function updateInverse() {
    var a = Number(el('f17-inverse').value), result = math.inverseTrace(a, 17);
    el('f17-inverse-value').textContent = a;
    if (result.inverse === null) {
      el('f17-inverse-result').textContent = '0 has no multiplicative inverse: 0 × b is always 0, never 1.';
      el('f17-euclid').textContent = 'Division by zero is undefined in F17.';
    } else {
      var product = a * result.inverse;
      el('f17-inverse-result').textContent = a + '⁻¹ = ' + result.inverse + ' (mod 17):  ' + a + ' × ' + result.inverse + ' = ' + product + ' = ' + ((product - 1) / 17) + ' × 17 + 1';
      el('f17-euclid').textContent = result.steps.map(function (step) {
        return step.dividend + ' = ' + step.quotient + ' × ' + step.divisor + ' + ' + step.remainder;
      }).join('\n') + '\n\n1 = (' + result.coefficient + ') × ' + a + ' + (' + result.modulusCoefficient + ') × 17';
    }
    el('f17-inverse-table').textContent = '';
    for (var value = 1; value < 17; value++) {
      var inverse = math.inverse(value, 17), row = document.createElement('tr');
      if (value === a) row.className = 'is-current';
      cell(row, value); cell(row, inverse); cell(row, value + ' × ' + inverse + ' ≡ 1');
      el('f17-inverse-table').appendChild(row);
    }
  }

  function drawGrid(k) {
    var visited = sequence.slice(1, k + 1).map(key);
    var current = key(sequence[k]);
    var subset = el('f17-four-bit').checked;
    var excluded = sequence.length === 19 ? key(sequence[17]) : 'O';
    var svg = '<svg viewBox="0 0 550 550" role="group" aria-label="All seventeen finite points on the curve over F17. Choose a point as the base.">';
    for (var i = 0; i < 17; i++) {
      var x = 45 + i * 29, y = 505 - i * 29;
      svg += '<path class="f17-grid-line" d="M' + x + ' 41V505M45 ' + y + 'H509"/>';
      svg += '<text class="f17-tick" x="' + x + '" y="526" text-anchor="middle">' + i + '</text>';
      svg += '<text class="f17-tick" x="32" y="' + (y + 4) + '" text-anchor="end">' + i + '</text>';
    }
    // Draw the complete walk underneath the points, starting at 1G.
    // O has no grid coordinates, so no segment is drawn to the identity.
    for (var step = 2; step <= k; step++) {
      var from = sequence[step - 1], to = sequence[step];
      if (from === null || to === null) continue;
      svg += '<path class="f17-jump" d="M' + (45 + from[0] * 29) + ' ' + (505 - from[1] * 29)
        + 'L' + (45 + to[0] * 29) + ' ' + (505 - to[1] * 29)
        + '" fill="none" stroke="var(--accent)" stroke-width="2" stroke-opacity="0.65" pointer-events="none">'
        + '<title>' + (step - 1) + 'G → ' + step + 'G</title></path>';
    }
    points.forEach(function (point) {
      var id = key(point), classes = 'f17-point';
      if (visited.indexOf(id) !== -1) classes += ' is-visited';
      if (subset && id === excluded) classes += ' is-excluded';
      if (id === key(G)) classes += ' is-base';
      if (id === current) classes += ' is-selected';
      svg += '<g class="' + classes + '" data-point="' + id + '" role="button" tabindex="0" aria-label="Use ' + format(point) + ' as base point" aria-pressed="' + (id === key(G)) + '">';
      svg += '<title>' + format(point) + (subset && id === excluded ? ' — excluded only from the four-bit key set' : '') + '</title>';
      svg += '<circle class="f17-target" cx="' + (45 + point[0] * 29) + '" cy="' + (505 - point[1] * 29) + '" r="13"/>';
      svg += '<circle class="f17-dot" cx="' + (45 + point[0] * 29) + '" cy="' + (505 - point[1] * 29) + '" r="7"/></g>';
    });
    svg += '<text class="f17-tick" x="540" y="527">x</text><text class="f17-tick" x="30" y="24">y</text></svg>';
    el('f17-grid').innerHTML = svg;
  }

  function updateWalk() {
    var k = Number(el('f17-step').value), order = sequence.length - 1;
    el('f17-step-value').textContent = k;
    el('f17-walk-result').textContent = k + 'G = ' + format(sequence[k]);
    el('f17-order').textContent = 'Base G = ' + format(G) + ' · order ' + order + ' · ' + order + ' distinct group elements in this cycle';
    el('f17-identity').textContent = sequence[k] === null ? 'Current point: O — the identity, outside the coordinate grid.' : 'O is the identity point. It has no (x, y) coordinate.';
    el('f17-bits').textContent = el('f17-four-bit').checked
      ? '4-bit label ' + toBinaryString(k - 1, 4) + ' maps to scalar k = ' + k + '. This is a label, not a 4-bit field coordinate.'
      : (order === 18 ? 'Full cycle: 17 nonzero scalars. Enable the teaching subset to keep k = 1…16.' : 'This base generates a smaller subgroup. Choose (15, 13) to explore the full 18-element group.');
    el('f17-multiples').textContent = '';
    for (var i = 0; i <= order; i++) {
      var row = document.createElement('tr');
      if (i === k) row.className = 'is-current';
      if (el('f17-four-bit').checked && (i === 0 || i > 16)) row.classList.add('is-excluded');
      cell(row, i); cell(row, format(sequence[i]));
      cell(row, order === 18 && i >= 1 && i <= 16 ? toBinaryString(i - 1, 4) : '—');
      el('f17-multiples').appendChild(row);
    }
    el('f17-prev').disabled = k <= Number(el('f17-step').min);
    el('f17-next').disabled = k >= Number(el('f17-step').max);
    drawGrid(k);
  }

  function setBase(point) {
    G = point; sequence = math.multiples(G, curve);
    el('f17-base').value = key(G);
    el('f17-x').value = G[0]; el('f17-y').value = G[1];
    el('f17-point-error').textContent = '';
    var full = sequence.length === 19;
    el('f17-four-bit').disabled = !full;
    if (!full) el('f17-four-bit').checked = false;
    setRange();
  }
  function setRange() {
    var restricted = el('f17-four-bit').checked;
    el('f17-step').min = restricted ? 1 : 0;
    el('f17-step').max = restricted ? 16 : sequence.length - 1;
    el('f17-step').value = Math.max(Number(el('f17-step').min), Math.min(Number(el('f17-step').max), Number(el('f17-step').value)));
    updateWalk();
  }

  function updateAddition() {
    var P = parse(el('f17-p').value), Q = parse(el('f17-q').value);
    var details = math.addDetails(P, Q, curve);
    lastAddition = details;
    el('f17-add-result').textContent = format(P) + ' + ' + format(Q) + ' = ' + format(details.result);
    el('f17-inspect-inverse').disabled = details.inverse === undefined;
    var lines = [];
    if (details.kind === 'identity') {
      lines.push('O + P = P. The identity leaves the other point unchanged.');
    } else if (details.kind === 'vertical') {
      lines.push('The points have the same x and opposite y (mod 17).', 'Their sum is O; no division by zero is performed.', 'This also covers doubling a point with y = 0.');
    } else {
      lines.push(details.kind === 'doubling' ? 'Doubling: λ = (3x₁² + 0) × (2y₁)⁻¹ mod 17' : 'Addition: λ = (y₂ − y₁) × (x₂ − x₁)⁻¹ mod 17');
      lines.push('Numerator mod 17 = ' + details.numerator, 'Denominator mod 17 = ' + details.denominator,
        details.denominator + '⁻¹ mod 17 = ' + details.inverse,
        'λ = ' + details.numerator + ' × ' + details.inverse + ' mod 17 = ' + details.slope,
        'x₃ = (' + details.slope + '² − ' + P[0] + ' − ' + Q[0] + ') mod 17 = ' + details.result[0],
        'y₃ = (' + details.slope + ' × (' + P[0] + ' − ' + details.result[0] + ') − ' + P[1] + ') mod 17 = ' + details.result[1],
        'Curve check: y₃² mod 17 = x₃³ + 7 mod 17 = ' + math.mod(details.result[1] ** 2, 17));
    }
    el('f17-add-log').textContent = lines.join('\n');
  }

  el('f17-inverse').addEventListener('input', updateInverse);
  el('f17-base').addEventListener('change', function () { setBase(parse(this.value)); });
  el('f17-coordinates').addEventListener('submit', function (event) {
    event.preventDefault();
    var x = el('f17-x').value, y = el('f17-y').value, point = [Number(x), Number(y)];
    if (x.trim() === '' || y.trim() === '' || !math.onCurve(point, curve)) {
      el('f17-point-error').textContent = 'Choose integer coordinates 0…16 satisfying y² = x³ + 7 (mod 17).'; return;
    }
    setBase(point);
  });
  el('f17-step').addEventListener('input', updateWalk);
  el('f17-four-bit').addEventListener('change', setRange);
  el('f17-prev').addEventListener('click', function () { el('f17-step').stepDown(); updateWalk(); });
  el('f17-next').addEventListener('click', function () { el('f17-step').stepUp(); updateWalk(); });
  el('f17-reset').addEventListener('click', function () { el('f17-four-bit').checked = false; el('f17-step').value = 1; setBase([15, 13]); });
  function choosePoint(event) {
    var node = event.target.closest('[data-point]');
    if (!node) return;
    if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault(); setBase(parse(node.dataset.point));
    // The grid is rebuilt after selecting a base; keep keyboard focus usable.
    if (event.type === 'keydown') el('f17-base').focus();
  }
  el('f17-grid').addEventListener('click', choosePoint);
  el('f17-grid').addEventListener('keydown', choosePoint);
  ['f17-p', 'f17-q'].forEach(function (id) { el(id).addEventListener('change', updateAddition); });
  el('f17-double').addEventListener('click', function () { el('f17-q').value = el('f17-p').value; updateAddition(); });
  el('f17-more').addEventListener('click', function () { el('f17-p').value = key(lastAddition.result); el('f17-q').value = key(G); updateAddition(); });
  el('f17-use-current').addEventListener('click', function () { el('f17-p').value = key(sequence[Number(el('f17-step').value)]); updateAddition(); });
  el('f17-inspect-inverse').addEventListener('click', function () {
    el('f17-inverse').value = lastAddition.denominator; updateInverse(); el('f17-inverse').focus();
  });
  updateInverse(); setBase(G); updateAddition();
  app.querySelectorAll('[data-f17-interactive]').forEach(function (node) { node.hidden = false; });
}());
